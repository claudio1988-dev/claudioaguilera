<?php

namespace App\Services\Whatsapp;

use App\Models\Prospecto;
use App\Models\User;
use App\Models\WhatsappCampana;
use App\Models\WhatsappCampanaEnvio;
use App\Models\WhatsappPlantilla;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use RuntimeException;
use Throwable;

/**
 * Campañas de WhatsApp a prospectos (portado de Cabañas de Catillo).
 *
 * Se sincronizan las plantillas aprobadas por Meta, se elige un segmento de
 * prospectos (rubro, ciudad, estado), se ve cuántos y cuánto costaría, se
 * aprueba y se envía de a poco (whatsapp:campanas, cada minuto). Quien
 * respondió "BAJA" no recibe más, aunque lo pida a mitad del envío.
 */
class Campanas
{
    /** Lo que el sistema sabe poner en cada {{n}} de la plantilla. */
    public const VARIABLES = ['nombre' => 'Nombre del prospecto', 'ciudad' => 'Ciudad', 'rubro' => 'Rubro', 'fijo' => 'Texto fijo'];

    public function __construct(private Bandeja $bandeja, private MetaCliente $meta) {}

    /** Trae de Meta las plantillas y su estado. Devuelve cuántas hay aprobadas. */
    public function sincronizarPlantillas(): int
    {
        foreach ($this->meta->listarPlantillas() as $p) {
            $componentes = collect($p['components'] ?? []);
            $cuerpo = (string) ($componentes->firstWhere('type', 'BODY')['text'] ?? '');
            preg_match_all('/\{\{(\d+)\}\}/', $cuerpo, $m);

            WhatsappPlantilla::updateOrCreate(
                ['nombre' => $p['name'], 'idioma' => $p['language']],
                [
                    'categoria' => $p['category'] ?? null,
                    'estado' => $p['status'] ?? 'UNKNOWN',
                    'cuerpo' => $cuerpo,
                    'variables' => $m[1] === [] ? 0 : max(array_map('intval', $m[1])),
                    'encabezado' => $componentes->firstWhere('type', 'HEADER')['format'] ?? null,
                    'componentes' => $p['components'] ?? [],
                ],
            );
        }

        return WhatsappPlantilla::where('estado', 'APPROVED')->count();
    }

    /**
     * Los prospectos del segmento con WhatsApp, uno por número.
     *
     * @param  array{rubro?: ?string, ciudad?: ?string, estados?: array<int, string>}  $filtros
     * @return Collection<int, Prospecto>
     */
    public function segmento(array $filtros): Collection
    {
        return Prospecto::query()
            ->whereNotNull('whatsapp')
            ->when($filtros['rubro'] ?? null, fn ($q, $v) => $q->where('rubro', $v))
            ->when($filtros['ciudad'] ?? null, fn ($q, $v) => $q->where('ciudad', $v))
            ->when(($filtros['estados'] ?? []) !== [], fn ($q) => $q->whereIn('estado', $filtros['estados']))
            ->orderBy('ciudad')->orderBy('nombre')
            ->get()
            ->unique('whatsapp')
            ->values();
    }

    /** @return array{total: int, bajas: int, a_enviar: int, costo_usd: float, maximo: int, muestra: array} */
    public function previsualizar(array $filtros): array
    {
        $prospectos = $this->segmento($filtros);
        $bajas = $this->bajas($prospectos->pluck('whatsapp'));
        $aEnviar = min($prospectos->count() - count($bajas), $this->maximo());

        return [
            'total' => $prospectos->count(),
            'bajas' => count($bajas),
            'a_enviar' => max(0, $aEnviar),
            'costo_usd' => round(max(0, $aEnviar) * (float) config('whatsapp.campanas.precio_mensaje_usd'), 2),
            'maximo' => $this->maximo(),
            'muestra' => $prospectos->reject(fn ($p) => isset($bajas[$p->whatsapp]))->take(8)
                ->map(fn ($p) => ['nombre' => $p->nombre, 'ciudad' => $p->ciudad, 'estado' => $p->estado])->values()->all(),
        ];
    }

    public function crear(array $datos, User $usuario): WhatsappCampana
    {
        $plantilla = WhatsappPlantilla::where('estado', 'APPROVED')->findOrFail($datos['plantilla_id']);

        if ($plantilla->encabezado === 'IMAGE' && blank($datos['imagen_url'] ?? null)) {
            throw new RuntimeException('Esta plantilla lleva una imagen de encabezado: elige una.');
        }

        return WhatsappCampana::create([
            'nombre' => $datos['nombre'],
            'plantilla_id' => $plantilla->id,
            'variables' => array_slice(array_values($datos['variables'] ?? []), 0, $plantilla->variables),
            'filtros' => $datos['filtros'],
            'imagen_url' => $plantilla->encabezado === 'IMAGE' ? $datos['imagen_url'] : null,
            'estado' => 'borrador',
            'creada_por' => $usuario->id,
        ]);
    }

