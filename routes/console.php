<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// WhatsApp: las campañas salen de a un lote por minuto; los avisos crudos viejos se borran de noche.
\Illuminate\Support\Facades\Schedule::command('whatsapp:campanas')->everyMinute()->withoutOverlapping();
\Illuminate\Support\Facades\Schedule::command('whatsapp:limpiar')->dailyAt('04:30');
