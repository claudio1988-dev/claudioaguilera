import Hilo from '@/components/whatsapp/hilo';
import { api, colorDe, type ConversacionResumen, EVENTO_ABRIR, horaCorta, iniciales, type Detalle } from '@/lib/whatsapp';
import { cn } from '@/lib/utils';
import { ExternalLink, LoaderCircle, MessageCircle, Minus, Search, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

type Novedades = { conectado: boolean; firma: string | null; sin_leer: ConversacionResumen[] };
type Fijada = { id: number; titulo: string };

const GUARDADAS = 'whatsapp.burbujas.v1';
const CADA_MS = 4000;

const leerGuardadas = (): Fijada[] => {
    try {
        return JSON.parse(localStorage.getItem(GUARDADAS) ?? '[]');
    } catch {
        return [];
    }
};

/**
 * Las burbujas de WhatsApp a la derecha de todas las pantallas del panel.
 *
 * Abajo, la burbuja verde abre la lista de conversaciones. Encima, una
 * burbuja por cada chat abierto o con mensajes sin leer (con su contador).
 * Al tocar una se abre el chat flotante, sin dejar la pantalla en que se está.
 * Desde Prospectos se abre con abrirChat({ prospectoId }).
 */
export default function Burbujas() {
    const [novedades, setNovedades] = useState<Novedades | null>(null);
    const [fijadas, setFijadas] = useState<Fijada[]>(leerGuardadas);
    const [activa, setActiva] = useState<number | null>(null);
    const [lista, setLista] = useState(false);
    const [abriendo, setAbriendo] = useState(false);
    const [aviso, setAviso] = useState<string | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

    useEffect(() => localStorage.setItem(GUARDADAS, JSON.stringify(fijadas.slice(0, 6))), [fijadas]);

    const preguntar = useCallback(async () => {
        if (document.visibilityState === 'visible') {
            try {
                setNovedades(await api<Novedades>('/whatsapp/novedades'));
            } catch {
                // Sin red o sesión vencida: se vuelve a intentar en el próximo ciclo.
            }
        }
        timer.current = setTimeout(preguntar, CADA_MS);
    }, []);

    useEffect(() => {
        preguntar();

        return () => clearTimeout(timer.current);
    }, [preguntar]);

    const fijar = useCallback((id: number, titulo: string) => {
        setFijadas((f) => [{ id, titulo }, ...f.filter((x) => x.id !== id)]);
        setActiva(id);
        setLista(false);
    }, []);

    // abrirChat({ prospectoId }) desde cualquier pantalla.
    useEffect(() => {
        const abrir = async (e: Event) => {
            const { conversacionId, prospectoId } = (e as CustomEvent<{ conversacionId?: number; prospectoId?: number }>).detail ?? {};
            if (conversacionId) {
                setActiva(conversacionId);
                setFijadas((f) => (f.some((x) => x.id === conversacionId) ? f : [{ id: conversacionId, titulo: '…' }, ...f]));

                return;
            }
            if (!prospectoId) return;
            setAbriendo(true);
            try {
                const d = await api<Detalle>('/whatsapp/iniciar', { prospecto_id: prospectoId });
                fijar(d.conversacion.id, d.conversacion.titulo);
            } catch (err) {
                setAviso((err as Error).message);
                setTimeout(() => setAviso(null), 5000);
            } finally {
                setAbriendo(false);
            }
        };
        window.addEventListener(EVENTO_ABRIR, abrir);

        return () => window.removeEventListener(EVENTO_ABRIR, abrir);
    }, [fijar]);

    if (!novedades?.conectado) return null;

    const sinLeer = novedades.sin_leer;
    const noLeidosDe = (id: number) => sinLeer.find((c) => c.id === id)?.no_leidos ?? 0;
    // Las fijadas y, además, las que llegaron sin leer.
    const burbujas: Fijada[] = [...fijadas, ...sinLeer.filter((c) => !fijadas.some((f) => f.id === c.id)).map((c) => ({ id: c.id, titulo: c.titulo }))].slice(0, 7);
    const totalSinLeer = sinLeer.reduce((s, c) => s + c.no_leidos, 0);

    const cerrar = (id: number) => {
        setFijadas((f) => f.filter((x) => x.id !== id));
        if (activa === id) setActiva(null);
    };

    return (
        <>
            {/* La columna de burbujas */}
            <div className="fixed right-4 bottom-4 z-40 flex flex-col-reverse items-center gap-2.5">
                <button
                    type="button"
                    onClick={() => {
                        setLista((l) => !l);
                        setActiva(null);
                    }}
                    title="Conversaciones de WhatsApp"
                    className="relative grid size-14 place-items-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-900/20 transition hover:scale-105 hover:bg-emerald-700"
                >
                    {abriendo ? <LoaderCircle className="size-6 animate-spin" /> : <MessageCircle className="size-6" />}
                    {totalSinLeer > 0 && <Contador n={totalSinLeer} />}
                </button>

                {burbujas.map((b) => {
                    const n = noLeidosDe(b.id);
                    const titulo = sinLeer.find((c) => c.id === b.id)?.titulo ?? b.titulo;

                    return (
                        <div key={b.id} className="group relative">
                            <button
                                type="button"
                                onClick={() => {
                                    setActiva(activa === b.id ? null : b.id);
                                    setLista(false);
                                    if (!fijadas.some((f) => f.id === b.id)) setFijadas((f) => [{ id: b.id, titulo }, ...f]);
                                }}
                                className={cn(
                                    'relative grid size-12 place-items-center rounded-full text-sm font-semibold text-white shadow-md ring-2 ring-white transition hover:scale-105 dark:ring-neutral-900',
                                    colorDe(b.id),
                                    activa === b.id && 'ring-emerald-400 dark:ring-emerald-400',
                                    n > 0 && 'animate-[pulse_2s_ease-in-out_3]',
                                )}
                            >
                                {iniciales(titulo)}
                                {n > 0 && <Contador n={n} />}
                            </button>
                            {/* El nombre al pasar el mouse, y la X para quitarla */}
                            <span className="pointer-events-none absolute top-1/2 right-14 -translate-y-1/2 rounded-md bg-neutral-900/90 px-2 py-1 text-xs whitespace-nowrap text-white opacity-0 shadow transition group-hover:opacity-100">
                                {titulo}
                            </span>
                            <button
                                type="button"
                                onClick={() => cerrar(b.id)}
                                title="Quitar"
                                className="absolute -top-1 -left-1 hidden size-5 place-items-center rounded-full bg-neutral-700 text-white shadow group-hover:grid"
                            >
                                <X className="size-3" />
                            </button>
                        </div>
                    );
                })}
            </div>

            {aviso && (
                <p className="fixed right-20 bottom-6 z-40 max-w-xs rounded-lg bg-red-600 px-3 py-2 text-sm text-white shadow-lg">{aviso}</p>
            )}

            {lista && <ListaFlotante onElegir={fijar} onCerrar={() => setLista(false)} firma={novedades.firma} />}

            {activa !== null && (
                <div className="fixed right-20 bottom-4 z-40 flex h-[min(560px,calc(100vh-2rem))] w-[min(380px,calc(100vw-6rem))] flex-col overflow-hidden rounded-xl border bg-background shadow-2xl">
                    <Hilo
                        key={activa}
                        conversacionId={activa}
                        firma={novedades.firma}
                        compacto
                        onCargado={(d) =>
                            setFijadas((f) => (f.some((x) => x.id === d.conversacion.id && x.titulo !== d.conversacion.titulo) ? f.map((x) => (x.id === d.conversacion.id ? { ...x, titulo: d.conversacion.titulo } : x)) : f))
                        }
                        acciones={
                            <div className="flex shrink-0 items-center">
                                <a href={`/whatsapp?c=${activa}`} title="Abrir en la bandeja" className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-muted">
                                    <ExternalLink className="size-4" />
                                </a>
                                <button type="button" onClick={() => setActiva(null)} title="Minimizar" className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-muted">
                                    <Minus className="size-4" />
                                </button>
                                <button type="button" onClick={() => cerrar(activa)} title="Cerrar" className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-muted">
                                    <X className="size-4" />
                                </button>
                            </div>
                        }
                    />
                </div>
            )}
        </>
    );
}

function Contador({ n }: { n: number }) {
    return (
        <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[11px] leading-none font-bold text-white ring-2 ring-white dark:ring-neutral-900">
            {n > 99 ? '99+' : n}
        </span>
    );
}

/** La lista de conversaciones, sobre la burbuja verde. */
function ListaFlotante({ onElegir, onCerrar, firma }: { onElegir: (id: number, titulo: string) => void; onCerrar: () => void; firma: string | null }) {
    const [conversaciones, setConversaciones] = useState<ConversacionResumen[] | null>(null);
    const [buscar, setBuscar] = useState('');

    useEffect(() => {
        const t = setTimeout(async () => {
            try {
                const r = await api<{ conversaciones: ConversacionResumen[] }>(`/whatsapp/conversaciones?buscar=${encodeURIComponent(buscar)}`);
                setConversaciones(r.conversaciones);
            } catch {
                setConversaciones([]);
            }
        }, 250);

        return () => clearTimeout(t);
    }, [buscar, firma]);

    return (
        <div className="fixed right-20 bottom-4 z-40 flex h-[min(520px,calc(100vh-2rem))] w-[min(340px,calc(100vw-6rem))] flex-col overflow-hidden rounded-xl border bg-background shadow-2xl">
            <div className="flex items-center gap-2 border-b bg-emerald-600 px-3 py-2.5 text-white">
                <MessageCircle className="size-4" />
                <p className="flex-1 text-sm font-semibold">WhatsApp</p>
                <a href="/whatsapp" className="rounded px-1.5 py-0.5 text-xs hover:bg-white/15">
                    Bandeja
                </a>
                <button type="button" onClick={onCerrar} className="grid size-7 place-items-center rounded hover:bg-white/15">
                    <X className="size-4" />
                </button>
            </div>
            <div className="relative border-b p-2">
                <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
                <input value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar nombre o número" autoFocus className="h-9 w-full rounded-md border bg-transparent pr-2 pl-8 text-sm outline-none focus:ring-2 focus:ring-emerald-500/30" />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
                {conversaciones === null && <LoaderCircle className="mx-auto mt-8 size-5 animate-spin text-muted-foreground" />}
                {conversaciones?.length === 0 && <p className="p-6 text-center text-sm text-muted-foreground">Sin conversaciones.</p>}
                {conversaciones?.map((c) => (
                    <button key={c.id} type="button" onClick={() => onElegir(c.id, c.titulo)} className="flex w-full items-center gap-2.5 px-3 py-2 text-left hover:bg-muted">
                        <span className={cn('grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold text-white', colorDe(c.id))}>{iniciales(c.titulo)}</span>
                        <span className="min-w-0 flex-1">
                            <span className="flex items-baseline gap-2">
                                <span className={cn('flex-1 truncate text-sm', c.no_leidos > 0 && 'font-semibold')}>{c.titulo}</span>
                                <span className="shrink-0 text-[11px] text-muted-foreground">{horaCorta(c.cuando)}</span>
                            </span>
                            <span className="flex items-center gap-2">
                                <span className="flex-1 truncate text-xs text-muted-foreground">
                                    {c.ultimo?.direccion === 'saliente' && 'Tú: '}
                                    {c.ultimo?.texto ?? ''}
                                </span>
                                {c.no_leidos > 0 && <span className="grid h-4.5 min-w-4.5 place-items-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white">{c.no_leidos}</span>}
                            </span>
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
}