    /** Se fijan los destinatarios (sin las bajas, hasta el máximo) y empieza el envío. */
    public function aprobar(WhatsappCampana $campana): void
    {
        if ($campana->estado !== 'borrador') {
            throw new RuntimeException('Sólo se aprueba una campaña en borrador.');
        }
        if ($campana->plantilla?->estado !== 'APPROVED') {
            throw new RuntimeException('La plantilla ya no está aprobada por Meta: sincroniza las plantillas.');
        }

        $prospectos = $this->segmento($campana->filtros);
        $bajas = $this->bajas($prospectos->pluck('whatsapp'));
        $destino = $prospectos->reject(fn ($p) => isset($bajas[$p->whatsapp]))->take($this->maximo());

        if ($destino->isEmpty()) {
            throw new RuntimeException('No hay prospectos con WhatsApp en este segmento.');
        }

        DB::transaction(function () use ($campana, $destino) {
            foreach ($destino as $p) {
                WhatsappCampanaEnvio::create([
                    'campana_id' => $campana->id,
                    'prospecto_id' => $p->id,
                    'telefono' => $p->whatsapp,
                    'nombre' => $p->nombre,
                    'ciudad' => $p->ciudad,
                ]);
            }

            $campana->update([
                'estado' => 'enviando',
                'destinatarios' => $destino->count(),
                'costo_estimado_usd' => round($destino->count() * (float) config('whatsapp.campanas.precio_mensaje_usd'), 4),
                'aprobada_en' => now(),
            ]);
        });
    }

    /**
     * Envía el siguiente lote. Devuelve true si quedan pendientes. Si en un
     * lote falla más de la mitad, se pausa: Meta baja la calidad del número
     * cuando muchos mensajes de marketing fallan.
     */
    public function enviarLote(WhatsappCampana $campana): bool
    {
        if ($campana->estado !== 'enviando') {
            return false;
        }

        $plantilla = $campana->plantilla;
        $lote = $campana->envios()->where('estado', 'pendiente')->orderBy('id')->limit((int) config('whatsapp.campanas.por_minuto', 15))->get();
        $fallidos = 0;

        foreach ($lote as $envio) {
            if (DB::table('whatsapp_bajas')->where('telefono', $envio->telefono)->exists()) {
                $envio->update(['estado' => 'omitido', 'error' => 'Pidió no recibir más mensajes.']);

                continue;
            }

            $prospecto = $envio->prospecto_id ? Prospecto::find($envio->prospecto_id) : null;
            $variables = self::variablesPara($campana->variables ?? [], $prospecto, $envio->nombre, $envio->ciudad);

            try {
                $conversacion = $this->bandeja->conversacionDe($envio->telefono, $envio->nombre);
                $mensaje = $this->bandeja->enviarPlantilla($conversacion, $plantilla, $variables, $campana->imagen_url, 'campana');
            } catch (Throwable $e) {
                $envio->update(['estado' => 'fallido', 'error' => mb_substr($e->getMessage(), 0, 250)]);
                $fallidos++;

                continue;
            }

            if ($mensaje->estado === 'fallido') {
                $envio->update(['estado' => 'fallido', 'error' => $mensaje->error, 'conversacion_id' => $conversacion->id]);
                $fallidos++;

                continue;
            }

            $envio->update(['estado' => 'enviado', 'wamid' => $mensaje->wamid, 'enviado_en' => now(), 'conversacion_id' => $conversacion->id]);

            if ($prospecto) {
                self::anotarEnElProspecto($prospecto, 'Campaña "'.$campana->nombre.'": '.$mensaje->texto);
            }
        }

        if ($lote->count() >= 4 && $fallidos > $lote->count() / 2) {
            $campana->update(['estado' => 'pausada', 'motivo_pausa' => "Fallaron {$fallidos} de {$lote->count()} envíos de un lote: se pausó para cuidar la calidad del número. Revisa los errores antes de reanudar."]);

            return false;
        }

        $quedan = $campana->envios()->where('estado', 'pendiente')->exists();

        if (! $quedan) {
            $campana->update(['estado' => 'terminada', 'terminada_en' => now()]);
        }

        return $quedan;
    }

    /** Un contacto enviado por WhatsApp queda en el historial del prospecto, con su seguimiento. */
    public static function anotarEnElProspecto(Prospecto $prospecto, string $mensaje, ?int $plantillaId = null, int $seguimientoEnDias = 3): void
    {
        $prospecto->contactos()->create(['canal' => 'whatsapp', 'sales_template_id' => $plantillaId, 'mensaje' => $mensaje]);
        $prospecto->update(array_filter([
            'ultimo_contacto' => now(),
            'estado' => $prospecto->estado === 'pendiente' ? 'contactado' : null,
            'proximo_seguimiento' => $seguimientoEnDias > 0 ? now()->addDays($seguimientoEnDias)->toDateString() : null,
        ]));
    }

