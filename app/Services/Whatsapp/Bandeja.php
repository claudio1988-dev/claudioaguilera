<?php

namespace App\Services\Whatsapp;

use App\Jobs\DescargarMediaWhatsapp;
use App\Models\Prospecto;
use App\Models\WhatsappConversacion;
use App\Models\WhatsappMensaje;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

/**
 * Lo que entra y sale por WhatsApp (portado de Cabañas de Catillo, sin IA).
 *
 * Entra: los avisos del webhook de Meta (mensajes nuevos, entregado, leído).
 * Sale: lo que se responde desde la bandeja, las burbujas o Prospectos.
 * Cada conversación se enlaza con el prospecto del mismo WhatsApp.
 */
class Bandeja
{
    /** Un estado no retrocede: un "entregado" que llega tarde no pisa "leído". */
    private const ORDEN_ESTADOS = ['enviando' => 0, 'enviado' => 1, 'entregado' => 2, 'leido' => 3];

    private const ESTADOS_META = ['sent' => 'enviado', 'delivered' => 'entregado', 'read' => 'leido', 'failed' => 'fallido'];

    public const NO_DISPONIBLE = '[Mensaje no disponible] WhatsApp no entregó el contenido. Revísalo en el celular.';

    public function __construct(private MetaCliente $meta) {}

    public function procesar(array $payload): void
    {
        foreach ($payload['entry'] ?? [] as $entrada) {
            foreach ($entrada['changes'] ?? [] as $cambio) {
                $valor = $cambio['value'] ?? [];

                // Un número de otra cuenta no es éste.
                $numero = $valor['metadata']['phone_number_id'] ?? null;
                if ($numero && (string) $numero !== (string) config('whatsapp.phone_number_id')) {
                    continue;
                }

                $nombres = collect($valor['contacts'] ?? [])
                    ->mapWithKeys(fn ($c) => [$c['wa_id'] ?? '' => $c['profile']['name'] ?? null]);

                foreach ($valor['messages'] ?? [] as $mensaje) {
                    $this->registrarEntrante($mensaje, $nombres[$mensaje['from'] ?? ''] ?? null);
                }

                foreach ($valor['statuses'] ?? [] as $estado) {
                    $this->registrarEstado($estado);
                }

                // Coexistencia: lo que se contestó desde la app del celular.
                foreach ($valor['message_echoes'] ?? [] as $eco) {
                    $this->registrarEco($eco);
                }
            }
        }
    }

    /** La conversación de un número, enlazada con su prospecto si hay uno. */
    public function conversacionDe(string $telefono, ?string $nombre = null): WhatsappConversacion
    {
        $telefono = preg_replace('/\D/', '', $telefono);
        $conversacion = WhatsappConversacion::firstOrCreate(['telefono' => $telefono], ['nombre' => $nombre]);

        if (! $conversacion->prospecto_id && ($prospecto = Prospecto::where('whatsapp', $telefono)->orderBy('id')->first())) {
            $conversacion->update(['prospecto_id' => $prospecto->id]);
        }

        return $conversacion;
    }

    public function registrarEntrante(array $mensaje, ?string $nombre): ?WhatsappMensaje
    {
        $wamid = $mensaje['id'] ?? null;
        $telefono = preg_replace('/\D/', '', (string) ($mensaje['from'] ?? ''));

        if (! $wamid || $telefono === '' || WhatsappMensaje::where('wamid', $wamid)->exists()) {
            return null; // Meta reintenta: el mismo mensaje no se guarda dos veces.
        }

        $cuando = isset($mensaje['timestamp']) ? now()->setTimestamp((int) $mensaje['timestamp']) : now();
        $reaccion = ($mensaje['type'] ?? null) === 'reaction';

        $conversacion = $this->conversacionDe($telefono, $nombre);
        $conversacion->fill([
            'nombre' => $nombre ?: $conversacion->nombre,
            'ultimo_entrante_en' => $cuando,
            'ultimo_mensaje_en' => $cuando,
            'no_leidos' => $conversacion->no_leidos + ($reaccion ? 0 : 1),
        ])->save();

        $guardado = $conversacion->mensajes()->create([
            'wamid' => $wamid,
            'direccion' => 'entrante',
            'autor' => 'contacto',
            'tipo' => $mensaje['type'] ?? 'text',
            'texto' => $this->textoDe($mensaje),
            'estado' => 'recibido',
        ] + $this->mediaDe($mensaje));

        if ($guardado->media_id) {
            DescargarMediaWhatsapp::dispatch($guardado->id);
        }

        if ($reaccion) {
            return $guardado;
        }

        // Un prospecto que contesta pasa a "Respondió" y queda en su historial.
        if ($conversacion->prospecto && in_array($conversacion->prospecto->estado, ['pendiente', 'contactado'], true)) {
            $conversacion->prospecto->update(['estado' => 'respondio']);
            $conversacion->prospecto->contactos()->create([
                'canal' => 'whatsapp',
                'mensaje' => 'Respondió por WhatsApp: '.Str::limit((string) $guardado->texto, 300),
            ]);
        }

        // "BAJA": no recibe más campañas, y se le confirma.
        if (Campanas::esBaja($guardado->texto)) {
            Campanas::darDeBaja($telefono, 'whatsapp');
            $this->enviar($conversacion, 'Listo, no te enviaré más mensajes de este tipo. Si en algún momento te sirve, escríbeme cuando quieras.', 'sistema');
        }

        return $guardado;
    }

