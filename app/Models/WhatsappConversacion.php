<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Una conversación de WhatsApp: una por número. */
class WhatsappConversacion extends Model
{
    protected $table = 'whatsapp_conversaciones';

    protected $guarded = [];

    protected $casts = [
        'ultimo_entrante_en' => 'datetime',
        'ultimo_mensaje_en' => 'datetime',
    ];

    public function mensajes(): HasMany
    {
        return $this->hasMany(WhatsappMensaje::class, 'conversacion_id');
    }

    public function prospecto(): BelongsTo
    {
        return $this->belongsTo(Prospecto::class);
    }

    /**
     * Meta deja escribir texto libre sólo hasta 24 horas después del último
     * mensaje del contacto. Pasado eso, únicamente plantillas aprobadas.
     */
    public function ventanaAbierta(): bool
    {
        return $this->ultimo_entrante_en !== null
            && $this->ultimo_entrante_en->gt(now()->subHours(24));
    }

    public function ventanaCierra(): ?string
    {
        return $this->ventanaAbierta() ? $this->ultimo_entrante_en->copy()->addHours(24)->toIso8601String() : null;
    }

    /** El nombre para mostrar: el del prospecto, el del perfil de WhatsApp o el número. */
    public function titulo(): string
    {
        return $this->prospecto?->nombre ?: ($this->nombre ?: '+'.$this->telefono);
    }
}