    public function registrarEstado(string $wamid, string $estado, ?string $error = null): void
    {
        $orden = ['enviado' => 1, 'entregado' => 2, 'leido' => 3];
        $envio = WhatsappCampanaEnvio::where('wamid', $wamid)->first();

        if (! $envio) {
            return;
        }

        if ($estado === 'fallido') {
            $envio->update(['estado' => 'fallido', 'error' => $error]);
        } elseif (($orden[$estado] ?? 0) > ($orden[$envio->estado] ?? 0)) {
            $envio->update(['estado' => $estado]);
        }
    }

    public function resultados(WhatsappCampana $campana): array
    {
        $conteo = $campana->envios()->selectRaw('estado, count(*) n')->groupBy('estado')->pluck('n', 'estado');

        $respondieron = DB::table('whatsapp_mensajes as m')
            ->join('whatsapp_campana_envios as e', 'e.conversacion_id', '=', 'm.conversacion_id')
            ->where('e.campana_id', $campana->id)
            ->whereNotNull('e.enviado_en')
            ->where('m.direccion', 'entrante')
            ->whereColumn('m.created_at', '>=', 'e.enviado_en')
            ->distinct()->count('e.id');

        return [
            'destinatarios' => $campana->destinatarios,
            'pendientes' => (int) ($conteo['pendiente'] ?? 0),
            'enviados' => (int) $campana->envios()->whereNotNull('enviado_en')->count(),
            'entregados' => (int) ($conteo['entregado'] ?? 0) + (int) ($conteo['leido'] ?? 0),
            'leidos' => (int) ($conteo['leido'] ?? 0),
            'fallidos' => (int) ($conteo['fallido'] ?? 0),
            'omitidos' => (int) ($conteo['omitido'] ?? 0),
            'respondieron' => $respondieron,
        ];
    }

    /** ¿El mensaje es un pedido de baja? ("BAJA", "stop", "no quiero recibir más"…) */
    public static function esBaja(?string $texto): bool
    {
        $t = mb_strtolower(trim((string) $texto));
        $t = strtr($t, ['á' => 'a', 'é' => 'e', 'í' => 'i', 'ó' => 'o', 'ú' => 'u']);

        return (bool) preg_match('/^(baja|stop|darme de baja|dar de baja|desuscribir(me)?|no (quiero|deseo) (recibir|mas)|no me (envien|manden|escriban) mas)\b/u', $t);
    }

    public static function darDeBaja(string $telefono, string $origen): void
    {
        DB::table('whatsapp_bajas')->updateOrInsert(
            ['telefono' => preg_replace('/\D/', '', $telefono)],
            ['origen' => $origen, 'updated_at' => now(), 'created_at' => now()],
        );
    }

    /** El texto de la plantilla con las variables puestas. */
    public static function textoDe(?string $cuerpo, array $variables): string
    {
        return preg_replace_callback('/\{\{(\d+)\}\}/', fn ($m) => $variables[(int) $m[1] - 1] ?? $m[0], (string) $cuerpo);
    }

    /**
     * Lo que va en {{1}}, {{2}}… para un prospecto. Meta rechaza una variable
     * vacía: siempre va algo.
     *
     * @param  array<int, array{tipo?: string, valor?: string}>  $definicion
     * @return array<int, string>
     */
    public static function variablesPara(array $definicion, ?Prospecto $prospecto, ?string $nombre = null, ?string $ciudad = null): array
    {
        return array_map(fn ($v) => match ($v['tipo'] ?? 'fijo') {
            'nombre' => trim((string) ($prospecto?->nombre ?? $nombre)) ?: 'equipo',
            'ciudad' => trim((string) ($prospecto?->ciudad ?? $ciudad)) ?: 'tu ciudad',
            'rubro' => trim((string) $prospecto?->rubro) ?: 'tu rubro',
            default => trim((string) ($v['valor'] ?? '')) ?: '-',
        }, $definicion);
    }

    /** @return array<string, true> los teléfonos que pidieron no recibir más */
    private function bajas(Collection $telefonos): array
    {
        $bajas = [];
        foreach ($telefonos->chunk(500) as $grupo) {
            foreach (DB::table('whatsapp_bajas')->whereIn('telefono', $grupo->values()->all())->pluck('telefono') as $t) {
                $bajas[$t] = true;
            }
        }

        return $bajas;
    }

    private function maximo(): int
    {
        return (int) config('whatsapp.campanas.max_destinatarios', 500);
    }
}
