<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProspectoDocumento extends Model
{
    public const TIPOS = [
        'cotizacion' => 'Cotización',
        'propuesta' => 'Propuesta',
        'contrato' => 'Contrato',
        'otro' => 'Otro',
    ];

    protected $fillable = ['prospecto_id', 'tipo', 'numero', 'nombre', 'ruta', 'tamano', 'monto', 'datos'];

    protected $hidden = ['ruta'];

    protected $casts = ['numero' => 'integer', 'tamano' => 'integer', 'monto' => 'integer', 'datos' => 'array'];

    public function prospecto(): BelongsTo
    {
        return $this->belongsTo(Prospecto::class);
    }
}
