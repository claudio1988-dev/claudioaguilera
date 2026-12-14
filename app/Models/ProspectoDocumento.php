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

    protected $fillable = ['prospecto_id', 'tipo', 'nombre', 'ruta', 'tamano', 'monto'];

    protected $hidden = ['ruta'];

    protected $casts = ['tamano' => 'integer', 'monto' => 'integer'];

    public function prospecto(): BelongsTo
    {
        return $this->belongsTo(Prospecto::class);
    }
}
