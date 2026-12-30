<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Fiado extends Model
{
    protected $table = 'fiados';

    protected $fillable = [
        'fiado_usuario_id',
        'fiado_pago_id',
        'detalle',
        'precio',
        'pagado_at',
    ];

    protected function casts(): array
    {
        return [
            'precio' => 'integer',
            'pagado_at' => 'datetime',
        ];
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(FiadoUsuario::class, 'fiado_usuario_id');
    }

    public function pago(): BelongsTo
    {
        return $this->belongsTo(FiadoPago::class, 'fiado_pago_id');
    }

    public function scopePendientes(Builder $query): Builder
    {
        return $query->whereNull('fiado_pago_id');
    }
}
