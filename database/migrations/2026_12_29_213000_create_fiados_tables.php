<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fiado_usuarios', function (Blueprint $table) {
            $table->id();
            $table->string('nombre', 100);
            $table->string('email')->unique();
            $table->string('password');
            $table->rememberToken();
            $table->timestamps();
        });

        $ahora = now();
        $hash = Hash::make('168075672');

        foreach ([
            ['nombre' => 'Claudio', 'email' => 'claudio.datos@gmail.com'],
            ['nombre' => 'Mireya', 'email' => 'mireya.datos@gmail.com'],
        ] as $usuario) {
            DB::table('fiado_usuarios')->updateOrInsert(
                ['email' => $usuario['email']],
                [
                    'nombre' => $usuario['nombre'],
                    'password' => $hash,
                    'created_at' => $ahora,
                    'updated_at' => $ahora,
                ],
            );
        }

        Schema::create('fiado_pagos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('fiado_usuario_id')->nullable()->constrained('fiado_usuarios')->nullOnDelete();
            $table->unsignedBigInteger('total');
            $table->unsignedInteger('cantidad_items');
            $table->string('nota', 180)->nullable();
            $table->timestamp('pagado_at');
            $table->timestamps();

            $table->index('pagado_at');
        });

        Schema::create('fiados', function (Blueprint $table) {
            $table->id();
            $table->foreignId('fiado_usuario_id')->nullable()->constrained('fiado_usuarios')->nullOnDelete();
            $table->foreignId('fiado_pago_id')->nullable()->constrained('fiado_pagos')->nullOnDelete();
            $table->string('detalle', 255);
            $table->unsignedBigInteger('precio');
            $table->timestamp('pagado_at')->nullable();
            $table->timestamps();

            $table->index('fiado_pago_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fiados');
        Schema::dropIfExists('fiado_pagos');
        Schema::dropIfExists('fiado_usuarios');
    }
};
