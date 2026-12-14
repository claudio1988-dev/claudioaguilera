<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\SalesTemplateController;
use App\Http\Controllers\ClienteController;
use App\Http\Controllers\ProyectoController;
use App\Http\Controllers\ProspectoController;

Route::get('/', function () {
    return Inertia::render('HomePage');
})->name('home');

// Un caso de éxito por página. Los textos viven en resources/js/data/casos.ts:
// al agregar uno, sumar acá su slug.
Route::get('/casos/{slug}', fn (string $slug) => Inertia::render('CasoDeExito', ['slug' => $slug]))
    ->whereIn('slug', ['concanon-opticas-sabayaty', 'lunasuite-ascolor', 'malalca-loft'])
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
});

require __DIR__.'/settings.php';
