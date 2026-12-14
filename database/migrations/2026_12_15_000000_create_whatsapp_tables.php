<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * WhatsApp (API de Meta): conversaciones, mensajes, los avisos crudos de Meta,
 * la conexión, las plantillas aprobadas, las campañas a prospectos y quienes
 * pidieron no recibir más.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('whatsapp_conversaciones', function (Blueprint $t) {
            $t->id();
            // Formato internacional sin "+": 56912345678, como lo manda Meta.
            $t->string('telefono', 20)->unique();
            $t->string('nombre')->nullable();
            $t->foreignId('prospecto_id')->nullable()->constrained('prospectos')->nullOnDelete();
            // Desde el último mensaje del contacto corre la ventana de 24 h de texto libre.
            $t->timestamp('ultimo_entrante_en')->nullable();
            $t->timestamp('ultimo_mensaje_en')->nullable()->index();
            $t->unsignedInteger('no_leidos')->default(0);
            $t->timestamps();
        });

        Schema::create('whatsapp_mensajes', function (Blueprint $t) {
            $t->id();
            $t->foreignId('conversacion_id')->constrained('whatsapp_conversaciones')->cascadeOnDelete();
            // El id de Meta: evita guardar dos veces un reintento y sirve para los estados.
            $t->string('wamid')->nullable()->unique();
            $t->string('direccion', 10); // entrante | saliente
            $t->string('autor', 10); // contacto | persona | campana | sistema | telefono
            $t->unsignedBigInteger('usuario_id')->nullable();
            $t->string('tipo', 20)->default('text');
            $t->text('texto')->nullable();
            $t->string('media_id')->nullable();
            $t->string('media_mime', 100)->nullable();
            $t->string('media_nombre')->nullable();
            // Ruta en el disco privado; o la URL pública si es una imagen de plantilla.
            $t->string('media_ruta')->nullable();
            $t->string('estado', 15)->default('recibido'); // recibido | enviando | enviado | entregado | leido | fallido
            $t->string('error')->nullable();
            $t->timestamps();

            $t->index(['conversacion_id', 'id']);
        });

        Schema::create('whatsapp_eventos', function (Blueprint $t) {
            $t->id();
            $t->json('payload');
            $t->timestamp('procesado_en')->nullable();
            $t->string('error')->nullable();
            $t->timestamps();
        });

        Schema::create('whatsapp_ajustes', function (Blueprint $t) {
            $t->string('clave', 50)->primary();
            $t->text('valor')->nullable();
            $t->timestamps();
        });

        // Las plantillas aprobadas por Meta, sincronizadas de la cuenta.
        Schema::create('whatsapp_plantillas', function (Blueprint $t) {
            $t->id();
            $t->string('nombre');
            $t->string('idioma', 15);
            $t->string('categoria', 20)->nullable();
            $t->string('estado', 20);
            $t->text('cuerpo')->nullable();
            $t->unsignedTinyInteger('variables')->default(0);
            // IMAGE | VIDEO | DOCUMENT | TEXT | null: el encabezado que pide al enviar.
            $t->string('encabezado', 10)->nullable();
            $t->json('componentes')->nullable();
            $t->timestamps();

            $t->unique(['nombre', 'idioma']);
        });

        // Quien respondió "BAJA" o se marcó a mano: no recibe más campañas.
        Schema::create('whatsapp_bajas', function (Blueprint $t) {
            $t->id();
            $t->string('telefono', 20)->unique();
            $t->string('origen', 20); // whatsapp | panel
            $t->timestamps();
        });

        Schema::create('whatsapp_campanas', function (Blueprint $t) {
            $t->id();
            $t->string('nombre');
            $t->foreignId('plantilla_id')->constrained('whatsapp_plantillas');
            // Qué va en cada {{n}}: nombre del prospecto, ciudad o un texto fijo.
            $t->json('variables');
            // El segmento: rubro, ciudad, estados.
            $t->json('filtros');
            // La imagen del encabezado, si la plantilla la pide.
            $t->string('imagen_url')->nullable();
            // borrador | enviando | pausada | terminada | cancelada
            $t->string('estado', 12)->default('borrador');
            $t->unsignedInteger('destinatarios')->default(0);
            $t->decimal('costo_estimado_usd', 10, 4)->default(0);
            $t->unsignedBigInteger('creada_por')->nullable();
            $t->timestamp('aprobada_en')->nullable();
            $t->timestamp('terminada_en')->nullable();
            $t->string('motivo_pausa')->nullable();
            $t->timestamps();
        });

        Schema::create('whatsapp_campana_envios', function (Blueprint $t) {
            $t->id();
            $t->foreignId('campana_id')->constrained('whatsapp_campanas')->cascadeOnDelete();
            $t->foreignId('prospecto_id')->nullable()->constrained('prospectos')->nullOnDelete();
            $t->string('telefono', 20);
            $t->string('nombre')->nullable();
            $t->string('ciudad')->nullable();
            // pendiente | enviado | entregado | leido | fallido | omitido
            $t->string('estado', 12)->default('pendiente');
            $t->string('wamid')->nullable()->index();
            $t->unsignedBigInteger('conversacion_id')->nullable();
            $t->string('error')->nullable();
            $t->timestamp('enviado_en')->nullable();
            $t->timestamps();

            $t->unique(['campana_id', 'telefono']);
            $t->index(['campana_id', 'estado']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('whatsapp_campana_envios');
        Schema::dropIfExists('whatsapp_campanas');
        Schema::dropIfExists('whatsapp_bajas');
        Schema::dropIfExists('whatsapp_plantillas');
        Schema::dropIfExists('whatsapp_ajustes');
        Schema::dropIfExists('whatsapp_eventos');
        Schema::dropIfExists('whatsapp_mensajes');
        Schema::dropIfExists('whatsapp_conversaciones');
    }
};
