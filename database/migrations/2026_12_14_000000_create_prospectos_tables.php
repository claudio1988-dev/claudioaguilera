<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Prospectos: empresas a las que se les ofrece un sistema, por rubro y ciudad,
 * con el historial de cada contacto. Cuando uno se gana pasa a `clientes`.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('prospectos', function (Blueprint $table) {
            $table->id();
            $table->string('rubro')->index();
            $table->string('ciudad')->index();
            $table->string('nombre');
            $table->string('sector')->nullable();
            $table->string('direccion')->nullable();
            // Sólo dígitos con código de país: 56932185480.
            $table->string('whatsapp', 20)->nullable();
            $table->string('telefono', 40)->nullable();
            $table->string('sitio_web')->nullable();
            $table->decimal('rating', 2, 1)->nullable();
            $table->unsignedInteger('resenas')->nullable();
            // Ver Prospecto::ESTADOS.
            $table->string('estado', 20)->default('pendiente')->index();
            $table->dateTime('ultimo_contacto')->nullable();
            $table->date('proximo_seguimiento')->nullable()->index();
            $table->text('notas')->nullable();
            $table->foreignId('cliente_id')->nullable()->constrained('clientes')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('prospecto_contactos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('prospecto_id')->constrained('prospectos')->cascadeOnDelete();
            // whatsapp, email, llamada, visita o nota.
            $table->string('canal', 20);
            $table->foreignId('sales_template_id')->nullable()->constrained('sales_templates')->nullOnDelete();
            $table->text('mensaje')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('prospecto_contactos');
        Schema::dropIfExists('prospectos');
    }
};
