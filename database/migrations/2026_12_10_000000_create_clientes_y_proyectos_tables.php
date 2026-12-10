<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Clientes y proyectos del panel: a quién se le trabaja y qué se le hizo.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('clientes', function (Blueprint $table) {
            $table->id();
            $table->string('nombre');
            $table->string('rut', 20)->nullable();
            $table->string('rubro')->nullable();
            $table->string('contacto_nombre')->nullable();
            $table->string('contacto_cargo')->nullable();
            $table->string('email')->nullable();
            $table->string('telefono', 40)->nullable();
            $table->string('sitio_web')->nullable();
            $table->string('ciudad')->nullable();
            // prospecto, activo o inactivo (ver Cliente::ESTADOS).
            $table->string('estado', 20)->default('activo')->index();
            $table->text('notas')->nullable();
            $table->timestamps();
        });

        Schema::create('proyectos', function (Blueprint $table) {
            $table->id();
            // Un cliente con proyectos no se borra: primero se borran o mueven sus proyectos.
            $table->foreignId('cliente_id')->constrained('clientes')->restrictOnDelete();
            $table->string('nombre');
            // web, ecommerce, erp, saas, app, mantencion u otro (ver Proyecto::TIPOS).
            $table->string('tipo', 20)->default('web');
            // Ver Proyecto::ESTADOS.
            $table->string('estado', 20)->default('cotizacion')->index();
            $table->string('url')->nullable();
            $table->string('repositorio')->nullable();
            $table->string('servidor')->nullable();
            $table->string('tecnologias')->nullable();
            $table->date('fecha_inicio')->nullable();
            $table->date('fecha_entrega')->nullable();
            // En pesos chilenos, sin decimales.
            $table->unsignedBigInteger('monto')->nullable();
            // unico o mensual.
            $table->string('cobro', 10)->default('unico');
            $table->text('descripcion')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('proyectos');
        Schema::dropIfExists('clientes');
    }
};
