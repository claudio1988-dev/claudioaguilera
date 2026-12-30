<?php

namespace App\Http\Controllers;

use App\Models\Fiado;
use App\Models\FiadoPago;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Subplataforma (/fiados) para llevar la cuenta compartida del minimarket:
 * solo detalle y precio, acumulando el saldo hasta pagar y dejarlo en $0.
 */
class FiadoController extends Controller
{
    public function index(Request $request): Response
    {
        $usuario = $request->user('fiados');

        $pendientes = Fiado::query()
            ->with('usuario:id,nombre')
            ->pendientes()
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Fiado $f) => [
                'id' => $f->id,
                'detalle' => $f->detalle,
                'precio' => (int) $f->precio,
                'registrado_por' => $f->usuario?->nombre,
                'created_at' => $f->created_at?->toIso8601String(),
            ])
            ->values();

        $saldoActual = (int) $pendientes->sum('precio');

        $pagos = FiadoPago::query()
            ->with(['usuario:id,nombre', 'fiados.usuario:id,nombre'])
            ->orderByDesc('pagado_at')
            ->orderByDesc('id')
            ->limit(30)
            ->get()
            ->map(fn (FiadoPago $p) => [
                'id' => $p->id,
                'total' => (int) $p->total,
                'cantidad_items' => (int) $p->cantidad_items,
                'nota' => $p->nota,
                'pagado_por' => $p->usuario?->nombre,
                'pagado_at' => $p->pagado_at?->toIso8601String(),
                'items' => $p->fiados->map(fn (Fiado $f) => [
                    'id' => $f->id,
                    'detalle' => $f->detalle,
                    'precio' => (int) $f->precio,
                    'registrado_por' => $f->usuario?->nombre,
                    'created_at' => $f->created_at?->toIso8601String(),
                ])->values(),
            ])
            ->values();

        return Inertia::render('fiados/index', [
            'usuario' => [
                'nombre' => $usuario->nombre,
                'email' => $usuario->email,
            ],
            'pendientes' => $pendientes,
            'saldoActual' => $saldoActual,
            'pagos' => $pagos,
            'totalPagadoHistorico' => (int) FiadoPago::sum('total'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->merge([
            'precio' => $this->limpiarPrecio($request->input('precio')),
        ]);

        $datos = $request->validate([
            'detalle' => ['required', 'string', 'max:255'],
            'precio' => ['required', 'integer', 'min:1', 'max:50000000'],
        ], [
            'detalle.required' => 'Escribe el detalle de lo que pediste.',
            'precio.required' => 'Ingresa el precio.',
            'precio.min' => 'El precio debe ser mayor a $0.',
        ]);

        Fiado::create([
            'fiado_usuario_id' => $request->user('fiados')->id,
            'detalle' => trim($datos['detalle']),
            'precio' => (int) $datos['precio'],
        ]);

        return back();
    }

    public function update(Request $request, Fiado $fiado): RedirectResponse
    {
        if ($fiado->fiado_pago_id !== null) {
            return back()->with('error', 'No se puede editar un registro que ya fue pagado.');
        }

        $request->merge([
            'precio' => $this->limpiarPrecio($request->input('precio')),
        ]);

        $datos = $request->validate([
            'detalle' => ['required', 'string', 'max:255'],
            'precio' => ['required', 'integer', 'min:1', 'max:50000000'],
        ]);

        $fiado->update([
            'detalle' => trim($datos['detalle']),
            'precio' => (int) $datos['precio'],
        ]);

        return back();
    }

    public function destroy(Fiado $fiado): RedirectResponse
    {
        if ($fiado->fiado_pago_id !== null) {
            return back()->with('error', 'No se puede eliminar un registro que ya fue pagado.');
        }

        $fiado->delete();

        return back();
    }

    /**
     * Salda toda la cuenta pendiente, deja el saldo en $0 y archiva el ciclo en el historial.
     */
    public function pagar(Request $request): RedirectResponse
    {
        $datos = $request->validate([
            'nota' => ['nullable', 'string', 'max:180'],
        ]);

        $usuarioId = $request->user('fiados')->id;

        $pago = DB::transaction(function () use ($usuarioId, $datos) {
            $pendientes = Fiado::query()
                ->pendientes()
                ->lockForUpdate()
                ->get();

            if ($pendientes->isEmpty()) {
                return null;
            }

            $ahora = now();
            $total = (int) $pendientes->sum('precio');

            $pago = FiadoPago::create([
                'fiado_usuario_id' => $usuarioId,
                'total' => $total,
                'cantidad_items' => $pendientes->count(),
                'nota' => trim((string) ($datos['nota'] ?? '')) ?: null,
                'pagado_at' => $ahora,
            ]);

            Fiado::query()
                ->whereIn('id', $pendientes->pluck('id'))
                ->update([
                    'fiado_pago_id' => $pago->id,
                    'pagado_at' => $ahora,
                ]);

            return $pago;
        });

        if (! $pago) {
            return back()->with('error', 'La cuenta ya está en $0.');
        }

        return back()->with('mensaje', 'Cuenta pagada ($'.number_format($pago->total, 0, ',', '.').'). El saldo volvió a $0.');
    }

    private function limpiarPrecio(mixed $valor): ?int
    {
        if ($valor === null || $valor === '') {
            return null;
        }
        $digitos = preg_replace('/\D/', '', (string) $valor);

        return $digitos !== '' ? (int) $digitos : null;
    }
}
