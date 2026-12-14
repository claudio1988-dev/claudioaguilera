<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Una campaña: una plantilla de Meta a un segmento de prospectos. */
class WhatsappCampana extends Model
{
    protected $table = 'whatsapp_campanas';

    protected $guarded = [];

    protected $casts = [
        'variables' => 'array',
        'filtros' => 'array',
        'aprobada_en' => 'datetime',
        'terminada_en' => 'datetime',
    ];

    public function plantilla(): BelongsTo
    {
        return $this->belongsTo(WhatsappPlantilla::class, 'plantilla_id');
    }

    public function envios(): HasMany
    {
        return $this->hasMany(WhatsappCampanaEnvio::class, 'campana_id');
    }
}
