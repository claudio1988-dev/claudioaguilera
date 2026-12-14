<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Por qué se perdió: ver Prospecto::MOTIVOS_DESCARTE. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('prospectos', function (Blueprint $table) {
            $table->string('motivo_descarte', 30)->nullable()->after('estado');
        });
    }

    public function down(): void
    {
        Schema::table('prospectos', function (Blueprint $table) {
            $table->dropColumn('motivo_descarte');
        });
    }
};
