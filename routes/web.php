<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\SalesTemplateController;
use App\Http\Controllers\ClienteController;
use App\Http\Controllers\ProyectoController;
use App\Http\Controllers\ProspectoController;
use App\Http\Controllers\Whatsapp;

Route::get('/', function () {
    return Inertia::render('HomePage');
})->name('home');

// Un caso de éxito por página. Los textos viven en resources/js/data/casos.ts:
// al agregar uno, sumar acá su slug.
Route::get('/casos/{slug}', fn (string $slug) => Inertia::render('CasoDeExito', ['slug' => $slug]))
    ->whereIn('slug', ['concanon-opticas-sabayaty', 'lunasuite-ascolor', 'malalca-loft', 'cabanas-de-catillo'])
    ->name('casos.show');

Route::post('/contact', [ContactController::class, 'send'])->name('contact.send');
Route::post('/budget', [ContactController::class, 'sendBudget'])->name('budget.send');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    Route::get('sales-templates', [SalesTemplateController::class, 'index'])->name('sales-templates.index');
    Route::patch('sales-templates/{template}', [SalesTemplateController::class, 'update'])->name('sales-templates.update');
    Route::post('sales-templates/{template}/imagenes', [SalesTemplateController::class, 'subirImagen'])->name('sales-templates.imagenes.store');
    Route::delete('sales-templates/imagenes/{imagen}', [SalesTemplateController::class, 'borrarImagen'])->name('sales-templates.imagenes.destroy');

    Route::resource('clientes', ClienteController::class)->parameters(['clientes' => 'cliente']);
    Route::resource('proyectos', ProyectoController::class)->except('show')->parameters(['proyectos' => 'proyecto']);

    // Prospección: directorio por rubro y ciudad, con el historial de cada contacto.
    Route::get('prospectos', [ProspectoController::class, 'index'])->name('prospectos.index');
    Route::post('prospectos', [ProspectoController::class, 'store'])->name('prospectos.store');
    Route::post('prospectos/importar', [ProspectoController::class, 'importar'])->name('prospectos.importar');
    Route::patch('prospectos/{prospecto}', [ProspectoController::class, 'update'])->name('prospectos.update');
    Route::delete('prospectos/{prospecto}', [ProspectoController::class, 'destroy'])->name('prospectos.destroy');
    Route::post('prospectos/{prospecto}/contactos', [ProspectoController::class, 'contactar'])->name('prospectos.contactar');
    Route::post('prospectos/{prospecto}/cliente', [ProspectoController::class, 'convertir'])->name('prospectos.convertir');
    Route::post('prospectos/{prospecto}/documentos', [\App\Http\Controllers\ProspectoDocumentoController::class, 'store'])->name('prospectos.documentos.store');
    Route::post('prospectos/{prospecto}/cotizaciones', [\App\Http\Controllers\ProspectoDocumentoController::class, 'cotizar'])->name('prospectos.cotizar');
    Route::post('prospectos/documentos/{documento}/whatsapp', [\App\Http\Controllers\ProspectoDocumentoController::class, 'whatsapp'])->name('prospectos.documentos.whatsapp');
    Route::get('prospectos/documentos/{documento}', [\App\Http\Controllers\ProspectoDocumentoController::class, 'show'])->name('prospectos.documentos.show');
    Route::delete('prospectos/documentos/{documento}', [\App\Http\Controllers\ProspectoDocumentoController::class, 'destroy'])->name('prospectos.documentos.destroy');

    // WhatsApp (API de Meta): bandeja, burbujas, conexión y campañas.
    Route::prefix('whatsapp')->name('whatsapp.')->group(function () {
        Route::get('/', [Whatsapp\BandejaController::class, 'index'])->name('index');
        Route::get('conversaciones', [Whatsapp\BandejaController::class, 'conversaciones'])->name('conversaciones');
        Route::get('novedades', [Whatsapp\BandejaController::class, 'novedades'])->name('novedades');
        Route::post('iniciar', [Whatsapp\BandejaController::class, 'iniciar'])->name('iniciar');
        Route::get('prospecto/{prospecto}', [Whatsapp\BandejaController::class, 'paraProspecto'])->whereNumber('prospecto')->name('prospecto');
        Route::get('conversaciones/{conversacion}', [Whatsapp\BandejaController::class, 'mostrar'])->whereNumber('conversacion')->name('mostrar');
        Route::post('conversaciones/{conversacion}/enviar', [Whatsapp\BandejaController::class, 'enviar'])->whereNumber('conversacion')->name('enviar');
        Route::post('conversaciones/{conversacion}/archivo', [Whatsapp\BandejaController::class, 'archivo'])->whereNumber('conversacion')->middleware('throttle:30,1')->name('archivo');
        Route::post('conversaciones/{conversacion}/imagen', [Whatsapp\BandejaController::class, 'imagenPublica'])->whereNumber('conversacion')->name('imagen');
        Route::post('conversaciones/{conversacion}/plantilla', [Whatsapp\BandejaController::class, 'plantilla'])->whereNumber('conversacion')->name('plantilla');
        Route::get('media/{mensaje}', [Whatsapp\BandejaController::class, 'media'])->whereNumber('mensaje')->name('media');

        Route::get('conexion', [Whatsapp\ConexionController::class, 'show'])->name('conexion');
        Route::post('conexion', [Whatsapp\ConexionController::class, 'guardar'])->middleware('throttle:10,1')->name('conexion.guardar');
        Route::delete('conexion', [Whatsapp\ConexionController::class, 'desconectar'])->name('conexion.desconectar');
        Route::post('plantillas/sincronizar', [Whatsapp\ConexionController::class, 'sincronizar'])->middleware('throttle:10,1')->name('plantillas.sincronizar');

        Route::get('campanas', [Whatsapp\CampanasController::class, 'index'])->name('campanas.index');
        Route::post('campanas/previsualizar', [Whatsapp\CampanasController::class, 'previsualizar'])->name('campanas.previsualizar');
        Route::post('campanas', [Whatsapp\CampanasController::class, 'store'])->name('campanas.store');
        Route::get('campanas/{campana}', [Whatsapp\CampanasController::class, 'show'])->whereNumber('campana')->name('campanas.show');
        Route::post('campanas/{campana}/aprobar', [Whatsapp\CampanasController::class, 'aprobar'])->whereNumber('campana')->name('campanas.aprobar');
        Route::post('campanas/{campana}/estado', [Whatsapp\CampanasController::class, 'estado'])->whereNumber('campana')->name('campanas.estado');
    });
});

require __DIR__.'/settings.php';
