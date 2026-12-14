<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Prospecto;
use App\Models\SalesTemplate;
use App\Support\ImportadorDeProspectos;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * El directorio de prospectos, por rubro y ciudad.
 *
 * La lista llega entera y se filtra en el navegador: son cientos de filas, no
 * miles, y así cada filtro responde al instante.
 */
class ProspectoController extends Controller
{
    public function index(): Response
    {
        $prospectos = Prospecto::query()
            ->with(['contactos' => fn ($q) => $q->with('plantilla:id,industry,channel'), 'documentos'])
            ->orderBy('rubro')
            ->orderBy('ciudad')
            ->orderBy('nombre')
            ->get();

        return Inertia::render('prospectos/index', [
            'prospectos' => $prospectos,
            'estados' => Prospecto::ESTADOS,
            'enConversacion' => Prospecto::EN_CONVERSACION,
            'canales' => Prospecto::CANALES,
            'motivosDescarte' => Prospecto::MOTIVOS_DESCARTE,
            'tiposProyecto' => \App\Models\Proyecto::TIPOS,
            'cotizacion' => ['validez_dias' => config('cotizaciones.validez_dias'), 'condiciones' => config('cotizaciones.condiciones'), 'iva' => config('cotizaciones.iva')],
            'tiposDocumento' => \App\Models\ProspectoDocumento::TIPOS,
            'plantillas' => SalesTemplate::with('imagenes')->orderBy('industry')->orderBy('channel')->get(['id', 'industry', 'channel', 'content']),
            'rubros' => Prospecto::distinct()->orderBy('rubro')->pluck('rubro'),
            'hoy' => now()->toDateString(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $prospecto = Prospecto::create($this->validar($request));

        return back()->with('mensaje', "{$prospecto->nombre} agregado a {$prospecto->rubro} · {$prospecto->ciudad}.");
    }

    public function update(Request $request, Prospecto $prospecto): RedirectResponse
    {
        $prospecto->update($this->validar($request, parcial: true));

        return back()->with('mensaje', "{$prospecto->nombre} actualizado.");
    }

    public function destroy(Prospecto $prospecto): RedirectResponse
    {
        $prospecto->delete();
        \Illuminate\Support\Facades\Storage::disk('local')->deleteDirectory("prospectos/{$prospecto->id}");

        return back()->with('mensaje', "{$prospecto->nombre} eliminado.");
    }

    /**
     * Pegar una planilla: ver ImportadorDeProspectos.
     */
    public function importar(Request $request, ImportadorDeProspectos $importador): RedirectResponse
    {
        $datos = $request->validate([
            'rubro' => ['required', 'string', 'max:100'],
            'ciudad' => ['nullable', 'string', 'max:100'],
            'texto' => ['required', 'string', 'max:500000'],
        ], ['texto.required' => 'Pega las filas de la planilla, con sus títulos.']);

        $r = $importador->importar($datos['texto'], trim($datos['rubro']), $datos['ciudad'] ?? null);

        if ($r['error']) {
            return back()->withErrors(['texto' => $r['error']]);
        }

        $partes = array_filter([
            $r['nuevos'] ? "{$r['nuevos']} nuevos" : null,
            $r['actualizados'] ? "{$r['actualizados']} ya estaban (se completaron sus datos)" : null,
            $r['omitidos'] ? "{$r['omitidos']} filas sin nombre o ciudad omitidas" : null,
        ]);

        return back()->with('mensaje', 'Importación lista: '.($partes ? implode(', ', $partes) : 'no había filas').'.');
    }

    /**
     * Anota un contacto. El primero saca al prospecto de "Por contactar" y,
     * si se pide, deja agendado el seguimiento.
     */
    public function contactar(Request $request, Prospecto $prospecto): RedirectResponse
    {
        $datos = $request->validate([
            'canal' => ['required', Rule::in(array_keys(Prospecto::CANALES))],
            'sales_template_id' => ['nullable', 'integer', Rule::exists('sales_templates', 'id')],
            'mensaje' => ['nullable', 'string', 'max:5000'],
            'seguimiento_en_dias' => ['nullable', 'integer', 'min:0', 'max:90'],
        ]);

        $prospecto->contactos()->create($datos);

        $cambios = [];
        if ($datos['canal'] !== 'nota') {
            $cambios['ultimo_contacto'] = now();
            if ($prospecto->estado === 'pendiente') {
                $cambios['estado'] = 'contactado';
            }
        }
        if (isset($datos['seguimiento_en_dias'])) {
            $cambios['proximo_seguimiento'] = $datos['seguimiento_en_dias'] > 0 ? now()->addDays((int) $datos['seguimiento_en_dias'])->toDateString() : null;
        }
        $prospecto->update($cambios);

        return back()->with('mensaje', $datos['canal'] === 'nota'
            ? 'Nota guardada.'
            : "Contacto con {$prospecto->nombre} registrado.".(! empty($cambios['proximo_seguimiento']) ? ' Seguimiento el '.now()->addDays((int) $datos['seguimiento_en_dias'])->format('d-m').'.' : ''));
    }

    /**
     * Ganado: pasa a Clientes con sus datos, una sola vez.
     */
    public function convertir(Prospecto $prospecto): RedirectResponse
    {
        if ($prospecto->cliente_id && Cliente::whereKey($prospecto->cliente_id)->exists()) {
            return redirect()->route('clientes.show', $prospecto->cliente_id);
        }

        $cliente = Cliente::create([
            'nombre' => $prospecto->nombre,
            'rubro' => $prospecto->rubro,
            'telefono' => $prospecto->whatsapp ? '+'.$prospecto->whatsapp : $prospecto->telefono,
            'sitio_web' => $prospecto->sitio_web,
            'ciudad' => $prospecto->ciudad,
            'estado' => 'activo',
            'notas' => trim(implode("\n", array_filter([$prospecto->direccion, $prospecto->notas]))),
        ]);

        $prospecto->update(['cliente_id' => $cliente->id, 'estado' => 'ganado', 'motivo_descarte' => null]);

        // La última cotización con monto pasa a ser su proyecto.
        $cotizacion = $prospecto->documentos()->where('tipo', 'cotizacion')->whereNotNull('monto')->first();
        if ($cotizacion) {
            $items = $cotizacion->datos['items'] ?? [];
            $cliente->proyectos()->create([
                'nombre' => $items ? mb_substr(strtok($items[0]['descripcion'], "\n"), 0, 255) : "Proyecto {$cliente->nombre}",
                'tipo' => $cotizacion->datos['tipo_proyecto'] ?? 'otro',
                'estado' => 'en_desarrollo',
                'fecha_inicio' => now()->toDateString(),
                'monto' => $cotizacion->monto,
                'cobro' => 'unico',
                'descripcion' => trim(($cotizacion->numero ? 'Cotización N° '.str_pad((string) $cotizacion->numero, 4, '0', STR_PAD_LEFT)."\n" : "Cotización: {$cotizacion->nombre}\n")
                    .implode("\n", array_map(fn ($i) => "- {$i['cantidad']} × {$i['descripcion']}", $items))),
            ]);
        }

        return redirect()->route('clientes.show', $cliente)->with('mensaje', "{$cliente->nombre} pasó de prospecto a cliente".($cotizacion ? ', con su proyecto por '.'$'.number_format($cotizacion->monto, 0, ',', '.').' + IVA.' : '.'));
    }

    /**
     * @return array<string, mixed>
     */
    private function validar(Request $request, bool $parcial = false): array
    {
        $requerido = $parcial ? 'sometimes' : 'required';

        $datos = $request->validate([
            'rubro' => [$requerido, 'string', 'max:100'],
            'ciudad' => [$requerido, 'string', 'max:100'],
            'nombre' => [$requerido, 'string', 'max:255'],
            'sector' => ['sometimes', 'nullable', 'string', 'max:255'],
            'direccion' => ['sometimes', 'nullable', 'string', 'max:255'],
            'whatsapp' => ['sometimes', 'nullable', 'string', 'max:30'],
            'telefono' => ['sometimes', 'nullable', 'string', 'max:40'],
            'sitio_web' => ['sometimes', 'nullable', 'string', 'max:255'],
            'rating' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:5'],
            'resenas' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'estado' => ['sometimes', Rule::in(array_keys(Prospecto::ESTADOS))],
            'motivo_descarte' => ['sometimes', 'nullable', Rule::in(array_keys(Prospecto::MOTIVOS_DESCARTE))],
            'proximo_seguimiento' => ['sometimes', 'nullable', 'date'],
            'notas' => ['sometimes', 'nullable', 'string', 'max:5000'],
        ]);

        // El motivo sólo vale mientras siga descartado.
        if (isset($datos['estado']) && $datos['estado'] !== 'descartado') {
            $datos['motivo_descarte'] = null;
        }

        if (array_key_exists('whatsapp', $datos) && filled($datos['whatsapp'])) {
            $numero = Prospecto::normalizarWhatsapp($datos['whatsapp']);
            if ($numero === null) {
                throw \Illuminate\Validation\ValidationException::withMessages(['whatsapp' => 'Escribe un celular chileno: +56 9 1234 5678.']);
            }
            $datos['whatsapp'] = $numero;
        }

        return $datos;
    }
}
