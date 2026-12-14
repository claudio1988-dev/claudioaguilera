<?php

namespace App\Http\Controllers\Whatsapp;

use App\Http\Controllers\Controller;
use App\Models\Prospecto;
use App\Models\SalesTemplate;
use App\Models\WhatsappCampana;
use App\Models\WhatsappPlantilla;
use App\Services\Whatsapp\Campanas;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

/** WhatsApp → Campañas: una plantilla de Meta a un segmento de prospectos. */
class CampanasController extends Controller
{
    public function __construct(private Campanas $campanas) {}

    public function index(): Response
    {
        return Inertia::render('whatsapp/campanas', [
            'campanas' => WhatsappCampana::with('plantilla:id,nombre')->latest('id')->limit(50)->get()
                ->map(fn (WhatsappCampana $c) => [
                    'id' => $c->id,
                    'nombre' => $c->nombre,
                    'plantilla' => $c->plantilla?->nombre,
                    'estado' => $c->estado,
                    'filtros' => $c->filtros,
                    'destinatarios' => $c->destinatarios,
                    'costo' => (float) $c->costo_estimado_usd,
                    'creada' => $c->created_at?->toIso8601String(),
                    'resultados' => $c->estado === 'borrador' ? null : $this->campanas->resultados($c),
                ]),
            'plantillas' => WhatsappPlantilla::where('estado', 'APPROVED')->orderBy('nombre')->get()->map->paraElPanel(),
            'segmentos' => Prospecto::whereNotNull('whatsapp')->selectRaw('rubro, ciudad, count(*) n')->groupBy('rubro', 'ciudad')->orderBy('rubro')->orderBy('ciudad')->get(),
            'estados' => Prospecto::ESTADOS,
            'tiposVariable' => Campanas::VARIABLES,
            'imagenes' => $this->imagenes(),
            'precio' => (float) config('whatsapp.campanas.precio_mensaje_usd'),
            'porMinuto' => (int) config('whatsapp.campanas.por_minuto'),
        ]);
    }

    public function previsualizar(Request $request): JsonResponse
    {
        return response()->json($this->campanas->previsualizar($this->filtros($request)));
    }

    public function store(Request $request): RedirectResponse
    {
        $datos = $request->validate([
            'nombre' => ['required', 'string', 'max:120'],
            'plantilla_id' => ['required', 'integer', 'exists:whatsapp_plantillas,id'],
            'variables' => ['nullable', 'array', 'max:10'],
            'variables.*.tipo' => ['required', Rule::in(array_keys(Campanas::VARIABLES))],
            'variables.*.valor' => ['nullable', 'string', 'max:200'],
            'imagen_url' => ['nullable', 'string', 'max:500'],
        ], ['nombre.required' => 'Ponle un nombre a la campaña.']);

        $datos['filtros'] = $this->filtros($request);
        $datos['imagen_url'] = BandejaController::urlPublica($datos['imagen_url'] ?? null);

        try {
            $campana = $this->campanas->crear($datos, $request->user());
        } catch (RuntimeException $e) {
            return back()->withErrors(['plantilla_id' => $e->getMessage()]);
        }

        return redirect("/whatsapp/campanas/{$campana->id}")->with('mensaje', 'Campaña creada en borrador: revisa y apruébala para enviarla.');
    }

    public function show(WhatsappCampana $campana): Response
    {
        $campana->load('plantilla');

        return Inertia::render('whatsapp/campana', [
            'campana' => [
                'id' => $campana->id,
                'nombre' => $campana->nombre,
                'estado' => $campana->estado,
                'filtros' => $campana->filtros,
                'motivo_pausa' => $campana->motivo_pausa,
                'imagen_url' => $campana->imagen_url,
                'destinatarios' => $campana->destinatarios,
                'costo' => (float) $campana->costo_estimado_usd,
                'aprobada_en' => $campana->aprobada_en?->toIso8601String(),
                'terminada_en' => $campana->terminada_en?->toIso8601String(),
                'plantilla' => $campana->plantilla?->paraElPanel(),
                'ejemplo' => Campanas::textoDe($campana->plantilla?->cuerpo, Campanas::variablesPara($campana->variables ?? [], null, 'Óptica Ejemplo', 'San Fernando')),
            ],
            'previa' => $campana->estado === 'borrador' ? $this->campanas->previsualizar($campana->filtros) : null,
            'resultados' => $campana->estado === 'borrador' ? null : $this->campanas->resultados($campana),
            'envios' => $campana->envios()->orderBy('id')->limit(500)->get(['id', 'prospecto_id', 'nombre', 'ciudad', 'telefono', 'estado', 'error', 'enviado_en', 'conversacion_id']),
        ]);
    }

    public function aprobar(WhatsappCampana $campana): RedirectResponse
    {
        try {
            $this->campanas->aprobar($campana);
        } catch (RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }

        // El primer lote sale al tiro, después de responder; el resto, uno por minuto.
        app()->terminating(fn () => $this->campanas->enviarLote($campana->fresh('plantilla')));

        return back()->with('mensaje', 'Campaña aprobada: el envío empezó y sigue de a '.config('whatsapp.campanas.por_minuto').' por minuto.');
    }

    public function estado(Request $request, WhatsappCampana $campana): RedirectResponse
    {
        $accion = $request->validate(['accion' => ['required', Rule::in(['pausar', 'reanudar', 'cancelar'])]])['accion'];

        $permitido = ['pausar' => ['enviando'], 'reanudar' => ['pausada'], 'cancelar' => ['borrador', 'enviando', 'pausada']][$accion];
        if (! in_array($campana->estado, $permitido, true)) {
            return back()->with('error', 'La campaña no se puede '.$accion.' en su estado actual.');
        }

        $campana->update(match ($accion) {
            'pausar' => ['estado' => 'pausada', 'motivo_pausa' => 'Pausada a mano.'],
            'reanudar' => ['estado' => 'enviando', 'motivo_pausa' => null],
            'cancelar' => ['estado' => 'cancelada'],
        });

        return back()->with('mensaje', ['pausar' => 'Campaña pausada.', 'reanudar' => 'Campaña reanudada.', 'cancelar' => 'Campaña cancelada: no se envía nada más.'][$accion]);
    }

    /** @return array{rubro: ?string, ciudad: ?string, estados: array<int, string>} */
    private function filtros(Request $request): array
    {
        $f = $request->validate([
            'filtros.rubro' => ['nullable', 'string', 'max:100'],
            'filtros.ciudad' => ['nullable', 'string', 'max:100'],
            'filtros.estados' => ['nullable', 'array'],
            'filtros.estados.*' => [Rule::in(array_keys(Prospecto::ESTADOS))],
        ])['filtros'] ?? [];

        return [
            'rubro' => $f['rubro'] ?? null,
            'ciudad' => $f['ciudad'] ?? null,
            'estados' => array_values($f['estados'] ?? []),
        ];
    }

    /** Las imágenes subidas a las plantillas de prospección, para el encabezado. */
    private function imagenes(): array
    {
        return SalesTemplate::with('imagenes')->get()
            ->flatMap(fn ($t) => $t->imagenes->map(fn ($i) => ['url' => $i->url, 'titulo' => $t->industry.' · '.$t->channel]))
            ->values()->all();
    }
}
