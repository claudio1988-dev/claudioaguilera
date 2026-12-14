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
            [
                'industry' => 'Turismo y Hospedaje',
                'channel' => 'WhatsApp',
                'content' => 'Hola, soy Claudio Aguilera. Les escribo porque trabajo con cabañas y alojamientos turísticos que pierden reservas o sufren sobreventas por manejar Airbnb, Booking.com y las reservas directas por separado. Desarrollo sitios de reserva propios con el calendario sincronizado en tiempo real con esas plataformas, para que tengan una sola disponibilidad actualizada y reciban reservas directas sin depender solo de las comisiones. Pueden ver cómo funciona en www.malalcaloft.cl. ¿Hoy tienen sus calendarios conectados o los actualizan a mano?',
            ],
            [
                'industry' => 'Alimentos y Consumo Masivo',
                'channel' => 'WhatsApp',
                'content' => 'Hola, soy Claudio Aguilera. Les escribo porque ayudo a marcas de alimentos y productos de consumo a vender directo al cliente final a través de su propia tienda online. Desarrollo e-commerce con pago en línea integrado y contenido que atrae clientes, como el recetario interactivo que implementamos en www.arrozsantaregina.cl. ¿Hoy están vendiendo online directamente o dependen solo de distribuidores y supermercados?',
            ],
            [
                'industry' => 'Arquitectura y Diseño',
                'channel' => 'WhatsApp',
                'content' => 'Hola, soy Claudio Aguilera. Les escribo porque en arquitectura y diseño el portafolio es la principal carta de presentación, y muchas veces el sitio web no le hace justicia al trabajo del estudio. Desarrollo plataformas visuales a medida, rápidas y pensadas para mostrar proyectos con impacto y convertir visitas en contactos, como lo hicimos en www.cumbresarq.com. ¿Les interesaría ver algunas ideas de cómo podría verse su portafolio online?',
            ],
            [
                'industry' => 'Consultoría y Capacitación',
                'channel' => 'WhatsApp',
                'content' => 'Hola, soy Claudio Aguilera. Les escribo porque trabajo con consultoras y OTEC que manejan cursos, inscripciones y capacitaciones SENCE entre correos y planillas. Desarrollo plataformas a medida que presentan su oferta de cursos, captan interesados y ordenan la gestión de capacitaciones en un solo lugar, como en www.felipecontreras.cl. ¿Cómo están gestionando hoy las inscripciones y el seguimiento de sus cursos?',
            ],
            [
                'industry' => 'Servicios Técnicos y Mantención',
                'channel' => 'WhatsApp',
                'content' => 'Hola, soy Claudio Aguilera. Les escribo porque ayudo a empresas de servicios técnicos (climatización, electricidad, mantención) a que su sitio web trabaje como un vendedor más: catálogo técnico ordenado, buen posicionamiento en Google y canales directos para que el cliente pida cotización o soporte. Es lo que implementamos en www.dnsservicios.cl y www.rpmelectro.cl. ¿Hoy les llegan solicitudes de cotización desde su web o casi todo viene por recomendación?',
            ],
            [
                'industry' => 'Distribuidoras y Mayoristas (B2B)',
                'channel' => 'WhatsApp',
                'content' => 'Hola, soy Claudio Aguilera. Les escribo porque ayudo a distribuidoras a recibir pedidos online de empresas y particulares, en vez de tomarlos a mano por WhatsApp o correo. Desarrollo plataformas B2B y B2C con catálogo dinámico, precios según tipo de cliente y pago integrado, como en www.arauelectricidad.cl. ¿Hoy sus clientes pueden hacer pedidos en línea o todo pasa por un vendedor?',
            ],
            [
                'industry' => 'PyMEs (LunaSuite)',
                'channel' => 'WhatsApp',
                'content' => 'Hola, soy Claudio Aguilera. Les escribo porque desarrollé LunaSuite, una plataforma pensada para PyMEs que reúne CRM, ventas e inventario en un solo lugar, para dejar atrás las planillas y los sistemas que no conversan entre sí. Funciona con una suscripción mensual accesible y se puede empezar a usar de inmediato, sin desarrollar nada desde cero. Pueden conocerla en www.lunasuite.cl. ¿Les interesaría ver una demo de 15 minutos aplicada a su negocio?',
            ],
            [
                'industry' => 'Ópticas',
                'channel' => 'WhatsApp',
                'content' => 'Hola, soy Claudio Aguilera. Les escribo porque trabajo con ópticas que manejan la agenda, las recetas, las ventas de mesón y la tienda online en sistemas separados, o derechamente en papel. Hace poco renové por completo el sistema de Ópticas Sabayaty: reserva de horas en línea, ficha con la receta del tecnólogo que pasa directo a la nota de venta, precio de los cristales según la graduación, stock por sucursal, facturación electrónica con el SII y tienda online con probador virtual por cámara. Todo sin detener la atención ni un día. Pueden verlo en www.opticasabayaty.cl. ¿Cómo están manejando hoy las recetas y la venta de cristales?',
            ],
            [
                'industry' => 'Ópticas',
                'channel' => 'Email',
                'content' => "Asunto: Agenda, recetas y ventas de su óptica en un solo sistema\n\nHola, [nombre]:\n\nSoy Claudio Aguilera y desarrollo sistemas a medida. Trabajo con ópticas, y hace poco terminé de renovar la plataforma de Ópticas Sabayaty y de su distribuidora, Concanon.\n\nEn muchas ópticas la hora se agenda en un cuaderno o por WhatsApp, la receta queda en papel y la venta se vuelve a escribir en otro sistema. En Sabayaty hoy todo está conectado:\n\n- Reserva de horas en línea y ficha del paciente con su receta.\n- La receta pasa a la nota de venta validando el RUT del paciente, y el precio de los cristales sale de la matriz según la graduación.\n- Stock por sucursal, caja y facturación electrónica con el SII.\n- Tienda online con probador virtual por cámara y campañas por WhatsApp a sus pacientes.\n\nEl cambio se hizo sin detener la atención ni un día. Su gerente lo resume así: \"Lo que más valoro es la respuesta: cada ajuste que pedimos llega rápido y bien hecho.\"\n\nPueden ver el caso completo en www.claudioaguilera.cl/casos/concanon-opticas-sabayaty.\n\n¿Les acomoda una llamada de 15 minutos esta semana para conocer cómo funciona hoy su óptica?\n\nSaludos,\nClaudio Aguilera\nwww.claudioaguilera.cl",
            ],
            [
                'industry' => 'Ópticas',
                'channel' => 'WhatsApp (seguimiento)',
                'content' => 'Hola de nuevo, soy Claudio Aguilera. Les escribí hace unos días por el sistema para ópticas. Les dejo el caso de Ópticas Sabayaty, donde reemplazamos el sistema antiguo sin detener la atención: www.claudioaguilera.cl/casos/concanon-opticas-sabayaty. Si les sirve, en 15 minutos les muestro cómo una hora agendada termina en una nota de venta con la receta ya cargada. ¿Les acomoda esta semana?',
            ],
            [
                'industry' => 'Ópticas',
                'channel' => 'WhatsApp (tienda online)',
                'content' => 'Hola, soy Claudio Aguilera. Les escribo porque desarrollo tiendas online pensadas para ópticas: catálogo de armazones con filtros por tipo y público, pedido del armazón con sus cristales y un probador virtual para que el cliente se pruebe los lentes con la cámara del celular. Es lo que implementamos en www.opticasabayaty.cl, conectado al stock real de sus sucursales y a la reserva de horas. ¿Hoy venden armazones por internet o solo en la óptica?',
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
