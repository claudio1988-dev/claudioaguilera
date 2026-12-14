<?php

namespace App\Jobs;

use App\Models\WhatsappMensaje;
use App\Services\Whatsapp\MediaDemasiadoGrande;
use App\Services\Whatsapp\MetaCliente;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Support\Facades\Storage;
use Throwable;

/**
 * Baja de Meta la foto, el audio o el documento de un mensaje al disco
 * privado: el enlace de Meta dura minutos. Sin worker (QUEUE_CONNECTION=sync)
 * corre en el momento, después de contestarle a Meta.
 */
class DescargarMediaWhatsapp implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable;

    public int $tries = 3;

    public int $timeout = 60;

    public function __construct(public int $mensajeId) {}

    public function handle(MetaCliente $meta): void
    {
        $mensaje = WhatsappMensaje::find($this->mensajeId);

        if (! $mensaje || ! $mensaje->media_id || $mensaje->media_ruta) {
            return;
        }

        try {
            $archivo = $meta->descargarMedia($mensaje->media_id);
        } catch (MediaDemasiadoGrande $e) {
            $mensaje->update(['error' => $e->getMessage()]);

            return;
        } catch (Throwable $e) {
            report($e);
            $mensaje->update(['error' => 'No se pudo bajar el archivo de WhatsApp.']);

            return;
        }

        $ruta = "whatsapp/{$mensaje->conversacion_id}/{$mensaje->id}.".MetaCliente::extensionDe($archivo['mime']);
        Storage::disk('local')->put($ruta, $archivo['contenido']);

        $mensaje->update(['media_ruta' => $ruta, 'media_mime' => $archivo['mime']]);
    }
}
