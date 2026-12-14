<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WhatsappMensaje extends Model
{
    protected $table = 'whatsapp_mensajes';

    protected $guarded = [];

    public function conversacion(): BelongsTo
    {
        return $this->belongsTo(WhatsappConversacion::class, 'conversacion_id');
    }

    /** Lo que ve el panel. */
    public function paraElPanel(): array
    {
        return [
            'id' => $this->id,
            'direccion' => $this->direccion,
            'autor' => $this->autor,
            'texto' => $this->texto,
            'tipo' => $this->tipo,
            'estado' => $this->estado,
            'error' => $this->error,
            'cuando' => $this->created_at?->toIso8601String(),
            'media' => $this->media_id ? [
                // Una imagen de plantilla se ve desde su URL pública.
                'url' => $this->media_id === 'enlace' ? $this->media_ruta : ($this->media_ruta ? '/whatsapp/media/'.$this->id : null),
                'mime' => $this->media_mime,
                'nombre' => $this->media_nombre,
            ] : null,
        ];
    }
}
