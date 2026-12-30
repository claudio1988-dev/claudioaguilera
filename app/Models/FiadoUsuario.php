<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;

class FiadoUsuario extends Authenticatable
{
    protected $table = 'fiado_usuarios';

    protected $fillable = [
        'nombre',
        'email',
        'password',
        'avatar_ruta',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
        ];
    }
}
