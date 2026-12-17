<?php

use App\Models\SalesTemplate;
use Illuminate\Database\Migrations\Migration;

/**
 * Textos de turismo y hospedaje más cortos: sin nombrar clientes, con el sitio
 * propio, lo que hace el sistema y qué problema resuelve. Sólo se cambia un
 * texto que nadie haya editado desde el panel.
 */
return new class extends Migration
{
    private const ANTERIOR = '/2026_12_17_000001_turismo_facturacion_e_ia.php';

    public function up(): void
    {
        $anterior = (require __DIR__.self::ANTERIOR)::textos();
        foreach (self::textos() as $canal => $nuevo) {
            $this->cambiar($canal, $anterior[$canal], $nuevo);
        }
    }

    public function down(): void
    {
        $anterior = (require __DIR__.self::ANTERIOR)::textos();
        foreach (self::textos() as $canal => $nuevo) {
            $this->cambiar($canal, $nuevo, $anterior[$canal]);
        }
    }

    private function cambiar(string $canal, string $de, string $a): void
    {
        SalesTemplate::where('industry', 'Turismo y Hospedaje')->where('channel', $canal)
            ->where('content', $de)
            ->update(['content' => $a]);
    }

    /** @return array<string, string> canal => texto */
    public static function textos(): array
    {
        return [
            'WhatsApp (reservas directas)' => "Hola, soy Claudio Aguilera. Desarrollo sistemas de reservas para cabañas y alojamientos, para que dejen de pagar comisión por cada reserva de Airbnb o Booking.com.\n\nEl huésped reserva y paga con Webpay en su propio sitio, el calendario se sincroniza con las plataformas y la boleta o factura electrónica se emite desde el mismo sistema.\n\nMás información en www.claudioaguilera.cl. ¿Les interesa verlo?",
            'WhatsApp (calendarios y sobreventa)' => "Hola, soy Claudio Aguilera. ¿Les ha pasado vender la misma fecha dos veces por llevar Airbnb, Booking.com y WhatsApp por separado?\n\nDesarrollo sistemas de reservas con un solo calendario sincronizado con todas las plataformas, pago con Webpay y facturación electrónica del SII.\n\nMás información en www.claudioaguilera.cl. ¿Hoy actualizan sus calendarios a mano?",
            'WhatsApp (reservas por WhatsApp)' => "Hola, soy Claudio Aguilera. Responder a mano por WhatsApp cuánto sale y si hay disponibilidad quita tiempo y hace perder reservas.\n\nDesarrollo un asistente con inteligencia artificial que responde por WhatsApp a cualquier hora, toma la reserva, envía el link de pago con Webpay y confirma en el mismo chat. Todo queda en un sistema con calendario sincronizado y facturación electrónica.\n\nMás información en www.claudioaguilera.cl. ¿Les gustaría verlo funcionando?",
            'WhatsApp (seguimiento)' => "Hola de nuevo, soy Claudio Aguilera. Les escribí por el sistema de reservas para alojamientos: reserva y pago en línea, calendario sincronizado con Airbnb y Booking.com, facturación electrónica y asistente de WhatsApp con inteligencia artificial.\n\nPueden verlo en www.claudioaguilera.cl. ¿Les muestro en 15 minutos cómo quedaría con su alojamiento?",
        ];
    }
};
