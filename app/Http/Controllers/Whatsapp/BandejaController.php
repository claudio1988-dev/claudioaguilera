<?php

namespace App\Http\Controllers\Whatsapp;

use App\Http\Controllers\Controller;
use App\Models\Prospecto;
use App\Models\SalesTemplate;
use App\Models\WhatsappConversacion;
use App\Models\WhatsappMensaje;
use App\Models\WhatsappPlantilla;
use App\Services\Whatsapp\Bandeja;
use App\Services\Whatsapp\Campanas;
use App\Services\Whatsapp\Conexion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * La bandeja de WhatsApp. La pantalla y las burbujas flotantes usan las
 * mismas respuestas JSON: la lista, una conversación, enviar.
 */
class BandejaController extends Controller
{
    public function __construct(private Bandeja $bandeja) {}

    public function index(Conexion $conexion): Response
    {
        return Inertia::render('whatsapp/index', [
            'conectado' => $conexion->conectado(),
        ]);
    }

    /** La lista de conversaciones, con la firma para saber cuándo cambia. */
    public function conversaciones(Request $request): JsonResponse
    {
        $buscar = trim((string) $request->input('buscar'));

        $ultimo = fn (string $columna) => WhatsappMensaje::select($columna)
            ->whereColumn('conversacion_id', 'whatsapp_conversaciones.id')
            ->latest('id')
            ->limit(1);

        $lista = WhatsappConversacion::query()
            ->with('prospecto:id,nombre,ciudad,rubro,estado')
            ->select('whatsapp_conversaciones.*')
            ->addSelect([
                'ultimo_texto' => $ultimo('texto'),
                'ultimo_direccion' => $ultimo('direccion'),
                'ultimo_estado' => $ultimo('estado'),
            ])
            ->when($buscar !== '', fn ($q) => $q->where(fn ($w) => $w
                ->when(preg_replace('/\D/', '', $buscar) !== '', fn ($x) => $x->orWhere('telefono', 'like', '%'.preg_replace('/\D/', '', $buscar).'%'))
                ->orWhere('nombre', 'like', "%{$buscar}%")
                ->orWhereHas('prospecto', fn ($p) => $p->where('nombre', 'like', "%{$buscar}%"))))
            // Una conversación abierta y nunca usada no aparece.
            ->whereNotNull('ultimo_mensaje_en')
            ->orderByDesc('ultimo_mensaje_en')
            ->limit(150)
            ->get()
            ->map(fn (WhatsappConversacion $c) => $this->resumen($c));

        return response()->json(['firma' => Bandeja::firma(), 'conversaciones' => $lista]);
    }

    /**
     * Lo mínimo que piden las burbujas cada pocos segundos: la firma y las
     * conversaciones con mensajes sin leer.
     */
    public function novedades(Conexion $conexion): JsonResponse
    {
        if (! $conexion->conectado()) {
            return response()->json(['conectado' => false, 'firma' => null, 'sin_leer' => []]);
        }

        return response()->json([
            'conectado' => true,
            'firma' => Bandeja::firma(),
            'sin_leer' => WhatsappConversacion::with('prospecto:id,nombre,ciudad,rubro,estado')
                ->where('no_leidos', '>', 0)
                ->orderByDesc('ultimo_mensaje_en')
                ->limit(8)
                ->get()
                ->map(fn (WhatsappConversacion $c) => $this->resumen($c)),
        ]);
    }

    /** Una conversación: sus mensajes y lo que se le puede mandar. La marca leída. */
    public function mostrar(WhatsappConversacion $conversacion): JsonResponse
    {
        $this->bandeja->marcarLeida($conversacion);

        return response()->json($this->detalle($conversacion->fresh('prospecto')));
    }

