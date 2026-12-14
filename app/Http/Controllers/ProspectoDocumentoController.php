<?php

namespace App\Http\Controllers;

use App\Models\Prospecto;
use App\Models\ProspectoDocumento;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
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

        $tipo = ProspectoDocumento::TIPOS[$documento->tipo];
        $monto = $documento->monto ? ' por $'.number_format($documento->monto, 0, ',', '.').' + IVA' : '';
        $prospecto->contactos()->create(['canal' => 'nota', 'mensaje' => "{$tipo} adjunta{$monto}: {$documento->nombre}"]);

        $avanza = in_array($documento->tipo, ['cotizacion', 'propuesta'], true) && in_array($prospecto->estado, self::ANTES_DE_PROPUESTA, true);
        if ($avanza) {
            $prospecto->update(['estado' => 'propuesta']);
        }

        return back()->with('mensaje', "{$tipo} adjunta a {$prospecto->nombre}.".($avanza ? ' Pasó a "Propuesta enviada".' : ''));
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
