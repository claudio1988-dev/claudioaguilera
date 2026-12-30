import { Head, usePage } from '@inertiajs/react';
import { Eye, EyeOff, Lock, Mail, ShoppingBasket } from 'lucide-react';
import { useState } from 'react';

export default function FiadosLogin({ csrfToken }: { csrfToken: string }) {
    const { errors } = usePage().props as { errors?: Record<string, string> };
    const [mostrarClave, setMostrarClave] = useState(false);

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            <Head title="Ingresar · Cuenta Minimarket" />

            <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7 dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-6 flex flex-col items-center text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
                        <ShoppingBasket className="h-6 w-6" />
                    </div>
                    <h1 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
                        Cuenta Minimarket
                    </h1>
                    <p className="mt-1 text-xs text-slate-500">
                        Inicia sesión para anotar y revisar tus fiados
                    </p>
                </div>

                {/* Formulario HTML nativo para que el navegador ofrezca guardar la contraseña */}
                <form method="POST" action="/fiados/login" className="space-y-4">
                    <input type="hidden" name="_token" value={csrfToken} />

                    <div>
                        <label htmlFor="email" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Correo electrónico
                        </label>
                        <div className="relative">
                            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                autoFocus
                                autoComplete="username"
                                placeholder="nombre@gmail.com"
                                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                        </div>
                        {errors?.email && (
                            <p className="mt-1 text-xs font-medium text-rose-600">{errors.email}</p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="password" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Contraseña
                        </label>
                        <div className="relative">
                            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                id="password"
                                name="password"
                                type={mostrarClave ? 'text' : 'password'}
                                required
                                autoComplete="current-password"
                                placeholder="••••••••"
                                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-10 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                            <button
                                type="button"
                                onClick={() => setMostrarClave((v) => !v)}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                                aria-label={mostrarClave ? 'Ocultar contraseña' : 'Ver contraseña'}
                            >
                                {mostrarClave ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                        </div>
                        {errors?.password && (
                            <p className="mt-1 text-xs font-medium text-rose-600">{errors.password}</p>
                        )}
                    </div>

                    <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                        <input
                            type="checkbox"
                            name="remember"
                            value="1"
                            defaultChecked
                            className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        />
                        Mantener sesión iniciada
                    </label>

                    <button
                        type="submit"
                        className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                    >
                        Ingresar
                    </button>
                </form>
            </div>
        </div>
    );
}
