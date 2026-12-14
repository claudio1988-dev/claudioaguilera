/**
 * WhatsApp en el panel: los tipos y las llamadas que comparten la bandeja,
 * las burbujas flotantes y Prospectos. Todo va por JSON con la sesión del
 * panel (el token CSRF sale de la cookie XSRF-TOKEN, como hace Inertia).
 */

export type Media = { url: string | null; mime: string | null; nombre: string | null };

export type Mensaje = {
    id: number;
    direccion: 'entrante' | 'saliente';
    autor: string;
    texto: string | null;
    tipo: string;
    estado: string;
    error: string | null;
    cuando: string | null;
    media: Media | null;
};

export type ProspectoMini = { id: number; nombre?: string; ciudad: string; rubro: string; estado: string; sitio_web?: string | null };

export type ConversacionResumen = {
    id: number;
    titulo: string;
    nombre_perfil: string | null;
    telefono: string;
    no_leidos: number;
    prospecto: ProspectoMini | null;
    ultimo: { texto: string | null; direccion: string; estado: string } | null;
    cuando: string | null;
    ventana_abierta: boolean;
};

export type PlantillaMeta = {
    id: number;
    nombre: string;
    idioma: string;
    categoria: string | null;
    estado: string;
    cuerpo: string | null;
    variables: number;
    encabezado: string | null;
};

export type TextoProspeccion = { id: number; titulo: string; contenido: string; imagenes: string[] };

export type Detalle = {
    conversacion: ConversacionResumen & { ventana_cierra: string | null };
    mensajes: Mensaje[];
    plantillas_meta: PlantillaMeta[];
    textos: TextoProspeccion[];
    firma: string;
};

function xsrf(): string {
    const m = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/);

    return m ? decodeURIComponent(m[1]) : '';
}

export class ErrorWhatsapp extends Error {
    constructor(
        message: string,
        public detalle?: Detalle,
    ) {
        super(message);
    }
}

/** GET o POST con la sesión. Un error trae el mensaje del servidor (y el detalle, si vino). */
export async function api<T>(url: string, cuerpo?: Record<string, unknown> | FormData): Promise<T> {
    const esForm = cuerpo instanceof FormData;
    const r = await fetch(url, {
        method: cuerpo === undefined ? 'GET' : 'POST',
        credentials: 'same-origin',
        headers: {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-XSRF-TOKEN': xsrf(),
            ...(cuerpo !== undefined && !esForm ? { 'Content-Type': 'application/json' } : {}),
        },
        body: cuerpo === undefined ? undefined : esForm ? cuerpo : JSON.stringify(cuerpo),
    });

    if (r.status === 401 || r.status === 419) throw new ErrorWhatsapp('Tu sesión expiró. Recarga la página (F5).');

    const datos = await r.json().catch(() => null);

    if (!r.ok) {
        const primerError = datos?.errors ? (Object.values(datos.errors)[0] as string[] | undefined)?.[0] : undefined;
        throw new ErrorWhatsapp(primerError ?? datos?.message ?? `Error ${r.status}`, datos?.conversacion ? (datos as Detalle) : undefined);
    }

    return datos as T;
}

/** "+56 9 1234 5678" desde "56912345678". */
export function verTelefono(t: string): string {
    const d = t.replace(/\D/g, '');

    return d.length === 11 && d.startsWith('569') ? `+56 9 ${d.slice(3, 7)} ${d.slice(7)}` : `+${d}`;
}

/** "14:05", "ayer", "lun" o "12-11" según cuán reciente. */
export function horaCorta(iso: string | null): string {
    if (!iso) return '';
    const d = new Date(iso);
    const hoy = new Date();
    const dias = Math.floor((new Date(hoy.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 86400000);
    if (dias === 0) return d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
    if (dias === 1) return 'ayer';
    if (dias < 7) return d.toLocaleDateString('es-CL', { weekday: 'short' });

    return d.toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit' });
}

/** Las iniciales para la burbuja: "Óptica Santa Lucía" → "SL". */
export function iniciales(titulo: string): string {
    const palabras = titulo
        .replace(/[^\p{L}\p{N} ]/gu, ' ')
        .split(/\s+/)
        .filter((p) => p && !/^(optica|ópticas?|opticas|centro|de|del|la|el|las|los|y|cabañas?)$/i.test(p));
    const base = palabras.length ? palabras : titulo.split(/\s+/);

    return (base[0]?.[0] ?? '?').toUpperCase() + (base[1]?.[0] ?? '').toUpperCase();
}

/** Un color estable por conversación, dentro de una paleta sobria. */
const COLORES = ['bg-emerald-600', 'bg-sky-600', 'bg-violet-600', 'bg-amber-600', 'bg-rose-600', 'bg-teal-600', 'bg-indigo-600', 'bg-orange-600'];
export const colorDe = (id: number) => COLORES[id % COLORES.length];

/** Para abrir una burbuja de chat desde cualquier pantalla (por ejemplo, Prospectos). */
export const EVENTO_ABRIR = 'whatsapp:abrir';
export function abrirChat(datos: { conversacionId?: number; prospectoId?: number }) {
    window.dispatchEvent(new CustomEvent(EVENTO_ABRIR, { detail: datos }));
}
