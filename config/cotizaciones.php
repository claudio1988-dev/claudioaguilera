<?php

/**
 * Quién cotiza: el encabezado y el pie de las cotizaciones en PDF.
 * Los datos de contacto se completan en el .env del servidor.
 */
return [
    'nombre' => env('COTIZACION_NOMBRE', 'Claudio Aguilera'),
    'giro' => env('COTIZACION_GIRO', 'Desarrollo de software a medida'),
    'rut' => env('COTIZACION_RUT'),
    'email' => env('COTIZACION_EMAIL'),
    'telefono' => env('COTIZACION_TELEFONO'),
    'sitio' => env('COTIZACION_SITIO', 'www.claudioaguilera.cl'),
    'iva' => 0.19,
    'validez_dias' => 15,
    'condiciones' => "50% al aceptar la cotización y 50% a la entrega.\nValores netos en pesos chilenos, más IVA.",
];
