<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class FiadoAuthController extends Controller
{
    public function showLogin(Request $request): Response|RedirectResponse
    {
        if (Auth::guard('fiados')->check()) {
            return redirect()->route('fiados.index');
        }

        return Inertia::render('fiados/login', [
            'csrfToken' => $request->session()->token(),
        ]);
    }

    public function login(Request $request): RedirectResponse
    {
        $credenciales = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ], [
            'email.required' => 'Ingresa tu correo.',
            'email.email' => 'Ingresa un correo válido.',
            'password.required' => 'Ingresa tu contraseña.',
        ]);

        $recordar = $request->boolean('remember', true);

        $ok = Auth::guard('fiados')->attempt([
            'email' => mb_strtolower(trim($credenciales['email'])),
            'password' => $credenciales['password'],
        ], $recordar);

        if (! $ok) {
            return back()
                ->withInput($request->only('email'))
                ->withErrors(['email' => 'Correo o contraseña incorrectos.']);
        }

        $request->session()->regenerate();

        return redirect()->intended(route('fiados.index'));
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::guard('fiados')->logout();

        return redirect()->route('fiados.login');
    }
}
