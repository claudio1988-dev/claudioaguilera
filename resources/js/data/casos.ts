/**
 * Los casos de éxito, uno por página (/casos/{slug}).
 *
 * El home muestra un resumen de cada uno y enlaza acá con "Ver caso completo".
 * Para agregar uno: sumarlo a esta lista y su slug a la ruta en routes/web.php.
 */
export type Caso = {
    slug: string;
    titulo: string;
    bajada: string;
    cliente: string;
    sector: string;
    desde: string;
    url?: string;
    imagenes: string[];
    color: string;
    colorSuave: string;
    desafio: string[];
    solucion: { titulo: string; texto: string }[];
    resultados: { cifra: string; texto: string }[];
    testimonio?: {
        nombre: string;
        cargo: string;
        imagen?: string;
        iniciales?: string;
        texto: string[];
    };
};

export const CASOS: Caso[] = [
    {
        slug: 'concanon-opticas-sabayaty',
        titulo: 'Concanon + Ópticas Sabayaty',
        bajada: 'Dos sistemas antiguos reemplazados por plataformas nuevas, sin detener la operación.',
        cliente: 'Concanon y Ópticas Sabayaty',
        sector: 'Distribución mayorista y retail óptico',
        desde: '2026',
        url: 'https://www.opticasabayaty.cl',
        imagenes: ['/tecnologias/portafolio/concanon.jpg', '/tecnologias/portafolio/opticasabayaty.jpg'],
        color: '#a3e635',
        colorSuave: 'rgba(163, 230, 53, 0.1)',
        desafio: [
            'Concanon importa y distribuye marcos ópticos a ópticas de todo Chile; Ópticas Sabayaty es su cadena de ópticas, con dos sucursales y una tienda en línea. Cada una funcionaba con un sistema antiguo: un ERP heredado para la distribuidora y una tienda con panel obsoleto para las ópticas.',
            'Los dos sistemas ya no daban abasto: procesos manuales, facturación lenta, catálogo sin filtros útiles y poca información para decidir. Y había una condición que no se podía negociar: la empresa no podía dejar de vender, facturar ni atender mientras se cambiaba el sistema.',
        ],
        solucion: [
            {
                titulo: 'Migración en paralelo, sin pausa',
                texto: 'Las plataformas nuevas conviven con los sistemas anteriores sobre los mismos datos. Así se reemplazó módulo a módulo: el equipo pasaba a la pantalla nueva cuando estaba lista, y el resto seguía funcionando como siempre.',
            },
            {
                titulo: 'Catálogo B2B para ópticas',
                texto: 'Las ópticas clientes compran en línea en un catálogo con stock real, filtros por marca, tipo (sobrelente, acetato, metálico, TR90, sol) y público, en un dominio propio separado del ERP.',
            },
            {
                titulo: 'Facturación electrónica ante el SII',
                texto: 'Facturas, boletas, notas de crédito y guías de despacho desde el mismo sistema. Las notas de venta grandes se facturan en lote, repartidas en varios documentos, y la anulación arma su nota de crédito sola.',
            },
            {
                titulo: 'Tienda y atención en las ópticas',
                texto: 'Tienda en línea con probador virtual por cámara, reserva de horas, recetas con los datos del tecnólogo, venta en sucursal con la matriz de precios de cristales, inventario por sucursal y bodega.',
            },
            {
                titulo: 'WhatsApp e inteligencia artificial',
                texto: 'Campañas y conversaciones por WhatsApp con los pacientes, fotos de producto generadas con IA en cinco posiciones y un asistente que responde consultas de gestión sobre los datos de la empresa.',
            },
        ],
        resultados: [
            { cifra: '2 en 1', texto: 'Distribuidora y ópticas conectadas en tiempo real' },
            { cifra: '+7.000', texto: 'Productos migrados sin perder historial' },
            { cifra: '0', texto: 'Días de operación detenida por la migración' },
            { cifra: 'SII', texto: 'Facturación electrónica integrada, también en lote' },
        ],
        testimonio: {
            nombre: 'Juan Pablo',
            cargo: 'Gerente · Concanon y Ópticas Sabayaty',
            iniciales: 'JP',
            texto: [
                'Teníamos dos sistemas antiguos, uno para la distribuidora y otro para las ópticas, que ya no daban para más. Claudio los reemplazó por plataformas nuevas sin que tuviéramos que detener la operación.',
                'Hoy las ópticas nos compran en un catálogo B2B, facturamos ante el SII desde el mismo sistema y la tienda tiene probador virtual. Lo que más valoro es la respuesta: cada ajuste que pedimos llega rápido y bien hecho.',
            ],
        },
    },
    {
        slug: 'lunasuite-ascolor',
        titulo: 'LunaSuite para Ascolor',
        bajada: 'De planillas Excel y archivadores a un sistema de gestión completo en la nube.',
        cliente: 'Ascolor',
        sector: 'Diseño publicitario y producción en artes gráficas',
        desde: '2023',
        url: 'https://www.lunasuite.cl',
        imagenes: ['/tecnologias/portafolio/lunasuite2.jpg'],
        color: '#01D0FF',
        colorSuave: 'rgba(1, 208, 255, 0.1)',
        desafio: [
            'Ascolor trabajaba con planillas Excel y archivadores repletos de papeles. Cada pedido se imprimía con dobles copias, una para el taller y otra para el cliente, y seguir el estado de un trabajo era un caos logístico.',
        ],
        solucion: [
            {
                titulo: 'Un ecosistema SaaS a medida',
                texto: 'LunaSuite nació para resolver la operación de Ascolor: un sistema multi-tenant en la nube que hoy también usan otras PyMEs.',
            },
            {
                titulo: 'Pedidos, órdenes de trabajo y despachos',
                texto: 'Cada pedido se sigue en tiempo real, del ingreso a la producción y al despacho, sin papeles.',
            },
            {
                titulo: 'Clientes avisados por WhatsApp',
                texto: 'Las notificaciones al cliente salen solas por WhatsApp en cada etapa del pedido.',
            },
            {
                titulo: 'Facturación electrónica integrada',
                texto: 'Los documentos tributarios se emiten desde el mismo sistema, sin pasar por otra plataforma.',
            },
        ],
        resultados: [
            { cifra: '80%', texto: 'Reducción en tiempos de reporte' },
            { cifra: '100%', texto: 'Trazabilidad de producción' },
        ],
        testimonio: {
            nombre: 'Javiera Fuentes',
            cargo: 'Ascolor · Diseño Publicitario',
            imagen: '/tecnologias/personas/javiera.png',
            texto: [
                'Claudio transformó completamente nuestra gestión con LunaSuite. Antes de implementar el sistema, en As Color trabajábamos todo con planillas Excel y archivadores repletos de papeles. Teníamos que imprimir cada pedido con dobles copias, una para el taller y otra para el cliente; era un caos logístico.',
                'Hoy, el cambio ha sido absoluto. Ahora tengo el control total y en tiempo real de cada pedido, órdenes de trabajo y despachos. Todo está automatizado, incluyendo las notificaciones directas por WhatsApp al cliente.',
            ],
        },
    },
    {
        slug: 'malalca-loft',
        titulo: 'Malalca Loft',
        bajada: 'Reservas sincronizadas con Airbnb y Booking.com, sin sobreventa.',
        cliente: 'Malalca Loft',
        sector: 'Lodge de montaña',
        desde: '2024',
        url: 'https://www.malalcaloft.cl',
        imagenes: ['/tecnologias/portafolio/malalcaloft.jpg'],
        color: '#FF4D4D',
        colorSuave: 'rgba(255, 77, 77, 0.1)',
        desafio: [
            'Malalca Loft vende sus noches en su propio sitio, en Airbnb y en Booking.com. Mantener los tres calendarios al día a mano era lento y arriesgaba la sobreventa: la misma noche reservada por dos huéspedes.',
        ],
        solucion: [
            {
                titulo: 'Motor de sincronización iCal',
                texto: 'Los calendarios de Airbnb y Booking.com se leen y se publican automáticamente: una reserva en cualquier canal bloquea la fecha en los demás.',
            },
            {
                titulo: 'Reservas en el sitio propio',
                texto: 'El huésped ve la disponibilidad real y reserva directo, sin comisión de plataforma.',
            },
        ],
        resultados: [
            { cifra: '0', texto: 'Sobreventas entre canales' },
            { cifra: '3', texto: 'Canales de venta sincronizados' },
        ],
        testimonio: {
            nombre: 'Emilio Araya',
            cargo: 'Malalca Loft · Lodge de Montaña',
            iniciales: 'EA',
            texto: [
                'Claudio desarrolló una solución excepcional para Malalca Loft. La implementación del motor iCal y la sincronización con Airbnb y Booking han optimizado totalmente nuestra operación. Ahora gestionamos reservas sin errores de overbooking y con una automatización que antes parecía imposible. Un profesional técnico de primer nivel.',
            ],
        },
    },
    {
        slug: 'cabanas-de-catillo',
        titulo: 'Cabañas de Catillo',
        bajada: 'Plataforma todo-en-uno de reservas directas sin comisiones, sincronización con Airbnb y Booking, pagos online, facturación electrónica SII y agente IA 24/7 por WhatsApp.',
        cliente: 'Cabañas de Catillo',
        sector: 'Turismo y alojamiento de cabañas',
        desde: '2025',
        url: 'https://www.xn--cabaasdecatillo-1qb.cl/',
        imagenes: ['/tecnologias/portafolio/cabanasdecatillo.jpg'],
        color: '#10B981',
        colorSuave: 'rgba(16, 185, 129, 0.1)',
        desafio: [
            'En el rubro de cabañas turísticas, depender solo de plataformas externas significa ceder comisiones en cada estadía y arriesgar sobreventas cuando se gestionan reservas a mano entre el sitio web, Airbnb, Booking.com y WhatsApp.',
            'Además, responder cotizaciones repetitivas de disponibilidad y precios a cualquier hora, controlar abonos del 50%, coordinar recepciones diarias y emitir boletas o facturas ante el SII consumía horas clave de la operación todos los días.',
        ],
        solucion: [
            {
                titulo: 'Motor de reservas directas sin comisiones',
                texto: 'Buscador en tiempo real por fechas y cantidad de huéspedes, reserva directa sin registro obligatorio, portal privado del huésped con enlace único, galería administrable y tarjeta digital NFC/QR con descarga directa de contacto.',
            },
            {
                titulo: 'Pagos online multi-pasarela y control de abonos',
                texto: 'Cobro integrado con Webpay Plus (Transbank), Mercado Pago y reporte de transferencia bancaria. Soporta abono del 50%, seguimiento de pagos parciales y liberación automática cada minuto de reservas impagas.',
            },
            {
                titulo: 'Channel Manager iCal bidireccional',
                texto: 'Sincronización automática cada 15 minutos con Airbnb y Booking.com, importando bloqueos externos y exportando el calendario de cada cabaña para eliminar el riesgo de sobreventas.',
            },
            {
                titulo: 'Recepción diaria, CRM y tarifas dinámicas',
                texto: 'Panel de llegadas y salidas con cambio automático de estados Check-in y Check-out, base histórica de huéspedes, precios configurables por temporada o feriados y catálogo de extras como mascota, leña, tinaja o late check-out.',
            },
            {
                titulo: 'WhatsApp Business + Agente IA 24/7',
                texto: 'Atención automática que consulta disponibilidad real, calcula totales y envía enlaces listos para reservar. Interpreta audios, imágenes y PDF, se pausa al detectar respuesta humana, entrega accesos solo a reservas confirmadas e incluye campañas masivas y métricas.',
            },
            {
                titulo: 'Facturación electrónica SII integrada',
                texto: 'Emisión directa de boletas, facturas y notas de crédito electrónicas desde cada reserva o en modalidad libre, con búsqueda automática por RUT, anulación y descarga del PDF tributario oficial.',
            },
            {
                titulo: 'Asistente Gerencial IA y finanzas',
                texto: 'Chat ejecutivo para consultar ingresos, ocupación, saldos por cobrar y gastos en lenguaje natural con datos en tiempo real, acompañado de tablero financiero y control de egresos por categoría.',
            },
            {
                titulo: 'Correos automáticos, SEO y seguridad',
                texto: 'Editor visual de plantillas de correo, envío diario automático de recordatorios de llegada, gestión SEO con mapa de sitio dinámico y acceso administrativo protegido con autenticación en dos pasos (2FA).',
            },
        ],
        resultados: [
            { cifra: '0%', texto: 'Comisión en reservas directas desde la web' },
            { cifra: '24/7', texto: 'Cotización y atención automática con IA en WhatsApp' },
            { cifra: '0', texto: 'Sobreventas con sincronización cada 15 minutos' },
            { cifra: 'SII', texto: 'Boletas y facturas electrónicas integradas en la reserva' },
        ],
    },
];

export const caso = (slug: string) => CASOS.find((c) => c.slug === slug);
