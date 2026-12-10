import { usePage } from '@inertiajs/react';
import { CheckCircle2, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

/** "$1.250.000". Vacío si no hay monto. */
export const pesos = (n: number | null | undefined) => (n || n === 0 ? '$' + Number(n).toLocaleString('es-CL') : '');

/** "10-12-2026" desde "2026-12-10". */
export const fecha = (iso: string | null | undefined) => (iso ? iso.slice(0, 10).split('-').reverse().join('-') : '');

const coloresEstado: Record<string, string> = {
    // Clientes
    prospecto: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
    activo: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
    inactivo: 'bg-neutral-100 text-neutral-600 dark:bg-neutral-500/15 dark:text-neutral-400',
    // Proyectos
    cotizacion: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
    en_desarrollo: 'bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300',
    en_produccion: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
    mantencion: 'bg-teal-100 text-teal-800 dark:bg-teal-500/15 dark:text-teal-300',
    pausado: 'bg-orange-100 text-orange-800 dark:bg-orange-500/15 dark:text-orange-300',
    terminado: 'bg-neutral-100 text-neutral-700 dark:bg-neutral-500/15 dark:text-neutral-300',
    cancelado: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300',
};

export function Estado({ valor, nombres }: { valor: string; nombres: Record<string, string> }) {
    return (
        <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${coloresEstado[valor] ?? coloresEstado.inactivo}`}>
            {nombres[valor] ?? valor}
        </span>
    );
}

/** El aviso que deja el servidor al guardar, borrar o rechazar. */
export function Avisos() {
    const flash = (usePage().props as { flash?: { mensaje?: string; error?: string } }).flash;
    if (!flash?.mensaje && !flash?.error) return null;
    return (
        <div className="space-y-2">
            {flash.mensaje && (
                <p className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" /> {flash.mensaje}
                </p>
            )}
            {flash.error && (
                <p className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                    <TriangleAlert className="h-4 w-4 shrink-0" /> {flash.error}
                </p>
            )}
        </div>
    );
}

export const control =
    'flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30';

export function Campo({ etiqueta, error, children, ancho = '' }: { etiqueta: string; error?: string; children: ReactNode; ancho?: string }) {
    return (
        <label className={`block ${ancho}`}>
            <span className="mb-1.5 block text-sm font-medium">{etiqueta}</span>
            {children}
            {error && <span className="mt-1 block text-xs text-red-600 dark:text-red-400">{error}</span>}
        </label>
    );
}

export function Tarjeta({ titulo, cifra, detalle }: { titulo: string; cifra: string | number; detalle?: string }) {
    return (
        <div className="rounded-xl border border-sidebar-border/70 p-4 dark:border-sidebar-border">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{titulo}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{cifra}</p>
            {detalle && <p className="text-xs text-muted-foreground">{detalle}</p>}
        </div>
    );
}

/** Un enlace externo que acepta direcciones sin "https://". */
export const enlace = (url: string) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);
