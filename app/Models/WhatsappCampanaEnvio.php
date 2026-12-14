<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WhatsappCampanaEnvio extends Model
{
    protected $table = 'whatsapp_campana_envios';

    protected $guarded = [];

    protected $casts = ['enviado_en' => 'datetime'];
}
