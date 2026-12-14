<?php

namespace App\Http\Controllers\Whatsapp;

use App\Http\Controllers\Controller;
use App\Services\Whatsapp\Bandeja;
use App\Services\Whatsapp\MetaCliente;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

/**
 * El webhook que llama Meta. GET: lo verifica al registrarlo. POST: cada
 * mensaje o cambio de estado; se comprueba la firma, se guarda tal cual y se
 * procesa después de contestarle a Meta (que exige respuesta rápida).
 */
class WebhookController extends Controller
{
    public function verificar(Request $request): Response
    {
        $token = (string) config('whatsapp.verify_token');

        if ($token !== ''
            && $request->query('hub_mode') === 'subscribe'
            && hash_equals($token, (string) $request->query('hub_verify_token'))) {
            return response((string) $request->query('hub_challenge'), 200)->header('Content-Type', 'text/plain');
        }

        return response('Token inválido', 403);
    }

    public function recibir(Request $request): Response
    {
        $cuerpo = $request->getContent();

        if (! MetaCliente::firmaValida($cuerpo, $request->header('X-Hub-Signature-256'))) {
            return response('Firma inválida', 401);
        }

        $payload = json_decode($cuerpo, true);

        if (! is_array($payload) || ($payload['object'] ?? null) !== 'whatsapp_business_account') {
            return response('Ignorado', 200);
        }

        $id = DB::table('whatsapp_eventos')->insertGetId(['payload' => $cuerpo, 'created_at' => now(), 'updated_at' => now()]);

        app()->terminating(function () use ($id, $payload) {
            try {
                app(Bandeja::class)->procesar($payload);
                DB::table('whatsapp_eventos')->where('id', $id)->update(['procesado_en' => now()]);
            } catch (Throwable $e) {
                report($e);
                DB::table('whatsapp_eventos')->where('id', $id)->update(['error' => mb_substr($e->getMessage(), 0, 250)]);
            }
        });

        return response('OK', 200);
    }
}
