<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\SalesTemplateController;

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
});

require __DIR__.'/settings.php';
