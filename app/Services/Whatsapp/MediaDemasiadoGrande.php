<?php

namespace App\Services\Whatsapp;

use RuntimeException;

/** Un archivo que no se baja por su tamaño: reintentar no lo cambia. */
class MediaDemasiadoGrande extends RuntimeException {}
