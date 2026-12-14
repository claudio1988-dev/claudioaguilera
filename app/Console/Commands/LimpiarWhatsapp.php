<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

/** Borra los avisos crudos de Meta ya procesados y antiguos (los mensajes quedan). */
class LimpiarWhatsapp extends Command
{
    protected $signature = 'whatsapp:limpiar';

    protected $description = 'Borra los avisos crudos de Meta antiguos';

    public function handle(): int
    {
        $borrados = DB::table('whatsapp_eventos')
            ->whereNotNull('procesado_en')
            ->where('created_at', '<', now()->subDays((int) config('whatsapp.dias_eventos', 60)))
            ->delete();

        $this->info("Avisos borrados: {$borrados}");

        return self::SUCCESS;
    }
}