    public function registrarEco(array $eco): ?WhatsappMensaje
    {
        $wamid = $eco['id'] ?? null;
        $telefono = preg_replace('/\D/', '', (string) ($eco['to'] ?? ''));

        if (! $wamid || $telefono === '' || WhatsappMensaje::where('wamid', $wamid)->exists()) {
            return null;
        }

        $cuando = isset($eco['timestamp']) ? now()->setTimestamp((int) $eco['timestamp']) : now();

        $conversacion = $this->conversacionDe($telefono);
        $conversacion->update(['ultimo_mensaje_en' => $cuando]);

        $guardado = $conversacion->mensajes()->create([
            'wamid' => $wamid,
            'direccion' => 'saliente',
            'autor' => 'telefono',
            'tipo' => $eco['type'] ?? 'text',
            'texto' => $this->textoDe($eco),
            'estado' => 'enviado',
        ] + $this->mediaDe($eco));

        if ($guardado->media_id) {
            DescargarMediaWhatsapp::dispatch($guardado->id);
        }

        return $guardado;
    }

    public function registrarEstado(array $estado): void
    {
        $nuevo = self::ESTADOS_META[$estado['status'] ?? ''] ?? null;
        $error = isset($estado['errors'][0]) ? mb_substr((string) ($estado['errors'][0]['title'] ?? $estado['errors'][0]['message'] ?? 'Meta no pudo entregarlo'), 0, 250) : null;

        if ($nuevo && isset($estado['id'])) {
            app(Campanas::class)->registrarEstado($estado['id'], $nuevo, $error);
        }

        $mensaje = WhatsappMensaje::where('wamid', $estado['id'] ?? '')->first();

        if (! $mensaje || ! $nuevo) {
            return;
        }

        if ($nuevo === 'fallido') {
            $mensaje->update(['estado' => 'fallido', 'error' => $error ?? 'Meta no pudo entregarlo']);

            return;
        }

        if ((self::ORDEN_ESTADOS[$nuevo] ?? 0) > (self::ORDEN_ESTADOS[$mensaje->estado] ?? -1)) {
            $mensaje->update(['estado' => $nuevo]);
        }
    }

    /** Envía un texto. Queda guardado aunque Meta lo rechace, con el motivo. */
    public function enviar(WhatsappConversacion $conversacion, string $texto, string $autor, ?int $usuarioId = null): WhatsappMensaje
    {
        $mensaje = $conversacion->mensajes()->create([
            'direccion' => 'saliente',
            'autor' => $autor,
            'usuario_id' => $usuarioId,
            'texto' => $texto,
            'estado' => 'enviando',
        ]);

        try {
            $mensaje->update(['wamid' => $this->meta->enviarTexto($conversacion->telefono, $texto), 'estado' => 'enviado']);
        } catch (Throwable $e) {
            Log::warning('WhatsApp: no se pudo enviar', ['conversacion' => $conversacion->id, 'error' => $e->getMessage()]);
            $mensaje->update(['estado' => 'fallido', 'error' => mb_substr($e->getMessage(), 0, 250)]);
        }

        $conversacion->update(['ultimo_mensaje_en' => now()]);

        return $mensaje->fresh();
    }

