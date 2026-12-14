<?php

use App\Http\Controllers\Whatsapp\WebhookController;
use Illuminate\Support\Facades\Route;

/*
 * El webhook de WhatsApp (Meta). Fuera del grupo "web": sin sesión, cookies,
 * CSRF ni props de Inertia. Lo protege la firma de Meta. Se carga desde
 * bootstrap/app.php.
 */
Route::middleware('throttle:600,1')->group(function () {
    Route::get('/webhooks/whatsapp', [WebhookController::class, 'verificar'])->name('whatsapp.webhook.verificar');
    Route::post('/webhooks/whatsapp', [WebhookController::class, 'recibir'])->name('whatsapp.webhook.recibir');
});
