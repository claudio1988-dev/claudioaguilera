<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Proyecto extends Model
{
    public const TIPOS = [
        'web' => 'Sitio web',
        'ecommerce' => 'E-commerce',
        'erp' => 'ERP / CRM',
        'saas' => 'SaaS',
        'app' => 'Aplicación',
        'mantencion' => 'Mantención',
        'otro' => 'Otro',
    ];

    public const ESTADOS = [
        'cotizacion' => 'Cotización',
        'en_desarrollo' => 'En desarrollo',
        'en_produccion' => 'En producción',
        'mantencion' => 'En mantención',
        'pausado' => 'Pausado',
        'terminado' => 'Terminado',
        'cancelado' => 'Cancelado',
    ];

    public const COBROS = [
        'unico' => 'Pago único',
        'mensual' => 'Mensual',
    ];

    protected $fillable = [
        'cliente_id', 'nombre', 'tipo', 'estado', 'url', 'repositorio', 'servidor',
        'tecnologias', 'fecha_inicio', 'fecha_entrega', 'monto', 'cobro', 'descripcion',
    ];

    protected function casts(): array
    {
        return [
            'fecha_inicio' => 'date:Y-m-d',
            'fecha_entrega' => 'date:Y-m-d',
            'monto' => 'integer',
        ];
    }

    public function cliente(): BelongsTo
    {
        return $this->belongsTo(Cliente::class);
    }
}
