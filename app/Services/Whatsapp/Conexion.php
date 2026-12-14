<?php

namespace App\Services\Whatsapp;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Throwable;

/**
 * Los accesos de Meta cargados desde el panel (WhatsApp → Conexión).
 *
 * Quedan cifrados en whatsapp_ajustes y se aplican sobre la configuración al
 * arrancar cada petición. El .env manda: lo que tenga valor ahí no se pisa.
 * El token y el app secret nunca vuelven al navegador.
 */
class Conexion
{
    private const CACHE = 'whatsapp.conexion.v1';

    /** Lo que se guarda: clave en whatsapp_ajustes => clave en config/whatsapp.php */
    public const CAMPOS = [
        'token' => 'token',
        'phone_number_id' => 'phone_number_id',
        'waba_id' => 'waba_id',
        'app_secret' => 'app_secret',
        'verify_token' => 'verify_token',
    ];

    public function aplicar(): void
    {
        try {
            $guardado = Cache::rememberForever(self::CACHE, fn () => DB::table('whatsapp_ajustes')
                ->whereIn('clave', array_keys(self::CAMPOS))
                ->pluck('valor', 'clave')
                ->all());
        } catch (Throwable) {
            return; // Sin tabla todavía (antes de migrar).
        }

        // config:cache congela lo aplicado: lo que vino del panel se vuelve a leer siempre.
        foreach ((array) config('whatsapp.del_panel', []) as $clave) {
            config(['whatsapp.'.$clave => null]);
        }
        $delPanel = [];

        foreach (self::CAMPOS as $guardada => $clave) {
            if (blank(config('whatsapp.'.$clave)) && isset($guardado[$guardada])) {
                try {
                    config(['whatsapp.'.$clave => Crypt::decryptString($guardado[$guardada])]);
                    $delPanel[] = $clave;
                } catch (Throwable) {
                    // Cifrado con otra APP_KEY: se ignora.
                }
            }
        }

        config(['whatsapp.del_panel' => $delPanel]);
    }

    public function conectado(): bool
    {
        return filled(config('whatsapp.token')) && filled(config('whatsapp.phone_number_id')) && filled(config('whatsapp.app_secret'));
    }

    /** Lo que ve el panel: nunca el token ni el app secret. */
    public function resumen(): array
    {
        $delPanel = (array) config('whatsapp.del_panel', []);

        return [
            'conectado' => $this->conectado(),
            'phone_number_id' => config('whatsapp.phone_number_id'),
            'waba_id' => config('whatsapp.waba_id'),
            'tiene_token' => filled(config('whatsapp.token')),
            'tiene_app_secret' => filled(config('whatsapp.app_secret')),
            'desde_env' => collect(['token', 'phone_number_id', 'waba_id', 'app_secret'])
                ->filter(fn ($c) => filled(config('whatsapp.'.$c)) && ! in_array($c, $delPanel, true))->values()->all(),
            'webhook' => rtrim((string) config('whatsapp.url_publica'), '/').'/webhooks/whatsapp',
            'verify_token' => $this->verifyToken(),
            'numero' => $this->leer('numero'),
            'nombre' => $this->leer('nombre'),
        ];
    }

    /** @param  array<string, ?string>  $datos  sólo se guardan los que vienen con valor */
    public function guardar(array $datos): void
    {
        foreach (array_keys(self::CAMPOS) as $clave) {
            if (filled($datos[$clave] ?? null)) {
                $this->escribir($clave, trim((string) $datos[$clave]));
            }
        }

        $this->aplicar();
    }

    public function anotarNumero(?string $numero, ?string $nombre): void
    {
        $this->escribir('numero', (string) $numero);
        $this->escribir('nombre', (string) $nombre);
    }

    public function desconectar(): void
    {
        DB::table('whatsapp_ajustes')->whereIn('clave', ['token', 'phone_number_id', 'waba_id', 'app_secret', 'numero', 'nombre'])->delete();
        Cache::forget(self::CACHE);
        $this->aplicar();
    }

    /** El del .env, o uno al azar que queda guardado: se pega en Meta al registrar el webhook. */
    public function verifyToken(): string
    {
        $token = (string) config('whatsapp.verify_token');

        if ($token === '') {
            $token = Str::random(32);
            $this->escribir('verify_token', $token);
            config(['whatsapp.verify_token' => $token]);
        }

        return $token;
    }

    private function leer(string $clave): ?string
    {
        $valor = DB::table('whatsapp_ajustes')->where('clave', $clave)->value('valor');

        try {
            return $valor ? (Crypt::decryptString($valor) ?: null) : null;
        } catch (Throwable) {
            return null;
        }
    }

    private function escribir(string $clave, string $valor): void
    {
        DB::table('whatsapp_ajustes')->updateOrInsert(
            ['clave' => $clave],
            ['valor' => Crypt::encryptString($valor), 'updated_at' => now(), 'created_at' => now()],
        );

        Cache::forget(self::CACHE);
    }
}
