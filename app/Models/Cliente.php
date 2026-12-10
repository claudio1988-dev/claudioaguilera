<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Cliente extends Model
{
    public const ESTADOS = [
        'prospecto' => 'Prospecto',
        'activo' => 'Activo',
        'inactivo' => 'Inactivo',
    ];

    protected $fillable = [
        'nombre', 'rut', 'rubro', 'contacto_nombre', 'contacto_cargo', 'email',
        'telefono', 'sitio_web', 'ciudad', 'estado', 'notas',
    ];

    public function proyectos(): HasMany
    {
        return $this->hasMany(Proyecto::class);
    }
}
