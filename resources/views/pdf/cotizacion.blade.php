@php
    $pesos = fn ($n) => '$' . number_format($n, 0, ',', '.');
@endphp
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Cotización N° {{ $numero }}</title>
<style>
    @page { margin: 36px 42px 60px; }
    body { font-family: DejaVu Sans, sans-serif; font-size: 10.5px; color: #1f2937; line-height: 1.45; }
    .encabezado { width: 100%; background: #0f172a; color: #fff; }
    .encabezado td { vertical-align: top; padding: 14px 16px; }
    .logo { height: 46px; }
    .emisor { font-size: 9.5px; color: #cbd5e1; margin-top: 6px; }
    .titulo { text-align: right; }
    .titulo h1 { margin: 0; font-size: 20px; letter-spacing: 1px; color: #fff; }
    .titulo .numero { font-size: 12px; font-weight: bold; margin-top: 2px; }
    .titulo .fechas { font-size: 9.5px; color: #cbd5e1; margin-top: 4px; }
    .cliente { margin: 18px 0 14px; background: #f3f4f6; padding: 10px 12px; border-radius: 4px; }
    .cliente .etiqueta { font-size: 8.5px; text-transform: uppercase; letter-spacing: 1px; color: #6b7280; }
    .cliente .nombre { font-size: 13px; font-weight: bold; color: #111827; }
    table.items { width: 100%; border-collapse: collapse; }
    table.items th { background: #111827; color: #fff; font-size: 9px; text-transform: uppercase; letter-spacing: .5px; padding: 7px 8px; text-align: left; }
    table.items td { padding: 8px; border-bottom: 1px solid #e5e7eb; vertical-align: top; }
    .num, table.items th.num { text-align: right; white-space: nowrap; }
    table.totales { width: 46%; margin-left: 54%; margin-top: 10px; border-collapse: collapse; }
    table.totales td { padding: 4px 8px; }
    table.totales .total td { border-top: 2px solid #111827; font-size: 13px; font-weight: bold; padding-top: 7px; }
    h2 { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #111827; margin: 22px 0 6px; }
    .texto { white-space: pre-line; }
    .pie { position: fixed; bottom: -40px; left: 0; right: 0; text-align: center; font-size: 8.5px; color: #9ca3af; }
</style>
</head>
<body>
    <div class="pie">{{ $emisor['nombre'] }} · {{ $emisor['sitio'] }} · Cotización N° {{ $numero }}</div>

    <table class="encabezado">
        <tr>
            <td>
                @if ($logo)
                    <img src="{{ $logo }}" class="logo" alt="">
                @else
                    <strong style="font-size:15px">{{ $emisor['nombre'] }}</strong><br>
                @endif
                <div class="emisor">
                    {{ $emisor['nombre'] }}@if ($emisor['rut']) · RUT {{ $emisor['rut'] }}@endif<br>
                    {{ $emisor['giro'] }}<br>
                    {{ collect([$emisor['email'], $emisor['telefono'], $emisor['sitio']])->filter()->implode(' · ') }}
                </div>
            </td>
            <td class="titulo">
                <h1>COTIZACIÓN</h1>
                <div class="numero">N° {{ $numero }}</div>
                <div class="fechas">
                    Fecha: {{ $fecha->format('d-m-Y') }}<br>
                    Válida hasta: {{ $vence->format('d-m-Y') }}
                </div>
            </td>
        </tr>
    </table>

    <div class="cliente">
        <div class="etiqueta">Cliente</div>
        <div class="nombre">{{ $prospecto->nombre }}</div>
        {{ collect([$prospecto->direccion ?: $prospecto->ciudad, $prospecto->whatsapp ? '+' . substr($prospecto->whatsapp, 0, 2) . ' ' . substr($prospecto->whatsapp, 2, 1) . ' ' . substr($prospecto->whatsapp, 3, 4) . ' ' . substr($prospecto->whatsapp, 7) : $prospecto->telefono])->filter()->implode(' · ') }}
    </div>

    <table class="items">
        <thead>
            <tr>
                <th style="width:58%">Descripción</th>
                <th class="num">Cant.</th>
                <th class="num">Precio unitario</th>
                <th class="num">Total</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($items as $item)
                <tr>
                    @php([$primera, $resto] = array_pad(explode("\n", $item['descripcion'], 2), 2, null))
                    <td><strong>{{ $primera }}</strong>@if (filled($resto))<div class="texto" style="color:#4b5563">{{ trim($resto) }}</div>@endif</td>
                    <td class="num">{{ $item['cantidad'] }}</td>
                    <td class="num">{{ $pesos($item['precio']) }}</td>
                    <td class="num">{{ $pesos($item['cantidad'] * $item['precio']) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <table class="totales">
        <tr><td>Neto</td><td class="num">{{ $pesos($neto) }}</td></tr>
        <tr><td>IVA ({{ round($tasaIva * 100) }}%)</td><td class="num">{{ $pesos($iva) }}</td></tr>
        <tr class="total"><td>Total</td><td class="num">{{ $pesos($neto + $iva) }}</td></tr>
    </table>

    @if (filled($condiciones))
        <h2>Condiciones</h2>
        <div class="texto">{{ $condiciones }}</div>
    @endif

    <p style="margin-top:28px">Quedo atento a sus comentarios.<br><strong>{{ $emisor['nombre'] }}</strong></p>
</body>
</html>
