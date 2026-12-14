<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Las cotizaciones armadas en el sistema: su número correlativo y lo que se
 * cotizó (ítems, validez, condiciones), para reusarlas y pasarlas al proyecto.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('prospecto_documentos', function (Blueprint $table) {
            $table->unsignedInteger('numero')->nullable()->unique()->after('tipo');
            $table->json('datos')->nullable()->after('monto');
        });
    }

    public function down(): void
    {
        Schema::table('prospecto_documentos', function (Blueprint $table) {
            $table->dropUnique(['numero']);
            $table->dropColumn(['numero', 'datos']);
        });
    }
};
