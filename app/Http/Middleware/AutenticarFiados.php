<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Protege la subplataforma /fiados usando su guard independiente,
 * sin mezclar permisos con el panel comercial de claudioaguilera.cl.
 */
class AutenticarFiados
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! Auth::guard('fiados')->check()) {
            return redirect()->guest(route('fiados.login'));
        }

        return $next($request);
    }
}
