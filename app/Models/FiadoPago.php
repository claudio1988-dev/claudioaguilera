<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FiadoPago extends Model
{
    protected $table = 'fiado_pagos';

    protected $fillable = [
        'fiado_usuario_id',
        'total',
        'cantidad_items',
        'nota',
        'comprobante_ruta',
        'pagado_at',
    ];

    protected function casts(): array
    {
        return [
            'total' => 'integer',
            'cantidad_items' => 'integer',
            'pagado_at' => 'datetime',
        ];
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(FiadoUsuario::class, 'fiado_usuario_id');
    }

    public function fiados(): HasMany
    {
        return $this->hasMany(Fiado::class, 'fiado_pago_id')->orderByDesc('created_at');
    }
}
