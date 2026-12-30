<?php

use App\Http\Controllers\FiadoAuthController;
use App\Http\Controllers\FiadoController;
use App\Http\Middleware\AutenticarFiados;
use Illuminate\Support\Facades\Route;

// Subplataforma /fiados con login propio (Claudio y Mireya).
Route::prefix('fiados')->name('fiados.')->group(function () {
    Route::get('/login', [FiadoAuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [FiadoAuthController::class, 'login'])->middleware('throttle:10,1')->name('login.post');
    Route::post('/logout', [FiadoAuthController::class, 'logout'])->name('logout');

    Route::middleware([AutenticarFiados::class])->group(function () {
        Route::get('/', [FiadoController::class, 'index'])->name('index');
        Route::post('/', [FiadoController::class, 'store'])->name('store');
        Route::put('/{fiado}', [FiadoController::class, 'update'])->whereNumber('fiado')->name('update');
        Route::delete('/{fiado}', [FiadoController::class, 'destroy'])->whereNumber('fiado')->name('destroy');
        Route::post('/pagar', [FiadoController::class, 'pagar'])->name('pagar');
        Route::post('/pagos/{pago}/comprobante', [FiadoController::class, 'subirComprobante'])->whereNumber('pago')->name('pagos.comprobante.store');
        Route::get('/pagos/{pago}/comprobante', [FiadoController::class, 'comprobante'])->whereNumber('pago')->name('pagos.comprobante');
        Route::post('/perfil', [FiadoController::class, 'actualizarPerfil'])->name('perfil.update');
        Route::get('/avatares/{usuario}', [FiadoController::class, 'avatar'])->whereNumber('usuario')->name('avatares.show');
    });
});
