import { Avisos, Campo, control } from '@/components/panel/comun';
import { Button } from '@/components/ui/button';
import Pestanas from '@/components/whatsapp/pestanas';
import AppLayout from '@/layouts/app-layout';
import { type PlantillaMeta } from '@/lib/whatsapp';
import { cn } from '@/lib/utils';
import { Head, router, useForm } from '@inertiajs/react';
import { Check, CheckCircle2, CircleAlert, Copy, LoaderCircle, RefreshCw, Unplug } from 'lucide-react';
import { useState } from 'react';

type Conexion = {
    conectado: boolean;
    phone_number_id: string | null;
    waba_id: string | null;
    tiene_token: boolean;
    tiene_app_secret: boolean;
    desde_env: string[];
    webhook: string;
    verify_token: string;
    numero: string | null;
    nombre: string | null;
};

const ESTADO_PLANTILLA: Record<string, string> = {
    APPROVED: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
    PENDING: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
    REJECTED: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300',
};

/** WhatsApp → Conexión: los accesos de la app de Meta, el webhook y las plantillas. */
export default function ConexionPage({ conexion, plantillas, ultimoAviso }: { conexion: Conexion; plantillas: PlantillaMeta[]; ultimoAviso: string | null }) {
    const form = useForm({ token: '', phone_number_id: conexion.phone_number_id ?? '', waba_id: conexion.waba_id ?? '', app_secret: '' });
    const [sincronizando, setSincronizando] = useState(false);

    const guardar = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/whatsapp/conexion', { preserveScroll: true, onSuccess: () => form.setData((d) => ({ ...d, token: '', app_secret: '' })) });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'WhatsApp', href: '/whatsapp' }, { title: 'Conexión', href: '/whatsapp/conexion' }]}>
            <Head title="WhatsApp · Conexión" />
            <div className="mx-auto w-full max-w-5xl space-y-5 p-4">
                <Pestanas />
                <Avisos />

                {/* Estado */}
                <div className={cn('flex items-start gap-3 rounded-xl border p-4', conexion.conectado ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10' : 'border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10')}>
                    {conexion.conectado ? <CheckCircle2 className="mt-0.5 size-5 text-emerald-600" /> : <CircleAlert className="mt-0.5 size-5 text-amber-600" />}
                    <div className="flex-1 text-sm">
                        <p className="font-semibold">{conexion.conectado ? `Conectado${conexion.numero ? ` con ${conexion.numero}` : ''}${conexion.nombre ? ` · ${conexion.nombre}` : ''}` : 'Sin conectar'}</p>
                        <p className="mt-0.5 text-muted-foreground">
                            {conexion.conectado
                                ? ultimoAviso
                                    ? `Último aviso de Meta: ${new Date(ultimoAviso).toLocaleString('es-CL')}.`
                                    : 'Todavía no llega ningún aviso de Meta: revisa que el webhook esté registrado y suscrito a "messages" (paso 4).'
                                : 'Faltan ' + [!conexion.tiene_token && 'el token', !conexion.phone_number_id && 'el identificador del número', !conexion.tiene_app_secret && 'la clave secreta'].filter(Boolean).join(', ') + '.'}
                        </p>
                    </div>
                    {conexion.conectado && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => confirm('¿Desconectar WhatsApp? Se borran el token, los identificadores y la clave secreta guardados. Los mensajes quedan.') && router.delete('/whatsapp/conexion', { preserveScroll: true })}
                        >
                            <Unplug /> Desconectar
                        </Button>
                    )}
                </div>

                <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
                    {/* Accesos */}
                    <form onSubmit={guardar} className="space-y-4 rounded-xl border p-5">
                        <div>
                            <h2 className="font-semibold">Accesos de tu app de Meta</h2>
                            <p className="mt-0.5 text-sm text-muted-foreground">Se guardan cifrados y nunca se vuelven a mostrar. Deja en blanco lo que no quieras cambiar. Al guardar se prueban contra Meta.</p>
                        </div>
                        <Campo etiqueta={`Token de acceso permanente${conexion.tiene_token ? ' (ya cargado)' : ''}`} error={form.errors.token}>
                            <input type="password" autoComplete="off" value={form.data.token} onChange={(e) => form.setData('token', e.target.value)} placeholder={conexion.tiene_token ? '••••••••  (dejar igual)' : 'EAAG…'} className={control} disabled={conexion.desde_env.includes('token')} />
                        </Campo>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Campo etiqueta="Identificador del número (Phone number ID)" error={form.errors.phone_number_id}>
                                <input inputMode="numeric" value={form.data.phone_number_id} onChange={(e) => form.setData('phone_number_id', e.target.value.trim())} className={control} disabled={conexion.desde_env.includes('phone_number_id')} />
                            </Campo>
                            <Campo etiqueta="Identificador de la cuenta (WABA ID)" error={form.errors.waba_id}>
                                <input inputMode="numeric" value={form.data.waba_id} onChange={(e) => form.setData('waba_id', e.target.value.trim())} className={control} disabled={conexion.desde_env.includes('waba_id')} />
                            </Campo>
                        </div>
                        <Campo etiqueta={`Clave secreta de la app (App Secret)${conexion.tiene_app_secret ? ' (ya cargada)' : ''}`} error={form.errors.app_secret}>
                            <input type="password" autoComplete="off" value={form.data.app_secret} onChange={(e) => form.setData('app_secret', e.target.value.trim())} placeholder={conexion.tiene_app_secret ? '••••••••  (dejar igual)' : '32 caracteres'} className={control} disabled={conexion.desde_env.includes('app_secret')} />
                        </Campo>
                        {conexion.desde_env.length > 0 && <p className="text-xs text-muted-foreground">Algunos datos vienen del .env del servidor y no se cambian desde aquí.</p>}
                        <div className="flex justify-end">
                            <Button type="submit" disabled={form.processing} className="bg-emerald-600 text-white hover:bg-emerald-700">
                                {form.processing ? <LoaderCircle className="animate-spin" /> : <Check />} Guardar y probar
                            </Button>
                        </div>
                    </form>

                    {/* Pasos en Meta */}
                    <div className="space-y-4 rounded-xl border p-5 text-sm">
                        <h2 className="font-semibold">Qué copiar de Meta</h2>
                        <ol className="list-decimal space-y-2.5 pl-5 text-muted-foreground">
                            <li>
                                En <b className="text-foreground">developers.facebook.com → tu app → WhatsApp → Configuración de la API</b>: el <i>Phone number ID</i> y el <i>WhatsApp Business Account ID</i>.
                            </li>
                            <li>
                                En <b className="text-foreground">business.facebook.com → Configuración → Usuarios del sistema</b>: genera un token <i>que no caduque</i> con los permisos <code>whatsapp_business_messaging</code> y <code>whatsapp_business_management</code>.
                            </li>
                            <li>
                                En <b className="text-foreground">tu app → Configuración de la app → Básica</b>: la <i>Clave secreta de la app</i>.
                            </li>
                            <li>
                                En <b className="text-foreground">tu app → WhatsApp → Configuración → Webhook</b>: pega estos dos datos, verifica y suscribe el campo <code>messages</code>.
                                <Copiable etiqueta="URL de devolución de llamada" valor={conexion.webhook} />
                                <Copiable etiqueta="Token de verificación" valor={conexion.verify_token} />
                            </li>
                        </ol>
                    </div>
                </div>

                {/* Plantillas */}
                <div className="rounded-xl border">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
                        <div>
                            <h2 className="font-semibold">Plantillas de Meta</h2>
                            <p className="text-sm text-muted-foreground">Lo único que se puede enviar a quien no te ha escrito en las últimas 24 horas. Se crean y aprueban en el Administrador de WhatsApp de Meta.</p>
                        </div>
                        <Button
                            variant="outline"
                            disabled={!conexion.conectado || !conexion.waba_id || sincronizando}
                            onClick={() => router.post('/whatsapp/plantillas/sincronizar', {}, { preserveScroll: true, onStart: () => setSincronizando(true), onFinish: () => setSincronizando(false) })}
                        >
                            <RefreshCw className={cn(sincronizando && 'animate-spin')} /> Sincronizar
                        </Button>
                    </div>
                    {plantillas.length === 0 ? (
                        <p className="p-6 text-center text-sm text-muted-foreground">Sin plantillas todavía. Después de conectar, presiona Sincronizar.</p>
                    ) : (
                        <ul className="divide-y">
                            {plantillas.map((p) => (
                                <li key={p.id} className="flex flex-wrap items-start gap-3 p-4">
                                    <div className="min-w-0 flex-1">
                                        <p className="font-mono text-sm font-medium">
                                            {p.nombre} <span className="font-sans text-xs text-muted-foreground">· {p.idioma}{p.categoria ? ` · ${p.categoria.toLowerCase()}` : ''}{p.encabezado ? ` · encabezado ${p.encabezado.toLowerCase()}` : ''}</span>
                                        </p>
                                        {p.cuerpo && <p className="mt-1 line-clamp-3 text-sm whitespace-pre-line text-muted-foreground">{p.cuerpo}</p>}
                                    </div>
                                    <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', ESTADO_PLANTILLA[p.estado] ?? 'bg-muted text-muted-foreground')}>{p.estado === 'APPROVED' ? 'Aprobada' : p.estado === 'PENDING' ? 'En revisión' : p.estado === 'REJECTED' ? 'Rechazada' : p.estado}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}

function Copiable({ etiqueta, valor }: { etiqueta: string; valor: string }) {
    const [ok, setOk] = useState(false);

    return (
        <div className="mt-2">
            <p className="text-xs">{etiqueta}</p>
            <div className="mt-1 flex items-center gap-1.5">
                <code className="min-w-0 flex-1 truncate rounded-md bg-muted px-2 py-1.5 text-xs text-foreground">{valor}</code>
                <button
                    type="button"
                    onClick={async () => {
                        await navigator.clipboard.writeText(valor);
                        setOk(true);
                        setTimeout(() => setOk(false), 1500);
                    }}
                    className="grid size-7 place-items-center rounded-md border hover:bg-muted"
                    title="Copiar"
                >
                    {ok ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
                </button>
            </div>
        </div>
    );
}
