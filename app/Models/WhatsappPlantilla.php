<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Una plantilla aprobada (o no) por Meta, sincronizada de la cuenta. */
class WhatsappPlantilla extends Model
{
    protected $table = 'whatsapp_plantillas';

    protected $guarded = [];

    protected $casts = ['componentes' => 'array'];

    public function paraElPanel(): array
    {
        return [
            'id' => $this->id,
            'nombre' => $this->nombre,
            'idioma' => $this->idioma,
            'categoria' => $this->categoria,
            'estado' => $this->estado,
            'cuerpo' => $this->cuerpo,
            'variables' => $this->variables,
            'encabezado' => $this->encabezado,
        ];
    }
}
