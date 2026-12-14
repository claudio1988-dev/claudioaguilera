<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Imágenes que acompañan una plantilla: se mandan junto con el texto.
        Schema::create('sales_template_imagenes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sales_template_id')->constrained()->cascadeOnDelete();
            $table->string('ruta');
            $table->unsignedSmallInteger('orden')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sales_template_imagenes');
    }
};
