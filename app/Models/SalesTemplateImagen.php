<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SalesTemplateImagen extends Model
{
    protected $table = 'sales_template_imagenes';

    protected $fillable = ['sales_template_id', 'ruta', 'orden'];

    protected $appends = ['url'];

    protected $hidden = ['ruta', 'created_at', 'updated_at'];

    public function plantilla(): BelongsTo
    {
        return $this->belongsTo(SalesTemplate::class, 'sales_template_id');
    }

    /** Ruta relativa: el sitio se abre con y sin www, y así la imagen se lee del mismo origen. */
    public function getUrlAttribute(): string
    {
        return '/storage/'.$this->ruta;
    }
}
