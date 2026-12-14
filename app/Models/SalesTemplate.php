<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SalesTemplate extends Model
{
    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'industry',
        'channel',
        'content',
    ];

    public function imagenes(): HasMany
    {
        return $this->hasMany(SalesTemplateImagen::class)->orderBy('orden')->orderBy('id');
    }
}