    /** Abre (o crea) la conversación de un número o de un prospecto: para la burbuja. */
    public function iniciar(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'prospecto_id' => ['nullable', 'integer', 'exists:prospectos,id'],
            'telefono' => ['nullable', 'string', 'max:20'],
        ]);

        $prospecto = isset($datos['prospecto_id']) ? Prospecto::find($datos['prospecto_id']) : null;
        $telefono = $prospecto?->whatsapp ?? Prospecto::normalizarWhatsapp($datos['telefono'] ?? '');

        if (! $telefono) {
            return response()->json(['message' => 'Ese número no es un celular de WhatsApp válido.'], 422);
        }

        $conversacion = $this->bandeja->conversacionDe($telefono, $prospecto?->nombre);

        if ($prospecto && ! $conversacion->prospecto_id) {
            $conversacion->update(['prospecto_id' => $prospecto->id]);
        }

        return response()->json($this->detalle($conversacion->fresh('prospecto')));
    }

    /**
     * Lo que necesita Prospectos → Contactar para enviar por la API, sin
     * crear la conversación: si está dentro de las 24 horas y las plantillas.
     */
    public function paraProspecto(Prospecto $prospecto): JsonResponse
    {
        $conversacion = $prospecto->whatsapp ? WhatsappConversacion::where('telefono', $prospecto->whatsapp)->first() : null;

        return response()->json([
            'conversacion_id' => $conversacion?->id,
            'ventana_abierta' => (bool) $conversacion?->ventanaAbierta(),
            'plantillas_meta' => WhatsappPlantilla::where('estado', 'APPROVED')->orderBy('nombre')->get()->map->paraElPanel(),
        ]);
    }

    public function enviar(Request $request, WhatsappConversacion $conversacion): JsonResponse
    {
        $datos = $request->validate(['texto' => ['required', 'string', 'max:4000']], ['texto.required' => 'Escribe el mensaje.']);

        if (! $conversacion->ventanaAbierta()) {
            return response()->json(['message' => 'Pasaron más de 24 horas desde su último mensaje (o nunca ha escrito): WhatsApp sólo deja enviarle una plantilla aprobada.'], 422);
        }

        $mensaje = $this->bandeja->enviar($conversacion, trim($datos['texto']), 'persona', $request->user()->id);

        return $this->respuestaDeEnvio($conversacion, $mensaje);
    }

    public function archivo(Request $request, WhatsappConversacion $conversacion): JsonResponse
    {
        $datos = $request->validate([
            'archivo' => ['required', 'file', 'max:16384', 'mimes:jpg,jpeg,png,webp,pdf,doc,docx,xls,xlsx,ppt,pptx,txt'],
            'texto' => ['nullable', 'string', 'max:1000'],
        ], [
            'archivo.max' => 'El archivo pesa más de 16 MB: WhatsApp no lo acepta.',
            'archivo.mimes' => 'Sirven fotos JPG o PNG, PDF, Word, Excel, PowerPoint y texto.',
        ]);

        if (! $conversacion->ventanaAbierta()) {
            return response()->json(['message' => 'Fuera de las 24 horas WhatsApp sólo deja enviar una plantilla aprobada.'], 422);
        }

        $mensaje = $this->bandeja->enviarArchivo($conversacion, $datos['archivo'], $datos['texto'] ?? null, 'persona', $request->user()->id);

        return $this->respuestaDeEnvio($conversacion, $mensaje);
    }

    /** Una plantilla aprobada por Meta: sirve aunque el contacto nunca haya escrito. */
    public function plantilla(Request $request, WhatsappConversacion $conversacion): JsonResponse
    {
        $datos = $request->validate([
            'plantilla_id' => ['required', 'integer'],
            'variables' => ['nullable', 'array', 'max:10'],
            'variables.*' => ['nullable', 'string', 'max:200'],
            'imagen_url' => ['nullable', 'string', 'max:500'],
        ]);

        $plantilla = WhatsappPlantilla::where('estado', 'APPROVED')->find($datos['plantilla_id']);
        if (! $plantilla) {
            return response()->json(['message' => 'Esa plantilla no está aprobada por Meta.'], 422);
        }
        if ($plantilla->encabezado === 'IMAGE' && blank($datos['imagen_url'] ?? null)) {
            return response()->json(['message' => 'Esta plantilla lleva una imagen: elige una.'], 422);
        }

        $variables = array_map(fn ($v) => trim((string) $v) ?: '-', array_slice(array_values($datos['variables'] ?? []), 0, $plantilla->variables));
        $variables = array_pad($variables, $plantilla->variables, '-');

        $mensaje = $this->bandeja->enviarPlantilla($conversacion, $plantilla, $variables, $this->urlPublica($datos['imagen_url'] ?? null), 'persona', $request->user()->id);

        // Desde Prospectos → Contactar el contacto lo anota esa pantalla (anotar=false).
        if ($mensaje->estado !== 'fallido' && $conversacion->prospecto && $request->boolean('anotar', true)) {
            Campanas::anotarEnElProspecto($conversacion->prospecto, 'Plantilla de WhatsApp "'.$plantilla->nombre.'": '.$mensaje->texto);
        }

        return $this->respuestaDeEnvio($conversacion, $mensaje);
    }

    /** Una imagen ya publicada en el sitio (las de las plantillas de prospección). */
    public function imagenPublica(Request $request, WhatsappConversacion $conversacion): JsonResponse
    {
        $datos = $request->validate([
            'url' => ['required', 'string', 'max:500', 'starts_with:/storage/'],
            'texto' => ['nullable', 'string', 'max:1000'],
        ]);

        if (! $conversacion->ventanaAbierta()) {
            return response()->json(['message' => 'Fuera de las 24 horas WhatsApp sólo deja enviar una plantilla aprobada.'], 422);
        }

        $mensaje = $this->bandeja->enviarImagenPublica($conversacion, self::urlPublica($datos['url']), $datos['texto'] ?? null, 'persona', $request->user()->id);

        return $this->respuestaDeEnvio($conversacion, $mensaje);
    }

    /** La foto o el documento de un mensaje, desde el disco privado. */
    public function media(WhatsappMensaje $mensaje): StreamedResponse
    {
        abort_unless($mensaje->media_ruta && $mensaje->media_id !== 'enlace' && Storage::disk('local')->exists($mensaje->media_ruta), 404);

        $mime = (string) ($mensaje->media_mime ?: 'application/octet-stream');
        $enLinea = preg_match('#^(image|audio|video)/|^application/pdf#', $mime) === 1;

        return Storage::disk('local')->response($mensaje->media_ruta, $mensaje->media_nombre ?: basename($mensaje->media_ruta), [
            'Content-Type' => $mime,
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, max-age=3600',
        ], $enLinea ? 'inline' : 'attachment');
    }

    /** Una URL relativa del sitio (/storage/...) pasa a la pública, que es la que Meta descarga. */
    public static function urlPublica(?string $url): ?string
    {
        if (blank($url)) {
            return null;
        }

        return str_starts_with($url, '/') ? rtrim((string) config('whatsapp.url_publica'), '/').$url : $url;
    }

    private function respuestaDeEnvio(WhatsappConversacion $conversacion, WhatsappMensaje $mensaje): JsonResponse
    {
        if ($mensaje->estado === 'fallido') {
            return response()->json(['message' => 'WhatsApp no lo aceptó: '.$mensaje->error] + $this->detalle($conversacion->fresh('prospecto')), 422);
        }

        return response()->json($this->detalle($conversacion->fresh('prospecto')));
    }

    private function resumen(WhatsappConversacion $c): array
    {
        return [
            'id' => $c->id,
            'titulo' => $c->titulo(),
            'nombre_perfil' => $c->nombre,
            'telefono' => $c->telefono,
            'no_leidos' => $c->no_leidos,
            'prospecto' => $c->prospecto ? ['id' => $c->prospecto->id, 'ciudad' => $c->prospecto->ciudad, 'rubro' => $c->prospecto->rubro, 'estado' => $c->prospecto->estado] : null,
            'ultimo' => isset($c->ultimo_texto) || isset($c->ultimo_direccion) ? ['texto' => $c->ultimo_texto, 'direccion' => $c->ultimo_direccion, 'estado' => $c->ultimo_estado] : null,
            'cuando' => $c->ultimo_mensaje_en?->toIso8601String(),
            'ventana_abierta' => $c->ventanaAbierta(),
        ];
    }

    private function detalle(WhatsappConversacion $c): array
    {
        $mensajes = $c->mensajes()->latest('id')->limit(200)->get()->reverse()->values()
            ->map(fn (WhatsappMensaje $m) => $m->paraElPanel());

        $rubro = $c->prospecto?->rubro;

        return [
            'conversacion' => $this->resumen($c) + [
                'ventana_cierra' => $c->ventanaCierra(),
                'prospecto' => $c->prospecto ? [
                    'id' => $c->prospecto->id,
                    'nombre' => $c->prospecto->nombre,
                    'ciudad' => $c->prospecto->ciudad,
                    'rubro' => $c->prospecto->rubro,
                    'estado' => $c->prospecto->estado,
                    'sitio_web' => $c->prospecto->sitio_web,
                ] : null,
            ],
            'mensajes' => $mensajes,
            // Para escribirle: las plantillas de Meta y los textos e imágenes de prospección del rubro.
            'plantillas_meta' => WhatsappPlantilla::where('estado', 'APPROVED')->orderBy('nombre')->get()->map->paraElPanel(),
            'textos' => SalesTemplate::with('imagenes')
                ->when($rubro, fn ($q) => $q->orderByRaw('industry = ? desc', [$rubro]))
                ->orderBy('industry')->orderBy('channel')
                ->get(['id', 'industry', 'channel', 'content'])
                ->map(fn ($t) => ['id' => $t->id, 'titulo' => $t->industry.' · '.$t->channel, 'contenido' => $t->content, 'imagenes' => $t->imagenes->pluck('url')]),
            'firma' => Bandeja::firma(),
        ];
    }
}