    /** Una imagen pública (por ejemplo, de una plantilla de prospección) por su URL. */
    public function enviarImagenPublica(WhatsappConversacion $conversacion, string $url, ?string $leyenda, string $autor, ?int $usuarioId = null): WhatsappMensaje
    {
        $mensaje = $conversacion->mensajes()->create([
            'direccion' => 'saliente',
            'autor' => $autor,
            'usuario_id' => $usuarioId,
            'tipo' => 'image',
            'texto' => $leyenda ?: '[Imagen]',
            'media_id' => 'enlace',
            'media_mime' => 'image/jpeg',
            'media_nombre' => basename(parse_url($url, PHP_URL_PATH) ?: 'imagen.jpg'),
            'media_ruta' => $url,
            'estado' => 'enviando',
        ]);

        try {
            $mensaje->update(['wamid' => $this->meta->enviarImagen($conversacion->telefono, $url, $leyenda), 'estado' => 'enviado']);
        } catch (Throwable $e) {
            $mensaje->update(['estado' => 'fallido', 'error' => mb_substr($e->getMessage(), 0, 250)]);
        }

        $conversacion->update(['ultimo_mensaje_en' => now()]);

        return $mensaje->fresh();
    }

    /** Una foto o un documento elegido en el panel, con el texto como leyenda. */
    public function enviarArchivo(WhatsappConversacion $conversacion, UploadedFile $archivo, ?string $leyenda, string $autor, ?int $usuarioId = null): WhatsappMensaje
    {
        $mime = strtolower(trim(explode(';', (string) $archivo->getMimeType())[0]));
        $contenido = $archivo->get();
        $nombre = $archivo->getClientOriginalName();

        // WhatsApp muestra como foto sólo JPG y PNG de hasta 5 MB: lo demás va como documento.
        $tipo = match (true) {
            str_starts_with($mime, 'audio/') => 'audio',
            in_array($mime, ['image/jpeg', 'image/png'], true) && $archivo->getSize() <= 5 * 1024 * 1024 => 'image',
            default => 'document',
        };
        $leyenda = $leyenda !== null && trim($leyenda) !== '' && $tipo !== 'audio' ? trim($leyenda) : null;

        $mensaje = $conversacion->mensajes()->create([
            'direccion' => 'saliente',
            'autor' => $autor,
            'usuario_id' => $usuarioId,
            'tipo' => $tipo,
            'texto' => $leyenda ?? ['image' => '[Imagen]', 'audio' => '[Audio]', 'document' => '[Documento] '.$nombre][$tipo],
            'media_id' => 'subiendo',
            'media_mime' => $mime,
            'media_nombre' => $nombre,
            'estado' => 'enviando',
        ]);

        $ruta = "whatsapp/{$conversacion->id}/{$mensaje->id}.".MetaCliente::extensionDe($mime);
        Storage::disk('local')->put($ruta, $contenido);
        $mensaje->update(['media_ruta' => $ruta]);

        try {
            $mediaId = $this->meta->subirMedia($contenido, $mime, $nombre);
            $mensaje->update([
                'media_id' => $mediaId,
                'wamid' => $this->meta->enviarMedia($conversacion->telefono, $tipo, $mediaId, $leyenda, $nombre),
                'estado' => 'enviado',
            ]);
        } catch (Throwable $e) {
            Log::warning('WhatsApp: no se pudo enviar un archivo', ['conversacion' => $conversacion->id, 'error' => $e->getMessage()]);
            $mensaje->update(['estado' => 'fallido', 'error' => mb_substr($e->getMessage(), 0, 250)]);
        }

        $conversacion->update(['ultimo_mensaje_en' => now()]);

        return $mensaje->fresh();
    }

    /**
     * Una plantilla aprobada por Meta: lo que se le puede mandar a quien no
     * ha escrito. Queda en la conversación con el texto ya armado.
     *
     * @param  array<int, string>  $variables
     */
    public function enviarPlantilla(WhatsappConversacion $conversacion, \App\Models\WhatsappPlantilla $plantilla, array $variables, ?string $imagenUrl, string $autor, ?int $usuarioId = null): WhatsappMensaje
    {
        $mensaje = $conversacion->mensajes()->create([
            'direccion' => 'saliente',
            'autor' => $autor,
            'usuario_id' => $usuarioId,
            'tipo' => 'template',
            'texto' => Campanas::textoDe($plantilla->cuerpo, $variables),
            'media_id' => $imagenUrl ? 'enlace' : null,
            'media_mime' => $imagenUrl ? 'image/jpeg' : null,
            'media_ruta' => $imagenUrl,
            'estado' => 'enviando',
        ]);

        try {
            $mensaje->update([
                'wamid' => $this->meta->enviarPlantilla($conversacion->telefono, $plantilla->nombre, $plantilla->idioma, $variables, $imagenUrl),
                'estado' => 'enviado',
            ]);
        } catch (Throwable $e) {
            $mensaje->update(['estado' => 'fallido', 'error' => mb_substr($e->getMessage(), 0, 250)]);
        }

        $conversacion->update(['ultimo_mensaje_en' => now()]);

        return $mensaje->fresh();
    }

