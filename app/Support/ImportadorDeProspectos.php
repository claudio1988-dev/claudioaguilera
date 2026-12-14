<?php

namespace App\Support;

use App\Models\Prospecto;
use Illuminate\Support\Str;

/**
 * Carga prospectos desde una planilla pegada (Excel, Google Sheets: columnas
 * separadas por tabulador). Las columnas se reconocen por su título, así que
 * el orden no importa y las que sobran se ignoran: "Link Directo WhatsApp",
 * "Tipo de Contacto", el "#" o el número de fila que agrega el editor.
 *
 * Una empresa que ya está (mismo rubro, ciudad y nombre) no se duplica: se
 * completan los datos que le falten y no se toca su estado ni su historial.
 */
class ImportadorDeProspectos
{
    /** Columna => palabras con que puede empezar su título (sin tildes, en minúscula). */
    private const COLUMNAS = [
        'ciudad' => ['ciudad', 'comuna'],
        'nombre' => ['nombre', 'empresa', 'razon social'],
        'sector' => ['sector', 'calle'],
        'direccion' => ['direccion'],
        'whatsapp' => ['whatsapp', 'movil', 'celular'],
        'telefono' => ['fijo', 'telefono'],
        'sitio_web' => ['sitio', 'web', 'red social', 'instagram'],
        'rating' => ['rating', 'calificacion'],
        'resenas' => ['resenas', 'opiniones'],
        'estado' => ['estado'],
    ];

    /**
     * @return array{nuevos: int, actualizados: int, omitidos: int, error: string|null}
     */
    public function importar(string $texto, string $rubro, ?string $ciudadPorDefecto = null): array
    {
        $resultado = ['nuevos' => 0, 'actualizados' => 0, 'omitidos' => 0, 'error' => null];
        $lineas = preg_split('/\r\n|\r|\n/', trim($texto));

        [$fila, $mapa] = $this->encabezado($lineas);

        if ($mapa === null) {
            $resultado['error'] = 'No encontré la fila de títulos: pega la planilla con sus títulos (al menos "Nombre").';

            return $resultado;
        }

        foreach (array_slice($lineas, $fila + 1) as $linea) {
            $celdas = array_map('trim', explode("\t", $linea));
            $dato = fn (string $columna) => isset($mapa[$columna]) ? trim((string) ($celdas[$mapa[$columna]] ?? '')) : '';

            $nombre = $dato('nombre');
            $ciudad = $dato('ciudad') ?: trim((string) $ciudadPorDefecto);

            if ($nombre === '' || $ciudad === '') {
                $resultado['omitidos']++;

                continue;
            }

            $valores = array_filter([
                'sector' => $dato('sector'),
                'direccion' => $dato('direccion'),
                'whatsapp' => Prospecto::normalizarWhatsapp($dato('whatsapp')),
                'telefono' => $dato('telefono'),
                'sitio_web' => $dato('sitio_web'),
                'rating' => $this->numero($dato('rating')),
                // "1.700": el punto es separador de miles.
                'resenas' => ctype_digit($r = str_replace('.', '', $dato('resenas'))) ? (int) $r : null,
            ], fn ($v) => $v !== null && $v !== '');

            $existente = Prospecto::where('rubro', $rubro)->where('ciudad', $ciudad)->where('nombre', $nombre)->first();

            if ($existente) {
                // Sólo lo que falta: lo que ya se corrigió a mano no se pisa.
                $faltan = array_filter($valores, fn ($v, $k) => blank($existente->{$k}), ARRAY_FILTER_USE_BOTH);
                $existente->update($faltan);
                $resultado['actualizados']++;

                continue;
            }

            Prospecto::create([
                'rubro' => $rubro,
                'ciudad' => $ciudad,
                'nombre' => $nombre,
                'estado' => $this->estado($dato('estado')),
                ...$valores,
            ]);
            $resultado['nuevos']++;
        }

        return $resultado;
    }

    /**
     * La primera fila que tiene un título "Nombre…", y en qué columna está cada dato.
     *
     * @param  list<string>  $lineas
     * @return array{0: int, 1: array<string, int>|null}
     */
    private function encabezado(array $lineas): array
    {
        foreach ($lineas as $i => $linea) {
            $titulos = array_map(fn ($t) => Str::lower(Str::ascii(trim($t))), explode("\t", $linea));
            $mapa = [];

            foreach ($titulos as $j => $titulo) {
                // "Link Directo WhatsApp" es un enlace, no el número.
                if ($titulo === '' || str_starts_with($titulo, 'link') || str_starts_with($titulo, 'tipo')) {
                    continue;
                }
                foreach (self::COLUMNAS as $columna => $inicios) {
                    if (! isset($mapa[$columna]) && collect($inicios)->contains(fn ($p) => str_starts_with($titulo, $p))) {
                        $mapa[$columna] = $j;
                        break;
                    }
                }
            }

            if (isset($mapa['nombre'])) {
                return [$i, $mapa];
            }
        }

        return [0, null];
    }

    private function numero(string $valor): ?float
    {
        $valor = str_replace(',', '.', $valor);

        return is_numeric($valor) && (float) $valor <= 5 ? (float) $valor : null;
    }

    private function estado(string $valor): string
    {
        $clave = Str::lower(Str::ascii($valor));

        foreach (Prospecto::ESTADOS as $k => $nombre) {
            if ($clave !== '' && ($clave === $k || $clave === Str::lower(Str::ascii($nombre)))) {
                return $k;
            }
        }

        return 'pendiente';
    }
}
