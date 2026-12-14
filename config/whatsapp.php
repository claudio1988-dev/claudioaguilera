<?php

/*
 * WhatsApp con la API oficial de Meta (Cloud API): la bandeja, las burbujas
 * del panel, el envío a prospectos y las campañas.
 *
 * Las credenciales se cargan desde el panel (WhatsApp → Conexión) y quedan
 * cifradas en la base (ver Services\Whatsapp\Conexion). Si el .env trae
 * alguna, manda el .env. Nunca van en el repositorio.
 */
return [

    'token' => env('WHATSAPP_TOKEN'),
    'phone_number_id' => env('WHATSAPP_PHONE_NUMBER_ID'),
    'waba_id' => env('WHATSAPP_WABA_ID'),

    // Con éste se comprueba la firma de cada aviso de Meta (X-Hub-Signature-256).
    'app_secret' => env('WHATSAPP_APP_SECRET'),

    // El que se escribe en Meta al registrar el webhook.
    'verify_token' => env('WHATSAPP_VERIFY_TOKEN'),

    // v25.0 dura hasta julio de 2028.
    'graph_url' => rtrim(env('WHATSAPP_GRAPH_URL', 'https://graph.facebook.com/v25.0'), '/'),

    // Para los enlaces públicos (imágenes de plantillas que Meta descarga) y el webhook.
    'url_publica' => rtrim((string) env('WHATSAPP_URL_PUBLICA', env('APP_URL', '')), '/'),

    'campanas' => [
        // Lo que cobra Meta por mensaje de marketing en Chile, en dólares. REFERENCIA sin confirmar.
        'precio_mensaje_usd' => (float) env('WHATSAPP_PRECIO_MARKETING_USD', 0.0889),

        // Mensajes por minuto: de a poco, para cuidar la calidad del número.
        'por_minuto' => (int) env('WHATSAPP_CAMPANA_POR_MINUTO', 15),

        'max_destinatarios' => (int) env('WHATSAPP_CAMPANA_MAXIMO', 500),
    ],

    // Días que se guardan los avisos crudos de Meta (los mensajes no se borran).
    'dias_eventos' => (int) env('WHATSAPP_DIAS_EVENTOS', 60),
];
