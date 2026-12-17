<?php

use App\Models\SalesTemplate;
use Illuminate\Database\Migrations\Migration;

/**
 * Textos de turismo y hospedaje con el tono del WhatsApp general: saludo
 * cercano, qué se desarrolla, dónde funciona y la firma con el sitio. Sólo se
 * cambia un texto que nadie haya editado desde el panel.
 */
return new class extends Migration
{
    private const ANTERIOR = '/2026_12_17_000002_turismo_textos_concisos.php';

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
        $firma = "\n\nClaudio Aguilera\nwww.claudioaguilera.cl";

        return [
            'WhatsApp (reservas directas)' => "¿Cómo estás? Soy Claudio Aguilera.\n\nDesarrollo sistemas de reservas a la medida para cabañas y alojamientos: sitio web propio, reservas y pagos en línea con Webpay, calendario sincronizado con Airbnb y Booking.com, facturación electrónica con el SII y atención por WhatsApp con inteligencia artificial, todo conectado en un solo sistema.\n\nSi hoy pagas comisión por cada reserva de las plataformas, me gustaría mostrarte cómo recibir más reservas directas en tu propio sitio.".$firma,
            'WhatsApp (calendarios y sobreventa)' => "¿Cómo estás? Soy Claudio Aguilera.\n\nDesarrollo sistemas de reservas para cabañas y alojamientos con un solo calendario sincronizado con Airbnb, Booking.com y tus reservas directas, además de pagos con Webpay, facturación electrónica con el SII y avisos por WhatsApp.\n\nSi hoy actualizas los calendarios a mano o te ha pasado vender la misma fecha dos veces, me gustaría mostrarte cómo podría quedar todo en un solo lugar.".$firma,
            'WhatsApp (reservas por WhatsApp)' => "¿Cómo estás? Soy Claudio Aguilera.\n\nDesarrollo un asistente de WhatsApp con inteligencia artificial para cabañas y alojamientos: responde a cualquier hora la disponibilidad y los precios, toma la reserva, envía el link de pago con Webpay y confirma en el mismo chat. Todo queda conectado al calendario y a la facturación electrónica.\n\nSi hoy respondes cada consulta a mano, me gustaría mostrarte cómo funciona.".$firma,
            'WhatsApp (seguimiento)' => "¿Cómo estás? Soy Claudio Aguilera. Te escribí hace unos días por el sistema de reservas para alojamientos: reservas y pagos en línea, calendario sincronizado con las plataformas, facturación electrónica y asistente de WhatsApp con inteligencia artificial.\n\nSi te sirve, en 15 minutos te muestro cómo quedaría con tu alojamiento. ¿Te acomoda esta semana?".$firma,
        ];
    }
};
