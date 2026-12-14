<?php

namespace App\Console\Commands;

use App\Models\WhatsappCampana;
use App\Services\Whatsapp\Campanas;
use Illuminate\Console\Command;

/** Un lote de cada campaña en curso. Corre cada minuto (routes/console.php). */
class EnviarCampanasWhatsapp extends Command
{
    protected $signature = 'whatsapp:campanas';

    protected $description = 'Envía el siguiente lote de las campañas de WhatsApp en curso';

    public function handle(Campanas $campanas): int
    {
        foreach (WhatsappCampana::with('plantilla')->where('estado', 'enviando')->get() as $campana) {
            $campanas->enviarLote($campana);
        }

        return self::SUCCESS;
    }
}
