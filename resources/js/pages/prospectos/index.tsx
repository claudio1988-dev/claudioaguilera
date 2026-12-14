import Heading from '@/components/heading';
import { Avisos, control, pesos } from '@/components/panel/comun';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import AppLayout from '@/layouts/app-layout';
import { compartirTodo, copiarImagen, puedeCompartirImagenes } from '@/lib/envio-con-imagenes';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import EnvioProspecto from '@/components/whatsapp/envio-prospecto';
import { abrirChat } from '@/lib/whatsapp';
import { cn } from '@/lib/utils';
import {
    CalendarClock,
    Check,
    ChevronDown,
    Copy,
    ExternalLink,
    FileText,
    FileUp,
    Paperclip,
    Trash2,
    Image as ImageIcon,
    Globe,
    MapPin,
    MessageCircle,
    Phone,
    Plus,
    Search,
    Send,
    Share2,
    Star,
    X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

type Contacto = {
    id: number;
    canal: string;
    mensaje: string | null;
    created_at: string;
    plantilla: { id: number; industry: string; channel: string } | null;
};

type Item = { descripcion: string; cantidad: number; precio: number };
type Documento = {
    id: number;
    tipo: string;
    numero: number | null;
    nombre: string;
    tamano: number;
    monto: number | null;
    datos: { items: Item[]; tipo_proyecto: string | null; validez_dias: number; condiciones: string | null } | null;
    created_at: string;
};
type AjustesCotizacion = { validez_dias: number; condiciones: string; iva: number };

type Prospecto = {
    id: number;
    rubro: string;
    ciudad: string;
    nombre: string;
    sector: string | null;
    direccion: string | null;
    whatsapp: string | null;
    telefono: string | null;
    sitio_web: string | null;
    rating: number | null;
    resenas: number | null;
    estado: string;
    motivo_descarte: string | null;
    ultimo_contacto: string | null;
    proximo_seguimiento: string | null;
    notas: string | null;
    cliente_id: number | null;
    updated_at: string;
    contactos: Contacto[];
    documentos: Documento[];
};

type Plantilla = { id: number; industry: string; channel: string; content: string; imagenes: { id: number; url: string }[] };

type Props = {
    prospectos: Prospecto[];
    estados: Record<string, string>;
    enConversacion: string[];
    canales: Record<string, string>;
    tiposDocumento: Record<string, string>;
    motivosDescarte: Record<string, string>;
    tiposProyecto: Record<string, string>;
    cotizacion: AjustesCotizacion;
    plantillas: Plantilla[];
    rubros: string[];
    hoy: string;
};

type Filtros = { buscar: string; rubro: string; ciudad: string; estado: string; vista: '' | 'seguimiento' | 'whatsapp' };

/** Colores del embudo: de lo pendiente (neutro) a lo ganado (verde). */
const COLOR_ESTADO: Record<string, string> = {
    pendiente: 'bg-neutral-100 text-neutral-700 ring-neutral-200 dark:bg-neutral-500/15 dark:text-neutral-300 dark:ring-neutral-500/30',
    contactado: 'bg-sky-50 text-sky-800 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30',
    respondio: 'bg-violet-50 text-violet-800 ring-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-500/30',
    reunion: 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
    propuesta: 'bg-orange-50 text-orange-800 ring-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:ring-orange-500/30',
    ganado: 'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
    descartado: 'bg-red-50 text-red-700 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30',
};

const sinTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** "+56 9 3218 5480" desde "56932185480". */
const verWhatsapp = (n: string) => `+${n.slice(0, 2)} ${n.slice(2, 3)} ${n.slice(3, 7)} ${n.slice(7)}`;

const mapa = (p: Prospecto) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.direccion || `${p.nombre}, ${p.ciudad}`)}`;

const web = (url: string) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

/** "hoy", "ayer", "hace 4 días", "12-11-2026". */
function hace(iso: string, hoy: string): string {
    const dias = Math.round((Date.parse(hoy) - Date.parse(iso.slice(0, 10))) / 86400000);
    if (dias <= 0) return 'hoy';
    if (dias === 1) return 'ayer';
    if (dias < 30) return `hace ${dias} días`;
    return iso.slice(0, 10).split('-').reverse().join('-');
}

/** "hoy", "mañana", "en 3 días", "atrasado 2 días". */
function cuando(iso: string, hoy: string): { texto: string; vencido: boolean; hoy: boolean } {
    const dias = Math.round((Date.parse(iso) - Date.parse(hoy)) / 86400000);
    if (dias < 0) return { texto: `atrasado ${-dias} ${dias === -1 ? 'día' : 'días'}`, vencido: true, hoy: false };
    if (dias === 0) return { texto: 'hoy', vencido: false, hoy: true };
    if (dias === 1) return { texto: 'mañana', vencido: false, hoy: false };
    return { texto: `en ${dias} días`, vencido: false, hoy: false };
}

function leerFiltros(): Filtros {
    const q = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
    const vista = q.get('vista');
    return {
        buscar: q.get('buscar') ?? '',
        rubro: q.get('rubro') ?? '',
        ciudad: q.get('ciudad') ?? '',
        estado: q.get('estado') ?? '',
        vista: vista === 'seguimiento' || vista === 'whatsapp' ? vista : '',
    };
}

export default function ProspectosIndex(props: Props) {
    const { prospectos, estados, enConversacion, hoy } = props;
    const [f, setF] = useState<Filtros>(leerFiltros);
    const [contactando, setContactando] = useState<Prospecto | null>(null);
    const [ficha, setFicha] = useState<Prospecto | 'nuevo' | null>(null);
    const [importando, setImportando] = useState(false);
    const [cerrados, setCerrados] = useState<Record<string, boolean>>({});

    // Los filtros viven en la dirección: al volver o recargar, la lista sigue igual.
    useEffect(() => {
        const q = new URLSearchParams(Object.entries(f).filter(([, v]) => v !== '') as [string, string][]);
        window.history.replaceState(window.history.state, '', `${window.location.pathname}${q.toString() ? `?${q}` : ''}`);
    }, [f]);

    // Al guardar, la ficha y el diálogo abiertos muestran los datos nuevos.
    useEffect(() => {
        setContactando((c) => (c ? (prospectos.find((p) => p.id === c.id) ?? null) : c));
        setFicha((x) => (x && x !== 'nuevo' ? (prospectos.find((p) => p.id === x.id) ?? null) : x));
    }, [prospectos]);

    const cambiar = (cambios: Partial<Filtros>) => setF((x) => ({ ...x, ...cambios }));

    const delRubro = f.rubro ? prospectos.filter((p) => p.rubro === f.rubro) : prospectos;
    const ciudades = useMemo(() => [...new Set(delRubro.map((p) => p.ciudad))].sort(), [delRubro]);

    const pendienteDeSeguimiento = (p: Prospecto) =>
        !!p.proximo_seguimiento && p.proximo_seguimiento <= hoy && !['ganado', 'descartado'].includes(p.estado);

    const visibles = prospectos.filter((p) => {
        if (f.rubro && p.rubro !== f.rubro) return false;
        if (f.ciudad && p.ciudad !== f.ciudad) return false;
        if (f.estado === 'conversacion' ? !enConversacion.includes(p.estado) : f.estado && p.estado !== f.estado) return false;
        if (f.vista === 'seguimiento' && !pendienteDeSeguimiento(p)) return false;
        if (f.vista === 'whatsapp' && !p.whatsapp) return false;
        if (f.buscar) {
            const texto = sinTildes([p.nombre, p.direccion, p.sector, p.ciudad, p.rubro, p.whatsapp, p.telefono, p.notas].filter(Boolean).join(' '));
            if (!sinTildes(f.buscar).split(/\s+/).every((palabra) => texto.includes(palabra))) return false;
        }
        return true;
    });

    // Rubro → ciudad → prospectos, en el orden en que llegan (rubro, ciudad, nombre).
    const grupos = useMemo(() => {
        const r = new Map<string, Map<string, Prospecto[]>>();
        for (const p of visibles) {
            if (!r.has(p.rubro)) r.set(p.rubro, new Map());
            const c = r.get(p.rubro)!;
            if (!c.has(p.ciudad)) c.set(p.ciudad, []);
            c.get(p.ciudad)!.push(p);
        }
        return r;
    }, [visibles]);

    const base = delRubro;
    const cuenta = {
        total: base.length,
        pendientes: base.filter((p) => p.estado === 'pendiente').length,
        contactados: base.filter((p) => p.estado === 'contactado').length,
        conversacion: base.filter((p) => enConversacion.includes(p.estado)).length,
        seguimiento: base.filter(pendienteDeSeguimiento).length,
        ganados: base.filter((p) => p.estado === 'ganado').length,
    };
    const hayFiltros = !!(f.buscar || f.ciudad || f.estado || f.vista);

    // Lo cotizado: la última cotización con monto de cada prospecto.
    const montoDe = (p: Prospecto) => p.documentos.find((d) => d.tipo === 'cotizacion' && d.monto)?.monto ?? 0;
    const abiertas = base.filter((p) => enConversacion.includes(p.estado) && montoDe(p) > 0);
    const enJuego = abiertas.reduce((t, p) => t + montoDe(p), 0);
    const ganado = base.filter((p) => p.estado === 'ganado').reduce((t, p) => t + montoDe(p), 0);
    const motivos = base
        .filter((p) => p.estado === 'descartado')
        .reduce<Record<string, number>>((m, p) => ({ ...m, [p.motivo_descarte ?? '']: (m[p.motivo_descarte ?? ''] ?? 0) + 1 }), {});

    return (
        <AppLayout breadcrumbs={[{ title: 'Prospectos', href: '/prospectos' }]}>
            <Head title="Prospectos" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading title="Prospectos" description="Empresas a contactar, por rubro y ciudad, con el seguimiento de cada una." />
                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" onClick={() => setImportando(true)}>
                            <FileUp /> Importar planilla
                        </Button>
                        <Button onClick={() => setFicha('nuevo')}>
                            <Plus /> Nuevo prospecto
                        </Button>
                    </div>
                </div>

                <Avisos />

                {/* Rubros como pestañas: es la primera decisión al prospectar. */}
                {props.rubros.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {['', ...props.rubros].map((r) => (
                            <button
                                key={r || 'todos'}
                                type="button"
                                onClick={() => cambiar({ rubro: r, ciudad: '' })}
                                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                                    f.rubro === r ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                                }`}
                            >
                                {r || 'Todos los rubros'}
                                <span className="ml-1.5 tabular-nums opacity-60">{r ? prospectos.filter((p) => p.rubro === r).length : prospectos.length}</span>
                            </button>
                        ))}
                    </div>
                )}

                {/* Cada cifra es también un filtro. */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    <Cifra titulo="Total" cifra={cuenta.total} activa={!f.estado && !f.vista} onClick={() => cambiar({ estado: '', vista: '' })} />
                    <Cifra titulo="Por contactar" cifra={cuenta.pendientes} activa={f.estado === 'pendiente'} onClick={() => cambiar({ estado: f.estado === 'pendiente' ? '' : 'pendiente', vista: '' })} />
                    <Cifra titulo="Contactados" cifra={cuenta.contactados} activa={f.estado === 'contactado'} onClick={() => cambiar({ estado: f.estado === 'contactado' ? '' : 'contactado', vista: '' })} />
                    <Cifra titulo="En conversación" cifra={cuenta.conversacion} activa={f.estado === 'conversacion'} onClick={() => cambiar({ estado: f.estado === 'conversacion' ? '' : 'conversacion', vista: '' })} />
                    <Cifra
                        titulo="Seguimientos hoy"
                        cifra={cuenta.seguimiento}
                        alerta={cuenta.seguimiento > 0}
                        activa={f.vista === 'seguimiento'}
                        onClick={() => cambiar({ vista: f.vista === 'seguimiento' ? '' : 'seguimiento', estado: '' })}
                    />
                    <Cifra titulo="Ganados" cifra={cuenta.ganados} activa={f.estado === 'ganado'} onClick={() => cambiar({ estado: f.estado === 'ganado' ? '' : 'ganado', vista: '' })} />
                </div>

                {(enJuego > 0 || ganado > 0) && (
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-1 rounded-xl border border-violet-200 bg-violet-50/60 px-4 py-2.5 text-sm dark:border-violet-500/30 dark:bg-violet-500/10">
                        <button type="button" onClick={() => cambiar({ estado: 'conversacion', vista: '' })} className="text-left hover:underline">
                            <span className="font-semibold tabular-nums">{pesos(enJuego)}</span> en juego · {abiertas.length}{' '}
                            {abiertas.length === 1 ? 'cotización abierta' : 'cotizaciones abiertas'} (neto)
                        </button>
                        {ganado > 0 && (
                            <span className="text-muted-foreground">
                                Ganado: <span className="font-medium tabular-nums text-foreground">{pesos(ganado)}</span>
                            </span>
                        )}
                    </div>
                )}
                {f.estado === 'descartado' && Object.keys(motivos).length > 0 && (
                    <p className="text-sm text-muted-foreground">
                        Por qué se perdieron:{' '}
                        {Object.entries(motivos)
                            .sort((a, b) => b[1] - a[1])
                            .map(([k, n]) => `${props.motivosDescarte[k] ?? 'Sin motivo'} ${n}`)
                            .join(' · ')}
                    </p>
                )}

                <div className="sticky top-0 z-10 -mx-4 flex flex-wrap gap-2 border-b border-sidebar-border/50 bg-background/95 px-4 py-2 backdrop-blur">
                    <div className="relative min-w-56 flex-1">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                            value={f.buscar}
                            onChange={(e) => cambiar({ buscar: e.target.value })}
                            placeholder="Buscar por nombre, calle, teléfono o nota"
                            className={`${control} pl-9`}
                        />
                    </div>
                    <select value={f.ciudad} onChange={(e) => cambiar({ ciudad: e.target.value })} className={`${control} w-auto min-w-40`}>
                        <option value="">Todas las ciudades</option>
                        {ciudades.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <select
                        value={f.estado}
                        onChange={(e) => cambiar({ estado: e.target.value })}
                        className={`${control} w-auto min-w-40`}
                    >
                        <option value="">Todos los estados</option>
                        <option value="conversacion">En conversación</option>
                        {Object.entries(estados).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <button
                        type="button"
                        onClick={() => cambiar({ vista: f.vista === 'whatsapp' ? '' : 'whatsapp' })}
                        className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-sm font-medium transition ${
                            f.vista === 'whatsapp' ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300' : 'border-input text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        <MessageCircle className="h-4 w-4" /> Con WhatsApp
                    </button>
                    {hayFiltros && (
                        <button
                            type="button"
                            onClick={() => cambiar({ buscar: '', ciudad: '', estado: '', vista: '' })}
                            className="inline-flex h-9 items-center gap-1 px-2 text-sm text-muted-foreground hover:text-foreground"
                        >
                            <X className="h-4 w-4" /> Limpiar
                        </button>
                    )}
                </div>

                {prospectos.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-sidebar-border p-12 text-center">
                        <p className="font-medium">Todavía no hay prospectos.</p>
                        <p className="mt-1 text-sm text-muted-foreground">Pega una planilla con "Importar planilla" o agrega uno a mano.</p>
                    </div>
                ) : visibles.length === 0 ? (
                    <p className="py-12 text-center text-sm text-muted-foreground">Ningún prospecto coincide con estos filtros.</p>
                ) : (
                    <div className="space-y-8">
                        {[...grupos.entries()].map(([rubro, porCiudad]) => (
                            <section key={rubro}>
                                {!f.rubro && <h2 className="mb-3 text-lg font-semibold">{rubro}</h2>}
                                <div className="space-y-4">
                                    {[...porCiudad.entries()].map(([ciudad, lista]) => {
                                        const clave = `${rubro}|${ciudad}`;
                                        const todos = prospectos.filter((p) => p.rubro === rubro && p.ciudad === ciudad);
                                        const avanzados = todos.filter((p) => p.estado !== 'pendiente').length;
                                        return (
                                            <div key={clave} className="overflow-hidden rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
                                                <button
                                                    type="button"
                                                    onClick={() => setCerrados((c) => ({ ...c, [clave]: !c[clave] }))}
                                                    className="flex w-full items-center gap-3 bg-muted/40 px-4 py-2.5 text-left"
                                                >
                                                    <ChevronDown className={`h-4 w-4 text-muted-foreground transition ${cerrados[clave] ? '-rotate-90' : ''}`} />
                                                    <MapPin className="h-4 w-4 text-muted-foreground" />
                                                    <span className="font-semibold">{ciudad}</span>
                                                    <span className="text-sm text-muted-foreground">
                                                        {lista.length === todos.length ? `${todos.length}` : `${lista.length} de ${todos.length}`}
                                                    </span>
                                                    <span className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
                                                        {avanzados} de {todos.length} contactados
                                                        <span className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
                                                            <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${(avanzados / todos.length) * 100}%` }} />
                                                        </span>
                                                    </span>
                                                </button>
                                                {!cerrados[clave] && (
                                                    <ul className="divide-y divide-sidebar-border/60">
                                                        {lista.map((p) => (
                                                            <Fila
                                                                key={p.id}
                                                                p={p}
                                                                estados={estados}
                                                                hoy={hoy}
                                                                canales={props.canales}
                                                                onContactar={() => setContactando(p)}
                                                                onFicha={() => setFicha(p)}
                                                            />
                                                        ))}
                                                    </ul>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>
                        ))}
                    </div>
                )}
            </div>

            {contactando && (
                <Contactar p={contactando} plantillas={props.plantillas} canales={props.canales} onCerrar={() => setContactando(null)} />
            )}
            <Ficha
                p={ficha}
                estados={estados}
                canales={props.canales}
                tiposDocumento={props.tiposDocumento}
                rubros={props.rubros}
                rubroActual={f.rubro}
                ciudadActual={f.ciudad}
                hoy={hoy}
                onCerrar={() => setFicha(null)}
                onContactar={(p) => {
                    setFicha(null);
                    setContactando(p);
                }}
            />
            <Importar abierto={importando} rubros={props.rubros} rubroActual={f.rubro} onCerrar={() => setImportando(false)} />
        </AppLayout>
    );
}

function Cifra({ titulo, cifra, activa, alerta = false, onClick }: { titulo: string; cifra: number; activa: boolean; alerta?: boolean; onClick: () => void }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`rounded-xl border p-3 text-left transition ${
                activa ? 'border-foreground/40 bg-muted/60' : 'border-sidebar-border/70 hover:bg-muted/30 dark:border-sidebar-border'
            }`}
        >
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{titulo}</p>
            <p className={`mt-0.5 text-2xl font-semibold tabular-nums ${alerta ? 'text-red-600 dark:text-red-400' : ''}`}>{cifra}</p>
        </button>
    );
}

/** El estado como selector con color: se cambia sin abrir nada. */
function SelectorEstado({ p, estados }: { p: Prospecto; estados: Record<string, string> }) {
    const [motivo, setMotivo] = useState(false);
    const motivos = usePage<{ motivosDescarte: Record<string, string> }>().props.motivosDescarte;
    const guardar = (datos: Record<string, string | null>) => router.patch(`/prospectos/${p.id}`, datos, { preserveScroll: true, preserveState: true });

    return (
        <>
        <Dialog open={motivo} onOpenChange={setMotivo}>
            <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                    <DialogTitle>¿Por qué se descarta?</DialogTitle>
                    <DialogDescription>{p.nombre}</DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-2">
                    {Object.entries(motivos).map(([k, v]) => (
                        <Button
                            key={k}
                            variant="outline"
                            onClick={() => {
                                setMotivo(false);
                                guardar({ estado: 'descartado', motivo_descarte: k });
                            }}
                        >
                            {v}
                        </Button>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
        <select
            value={p.estado}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => (e.target.value === 'descartado' ? setMotivo(true) : guardar({ estado: e.target.value }))}
            aria-label={`Estado de ${p.nombre}`}
            className={`h-7 cursor-pointer appearance-none rounded-full border-0 py-0 pl-2.5 pr-6 text-xs font-medium ring-1 ring-inset focus:ring-2 ${COLOR_ESTADO[p.estado] ?? COLOR_ESTADO.pendiente}`}
            style={{
                backgroundImage:
                    "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3e%3cpath stroke='%23888' stroke-width='1.5' fill='none' d='M6 8l4 4 4-4'/%3e%3c/svg%3e\")",
                backgroundPosition: 'right 0.3rem center',
                backgroundRepeat: 'no-repeat',
                backgroundSize: '1rem',
            }}
        >
            {Object.entries(estados).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        </>
    );
}

function Fila({ p, estados, hoy, canales, onContactar, onFicha }: {
    p: Prospecto;
    estados: Record<string, string>;
    hoy: string;
    canales: Record<string, string>;
    onContactar: () => void;
    onFicha: () => void;
}) {
    const seguimiento = p.proximo_seguimiento && !['ganado', 'descartado'].includes(p.estado) ? cuando(p.proximo_seguimiento, hoy) : null;
    const ultimo = p.contactos.find((c) => c.canal !== 'nota');
    const cotizacion = p.documentos.find((d) => d.tipo === 'cotizacion');
    const motivos = usePage<{ motivosDescarte: Record<string, string> }>().props.motivosDescarte;
    // Con WhatsApp conectado, el número abre el chat en una burbuja; si no, WhatsApp Web.
    const conectado = !!usePage<{ whatsappConectado?: boolean }>().props.whatsappConectado;

    return (
        <li className={`grid gap-3 px-4 py-3 transition hover:bg-muted/30 md:grid-cols-[minmax(0,1fr)_auto_11rem_auto] md:items-center ${p.estado === 'descartado' ? 'opacity-60' : ''}`}>
            {/* Quién es */}
            <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={onFicha} className="truncate text-left font-medium hover:underline">
                        {p.nombre}
                    </button>
                    {p.rating !== null && (
                        <span className="inline-flex items-center gap-0.5 text-xs text-muted-foreground" title={`${p.resenas ?? 0} reseñas en Google Maps`}>
                            <Star className={`h-3 w-3 ${p.rating >= 4 ? 'fill-amber-400 text-amber-400' : 'fill-neutral-300 text-neutral-300'}`} />
                            <span className="tabular-nums">{p.rating.toFixed(1).replace('.', ',')}</span>
                            {p.resenas !== null && <span>({p.resenas})</span>}
                        </span>
                    )}
                    {cotizacion && (
                        <a
                            href={`/prospectos/documentos/${cotizacion.id}`}
                            target="_blank"
                            rel="noreferrer"
                            title={`Cotización: ${cotizacion.nombre}`}
                            className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-medium text-violet-800 hover:bg-violet-200 dark:bg-violet-500/15 dark:text-violet-300"
                        >
                            <Paperclip className="h-3 w-3" /> {cotizacion.monto ? pesos(cotizacion.monto) : 'Cotización'}
                        </a>
                    )}
                    {p.cliente_id && (
                        <a href={`/clientes/${p.cliente_id}`} className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
                            Cliente
                        </a>
                    )}
                </div>
                <a href={mapa(p)} target="_blank" rel="noreferrer" className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate text-xs text-muted-foreground hover:text-foreground">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">{p.direccion || p.sector || 'Sin dirección'}</span>
                </a>
            </div>

            {/* Cómo llegarle */}
            <div className="flex flex-wrap items-center gap-1.5">
                {p.whatsapp && conectado && (
                    <button
                        type="button"
                        onClick={() => abrirChat({ prospectoId: p.id })}
                        title="Abrir el chat de WhatsApp"
                        className="inline-flex h-8 items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 text-xs font-medium text-emerald-800 ring-1 ring-inset ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30"
                    >
                        <MessageCircle className="h-3.5 w-3.5" /> <span className="tabular-nums">{verWhatsapp(p.whatsapp)}</span>
                    </button>
                )}
                {p.whatsapp && !conectado && (
                    <a
                        href={`https://wa.me/${p.whatsapp}`}
                        target="_blank"
                        rel="noreferrer"
                        title={`WhatsApp ${verWhatsapp(p.whatsapp)}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 text-xs font-medium text-emerald-800 ring-1 ring-inset ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30"
                    >
                        <MessageCircle className="h-3.5 w-3.5" /> <span className="tabular-nums">{verWhatsapp(p.whatsapp)}</span>
                    </a>
                )}
                {p.telefono && (
                    <a
                        href={`tel:${p.telefono.replace(/[^\d+]/g, '')}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium ring-1 ring-inset ring-sidebar-border hover:bg-muted"
                    >
                        <Phone className="h-3.5 w-3.5" /> <span className="tabular-nums">{p.telefono}</span>
                    </a>
                )}
                {p.sitio_web && (
                    <a
                        href={web(p.sitio_web)}
                        target="_blank"
                        rel="noreferrer"
                        title={p.sitio_web}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md ring-1 ring-inset ring-sidebar-border hover:bg-muted"
                    >
                        <Globe className="h-3.5 w-3.5" />
                    </a>
                )}
                {!p.whatsapp && !p.telefono && <span className="text-xs text-muted-foreground">Sin teléfono</span>}
            </div>

            {/* En qué va */}
            <div className="space-y-1">
                <SelectorEstado p={p} estados={estados} />
                <p className="text-[11px] leading-tight text-muted-foreground">
                    {seguimiento ? (
                        <span className={`inline-flex items-center gap-1 font-medium ${seguimiento.vencido ? 'text-red-600 dark:text-red-400' : seguimiento.hoy ? 'text-amber-700 dark:text-amber-400' : ''}`}>
                            <CalendarClock className="h-3 w-3" /> Seguimiento {seguimiento.texto}
                        </span>
                    ) : p.estado === 'descartado' && p.motivo_descarte ? (
                        motivos[p.motivo_descarte] ?? p.motivo_descarte
                    ) : ultimo ? (
                        `${canales[ultimo.canal] ?? ultimo.canal} ${hace(ultimo.created_at, hoy)}`
                    ) : (
                        'Sin contactar'
                    )}
                </p>
            </div>

            <div className="flex gap-1.5 md:justify-end">
                <Button size="sm" onClick={onContactar} disabled={p.estado === 'descartado'}>
                    <Send /> Contactar
                </Button>
                <Button size="sm" variant="outline" onClick={onFicha}>
                    Ficha
                </Button>
            </div>
        </li>
    );
}

const DIAS_SEGUIMIENTO = [0, 2, 3, 5, 7, 14];

/**
 * El mensaje listo para mandar: la plantilla del rubro con el nombre de la
 * empresa puesto. Al mandarlo queda anotado y con el seguimiento agendado.
 */
function Contactar({ p, plantillas, canales, onCerrar }: { p: Prospecto; plantillas: Plantilla[]; canales: Record<string, string>; onCerrar: () => void }) {
    const delRubro = plantillas.filter((t) => t.industry === p.rubro);
    const otras = plantillas.filter((t) => t.industry !== p.rubro);
    const yaUsadas = new Set(p.contactos.map((c) => c.plantilla?.id).filter(Boolean));

    // La primera del rubro que todavía no se le mandó: así el seguimiento propone el mensaje de seguimiento.
    const propuesta = delRubro.find((t) => !yaUsadas.has(t.id) && t.channel.startsWith('WhatsApp')) ?? delRubro[0] ?? null;

    const [plantillaId, setPlantillaId] = useState<number | null>(propuesta?.id ?? null);
    const [canal, setCanal] = useState<string>(p.whatsapp ? 'whatsapp' : p.telefono ? 'llamada' : 'email');
    const personalizar = (t: Plantilla | null) => (t ? t.content.replaceAll('[nombre]', `equipo de ${p.nombre}`) : '');
    const [mensaje, setMensaje] = useState(personalizar(propuesta));
    const [dias, setDias] = useState(3);
    const [copiado, setCopiado] = useState(false);
    const [enviando, setEnviando] = useState(false);
    const [pegar, setPegar] = useState(false);
    const [imagenCopiada, setImagenCopiada] = useState<number | null>(null);
    const [elegida, setElegida] = useState(0);
    const compartible = useMemo(() => puedeCompartirImagenes(), []);
    const imagenes = plantillas.find((x) => x.id === plantillaId)?.imagenes.map((i) => i.url) ?? [];
    // Con la cuenta de WhatsApp conectada se envía desde el panel; si no, por WhatsApp Web.
    const conectado = !!usePage<{ whatsappConectado?: boolean }>().props.whatsappConectado;
    const [via, setVia] = useState<'api' | 'web'>(conectado ? 'api' : 'web');
    const porApi = canal === 'whatsapp' && conectado && via === 'api';

    const elegir = (id: number | null) => {
        const t = plantillas.find((x) => x.id === id) ?? null;
        setPlantillaId(id);
        setMensaje(personalizar(t));
        if (t?.channel === 'Email') setCanal('email');
        else if (t && p.whatsapp) setCanal('whatsapp');
    };

    const copiar = async () => {
        await navigator.clipboard.writeText(mensaje);
        setCopiado(true);
        setTimeout(() => setCopiado(false), 2000);
    };

    /** Texto e imagen van en botones separados: WhatsApp Web no acepta los dos en un mismo pegado. */
    const copiarLaImagen = async (cual = elegida) => {
        const n = Math.min(cual, imagenes.length - 1);
        setElegida(n);
        await copiarImagen(imagenes[n]);
        setImagenCopiada(n + 1);
        setTimeout(() => setImagenCopiada(null), 2000);
    };

    const anotar = () => {
        setEnviando(true);
        router.post(
            `/prospectos/${p.id}/contactos`,
            { canal, sales_template_id: plantillaId, mensaje, seguimiento_en_dias: dias },
            { preserveScroll: true, preserveState: true, onSuccess: onCerrar, onFinish: () => setEnviando(false) },
        );
    };

    /** Enviado por la API: se anota con lo que salió y queda abierto en una burbuja. */
    const anotarEnvioApi = (texto: string, conversacionId: number) => {
        router.post(
            `/prospectos/${p.id}/contactos`,
            { canal: 'whatsapp', sales_template_id: plantillaId, mensaje: texto, seguimiento_en_dias: dias },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    onCerrar();
                    abrirChat({ conversacionId });
                },
            },
        );
    };

    const registrar = async () => {
        // WhatsApp se abre antes del envío: si no, el navegador lo bloquea como ventana emergente.
        if (canal === 'whatsapp' && p.whatsapp) {
            if (imagenes.length > 0) {
                // El chat se abre con el texto escrito; la imagen queda copiada para pegarla con Ctrl+V.
                await copiarImagen(imagenes[0]).catch(() => undefined);
                setPegar(true);
            }
            window.open(`https://wa.me/${p.whatsapp}?text=${encodeURIComponent(mensaje)}`, '_blank', 'noopener');
        }
        anotar();
    };

    /** Texto e imágenes juntos por el menú Compartir del teléfono o de Windows. */
    const compartir = async () => {
        setEnviando(true);
        const ok = await compartirTodo(mensaje, imagenes).catch(() => false);
        setEnviando(false);
        if (ok) anotar();
    };

    const canalesDisponibles = Object.entries(canales).filter(([k]) => k !== 'nota' && (k !== 'whatsapp' || p.whatsapp));
    const accion = canal === 'whatsapp' ? 'Abrir WhatsApp y registrar' : `Registrar ${canales[canal]?.toLowerCase()}`;

    return (
        <Dialog open onOpenChange={(o) => !o && onCerrar()}>
            <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Contactar a {p.nombre}</DialogTitle>
                    <DialogDescription>
                        {p.ciudad}
                        {p.whatsapp ? ` · WhatsApp ${verWhatsapp(p.whatsapp)}` : ''}
                        {p.telefono ? ` · ${p.telefono}` : ''}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <div>
                        <p className="mb-1.5 text-sm font-medium">Canal</p>
                        <div className="flex flex-wrap gap-1.5">
                            {canalesDisponibles.map(([k, v]) => (
                                <button
                                    key={k}
                                    type="button"
                                    onClick={() => setCanal(k)}
                                    className={`rounded-full px-3 py-1 text-sm font-medium ring-1 ring-inset transition ${
                                        canal === k ? 'bg-foreground text-background ring-foreground' : 'ring-sidebar-border hover:bg-muted'
                                    }`}
                                >
                                    {v}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <p className="mb-1.5 text-sm font-medium">Mensaje</p>
                        <select value={plantillaId ?? ''} onChange={(e) => elegir(e.target.value ? Number(e.target.value) : null)} className={control}>
                            <option value="">Sin plantilla (escribir a mano)</option>
                            {delRubro.length > 0 && (
                                <optgroup label={`Del rubro ${p.rubro}`}>
                                    {delRubro.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {t.channel}
                                            {yaUsadas.has(t.id) ? ' · ya enviada' : ''}
                                        </option>
                                    ))}
                                </optgroup>
                            )}
                            <optgroup label="Otros rubros">
                                {otras.map((t) => <option key={t.id} value={t.id}>{t.industry} · {t.channel}</option>)}
                            </optgroup>
                        </select>
                        <textarea
                            value={mensaje}
                            onChange={(e) => setMensaje(e.target.value)}
                            rows={9}
                            placeholder={canal === 'llamada' || canal === 'visita' ? 'Qué se conversó (opcional)' : 'Escribe el mensaje'}
                            className="mt-2 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm leading-relaxed shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
                        />
                        <p className="mt-1 text-xs text-muted-foreground">Puedes ajustar el texto antes de mandarlo. {mensaje.length} caracteres.</p>
                        {imagenes.length > 0 && (
                            <div className="mt-2">
                                <div className="flex flex-wrap gap-1.5">
                                    {imagenes.map((u, i) => (
                                        <button
                                            key={u}
                                            type="button"
                                            onClick={() => copiarLaImagen(i)}
                                            title="Elegir y copiar esta imagen"
                                            className={`relative size-14 cursor-copy overflow-hidden rounded-md border transition ${
                                                i === Math.min(elegida, imagenes.length - 1) && imagenes.length > 1 ? 'ring-2 ring-foreground ring-offset-2 ring-offset-background' : ''
                                            }`}
                                        >
                                            <img src={u} alt="" className="size-full object-cover" />
                                        </button>
                                    ))}
                                </div>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {imagenes.length === 1 ? 'Va con 1 imagen' : `Va con ${imagenes.length} imágenes: haz clic en la que quieras copiar`}.{' '}
                                    {compartible
                                        ? '"Compartir" manda el texto y todas las imágenes juntos: elige WhatsApp y el chat.'
                                        : 'Al abrir WhatsApp el texto queda escrito y la imagen copiada: pégala en el chat con Ctrl+V.'}
                                </p>
                            </div>
                        )}
                    </div>

                    <div>
                        <p className="mb-1.5 text-sm font-medium">Volver a escribirle</p>
                        <div className="flex flex-wrap gap-1.5">
                            {DIAS_SEGUIMIENTO.map((d) => (
                                <button
                                    key={d}
                                    type="button"
                                    onClick={() => setDias(d)}
                                    className={`rounded-full px-3 py-1 text-sm ring-1 ring-inset transition ${
                                        dias === d ? 'bg-foreground text-background ring-foreground' : 'ring-sidebar-border hover:bg-muted'
                                    }`}
                                >
                                    {d === 0 ? 'Sin seguimiento' : `En ${d} días`}
                                </button>
                            ))}
                        </div>
                    </div>

                    {canal === 'whatsapp' && conectado && (
                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <p className="text-sm font-medium">Enviar con</p>
                                <div className="flex gap-1 rounded-lg bg-muted p-0.5">
                                    {(
                                        [
                                            ['api', 'Tu número (desde aquí)'],
                                            ['web', 'WhatsApp Web'],
                                        ] as const
                                    ).map(([k, v]) => (
                                        <button
                                            key={k}
                                            type="button"
                                            onClick={() => setVia(k)}
                                            className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${via === k ? 'bg-background shadow-xs' : 'text-muted-foreground hover:text-foreground'}`}
                                        >
                                            {v}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            {via === 'api' && <EnvioProspecto prospectoId={p.id} nombre={p.nombre} mensaje={mensaje} imagenes={imagenes} onEnviado={anotarEnvioApi} />}
                        </div>
                    )}

                    {pegar && (
                        <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                            El texto ya está escrito en el chat y la imagen quedó copiada: presiona <b>Ctrl+V</b> en WhatsApp para adjuntarla y envía.
                        </p>
                    )}

                    <div className="flex flex-wrap justify-end gap-2 border-t border-sidebar-border/60 pt-4">
                        <Button variant="outline" onClick={copiar} disabled={!mensaje}>
                            {copiado ? <Check /> : <Copy />} {copiado ? 'Copiado' : 'Copiar texto'}
                        </Button>
                        {imagenes.length > 0 && (
                            <Button variant="outline" onClick={() => copiarLaImagen()}>
                                {imagenCopiada ? <Check /> : <ImageIcon />}
                                {imagenCopiada
                                    ? imagenes.length > 1 ? `Imagen ${imagenCopiada} copiada` : 'Imagen copiada'
                                    : imagenes.length > 1 ? `Copiar imagen ${Math.min(elegida, imagenes.length - 1) + 1}` : 'Copiar imagen'}
                            </Button>
                        )}
                        {compartible && imagenes.length > 0 && canal === 'whatsapp' && !porApi && (
                            <Button variant="outline" onClick={compartir} disabled={enviando || !mensaje}>
                                <Share2 /> Compartir y registrar
                            </Button>
                        )}
                        {!porApi && (
                            <Button onClick={registrar} disabled={enviando || (canal === 'whatsapp' && !mensaje)}>
                                {canal === 'whatsapp' ? <MessageCircle /> : <Check />} {accion}
                            </Button>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

/** La ficha: datos, notas y todo lo que se le ha dicho. También sirve para crear uno nuevo. */
function Ficha({ p, estados, canales, tiposDocumento, rubros, rubroActual, ciudadActual, hoy, onCerrar, onContactar }: {
    p: Prospecto | 'nuevo' | null;
    estados: Record<string, string>;
    canales: Record<string, string>;
    tiposDocumento: Record<string, string>;
    rubros: string[];
    rubroActual: string;
    ciudadActual: string;
    hoy: string;
    onCerrar: () => void;
    onContactar: (p: Prospecto) => void;
}) {
    const existente = p && p !== 'nuevo' ? p : null;
    const form = useForm({
        rubro: '', ciudad: '', nombre: '', sector: '', direccion: '', whatsapp: '', telefono: '', sitio_web: '',
        rating: '', resenas: '', estado: 'pendiente', motivo_descarte: '', proximo_seguimiento: '', notas: '',
    });
    const motivos = usePage<{ motivosDescarte: Record<string, string> }>().props.motivosDescarte;
    const nota = useForm({ canal: 'nota', mensaje: '' });

    useEffect(() => {
        if (!p) return;
        form.clearErrors();
        form.setData({
            rubro: existente?.rubro ?? rubroActual,
            ciudad: existente?.ciudad ?? ciudadActual,
            nombre: existente?.nombre ?? '',
            sector: existente?.sector ?? '',
            direccion: existente?.direccion ?? '',
            whatsapp: existente?.whatsapp ? verWhatsapp(existente.whatsapp) : '',
            telefono: existente?.telefono ?? '',
            sitio_web: existente?.sitio_web ?? '',
            rating: existente?.rating != null ? String(existente.rating) : '',
            resenas: existente?.resenas != null ? String(existente.resenas) : '',
            estado: existente?.estado ?? 'pendiente',
            motivo_descarte: existente?.motivo_descarte ?? '',
            proximo_seguimiento: existente?.proximo_seguimiento?.slice(0, 10) ?? '',
            notas: existente?.notas ?? '',
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [p === 'nuevo' ? 'nuevo' : `${existente?.id}-${existente?.updated_at}`]);

    const guardar = (e: React.FormEvent) => {
        e.preventDefault();
        const opciones = { preserveScroll: true, preserveState: true, onSuccess: () => !existente && onCerrar() };
        form.transform((d) => ({ ...d, motivo_descarte: d.motivo_descarte || null }));
        if (existente) form.patch(`/prospectos/${existente.id}`, opciones);
        else form.post('/prospectos', opciones);
    };

    const campo = (nombre: keyof typeof form.data, etiqueta: string, extra: Record<string, unknown> = {}) => (
        <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">{etiqueta}</span>
            <input value={form.data[nombre]} onChange={(e) => form.setData(nombre, e.target.value)} className={control} {...extra} />
            {form.errors[nombre] && <span className="mt-1 block text-xs text-red-600">{form.errors[nombre]}</span>}
        </label>
    );

    return (
        <Sheet open={!!p} onOpenChange={(o) => !o && onCerrar()}>
            <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
                <SheetHeader>
                    <SheetTitle>{existente ? existente.nombre : 'Nuevo prospecto'}</SheetTitle>
                    <SheetDescription>{existente ? `${existente.rubro} · ${existente.ciudad}` : 'Una empresa para contactar.'}</SheetDescription>
                </SheetHeader>

                <div className="space-y-6 px-4 pb-6">
                    {existente && (
                        <div className="flex flex-wrap gap-2">
                            <Button size="sm" onClick={() => onContactar(existente)}>
                                <Send /> Contactar
                            </Button>
                            <Button size="sm" variant="outline" asChild>
                                <a href={mapa(existente)} target="_blank" rel="noreferrer"><MapPin /> Ver en Maps</a>
                            </Button>
                            {existente.cliente_id ? (
                                <Button size="sm" variant="outline" asChild>
                                    <a href={`/clientes/${existente.cliente_id}`}><ExternalLink /> Ver cliente</a>
                                </Button>
                            ) : (
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => confirm(`¿Pasar ${existente.nombre} a Clientes como ganado?`) && router.post(`/prospectos/${existente.id}/cliente`)}
                                >
                                    <Check /> Pasar a cliente
                                </Button>
                            )}
                        </div>
                    )}

                    <form onSubmit={guardar} className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                            <label className="block">
                                <span className="mb-1 block text-xs font-medium text-muted-foreground">Rubro</span>
                                <input list="rubros-prospectos" value={form.data.rubro} onChange={(e) => form.setData('rubro', e.target.value)} className={control} required />
                                <datalist id="rubros-prospectos">{rubros.map((r) => <option key={r} value={r} />)}</datalist>
                                {form.errors.rubro && <span className="mt-1 block text-xs text-red-600">{form.errors.rubro}</span>}
                            </label>
                            {campo('ciudad', 'Ciudad', { required: true })}
                        </div>
                        {campo('nombre', 'Nombre', { required: true })}
                        <div className="grid grid-cols-2 gap-3">
                            {campo('direccion', 'Dirección')}
                            {campo('sector', 'Sector / calle')}
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            {campo('whatsapp', 'WhatsApp (celular)', { placeholder: '+56 9 1234 5678', inputMode: 'tel' })}
                            {campo('telefono', 'Teléfono fijo', { inputMode: 'tel' })}
                        </div>
                        {campo('sitio_web', 'Sitio web o red social')}
                        <div className="grid grid-cols-2 gap-3">
                            {campo('rating', 'Rating en Maps', { inputMode: 'decimal', placeholder: '4,8' })}
                            {campo('resenas', 'Reseñas', { inputMode: 'numeric' })}
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <label className="block">
                                <span className="mb-1 block text-xs font-medium text-muted-foreground">Estado</span>
                                <select value={form.data.estado} onChange={(e) => form.setData('estado', e.target.value)} className={control}>
                                    {Object.entries(estados).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </label>
                            {form.data.estado === 'descartado' ? (
                                <label className="block">
                                    <span className="mb-1 block text-xs font-medium text-muted-foreground">Motivo del descarte</span>
                                    <select value={form.data.motivo_descarte} onChange={(e) => form.setData('motivo_descarte', e.target.value)} className={control}>
                                        <option value="">Sin motivo</option>
                                        {Object.entries(motivos).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                    </select>
                                </label>
                            ) : (
                                campo('proximo_seguimiento', 'Próximo seguimiento', { type: 'date', min: hoy })
                            )}
                        </div>
                        <label className="block">
                            <span className="mb-1 block text-xs font-medium text-muted-foreground">Notas</span>
                            <textarea
                                value={form.data.notas}
                                onChange={(e) => form.setData('notas', e.target.value)}
                                rows={3}
                                placeholder="Quién decide, qué sistema usan hoy, qué les interesó…"
                                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
                            />
                        </label>
                        <div className="flex items-center justify-between gap-2">
                            {existente ? (
                                <button
                                    type="button"
                                    onClick={() => confirm(`¿Eliminar ${existente.nombre} y su historial?`) && router.delete(`/prospectos/${existente.id}`, { onSuccess: onCerrar })}
                                    className="text-sm text-muted-foreground hover:text-red-600"
                                >
                                    Eliminar
                                </button>
                            ) : <span />}
                            <Button type="submit" disabled={form.processing}>
                                {form.processing ? 'Guardando…' : existente ? 'Guardar cambios' : 'Agregar prospecto'}
                            </Button>
                        </div>
                    </form>

                    {existente && <Documentos p={existente} tipos={tiposDocumento} hoy={hoy} />}

                    {existente && (
                        <div>
                            <h3 className="mb-2 text-sm font-semibold">Historial</h3>
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    nota.post(`/prospectos/${existente.id}/contactos`, { preserveScroll: true, preserveState: true, onSuccess: () => nota.reset('mensaje') });
                                }}
                                className="mb-3 flex gap-2"
                            >
                                <input value={nota.data.mensaje} onChange={(e) => nota.setData('mensaje', e.target.value)} placeholder="Agregar una nota…" className={control} />
                                <Button type="submit" variant="outline" disabled={!nota.data.mensaje.trim() || nota.processing}>Anotar</Button>
                            </form>
                            {existente.contactos.length === 0 ? (
                                <p className="text-sm text-muted-foreground">Todavía no hay contactos.</p>
                            ) : (
                                <ol className="relative space-y-4 border-l border-sidebar-border pl-4">
                                    {existente.contactos.map((c) => (
                                        <li key={c.id}>
                                            <span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-muted-foreground/40" />
                                            <p className="text-xs text-muted-foreground">
                                                <span className="font-medium text-foreground">{canales[c.canal] ?? c.canal}</span>
                                                {' · '}
                                                {hace(c.created_at, hoy)}
                                                {c.plantilla && ` · plantilla ${c.plantilla.channel}`}
                                            </p>
                                            {c.mensaje && <p className="mt-0.5 line-clamp-4 whitespace-pre-line text-sm" title={c.mensaje}>{c.mensaje}</p>}
                                        </li>
                                    ))}
                                </ol>
                            )}
                        </div>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
}

/** Pegar una planilla tal cual: las columnas se reconocen por el título. */
const lineaVacia = (): Item => ({ descripcion: '', cantidad: 1, precio: 0 });
const soloDigitos = (v: string) => Number(v.replace(/\D/g, '') || 0);

/**
 * Arma la cotización en PDF. Parte de la última que se le hizo, si hay, para
 * no reescribir todo al corregir un precio.
 */
function Cotizador({ p, onCerrar }: { p: Prospecto; onCerrar: () => void }) {
    const { tiposProyecto, cotizacion: ajustes } = usePage<{ tiposProyecto: Record<string, string>; cotizacion: AjustesCotizacion }>().props;
    const anterior = p.documentos.find((d) => d.datos?.items?.length)?.datos;
    const form = useForm({
        items: anterior?.items ?? [lineaVacia()],
        tipo_proyecto: anterior?.tipo_proyecto ?? 'erp',
        validez_dias: String(anterior?.validez_dias ?? ajustes.validez_dias),
        condiciones: anterior?.condiciones ?? ajustes.condiciones,
        seguimiento_en_dias: '3',
    });
    const neto = form.data.items.reduce((t, i) => t + i.cantidad * i.precio, 0);
    const iva = Math.round(neto * ajustes.iva);
    const cambiarItem = (n: number, cambios: Partial<Item>) => form.setData('items', form.data.items.map((i, k) => (k === n ? { ...i, ...cambios } : i)));
    const errores = Object.entries(form.errors).filter(([k]) => k.startsWith('items'));

    return (
        <Dialog open onOpenChange={(o) => !o && onCerrar()}>
            <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Nueva cotización para {p.nombre}</DialogTitle>
                    <DialogDescription>
                        Se genera en PDF con número correlativo, queda en Documentos y el prospecto pasa a "Propuesta enviada".
                        {anterior && ' Parte de la última cotización que le hiciste.'}
                    </DialogDescription>
                </DialogHeader>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post(`/prospectos/${p.id}/cotizaciones`, { preserveScroll: true, preserveState: true, onSuccess: onCerrar });
                    }}
                    className="space-y-4"
                >
                    <div className="space-y-2">
                        <div className="hidden grid-cols-[minmax(0,1fr)_5rem_8rem_7rem_2rem] gap-2 text-xs font-medium text-muted-foreground sm:grid">
                            <span>Descripción</span>
                            <span>Cant.</span>
                            <span>Precio unit. neto</span>
                            <span className="text-right">Total</span>
                            <span />
                        </div>
                        {form.data.items.map((item, n) => (
                            <div key={n} className="grid grid-cols-[minmax(0,1fr)_5rem_8rem_7rem_2rem] items-start gap-2">
                                <textarea
                                    value={item.descripcion}
                                    onChange={(e) => cambiarItem(n, { descripcion: e.target.value })}
                                    rows={2}
                                    placeholder="Sistema ERP para ópticas: ventas, recetas, inventario…"
                                    className="w-full rounded-md border border-input bg-transparent px-3 py-1.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
                                    required
                                />
                                <input
                                    value={item.cantidad || ''}
                                    onChange={(e) => cambiarItem(n, { cantidad: soloDigitos(e.target.value) })}
                                    inputMode="numeric"
                                    className={control}
                                    required
                                />
                                <input
                                    value={item.precio ? item.precio.toLocaleString('es-CL') : ''}
                                    onChange={(e) => cambiarItem(n, { precio: soloDigitos(e.target.value) })}
                                    inputMode="numeric"
                                    placeholder="0"
                                    className={control}
                                />
                                <span className="pt-2 text-right text-sm tabular-nums">{pesos(item.cantidad * item.precio)}</span>
                                <button
                                    type="button"
                                    title="Quitar"
                                    disabled={form.data.items.length === 1}
                                    onClick={() => form.setData('items', form.data.items.filter((_, k) => k !== n))}
                                    className="pt-2 text-muted-foreground hover:text-red-600 disabled:opacity-30"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        ))}
                        <Button type="button" variant="outline" size="sm" onClick={() => form.setData('items', [...form.data.items, lineaVacia()])}>
                            <Plus /> Agregar ítem
                        </Button>
                        {errores.length > 0 && <p className="text-xs text-red-600">{errores[0][1]}</p>}
                    </div>

                    <div className="ml-auto w-full max-w-xs space-y-1 text-sm">
                        <div className="flex justify-between"><span className="text-muted-foreground">Neto</span><span className="tabular-nums">{pesos(neto)}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">IVA ({Math.round(ajustes.iva * 100)}%)</span><span className="tabular-nums">{pesos(iva)}</span></div>
                        <div className="flex justify-between border-t border-sidebar-border pt-1 font-semibold"><span>Total</span><span className="tabular-nums">{pesos(neto + iva)}</span></div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                        <label className="block">
                            <span className="mb-1 block text-xs font-medium text-muted-foreground">Tipo de proyecto</span>
                            <select value={form.data.tipo_proyecto} onChange={(e) => form.setData('tipo_proyecto', e.target.value)} className={control}>
                                {Object.entries(tiposProyecto).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                            </select>
                        </label>
                        <label className="block">
                            <span className="mb-1 block text-xs font-medium text-muted-foreground">Válida por (días)</span>
                            <input value={form.data.validez_dias} onChange={(e) => form.setData('validez_dias', e.target.value.replace(/\D/g, ''))} inputMode="numeric" className={control} required />
                        </label>
                        <label className="block">
                            <span className="mb-1 block text-xs font-medium text-muted-foreground">Seguimiento</span>
                            <select value={form.data.seguimiento_en_dias} onChange={(e) => form.setData('seguimiento_en_dias', e.target.value)} className={control}>
                                <option value="0">Sin seguimiento</option>
                                {[2, 3, 5, 7].map((n) => <option key={n} value={n}>En {n} días</option>)}
                            </select>
                        </label>
                    </div>
                    <label className="block">
                        <span className="mb-1 block text-xs font-medium text-muted-foreground">Condiciones</span>
                        <textarea
                            value={form.data.condiciones}
                            onChange={(e) => form.setData('condiciones', e.target.value)}
                            rows={4}
                            className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
                        />
                        {form.errors.condiciones && <span className="mt-1 block text-xs text-red-600">{form.errors.condiciones}</span>}
                    </label>
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={onCerrar}>Cancelar</Button>
                        <Button type="submit" disabled={form.processing || neto <= 0}>
                            <FileText /> {form.processing ? 'Generando…' : 'Generar PDF'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

const peso = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/** Cotizaciones y otros archivos del prospecto. Adjuntar una cotización la anota y avanza el estado. */
function Documentos({ p, tipos, hoy }: { p: Prospecto; tipos: Record<string, string>; hoy: string }) {
    const form = useForm<{ tipo: string; monto: string; seguimiento_en_dias: string }>({
        tipo: 'cotizacion',
        monto: '',
        seguimiento_en_dias: '3',
    });
    const [input, setInput] = useState(0);
    const [encima, setEncima] = useState(false);
    const conectado = !!usePage<{ whatsappConectado?: boolean }>().props.whatsappConectado;
    const [enviando, setEnviando] = useState<number | null>(null);
    const [cotizando, setCotizando] = useState(false);
    const [errorEnvio, setErrorEnvio] = useState('');

    const enviarPorWhatsapp = (d: Documento) => {
        if (!confirm(`¿Enviar ${d.nombre} por WhatsApp a ${p.nombre}?`)) return;
        setEnviando(d.id);
        setErrorEnvio('');
        router.post(`/prospectos/documentos/${d.id}/whatsapp`, {}, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => abrirChat({ prospectoId: p.id }),
            onError: (e) => setErrorEnvio(e.whatsapp ?? 'No se pudo enviar.'),
            onFinish: () => setEnviando(null),
        });
    };
    const conSeguimiento = form.data.tipo === 'cotizacion' || form.data.tipo === 'propuesta';

    const subir = (archivo: File | undefined) => {
        if (!archivo || form.processing) return;
        form.transform((d) => ({
            ...d,
            archivo,
            monto: d.monto.replace(/\D/g, '') || null,
            seguimiento_en_dias: conSeguimiento ? d.seguimiento_en_dias : null,
        }));
        form.post(`/prospectos/${p.id}/documentos`, {
            forceFormData: true,
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => form.reset('monto'),
            onFinish: () => setInput((n) => n + 1),
        });
    };

    return (
        <div>
            <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">Documentos</h3>
                <Button size="sm" onClick={() => setCotizando(true)}>
                    <Plus /> Nueva cotización
                </Button>
            </div>
            {cotizando && <Cotizador p={p} onCerrar={() => setCotizando(false)} />}
            {p.documentos.length > 0 && (
                <ul className="mb-3 divide-y divide-sidebar-border rounded-md border border-sidebar-border">
                    {p.documentos.map((d) => (
                        <li key={d.id} className="flex items-center gap-3 px-3 py-2">
                            <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                            <a href={`/prospectos/documentos/${d.id}`} target="_blank" rel="noreferrer" className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium hover:underline">{d.nombre}</span>
                                <span className="block text-xs text-muted-foreground">
                                    {tipos[d.tipo] ?? d.tipo}
                                    {d.monto ? ` · ${pesos(d.monto)} + IVA` : ''} · {peso(d.tamano)} · {hace(d.created_at, hoy)}
                                </span>
                            </a>
                            {conectado && p.whatsapp && (
                                <button
                                    type="button"
                                    title="Enviar por WhatsApp"
                                    disabled={enviando !== null}
                                    onClick={() => enviarPorWhatsapp(d)}
                                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200 hover:bg-emerald-50 disabled:opacity-50 dark:text-emerald-300 dark:ring-emerald-500/30 dark:hover:bg-emerald-500/10"
                                >
                                    <MessageCircle className="h-3.5 w-3.5" /> {enviando === d.id ? 'Enviando…' : 'Enviar'}
                                </button>
                            )}
                            <button
                                type="button"
                                title="Eliminar"
                                onClick={() => confirm(`¿Eliminar ${d.nombre}?`) && router.delete(`/prospectos/documentos/${d.id}`, { preserveScroll: true, preserveState: true })}
                                className="text-muted-foreground hover:text-red-600"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            {errorEnvio && <p className="mb-3 rounded-md bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-500/10 dark:text-red-300">{errorEnvio}</p>}
            <div className="space-y-2 rounded-md border border-sidebar-border p-3">
                <div className="flex flex-wrap gap-2">
                    <select value={form.data.tipo} onChange={(e) => form.setData('tipo', e.target.value)} className={cn(control, 'w-auto')}>
                        {Object.entries(tipos).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    {form.data.tipo === 'cotizacion' && (
                        <input
                            value={form.data.monto}
                            onChange={(e) => {
                                const d = e.target.value.replace(/\D/g, '');
                                form.setData('monto', d ? Number(d).toLocaleString('es-CL') : '');
                            }}
                            inputMode="numeric"
                            placeholder="Monto neto (opcional)"
                            className={cn(control, 'w-44')}
                        />
                    )}
                    {conSeguimiento && (
                        <select
                            value={form.data.seguimiento_en_dias}
                            onChange={(e) => form.setData('seguimiento_en_dias', e.target.value)}
                            title="Recordatorio para preguntar si la revisaron"
                            className={cn(control, 'w-auto')}
                        >
                            <option value="0">Sin seguimiento</option>
                            {[2, 3, 5, 7].map((n) => <option key={n} value={n}>Seguimiento en {n} días</option>)}
                        </select>
                    )}
                </div>
                {/* Se adjunta apenas se elige o se suelta: no hay un segundo paso que olvidar. */}
                <label
                    onDragOver={(e) => {
                        e.preventDefault();
                        setEncima(true);
                    }}
                    onDragLeave={() => setEncima(false)}
                    onDrop={(e) => {
                        e.preventDefault();
                        setEncima(false);
                        subir(e.dataTransfer.files?.[0]);
                    }}
                    className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed px-3 py-5 text-center text-sm transition ${
                        encima ? 'border-violet-400 bg-violet-50 dark:bg-violet-500/10' : 'border-sidebar-border hover:bg-muted/40'
                    } ${form.processing ? 'pointer-events-none opacity-60' : ''}`}
                >
                    <FileUp className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">{form.processing ? 'Subiendo…' : `Adjuntar ${(tipos[form.data.tipo] ?? 'documento').toLowerCase()}`}</span>
                    <span className="text-xs text-muted-foreground">Haz clic para elegir el archivo o arrástralo aquí. PDF, Word, Excel o imagen.</span>
                    <input
                        key={input}
                        type="file"
                        accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                        onChange={(e) => subir(e.target.files?.[0])}
                        className="sr-only"
                    />
                </label>
                {((form.errors as Record<string, string>).archivo || form.errors.monto || form.errors.tipo) && (
                    <p className="text-xs text-red-600">{(form.errors as Record<string, string>).archivo || form.errors.monto || form.errors.tipo}</p>
                )}
                <p className="text-xs text-muted-foreground">Una cotización o propuesta queda en el historial, pasa el prospecto a "Propuesta enviada" y agenda el seguimiento.</p>
            </div>
        </div>
    );
}

function Importar({ abierto, rubros, rubroActual, onCerrar }: { abierto: boolean; rubros: string[]; rubroActual: string; onCerrar: () => void }) {
    const form = useForm({ rubro: rubroActual, ciudad: '', texto: '' });

    useEffect(() => {
        if (abierto) form.setData((d) => ({ ...d, rubro: d.rubro || rubroActual }));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [abierto]);

    const filas = form.data.texto.trim() ? form.data.texto.trim().split(/\r?\n/).length - 1 : 0;

    return (
        <Dialog open={abierto} onOpenChange={(o) => !o && onCerrar()}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Importar planilla</DialogTitle>
                    <DialogDescription>
                        Copia las filas desde Excel o Google Sheets, con la fila de títulos, y pégalas acá. Se reconocen Ciudad, Nombre, Dirección,
                        WhatsApp, Fijo, Sitio web, Rating, Reseñas y Estado. Las empresas que ya están no se duplican.
                    </DialogDescription>
                </DialogHeader>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post('/prospectos/importar', { preserveScroll: true, onSuccess: () => { form.reset('texto'); onCerrar(); } });
                    }}
                    className="space-y-3"
                >
                    <div className="grid grid-cols-2 gap-3">
                        <label className="block">
                            <span className="mb-1 block text-xs font-medium text-muted-foreground">Rubro</span>
                            <input list="rubros-importar" value={form.data.rubro} onChange={(e) => form.setData('rubro', e.target.value)} placeholder="Ópticas" className={control} required />
                            <datalist id="rubros-importar">{rubros.map((r) => <option key={r} value={r} />)}</datalist>
                            {form.errors.rubro && <span className="mt-1 block text-xs text-red-600">{form.errors.rubro}</span>}
                        </label>
                        <label className="block">
                            <span className="mb-1 block text-xs font-medium text-muted-foreground">Ciudad (si la planilla no la trae)</span>
                            <input value={form.data.ciudad} onChange={(e) => form.setData('ciudad', e.target.value)} className={control} />
                        </label>
                    </div>
                    <textarea
                        value={form.data.texto}
                        onChange={(e) => form.setData('texto', e.target.value)}
                        rows={12}
                        placeholder={'#\tCiudad\tNombre\tDirección\tWhatsApp / Móvil\t…\n1\tSan Fernando\tÓptica Ejemplo\tAv. Manuel Rodríguez 714\t+56 9 1234 5678\t…'}
                        className="w-full rounded-md border border-input bg-transparent px-3 py-2 font-mono text-xs shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
                        style={{ tabSize: 4 }}
                    />
                    {form.errors.texto && <p className="text-xs text-red-600">{form.errors.texto}</p>}
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-xs text-muted-foreground">{filas > 0 ? `${filas} filas bajo los títulos` : ''}</p>
                        <Button type="submit" disabled={form.processing || !form.data.texto.trim()}>
                            <FileUp /> {form.processing ? 'Importando…' : 'Importar'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

