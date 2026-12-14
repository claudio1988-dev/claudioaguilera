<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProspectoContacto extends Model
{
    protected $fillable = ['prospecto_id', 'canal', 'sales_template_id', 'mensaje'];

    public function prospecto(): BelongsTo
    {
        return $this->belongsTo(Prospecto::class);
    }

    public function plantilla(): BelongsTo
    {
        return $this->belongsTo(SalesTemplate::class, 'sales_template_id');
    }
}
