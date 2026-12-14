import Hilo from '@/components/whatsapp/hilo';
import Pestanas from '@/components/whatsapp/pestanas';
import AppLayout from '@/layouts/app-layout';
import { api, colorDe, type ConversacionResumen, horaCorta, iniciales, verTelefono } from '@/lib/whatsapp';
import { cn } from '@/lib/utils';
import { Head, Link } from '@inertiajs/react';
import { Check, CheckCheck, LoaderCircle, MessagesSquare, PlugZap, Search } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

const CADA_MS = 3000;

/** La bandeja de WhatsApp: la lista a la izquierda y la conversación a la derecha. */
export default function Bandeja({ conectado }: { conectado: boolean }) {
    const [conversaciones, setConversaciones] = useState<ConversacionResumen[] | null>(null);
    const [firma, setFirma] = useState<string | null>(null);
    const [buscar, setBuscar] = useState('');
    const [filtro, setFiltro] = useState<'todas' | 'sin_leer' | 'prospectos'>('todas');
    const [abierta, setAbierta] = useState<number | null>(() => Number(new URLSearchParams(window.location.search).get('c')) || null);
    const buscarRef = useRef(buscar);
    useEffect(() => {
        buscarRef.current = buscar;
    }, [buscar]);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

    const cargar = useCallback(async () => {
        try {
            const r = await api<{ firma: string; conversaciones: ConversacionResumen[] }>(`/whatsapp/conversaciones?buscar=${encodeURIComponent(buscarRef.current)}`);
            setConversaciones(r.conversaciones);
            setFirma(r.firma);
        } catch {
            // Se reintenta en el próximo ciclo.
        }
    }, []);

    // Cada pocos segundos, mientras la pestaña está a la vista.
    useEffect(() => {
        const ciclo = async () => {
            if (document.visibilityState === 'visible') await cargar();
            timer.current = setTimeout(ciclo, CADA_MS);
        };
        ciclo();

        return () => clearTimeout(timer.current);
    }, [cargar]);

    useEffect(() => {
        const t = setTimeout(cargar, 250);

        return () => clearTimeout(t);
    }, [buscar, cargar]);

    // La conversación abierta queda en la dirección: se puede recargar o compartir el enlace.
    useEffect(() => {
        const u = new URL(window.location.href);
        if (abierta) u.searchParams.set('c', String(abierta));
        else u.searchParams.delete('c');
        window.history.replaceState(window.history.state, '', u.toString());
    }, [abierta]);

    const visibles = (conversaciones ?? []).filter((c) => (filtro === 'sin_leer' ? c.no_leidos > 0 : filtro === 'prospectos' ? c.prospecto : true));
    const sinLeer = (conversaciones ?? []).filter((c) => c.no_leidos > 0).length;

    return (
        <AppLayout breadcrumbs={[{ title: 'WhatsApp', href: '/whatsapp' }]}>
            <Head title="WhatsApp" />
            <div className="flex h-[calc(100vh-5rem)] min-h-0 flex-col gap-3 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Pestanas />
                </div>

                {!conectado ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-8 text-center">
                        <PlugZap className="size-8 text-muted-foreground" />
                        <p className="font-medium">WhatsApp todavía no está conectado</p>
                        <p className="max-w-md text-sm text-muted-foreground">Carga los accesos de tu app de Meta (token, identificadores del número y de la cuenta, y la clave secreta) para recibir y enviar mensajes desde aquí.</p>
                        <Link href="/whatsapp/conexion" className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">
                            Conectar WhatsApp
                        </Link>
                    </div>
                ) : (
                    <div className="flex min-h-0 flex-1 overflow-hidden rounded-xl border bg-background">
                        {/* Lista */}
                        <aside className={cn('flex w-full min-w-0 flex-col border-r md:w-80 lg:w-96', abierta && 'hidden md:flex')}>
                            <div className="space-y-2 border-b p-2.5">
                                <div className="relative">
                                    <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        value={buscar}
                                        onChange={(e) => setBuscar(e.target.value)}
                                        placeholder="Buscar nombre, prospecto o número"
                                        className="h-9 w-full rounded-lg border bg-muted/40 pr-2 pl-8 text-sm outline-none focus:bg-background focus:ring-2 focus:ring-emerald-500/30"
                                    />
                                </div>
                                <div className="flex gap-1">
                                    {(
                                        [
                                            ['todas', 'Todas'],
                                            ['sin_leer', `Sin leer${sinLeer ? ` (${sinLeer})` : ''}`],
                                            ['prospectos', 'Prospectos'],
                                        ] as const
                                    ).map(([k, v]) => (
                                        <button
                                            key={k}
                                            type="button"
                                            onClick={() => setFiltro(k)}
                                            className={cn(
                                                'rounded-full px-3 py-1 text-xs font-medium transition',
                                                filtro === k ? 'bg-emerald-600 text-white' : 'bg-muted text-muted-foreground hover:text-foreground',
                                            )}
                                        >
                                            {v}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="min-h-0 flex-1 overflow-y-auto">
                                {conversaciones === null && <LoaderCircle className="mx-auto mt-10 size-5 animate-spin text-muted-foreground" />}
                                {conversaciones !== null && visibles.length === 0 && (
                                    <p className="p-8 text-center text-sm text-muted-foreground">
                                        {buscar || filtro !== 'todas' ? 'Nada con ese filtro.' : 'Aún no hay conversaciones. Escríbele a un prospecto desde Prospectos o lanza una campaña.'}
                                    </p>
                                )}
                                {visibles.map((c) => (
                                    <button
                                        key={c.id}
                                        type="button"
                                        onClick={() => setAbierta(c.id)}
                                        className={cn('flex w-full items-center gap-3 border-b border-border/50 px-3 py-2.5 text-left transition hover:bg-muted/60', abierta === c.id && 'bg-muted')}
                                    >
                                        <span className={cn('grid size-11 shrink-0 place-items-center rounded-full text-sm font-semibold text-white', colorDe(c.id))}>{iniciales(c.titulo)}</span>
                                        <span className="min-w-0 flex-1">
                                            <span className="flex items-baseline gap-2">
                                                <span className={cn('flex-1 truncate text-sm', c.no_leidos > 0 ? 'font-semibold' : 'font-medium')}>{c.titulo}</span>
                                                <span className={cn('shrink-0 text-[11px]', c.no_leidos > 0 ? 'font-semibold text-emerald-600' : 'text-muted-foreground')}>{horaCorta(c.cuando)}</span>
                                            </span>
                                            <span className="mt-0.5 flex items-center gap-1.5">
                                                {c.ultimo?.direccion === 'saliente' &&
                                                    (c.ultimo.estado === 'enviado' ? (
                                                        <Check className="size-3.5 shrink-0 text-muted-foreground" />
                                                    ) : (
                                                        <CheckCheck className={cn('size-3.5 shrink-0', c.ultimo.estado === 'leido' ? 'text-sky-500' : 'text-muted-foreground')} />
                                                    ))}
                                                <span className="flex-1 truncate text-xs text-muted-foreground">{c.ultimo?.texto ?? verTelefono(c.telefono)}</span>
                                                {c.no_leidos > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-emerald-600 px-1.5 text-[11px] font-bold text-white">{c.no_leidos}</span>}
                                            </span>
                                            {c.prospecto && (
                                                <span className="mt-0.5 block truncate text-[11px] text-muted-foreground/80">
                                                    {c.prospecto.rubro} · {c.prospecto.ciudad}
                                                </span>
                                            )}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </aside>

                        {/* Conversación */}
                        <section className={cn('min-w-0 flex-1', !abierta && 'hidden md:block')}>
                            {abierta ? (
                                <Hilo
                                    key={abierta}
                                    conversacionId={abierta}
                                    firma={firma}
                                    acciones={
                                        <button type="button" onClick={() => setAbierta(null)} className="rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted md:hidden">
                                            Volver
                                        </button>
                                    }
                                />
                            ) : (
                                <div className="flex h-full flex-col items-center justify-center gap-2 bg-muted/20 text-center text-sm text-muted-foreground">
                                    <MessagesSquare className="size-10 text-muted-foreground/50" />
                                    Elige una conversación.
                                </div>
                            )}
                        </section>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
