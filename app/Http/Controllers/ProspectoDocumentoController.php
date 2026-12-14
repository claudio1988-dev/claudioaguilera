<?php

namespace App\Http\Controllers;

use App\Models\Prospecto;
use App\Models\ProspectoDocumento;
use App\Models\Proyecto;
use App\Services\Whatsapp\Bandeja;
use App\Services\Whatsapp\Campanas;
use App\Services\Whatsapp\Conexion;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Cotizaciones y otros documentos de un prospecto, en el disco privado.
 *
 * Adjuntar una cotización la deja anotada en el historial y, si el prospecto
 * todavía no llegaba a "Propuesta enviada", lo pasa a ese estado.
 */
class ProspectoDocumentoController extends Controller
{
    /** Estados que una cotización hace avanzar a "propuesta". */
    private const ANTES_DE_PROPUESTA = ['pendiente', 'contactado', 'respondio', 'reunion'];

    public function store(Request $request, Prospecto $prospecto): RedirectResponse
    {
        $datos = $request->validate([
            'archivo' => ['required', 'file', 'mimes:pdf,doc,docx,xls,xlsx,jpg,jpeg,png', 'max:15360'],
            'tipo' => ['required', Rule::in(array_keys(ProspectoDocumento::TIPOS))],
            'monto' => ['nullable', 'integer', 'min:0', 'max:999999999999'],
            'seguimiento_en_dias' => ['nullable', 'integer', 'min:0', 'max:90'],
        ], [
            'archivo.required' => 'Elige el archivo.',
            'archivo.mimes' => 'Sólo PDF, Word, Excel o imagen.',
            'archivo.max' => 'El archivo pesa más de 15 MB.',
        ]);

        $archivo = $request->file('archivo');
        $documento = $prospecto->documentos()->create([
            'tipo' => $datos['tipo'],
            'nombre' => mb_substr($archivo->getClientOriginalName(), 0, 255),
            'ruta' => $archivo->store("prospectos/{$prospecto->id}", 'local'),
            'tamano' => $archivo->getSize(),
            'monto' => $datos['tipo'] === 'cotizacion' ? ($datos['monto'] ?? null) : null,
        ]);

        return $this->registrar($prospecto, $documento, (int) ($datos['seguimiento_en_dias'] ?? 0));
    }

    /**
     * Arma la cotización en PDF con número correlativo y la deja adjunta,
     * igual que una subida a mano.
     */
    public function cotizar(Request $request, Prospecto $prospecto): RedirectResponse
    {
        $datos = $request->validate([
            'items' => ['required', 'array', 'min:1', 'max:30'],
            'items.*.descripcion' => ['required', 'string', 'max:1000'],
            'items.*.cantidad' => ['required', 'integer', 'min:1', 'max:9999'],
            'items.*.precio' => ['required', 'integer', 'min:0', 'max:9999999999'],
            'tipo_proyecto' => ['nullable', Rule::in(array_keys(Proyecto::TIPOS))],
            'validez_dias' => ['required', 'integer', 'min:1', 'max:120'],
            'condiciones' => ['nullable', 'string', 'max:3000'],
            'seguimiento_en_dias' => ['nullable', 'integer', 'min:0', 'max:90'],
        ], [
            'items.required' => 'Agrega al menos un ítem.',
            'items.*.descripcion.required' => 'Cada ítem necesita su descripción.',
        ]);

        $items = array_map(fn ($i) => [
            'descripcion' => trim($i['descripcion']),
            'cantidad' => (int) $i['cantidad'],
            'precio' => (int) $i['precio'],
        ], array_values($datos['items']));
        $neto = array_sum(array_map(fn ($i) => $i['cantidad'] * $i['precio'], $items));
        $tasaIva = (float) config('cotizaciones.iva');
        $fecha = now();

        $documento = DB::transaction(function () use ($prospecto, $datos, $items, $neto, $tasaIva, $fecha) {
            $numero = (int) ProspectoDocumento::lockForUpdate()->max('numero') + 1;
            $etiqueta = str_pad((string) $numero, 4, '0', STR_PAD_LEFT);
            $logo = public_path('logoclaudioaguilera.png');

            $pdf = Pdf::loadView('pdf.cotizacion', [
                'numero' => $etiqueta,
                'prospecto' => $prospecto,
                'items' => $items,
                'neto' => $neto,
                'tasaIva' => $tasaIva,
                'iva' => (int) round($neto * $tasaIva),
                'condiciones' => $datos['condiciones'] ?? null,
                'fecha' => $fecha,
                'vence' => $fecha->copy()->addDays((int) $datos['validez_dias']),
                'emisor' => config('cotizaciones'),
                'logo' => is_file($logo) ? 'data:image/png;base64,'.base64_encode((string) file_get_contents($logo)) : null,
            ])->setPaper('letter')->setOption('isFontSubsettingEnabled', true)->output();

            $ruta = "prospectos/{$prospecto->id}/cotizacion-{$etiqueta}.pdf";
            Storage::disk('local')->put($ruta, $pdf);

            return $prospecto->documentos()->create([
                'tipo' => 'cotizacion',
                'numero' => $numero,
                'nombre' => mb_substr("Cotización {$etiqueta} - ".Str::slug($prospecto->nombre).'.pdf', 0, 255),
                'ruta' => $ruta,
                'tamano' => strlen($pdf),
                'monto' => $neto,
                'datos' => [
                    'items' => $items,
                    'tipo_proyecto' => $datos['tipo_proyecto'] ?? null,
                    'validez_dias' => (int) $datos['validez_dias'],
                    'condiciones' => $datos['condiciones'] ?? null,
                ],
            ]);
        });

        return $this->registrar($prospecto, $documento, (int) ($datos['seguimiento_en_dias'] ?? 0));
    }

