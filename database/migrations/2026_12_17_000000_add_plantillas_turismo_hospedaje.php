<?php

use App\Models\SalesTemplate;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Más textos de prospección por WhatsApp para hospedaje y turismo. Cada uno
 * lleva una copia propia de las imágenes de la plantilla original del rubro:
 * al borrar una imagen se borra su archivo, así que no se comparten.
 */
return new class extends Migration
{
    public const INDUSTRIA = 'Turismo y Hospedaje';

    public function up(): void
    {
        $origen = SalesTemplate::where('industry', self::INDUSTRIA)->where('channel', 'WhatsApp')->first();
        $disco = Storage::disk('public');

        foreach (self::plantillas() as $canal => $texto) {
            $plantilla = SalesTemplate::firstOrCreate(
                ['industry' => self::INDUSTRIA, 'channel' => $canal],
                ['content' => $texto],
            );

            if (! $origen || $plantilla->imagenes()->exists()) {
                continue;
            }

            foreach ($origen->imagenes as $imagen) {
                $ruta = $imagen->getRawOriginal('ruta');
                if (! $disco->exists($ruta)) {
                    continue;
                }
                $nueva = 'plantillas/'.Str::random(40).'.'.pathinfo($ruta, PATHINFO_EXTENSION);
                $disco->copy($ruta, $nueva);
                $plantilla->imagenes()->create(['ruta' => $nueva, 'orden' => $imagen->orden]);
            }
        }
    }

    public function down(): void
    {
        $disco = Storage::disk('public');
        SalesTemplate::where('industry', self::INDUSTRIA)
            ->whereIn('channel', array_keys(self::plantillas()))
            ->get()
            ->each(function (SalesTemplate $plantilla) use ($disco) {
                foreach ($plantilla->imagenes as $imagen) {
                    $disco->delete($imagen->getRawOriginal('ruta'));
                }
                $plantilla->delete();
            });
    }

    /** @return array<string, string> canal => texto */
    public static function plantillas(): array
    {
        return [
            'WhatsApp (reservas directas)' => "Hola, ¿cómo están? Soy Claudio Aguilera.\n\nTrabajo con cabañas y alojamientos que hoy pagan comisión por cada reserva que les llega por Airbnb o Booking.com. Desarrollo sitios de reserva propios donde el huésped elige fechas, ve la disponibilidad real y paga en línea con Webpay, sin intermediarios.\n\nEs lo que funciona hoy en www.cabañasdecatillo.cl y www.malalcaloft.cl.\n\n¿Les interesaría ver cómo podría quedar el suyo?",
            'WhatsApp (calendarios y sobreventa)' => "Hola, soy Claudio Aguilera. Les escribo por algo que se repite mucho en cabañas y hostales: una misma fecha vendida dos veces porque Airbnb, Booking.com y las reservas por WhatsApp se anotan por separado.\n\nDesarrollo sistemas de reservas con un solo calendario sincronizado con esas plataformas, para que cuando entra una reserva por cualquier lado las fechas se bloqueen en todos.\n\nPueden verlo funcionando en www.malalcaloft.cl. ¿Hoy sus calendarios están conectados o los actualizan a mano?",
            'WhatsApp (reservas por WhatsApp)' => "Hola, soy Claudio Aguilera. En turismo casi todas las consultas llegan por WhatsApp: ¿hay disponibilidad?, ¿cuánto sale?, ¿cómo pago? Responder eso a mano, a cualquier hora, quita tiempo y se pierden reservas.\n\nDesarrollo sistemas donde un asistente responde por WhatsApp la disponibilidad y los precios, toma la reserva y envía el link de pago con Webpay. La confirmación llega al mismo chat y el recordatorio antes de la llegada, por correo, sin que ustedes tengan que escribir cada mensaje.\n\nLo implementamos en www.cabañasdecatillo.cl. ¿Les gustaría ver cómo funciona?",
            'WhatsApp (seguimiento)' => "Hola de nuevo, soy Claudio Aguilera. Les escribí hace unos días por el sistema de reservas para alojamientos. Les dejo dos ejemplos funcionando: www.cabañasdecatillo.cl y www.malalcaloft.cl, con reserva y pago en línea y calendario conectado a las plataformas.\n\nSi les sirve, en 15 minutos les muestro cómo quedaría con sus cabañas o habitaciones. ¿Les acomoda esta semana?",
        ];
    }
};
