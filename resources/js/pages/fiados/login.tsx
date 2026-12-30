import { Head, usePage } from '@inertiajs/react';
import { Eye, EyeOff, Lock, Mail, Sparkles } from 'lucide-react';
import { useState } from 'react';

export default function FiadosLogin({ csrfToken }: { csrfToken: string }) {
    const { errors } = usePage().props as { errors?: Record<string, string> };
    const [mostrarClave, setMostrarClave] = useState(false);

    return (
        <div
            className="relative flex min-h-screen items-center justify-center bg-[#faf8f3] bg-cover bg-fixed bg-center px-4 py-10 text-slate-900 dark:bg-slate-950 dark:text-slate-100"
            style={{ backgroundImage: 'url(/images/fiados/page-bg.jpg)' }}
        >
            <div className="pointer-events-none fixed inset-0 bg-slate-950/0 dark:bg-slate-950/90" />
            <Head title="Ingresar · Cuenta N° 34" />

            <div className="relative z-10 w-full max-w-[390px] overflow-hidden rounded-[28px] bg-white/92 shadow-[0_24px_60px_-20px_rgba(2,44,34,0.22)] ring-1 ring-emerald-950/10 backdrop-blur-xl dark:bg-slate-900/95 dark:ring-white/10">
                {/* Cabecera esmeralda con fondo silk y emblema N° 34 */}
                <div
                    className="relative flex flex-col items-center justify-center bg-[#032b22] bg-cover bg-center px-6 pb-7 pt-8 text-center text-white"
                    style={{ backgroundImage: 'url(/images/fiados/card-bg.jpg)' }}
                >
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-emerald-950/20 to-emerald-950/60" />
                    <div className="relative z-10 flex flex-col items-center">
                        <div className="h-16 w-16 overflow-hidden rounded-2xl shadow-lg ring-2 ring-amber-300/45">
                            <img
                                src="/images/fiados/logo-34.jpg"
                                alt="Logo Cuenta N° 34"
                                className="h-full w-full object-cover"
                            />
                        </div>
                        <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-amber-200 ring-1 ring-amber-300/25 backdrop-blur-md">
                            <Sparkles className="h-2.5 w-2.5" /> Libreta Digital · N° 34
                        </span>
                        <h1 className="mt-2 text-xl font-bold tracking-tight text-white">
                            Cuenta Minimarket
                        </h1>
                        <p className="mt-0.5 text-xs text-emerald-100/75">
                            Claudio y Mireya · Acceso privado
                        </p>
                    </div>
                </div>

                {/* Formulario HTML nativo para que el navegador ofrezca guardar la contraseña */}
                <form method="POST" action="/fiados/login" className="space-y-4 p-6 sm:p-7">
                    <input type="hidden" name="_token" value={csrfToken} />

                    <div>
                        <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Correo electrónico
                        </label>
                        <div className="relative">
                            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-700/60 dark:text-emerald-400/60" />
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                autoFocus
                                autoComplete="username"
                                placeholder="nombre@gmail.com"
                                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3 text-sm text-slate-900 transition focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                        </div>
                        {errors?.email && (
                            <p className="mt-1 text-xs font-medium text-rose-600">{errors.email}</p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="password" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Contraseña
                        </label>
                        <div className="relative">
                            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-700/60 dark:text-emerald-400/60" />
                            <input
                                id="password"
                                name="password"
                                type={mostrarClave ? 'text' : 'password'}
                                required
                                autoComplete="current-password"
                                placeholder="••••••••"
                                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-10 text-sm text-slate-900 transition focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                            <button
                                type="button"
                                onClick={() => setMostrarClave((v) => !v)}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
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
                            className="rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                        />
                        Mantener sesión iniciada en este dispositivo
                    </label>

                    <button
                        type="submit"
                        className="w-full rounded-xl bg-gradient-to-r from-emerald-800 to-emerald-700 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-950/20 transition hover:from-emerald-900 hover:to-emerald-800 active:scale-[0.99]"
                    >
                        Entrar a la Cuenta N° 34
                    </button>
                </form>
            </div>
        </div>
    );
}
