<?php

use App\Models\SalesTemplate;
use Illuminate\Database\Migrations\Migration;

/**
 * Los textos de turismo y hospedaje mencionan ahora la facturación electrónica
 * y el asistente de WhatsApp con inteligencia artificial (los dos funcionan en
 * Catillo). Sólo se cambia un texto que nadie haya editado desde el panel.
 */
return new class extends Migration
{
    public function up(): void
    {
        $this->reemplazar(require __DIR__.'/2026_12_17_000000_add_plantillas_turismo_hospedaje.php', self::textos());
    }

    public function down(): void
    {
        $original = require __DIR__.'/2026_12_17_000000_add_plantillas_turismo_hospedaje.php';
        foreach (self::textos() as $canal => $nuevo) {
            SalesTemplate::where('industry', 'Turismo y Hospedaje')->where('channel', $canal)
                ->where('content', $nuevo)
                ->update(['content' => $original::plantillas()[$canal]]);
        }
    }

    private function reemplazar(object $original, array $textos): void
    {
        foreach ($textos as $canal => $nuevo) {
            SalesTemplate::where('industry', 'Turismo y Hospedaje')->where('channel', $canal)
                ->where('content', $original::plantillas()[$canal])
                ->update(['content' => $nuevo]);
        }
    }

    /** @return array<string, string> canal => texto */
    public static function textos(): array
    {
        return [
            'WhatsApp (reservas directas)' => "Hola, ¿cómo están? Soy Claudio Aguilera.\n\nTrabajo con cabañas y alojamientos que hoy pagan comisión por cada reserva que les llega por Airbnb o Booking.com. Desarrollo sistemas de reserva propios donde el huésped elige fechas, ve la disponibilidad real y paga en línea con Webpay, sin intermediarios.\n\nEs lo que funciona hoy en www.malalcaloft.cl y www.cabañasdecatillo.cl. En Catillo, además, la boleta o factura electrónica del SII se emite desde el mismo sistema y un asistente con inteligencia artificial atiende las consultas por WhatsApp.\n\n¿Les interesaría ver cómo podría quedar el suyo?",
            'WhatsApp (calendarios y sobreventa)' => "Hola, soy Claudio Aguilera. Les escribo por algo que se repite mucho en cabañas y hostales: una misma fecha vendida dos veces porque Airbnb, Booking.com y las reservas por WhatsApp se anotan por separado.\n\nDesarrollo sistemas de reservas con un solo calendario sincronizado con esas plataformas, para que cuando entra una reserva por cualquier lado las fechas se bloqueen en todos. Se puede sumar el pago con Webpay, la boleta o factura electrónica del SII y un asistente de WhatsApp con inteligencia artificial, como en www.cabañasdecatillo.cl.\n\nPueden ver el calendario funcionando en www.malalcaloft.cl. ¿Hoy sus calendarios están conectados o los actualizan a mano?",
            'WhatsApp (reservas por WhatsApp)' => "Hola, soy Claudio Aguilera. En turismo casi todas las consultas llegan por WhatsApp: ¿hay disponibilidad?, ¿cuánto sale?, ¿cómo pago? Responder eso a mano, a cualquier hora, quita tiempo y se pierden reservas.\n\nDesarrollo sistemas donde un asistente con inteligencia artificial responde por WhatsApp la disponibilidad y los precios, toma la reserva y envía el link de pago con Webpay. La confirmación llega al mismo chat, el recordatorio antes de la llegada sale por correo y la boleta o factura electrónica se emite desde el mismo sistema, sin que ustedes tengan que escribir cada mensaje.\n\nLo implementamos en www.cabañasdecatillo.cl. ¿Les gustaría ver cómo funciona?",
            'WhatsApp (seguimiento)' => "Hola de nuevo, soy Claudio Aguilera. Les escribí hace unos días por el sistema de reservas para alojamientos. Les dejo dos ejemplos funcionando, con reserva y pago en línea y calendario conectado a las plataformas: www.malalcaloft.cl y www.cabañasdecatillo.cl. Este último suma facturación electrónica y un asistente de WhatsApp con inteligencia artificial.\n\nSi les sirve, en 15 minutos les muestro cómo quedaría con sus cabañas o habitaciones. ¿Les acomoda esta semana?",
        ];
    }
};