    /** Lo que sigue a adjuntar: anotarlo, avanzar el estado y agendar el seguimiento. */
    private function registrar(Prospecto $prospecto, ProspectoDocumento $documento, int $dias): RedirectResponse
    {
        $tipo = ProspectoDocumento::TIPOS[$documento->tipo];
        $monto = $documento->monto ? ' por $'.number_format($documento->monto, 0, ',', '.').' + IVA' : '';
        $prospecto->contactos()->create(['canal' => 'nota', 'mensaje' => "{$tipo} adjunta{$monto}: {$documento->nombre}"]);

        $avanza = in_array($documento->tipo, ['cotizacion', 'propuesta'], true) && in_array($prospecto->estado, self::ANTES_DE_PROPUESTA, true);
        $prospecto->update(array_filter([
            'estado' => $avanza ? 'propuesta' : null,
            'proximo_seguimiento' => $dias > 0 ? now()->addDays($dias)->toDateString() : null,
        ]));

        return back()->with('mensaje', "{$tipo} adjunta a {$prospecto->nombre}."
            .($avanza ? ' Pasó a "Propuesta enviada".' : '')
            .($dias > 0 ? ' Seguimiento el '.now()->addDays($dias)->format('d-m').'.' : ''));
    }

    /**
     * Manda el archivo por WhatsApp desde el número conectado. Meta sólo lo
     * permite dentro de las 24 horas desde el último mensaje del contacto.
     */
    public function whatsapp(Request $request, ProspectoDocumento $documento, Bandeja $bandeja): RedirectResponse
    {
        $prospecto = $documento->prospecto;

        if (! app(Conexion::class)->conectado()) {
            return back()->withErrors(['whatsapp' => 'WhatsApp no está conectado: configúralo en WhatsApp → Conexión.']);
        }
        if (! $prospecto->whatsapp) {
            return back()->withErrors(['whatsapp' => "{$prospecto->nombre} no tiene WhatsApp registrado."]);
        }
        if (! Storage::disk('local')->exists($documento->ruta)) {
            return back()->withErrors(['whatsapp' => 'No se encontró el archivo.']);
        }

        $conversacion = $bandeja->conversacionDe($prospecto->whatsapp, $prospecto->nombre);
        if (! $conversacion->ventanaAbierta()) {
            return back()->withErrors(['whatsapp' => 'WhatsApp sólo deja mandar archivos si te escribió en las últimas 24 horas. Escríbele primero con una plantilla y, cuando responda, envías la cotización.']);
        }

        $archivo = new UploadedFile(Storage::disk('local')->path($documento->ruta), $documento->nombre, null, null, true);
        $leyenda = $request->validate(['texto' => ['nullable', 'string', 'max:1000']])['texto'] ?? null;
        $mensaje = $bandeja->enviarArchivo($conversacion, $archivo, $leyenda, 'persona', $request->user()->id);

        if ($mensaje->estado === 'fallido') {
            return back()->withErrors(['whatsapp' => 'WhatsApp rechazó el envío: '.$mensaje->error]);
        }

        Campanas::anotarEnElProspecto($prospecto, ProspectoDocumento::TIPOS[$documento->tipo]." enviada por WhatsApp: {$documento->nombre}");

        return back()->with('mensaje', "{$documento->nombre} enviado por WhatsApp a {$prospecto->nombre}.");
    }

    public function show(ProspectoDocumento $documento): StreamedResponse
    {
        abort_unless(Storage::disk('local')->exists($documento->ruta), 404);

        // inline: el PDF se abre en el navegador; el resto se descarga igual.
        return Storage::disk('local')->response($documento->ruta, $documento->nombre, [], 'inline');
    }

    public function destroy(ProspectoDocumento $documento): RedirectResponse
    {
        Storage::disk('local')->delete($documento->ruta);
        $documento->delete();

        return back()->with('mensaje', "{$documento->nombre} eliminado.");
    }
}
