<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('fiado_usuarios', function (Blueprint $table) {
            $table->string('avatar_ruta', 255)->nullable()->after('password');
        });
    }

    public function down(): void
    {
        Schema::table('fiado_usuarios', function (Blueprint $table) {
            $table->dropColumn('avatar_ruta');
        });
    }
};
