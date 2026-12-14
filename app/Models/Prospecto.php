<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Prospecto extends Model
{
    /** El embudo, en orden. */
    public const ESTADOS = [
        'pendiente' => 'Por contactar',
        'contactado' => 'Contactado',
        'respondio' => 'Respondió',
        'reunion' => 'Reunión agendada',
        'propuesta' => 'Propuesta enviada',
        'ganado' => 'Ganado',
        'descartado' => 'Descartado',
    ];

    /** Los que siguen conversando. */
    public const EN_CONVERSACION = ['respondio', 'reunion', 'propuesta'];

    /** Por qué se descartó: para ver dónde se pierden las ventas. */
    public const MOTIVOS_DESCARTE = [
        'precio' => 'Precio',
        'ya_tiene' => 'Ya tiene sistema',
        'no_responde' => 'No responde',
        'no_interesa' => 'No le interesa',
        'momento' => 'No es el momento',
        'otro' => 'Otro',
    ];

    public const CANALES = [
        'whatsapp' => 'WhatsApp',
        'email' => 'Correo',
        'llamada' => 'Llamada',
        'visita' => 'Visita',
        'nota' => 'Nota',
    ];

    protected $fillable = [
        'rubro', 'ciudad', 'nombre', 'sector', 'direccion', 'whatsapp', 'telefono', 'sitio_web',
        'rating', 'resenas', 'estado', 'motivo_descarte', 'ultimo_contacto', 'proximo_seguimiento', 'notas', 'cliente_id',
    ];

    protected $casts = [
        'rating' => 'float',
        'resenas' => 'integer',
        'ultimo_contacto' => 'datetime',
        'proximo_seguimiento' => 'date:Y-m-d',
    ];

    public function contactos(): HasMany
    {
        return $this->hasMany(ProspectoContacto::class)->latest()->latest('id');
    }

    public function documentos(): HasMany
    {
        return $this->hasMany(ProspectoDocumento::class)->latest()->latest('id');
    }

    public function cliente(): BelongsTo
    {
        return $this->belongsTo(Cliente::class);
    }

    /**
     * Un número chileno a sólo dígitos con el 56: "+56 9 3218 5480" o
     * "932185480" quedan "56932185480". Null si no parece un móvil.
     */
    public static function normalizarWhatsapp(?string $numero): ?string
    {
        $d = preg_replace('/\D/', '', (string) $numero);

        if (strlen($d) === 9 && str_starts_with($d, '9')) {
            $d = '56'.$d;
        }

        return strlen($d) === 11 && str_starts_with($d, '569') ? $d : null;
    }
}