    /** Al abrir la conversación: deja de contar como no leída y le llega el "leído" al contacto. */
    public function marcarLeida(WhatsappConversacion $conversacion): void
    {
        if ($conversacion->no_leidos === 0) {
            return;
        }

        $conversacion->update(['no_leidos' => 0]);

        $ultimo = $conversacion->mensajes()->where('direccion', 'entrante')->latest('id')->value('wamid');

        if ($ultimo) {
            try {
                $this->meta->marcarLeido($ultimo);
            } catch (Throwable) {
                // Es sólo el aviso de "leído".
            }
        }
    }

    /** Una firma que cambia con cualquier novedad: la pantalla recarga sólo cuando cambia. */
    public static function firma(): string
    {
        return md5(implode('|', [
            WhatsappMensaje::max('id'),
            WhatsappMensaje::max('updated_at'),
            WhatsappConversacion::max('updated_at'),
            DB::table('whatsapp_conversaciones')->sum('no_leidos'),
        ]));
    }

    private function mediaDe(array $mensaje): array
    {
        $tipo = $mensaje['type'] ?? 'text';
        $media = in_array($tipo, ['image', 'document', 'audio', 'video', 'sticker'], true) ? ($mensaje[$tipo] ?? []) : [];

        if (empty($media['id'])) {
            return [];
        }

        return [
            'media_id' => (string) $media['id'],
            'media_mime' => isset($media['mime_type']) ? mb_substr((string) $media['mime_type'], 0, 100) : null,
            'media_nombre' => isset($media['filename']) ? mb_substr((string) $media['filename'], 0, 250) : null,
        ];
    }

    private function textoDeReaccion(array $reaccion): string
    {
        $original = isset($reaccion['message_id'])
            ? WhatsappMensaje::where('wamid', $reaccion['message_id'])->value('texto')
            : null;
        $a = $original ? ' a «'.Str::limit(trim(preg_replace('/\s+/', ' ', $original)), 60).'»' : '';
        $emoji = trim((string) ($reaccion['emoji'] ?? ''));

        return $emoji === '' ? 'Quitó su reacción'.$a : 'Reaccionó con '.$emoji.$a;
    }

    private function textoDe(array $mensaje): string
    {
        $tipo = $mensaje['type'] ?? 'text';

        return match ($tipo) {
            'text' => (string) ($mensaje['text']['body'] ?? ''),
            'button' => (string) ($mensaje['button']['text'] ?? ''),
            'interactive' => (string) ($mensaje['interactive']['button_reply']['title'] ?? $mensaje['interactive']['list_reply']['title'] ?? ''),
            'image' => '[Imagen]'.(isset($mensaje['image']['caption']) ? ' '.$mensaje['image']['caption'] : ''),
            'document' => '[Documento]'.(isset($mensaje['document']['filename']) ? ' '.$mensaje['document']['filename'] : ''),
            'audio' => '[Audio]',
            'video' => '[Video]',
            'sticker' => '[Sticker]',
            'location' => trim('[Ubicación] '.implode(' · ', array_filter([
                $mensaje['location']['name'] ?? null,
                $mensaje['location']['address'] ?? null,
                isset($mensaje['location']['latitude'], $mensaje['location']['longitude'])
                    ? 'https://www.google.com/maps/search/?api=1&query='.$mensaje['location']['latitude'].','.$mensaje['location']['longitude']
                    : null,
            ]))),
            'reaction' => $this->textoDeReaccion($mensaje['reaction'] ?? []),
            'unsupported' => self::NO_DISPONIBLE,
            'contacts' => '[Contacto]',
            default => '['.$tipo.']',
        };
    }
}
