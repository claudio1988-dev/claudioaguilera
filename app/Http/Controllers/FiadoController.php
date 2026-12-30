<?php

namespace App\Http\Controllers;

use App\Models\Fiado;
use App\Models\FiadoPago;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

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
                'comprobante_url' => $p->comprobante_ruta
                    ? route('fiados.pagos.comprobante', ['pago' => $p->id, 'v' => $p->updated_at?->timestamp])
                    : null,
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
            'detalle' => ['nullable', 'string', 'max:255'],
            'precio' => ['required', 'integer', 'min:1', 'max:50000000'],
        ], [
            'precio.required' => 'Ingresa el precio.',
            'precio.min' => 'El precio debe ser mayor a $0.',
        ]);

        Fiado::create([
            'fiado_usuario_id' => $request->user('fiados')->id,
            'detalle' => trim((string) ($datos['detalle'] ?? '')) ?: 'Compra minimarket',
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
            'detalle' => ['nullable', 'string', 'max:255'],
            'precio' => ['required', 'integer', 'min:1', 'max:50000000'],
        ]);

        $fiado->update([
            'detalle' => trim((string) ($datos['detalle'] ?? '')) ?: 'Compra minimarket',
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
     * Salda toda la cuenta pendiente, deja el saldo en $0 y archiva el ciclo
     * en el historial (opcionalmente con foto del comprobante de pago).
     */
    public function pagar(Request $request): RedirectResponse
    {
        $datos = $request->validate([
            'nota' => ['nullable', 'string', 'max:180'],
            'comprobante' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:12288'],
        ], [
            'comprobante.image' => 'El comprobante debe ser una imagen válida (JPG, PNG o WebP).',
            'comprobante.max' => 'La foto del comprobante no debe superar los 12 MB.',
        ]);

        $usuarioId = $request->user('fiados')->id;
        $rutaComprobante = $request->hasFile('comprobante')
            ? $this->guardarComprobante($request->file('comprobante'))
            : null;

        $pago = DB::transaction(function () use ($usuarioId, $datos, $rutaComprobante) {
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
                'comprobante_ruta' => $rutaComprobante,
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
            if ($rutaComprobante && Storage::disk('local')->exists($rutaComprobante)) {
                Storage::disk('local')->delete($rutaComprobante);
            }

            return back()->with('error', 'La cuenta ya está en $0.');
        }

        return back()->with('mensaje', 'Cuenta pagada ($'.number_format($pago->total, 0, ',', '.').'). El saldo volvió a $0.');
    }

    /** Adjunta o reemplaza la foto del comprobante en un pago del historial. */
    public function subirComprobante(Request $request, FiadoPago $pago): RedirectResponse
    {
        $request->validate([
            'comprobante' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:12288'],
        ], [
            'comprobante.required' => 'Selecciona o toma una foto del comprobante.',
            'comprobante.image' => 'El comprobante debe ser una imagen válida (JPG, PNG o WebP).',
            'comprobante.max' => 'La foto del comprobante no debe superar los 12 MB.',
        ]);

        $anterior = $pago->comprobante_ruta;
        $nuevaRuta = $this->guardarComprobante($request->file('comprobante'));

        $pago->update(['comprobante_ruta' => $nuevaRuta]);

        if ($anterior && $anterior !== $nuevaRuta && Storage::disk('local')->exists($anterior)) {
            Storage::disk('local')->delete($anterior);
        }

        return back()->with('mensaje', 'Foto del comprobante guardada.');
    }

    /** Sirve de forma privada la foto del comprobante de pago. */
    public function comprobante(FiadoPago $pago): StreamedResponse
    {
        abort_unless($pago->comprobante_ruta && Storage::disk('local')->exists($pago->comprobante_ruta), 404);

        return Storage::disk('local')->response($pago->comprobante_ruta, null, [
            'Content-Type' => 'image/jpeg',
            'Cache-Control' => 'private, max-age=3600',
        ]);
    }

    private function guardarComprobante(UploadedFile $archivo): string
    {
        $bytes = $this->normalizarComprobante($archivo->getRealPath() ?: $archivo->path(), $archivo->get());
        $ruta = 'fiados/comprobantes/'.Str::uuid().'.jpg';
        Storage::disk('local')->put($ruta, $bytes);

        return $ruta;
    }

    /** Corrige rotación EXIF de fotos de celular y reduce a máx. 1600 px JPEG. */
    private function normalizarComprobante(string $rutaTemporal, string $bytesCrudos): string
    {
        if (! function_exists('imagecreatefromstring')) {
            return $bytesCrudos;
        }

        $img = @imagecreatefromstring($bytesCrudos);
        if (! $img) {
            return $bytesCrudos;
        }

        if (function_exists('exif_read_data') && is_readable($rutaTemporal)) {
            $exif = @exif_read_data($rutaTemporal);
            $orientacion = (int) ($exif['Orientation'] ?? 1);
            $rotada = match ($orientacion) {
                3 => imagerotate($img, 180, 0),
                6 => imagerotate($img, -90, 0),
                8 => imagerotate($img, 90, 0),
                default => false,
            };
            if ($rotada !== false) {
                imagedestroy($img);
                $img = $rotada;
            }
        }

        $w = imagesx($img);
        $h = imagesy($img);
        $max = max($w, $h);
        if ($max > 1600) {
            $escala = 1600 / $max;
            $nw = max(1, (int) round($w * $escala));
            $nh = max(1, (int) round($h * $escala));
            $redim = imagecreatetruecolor($nw, $nh);
            imagecopyresampled($redim, $img, 0, 0, 0, 0, $nw, $nh, $w, $h);
            imagedestroy($img);
            $img = $redim;
        }

        ob_start();
        imagejpeg($img, null, 86);
        $salida = (string) ob_get_clean();
        imagedestroy($img);

        return $salida !== '' ? $salida : $bytesCrudos;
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
