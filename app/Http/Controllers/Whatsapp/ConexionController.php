<?php

namespace App\Http\Controllers\Whatsapp;

use App\Http\Controllers\Controller;
use App\Models\WhatsappPlantilla;
use App\Services\Whatsapp\Campanas;
use App\Services\Whatsapp\Conexion;
use App\Services\Whatsapp\MetaCliente;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

/** WhatsApp → Conexión: los accesos de Meta, el webhook y las plantillas aprobadas. */
class ConexionController extends Controller
{
    public function __construct(private Conexion $conexion) {}

    public function show(): Response
    {
        return Inertia::render('whatsapp/conexion', [
            'conexion' => $this->conexion->resumen(),
            'plantillas' => WhatsappPlantilla::orderBy('nombre')->get()->map->paraElPanel(),
            'ultimoAviso' => ($ultimo = \Illuminate\Support\Facades\DB::table('whatsapp_eventos')->max('created_at'))
                ? \Illuminate\Support\Carbon::parse($ultimo)->toIso8601String() : null,
        ]);
    }

    public function guardar(Request $request, MetaCliente $meta): RedirectResponse
    {
        $datos = $request->validate([
            'token' => ['nullable', 'string', 'max:1000'],
            'phone_number_id' => ['nullable', 'string', 'regex:/^\d{6,30}$/'],
            'waba_id' => ['nullable', 'string', 'regex:/^\d{6,30}$/'],
            'app_secret' => ['nullable', 'string', 'regex:/^[a-f0-9]{32}$/i'],
        ], [
            'phone_number_id.regex' => 'El identificador del número son sólo dígitos.',
            'waba_id.regex' => 'El identificador de la cuenta son sólo dígitos.',
            'app_secret.regex' => 'La clave secreta de la app son 32 caracteres (letras a-f y números).',
        ]);

        $token = filled($datos['token'] ?? null) ? trim($datos['token']) : config('whatsapp.token');
        $phoneId = filled($datos['phone_number_id'] ?? null) ? trim($datos['phone_number_id']) : config('whatsapp.phone_number_id');

        // Antes de guardar se prueba contra Meta: así un token mal copiado no queda guardado.
        if ($token && $phoneId) {
            try {
                $numero = $meta->datosDelNumero($token, $phoneId);
            } catch (Throwable $e) {
                return back()->withErrors(['token' => 'Meta no aceptó el token o el identificador del número: '.$e->getMessage()]);
            }
        }

        $this->conexion->guardar($datos);

        if (isset($numero)) {
            $this->conexion->anotarNumero($numero['numero'], $numero['nombre']);
        }

        return back()->with('mensaje', isset($numero)
            ? 'Conectado con '.$numero['numero'].' ('.$numero['nombre'].').'
            : 'Datos guardados. Falta el token o el identificador del número para probar la conexión.');
    }

    public function desconectar(): RedirectResponse
    {
        $this->conexion->desconectar();

        return back()->with('mensaje', 'WhatsApp desconectado: se borraron el token, los identificadores y la clave secreta.');
    }

    public function sincronizar(Campanas $campanas): RedirectResponse
    {
        try {
            $aprobadas = $campanas->sincronizarPlantillas();
        } catch (Throwable $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('mensaje', "Plantillas sincronizadas: {$aprobadas} aprobadas por Meta.");
    }
}
