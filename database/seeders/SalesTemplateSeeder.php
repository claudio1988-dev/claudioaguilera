<?php

namespace Database\Seeders;

use App\Models\SalesTemplate;
use Illuminate\Database\Seeder;

class SalesTemplateSeeder extends Seeder
{
    /**
     * Seed the initial prospecting templates.
     */
    public function run(): void
    {
        $templates = [
            [
                'industry' => 'Servicios e Ingeniería',
                'channel' => 'WhatsApp',
                'content' => 'Hola, soy Claudio Aguilera. Les escribo porque ayudo a empresas de la zona a dejar atrás el desorden de las planillas Excel y el trabajo duplicado. Centralizamos todo en un solo sistema a medida: desde la captación de clientes en la web, hasta el control operativo y la facturación electrónica automática con el SII, para que no tengan que digitar nada a mano. Hace poco implementamos esta automatización con éxito en www.geotop.cl. ¿Tienen hoy su operación 100% conectada o todavía hay cuellos de botella manuales que les quitan tiempo al equipo?',
            ],
            [
                'industry' => 'Comercio y Retail',
                'channel' => 'WhatsApp',
                'content' => 'Hola, soy Claudio Aguilera. Les escribo brevemente porque me especializo en digitalizar negocios de punta a punta. Conecto sus ventas online directamente con su inventario, bodegas y el SII, para que dejen de perder horas cruzando datos entre sistemas que no conversan entre sí. Pueden ver un ejemplo de cómo optimizamos esto en www.arauelectricidad.cl. ¿Actualmente tienen su gestión automatizada o les interesaría ver cómo podríamos ahorrarles ese trabajo administrativo?',
            ],
            [
                'industry' => 'General (Auditoría)',
                'channel' => 'WhatsApp',
                'content' => 'Hola, soy Claudio Aguilera. Les escribo porque me especializo en conectar las operaciones internas de las empresas con su presencia web. Noté que muchos negocios pierden horas valiosas cuadrando ventas, turnos y facturación en sistemas separados, así que desarrollamos soluciones a medida para automatizar todo esto, como lo hicimos en www.serviciosaustral.com. Estoy ofreciendo una auditoría rápida de procesos digitales sin costo para evaluar dónde se puede optimizar. ¿Les interesaría que coordinemos una breve llamada de 10 minutos la próxima semana para revisarlo?',
            ],
            [
                'industry' => 'Objeción Presupuesto',
                'channel' => 'WhatsApp',
                'content' => 'Lo entiendo perfectamente. Precisamente por eso, para empresas que necesitan organizar sus procesos pero no tienen el presupuesto para un sistema propio desde cero, ofrezco acceso a LunaSuite, una plataforma integral que ya tengo desarrollada. Funciona mediante una suscripción mensual mucho más accesible y les permite controlar su facturación, operaciones y ventas de inmediato. ¿Les interesaría ver una demo rápida de cómo funciona?',
            ],
        ];

        foreach ($templates as $template) {
            SalesTemplate::updateOrCreate(
                ['industry' => $template['industry'], 'channel' => $template['channel']],
                ['content' => $template['content']],
            );
        }
    }
}
