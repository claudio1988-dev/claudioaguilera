<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Documentos adjuntos a un prospecto: la cotización enviada, una propuesta,
 * un contrato. Viven en el disco privado y se descargan con sesión.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('prospecto_documentos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('prospecto_id')->constrained('prospectos')->cascadeOnDelete();
            // Ver ProspectoDocumento::TIPOS.
            $table->string('tipo', 20)->default('cotizacion');
            $table->string('nombre');
            $table->string('ruta');
            $table->unsignedInteger('tamano')->default(0);
            // Pesos chilenos, sin IVA. Sólo para cotizaciones.
            $table->unsignedBigInteger('monto')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('prospecto_documentos');
    }
};
