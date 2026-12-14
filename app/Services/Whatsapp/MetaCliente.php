<?php

namespace App\Services\Whatsapp;

use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * La API de WhatsApp de Meta (Cloud API). Tomado de Cabañas de Catillo, que a
 * su vez viene de LunaSuite.
 */
class MetaCliente
{
    /** Archivos de más de esto no se bajan (WhatsApp permite documentos de hasta 100 MB). */
    public const MEDIA_MAXIMO_BYTES = 16 * 1024 * 1024;

    /** @throws RuntimeException con el mensaje de Meta si lo rechaza */
    public function enviarTexto(string $telefono, string $texto): string
    {
        return $this->wamid($this->post('messages', [
            'messaging_product' => 'whatsapp',
            'recipient_type' => 'individual',
            'to' => $telefono,
            'type' => 'text',
            'text' => ['preview_url' => true, 'body' => $texto],
        ]));
    }

    /** Una foto por su URL pública (Meta la descarga: JPG o PNG, hasta 5 MB). */
    public function enviarImagen(string $telefono, string $url, ?string $leyenda = null): string
    {
        return $this->wamid($this->post('messages', [
            'messaging_product' => 'whatsapp',
            'recipient_type' => 'individual',
            'to' => $telefono,
            'type' => 'image',
            'image' => array_filter(['link' => $url, 'caption' => $leyenda]),
        ]));
    }

    /** Sube un archivo a Meta y devuelve su id, para mandarlo con enviarMedia. */
    public function subirMedia(string $contenido, string $mime, string $nombre): string
    {
        $respuesta = Http::withToken((string) config('whatsapp.token'))
            ->acceptJson()
            ->timeout(60)
            ->attach('file', $contenido, $nombre, ['Content-Type' => $mime])
            ->post(config('whatsapp.graph_url').'/'.config('whatsapp.phone_number_id').'/media', [
                'messaging_product' => 'whatsapp',
                'type' => $mime,
            ]);

        if ($respuesta->failed() || ! $respuesta->json('id')) {
            $error = $respuesta->json('error');
            throw new RuntimeException('Meta no aceptó el archivo: '.($error['error_data']['details'] ?? $error['message'] ?? 'error '.$respuesta->status()));
        }

        return (string) $respuesta->json('id');
    }

    /** Envía un archivo ya subido: image, document o audio. */
    public function enviarMedia(string $telefono, string $tipo, string $mediaId, ?string $leyenda = null, ?string $nombre = null): string
    {
        $media = ['id' => $mediaId];
        if ($tipo !== 'audio' && $leyenda) {
            $media['caption'] = $leyenda;
        }
        if ($tipo === 'document' && $nombre) {
            $media['filename'] = $nombre;
        }

        return $this->wamid($this->post('messages', [
            'messaging_product' => 'whatsapp',
            'recipient_type' => 'individual',
            'to' => $telefono,
            'type' => $tipo,
            $tipo => $media,
        ]));
    }

    /**
     * Envía una plantilla aprobada: lo único que Meta deja mandar a quien no
     * ha escrito en las últimas 24 horas. Las variables van en orden ({{1}}
     * primero). Si la plantilla tiene una imagen de encabezado, va su URL.
     *
     * @param  array<int, string>  $variables
     */
    public function enviarPlantilla(string $telefono, string $nombre, string $idioma, array $variables = [], ?string $imagenUrl = null): string
    {
        $plantilla = ['name' => $nombre, 'language' => ['code' => $idioma]];
        $componentes = [];

        if ($imagenUrl) {
            $componentes[] = ['type' => 'header', 'parameters' => [['type' => 'image', 'image' => ['link' => $imagenUrl]]]];
        }

        if ($variables !== []) {
            $componentes[] = [
                'type' => 'body',
                'parameters' => array_map(fn ($v) => ['type' => 'text', 'text' => mb_substr((string) $v, 0, 200)], array_values($variables)),
            ];
        }

        if ($componentes !== []) {
            $plantilla['components'] = $componentes;
        }

        return $this->wamid($this->post('messages', [
            'messaging_product' => 'whatsapp',
            'recipient_type' => 'individual',
            'to' => $telefono,
            'type' => 'template',
            'template' => $plantilla,
        ]));
    }

    /**
     * Las plantillas de la cuenta de WhatsApp Business, con su estado.
     *
     * @return array<int, array<string, mixed>>
     */
    public function listarPlantillas(): array
    {
        $url = config('whatsapp.graph_url').'/'.config('whatsapp.waba_id').'/message_templates';
        $plantillas = [];
        $parametros = ['fields' => 'name,language,status,category,components', 'limit' => 100];

        for ($pagina = 0; $pagina < 10; $pagina++) {
            $respuesta = Http::withToken((string) config('whatsapp.token'))->acceptJson()->timeout(20)->get($url, $parametros);

            if ($respuesta->failed()) {
                throw new RuntimeException('Meta no entregó las plantillas: '.($respuesta->json('error.message') ?? $respuesta->status()));
            }

            array_push($plantillas, ...($respuesta->json('data') ?? []));

            $despues = $respuesta->json('paging.cursors.after');
            if (! $despues || ! $respuesta->json('paging.next')) {
                break;
            }
            $parametros['after'] = $despues;
        }

        return $plantillas;
    }

    /**
     * Los datos del número: sirve para comprobar que el token y el id son
     * correctos antes de guardarlos.
     *
     * @return array{numero: ?string, nombre: ?string, calidad: ?string}
     */
    public function datosDelNumero(?string $token = null, ?string $phoneId = null): array
    {
        $respuesta = Http::withToken((string) ($token ?? config('whatsapp.token')))
            ->acceptJson()
            ->timeout(20)
            ->get(config('whatsapp.graph_url').'/'.rawurlencode((string) ($phoneId ?? config('whatsapp.phone_number_id'))), [
                'fields' => 'display_phone_number,verified_name,quality_rating',
            ]);

        if ($respuesta->failed()) {
            throw new RuntimeException((string) ($respuesta->json('error.message') ?? 'Meta respondió '.$respuesta->status()));
        }

        return [
            'numero' => $respuesta->json('display_phone_number'),
            'nombre' => $respuesta->json('verified_name'),
            'calidad' => $respuesta->json('quality_rating'),
        ];
    }

    /** Marca un mensaje recibido como leído: el contacto ve los tics azules. */
    public function marcarLeido(string $wamid): void
    {
        $this->post('messages', [
            'messaging_product' => 'whatsapp',
            'status' => 'read',
            'message_id' => $wamid,
        ]);
    }

    /**
     * Baja un archivo recibido: Meta entrega una URL temporal y el archivo se
     * pide a esa URL con el mismo token.
     *
     * @return array{contenido: string, mime: string}
     */
    public function descargarMedia(string $mediaId): array
    {
        $info = Http::withToken((string) config('whatsapp.token'))
            ->acceptJson()
            ->timeout(20)
            ->get(config('whatsapp.graph_url').'/'.rawurlencode($mediaId));

        if ($info->failed() || ! $info->json('url')) {
            throw new RuntimeException('Meta no entregó el archivo '.$mediaId.': '.($info->json('error.message') ?? $info->status()));
        }

        if ((int) $info->json('file_size') > self::MEDIA_MAXIMO_BYTES) {
            throw new MediaDemasiadoGrande('Archivo de más de '.(self::MEDIA_MAXIMO_BYTES / 1024 / 1024).' MB: verlo en el teléfono.');
        }

        $archivo = Http::withToken((string) config('whatsapp.token'))->timeout(40)->get($info->json('url'));

        if ($archivo->failed()) {
            throw new RuntimeException('No se pudo bajar el archivo '.$mediaId.' ('.$archivo->status().').');
        }

        return ['contenido' => $archivo->body(), 'mime' => (string) ($info->json('mime_type') ?: $archivo->header('Content-Type'))];
    }

    public static function extensionDe(string $mime): string
    {
        $mime = strtolower(trim(explode(';', $mime)[0]));

        return [
            'image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif',
            'application/pdf' => 'pdf', 'audio/ogg' => 'ogg', 'audio/mpeg' => 'mp3', 'audio/mp4' => 'm4a',
            'audio/aac' => 'aac', 'audio/amr' => 'amr', 'video/mp4' => 'mp4', 'video/3gpp' => '3gp',
            'application/msword' => 'doc', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => 'docx',
            'application/vnd.ms-excel' => 'xls', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' => 'xlsx',
            'text/plain' => 'txt',
        ][$mime] ?? 'bin';
    }

    /** El aviso del webhook viene firmado con el app secret. Sin secret no se acepta nada. */
    public static function firmaValida(string $cuerpo, ?string $firma): bool
    {
        $secreto = (string) config('whatsapp.app_secret');

        if ($secreto === '' || ! $firma) {
            return false;
        }

        return hash_equals('sha256='.hash_hmac('sha256', $cuerpo, $secreto), $firma);
    }

    private function wamid(array $respuesta): string
    {
        $wamid = $respuesta['messages'][0]['id'] ?? null;

        if (! $wamid) {
            throw new RuntimeException('Meta no devolvió el id del mensaje.');
        }

        return $wamid;
    }

    private function post(string $ruta, array $datos): array
    {
        if (blank(config('whatsapp.token')) || blank(config('whatsapp.phone_number_id'))) {
            throw new RuntimeException('WhatsApp no está conectado: carga los accesos en WhatsApp → Conexión.');
        }

        $respuesta = Http::withToken((string) config('whatsapp.token'))
            ->acceptJson()
            ->timeout(20)
            ->post(config('whatsapp.graph_url').'/'.config('whatsapp.phone_number_id').'/'.$ruta, $datos);

        if ($respuesta->failed()) {
            $error = $respuesta->json('error');
            $mensaje = $error['error_data']['details'] ?? $error['message'] ?? 'Error '.$respuesta->status();

            // 131047: pasaron más de 24 horas desde el último mensaje del contacto.
            if (($error['code'] ?? null) === 131047) {
                $mensaje = 'Pasaron más de 24 horas desde el último mensaje del contacto: Meta sólo deja enviar plantillas aprobadas.';
            }

            throw new RuntimeException($mensaje);
        }

        return $respuesta->json() ?? [];
    }
}
