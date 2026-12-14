import { control } from '@/components/panel/comun';
import { Button } from '@/components/ui/button';
import { api, colorDe, type Detalle, ErrorWhatsapp, horaCorta, iniciales, type Mensaje, verTelefono } from '@/lib/whatsapp';
import { cn } from '@/lib/utils';
import { Check, CheckCheck, Clock, FileText, ImageIcon, LoaderCircle, MessageSquareText, Paperclip, Send, Sparkles, TriangleAlert, X } from 'lucide-react';
import { type KeyboardEvent, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * Una conversación de WhatsApp: los mensajes y cómo escribirle.
 *
 * Dentro de las 24 horas desde su último mensaje se escribe libre, con
 * archivos y las imágenes de las plantillas de prospección. Fuera de ese
 * plazo (o si nunca ha escrito) WhatsApp sólo deja mandar una plantilla
 * aprobada por Meta.
 */
export default function Hilo({
    conversacionId,
    firma,
    compacto = false,
    onCargado,
    acciones,
}: {
    conversacionId: number;
    /** Cambia cuando hay novedades en WhatsApp: se vuelve a pedir la conversación. */
    firma?: string | null;
    compacto?: boolean;
    onCargado?: (d: Detalle) => void;
    /** Botones extra en la cabecera (cerrar, minimizar). */
    acciones?: React.ReactNode;
}) {
    const [detalle, setDetalle] = useState<Detalle | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [texto, setTexto] = useState('');
    const [enviando, setEnviando] = useState(false);
    const [textoElegido, setTextoElegido] = useState<number | null>(null);
    const caja = useRef<HTMLDivElement>(null);
    const archivo = useRef<HTMLInputElement>(null);
    const ultimoId = useRef<number | null>(null);
    const onCargadoRef = useRef(onCargado);
    onCargadoRef.current = onCargado;

    const tomar = useCallback((d: Detalle) => {
        setDetalle(d);
        onCargadoRef.current?.(d);
    }, []);

    const cargar = useCallback(async () => {
        try {
            tomar(await api<Detalle>(`/whatsapp/conversaciones/${conversacionId}`));
            setError(null);
        } catch (e) {
            setError((e as Error).message);
        }
    }, [conversacionId, tomar]);

    useEffect(() => {
        setDetalle(null);
        setTexto('');
        setTextoElegido(null);
        ultimoId.current = null;
        cargar();
    }, [cargar]);

    // Con novedades (la firma cambió y no es la que ya tenemos) se vuelve a pedir.
    useEffect(() => {
        if (firma && detalle && firma !== detalle.firma) cargar();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [firma]);

    // Al llegar un mensaje nuevo, abajo.
    useLayoutEffect(() => {
        const ultimo = detalle?.mensajes.at(-1)?.id ?? null;
        if (ultimo !== ultimoId.current && caja.current) {
            caja.current.scrollTop = caja.current.scrollHeight;
            ultimoId.current = ultimo;
        }
    }, [detalle]);

    const mandar = async (url: string, cuerpo: Record<string, unknown> | FormData) => {
        setEnviando(true);
        setError(null);
        try {
            tomar(await api<Detalle>(url, cuerpo));

            return true;
        } catch (e) {
            const err = e as ErrorWhatsapp;
            if (err.detalle) tomar(err.detalle);
            setError(err.message);

            return false;
        } finally {
            setEnviando(false);
        }
    };

    const enviarTexto = async () => {
        const t = texto.trim();
        if (!t || enviando) return;
        if (await mandar(`/whatsapp/conversaciones/${conversacionId}/enviar`, { texto: t })) setTexto('');
    };

    const enviarArchivo = async (f: File) => {
        const form = new FormData();
        form.append('archivo', f);
        if (texto.trim()) form.append('texto', texto.trim());
        if (await mandar(`/whatsapp/conversaciones/${conversacionId}/archivo`, form)) setTexto('');
    };

    const teclas = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            enviarTexto();
        }
    };

    if (!detalle) {
        return (
            <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-sm text-muted-foreground">
                {error ? (
                    <>
                        <TriangleAlert className="size-5 text-destructive" /> {error}
                    </>
                ) : (
                    <LoaderCircle className="size-5 animate-spin" />
                )}
            </div>
        );
    }

    const c = detalle.conversacion;
    const elegido = detalle.textos.find((t) => t.id === textoElegido) ?? null;

    return (
        <div className="flex h-full min-h-0 flex-col">
            {/* Cabecera */}
            <div className="flex items-center gap-3 border-b px-3 py-2.5">
                <span className={cn('grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold text-white', colorDe(c.id))}>
                    {iniciales(c.titulo)}
                </span>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm leading-tight font-semibold">{c.titulo}</p>
                    <p className="truncate text-xs text-muted-foreground">
                        {verTelefono(c.telefono)}
                        {c.prospecto && (
                            <>
                                {' · '}
                                <a href={`/prospectos?buscar=${encodeURIComponent(c.prospecto.nombre ?? '')}`} className="underline-offset-2 hover:underline">
                                    {c.prospecto.rubro} · {c.prospecto.ciudad}
                                </a>
                            </>
                        )}
                    </p>
                </div>
                {acciones}
            </div>

            {/* Mensajes */}
            <div ref={caja} className="min-h-0 flex-1 space-y-1.5 overflow-y-auto bg-[#efeae2] px-3 py-3 dark:bg-neutral-900">
                {detalle.mensajes.length === 0 && (
                    <p className="mx-auto mt-6 max-w-xs rounded-lg bg-white/80 px-3 py-2 text-center text-xs text-muted-foreground shadow-xs dark:bg-neutral-800">
                        Todavía no hay mensajes. Como nunca ha escrito, el primero tiene que ser una plantilla aprobada por Meta.
                    </p>
                )}
                {detalle.mensajes.map((m, i) => (
                    <Burbuja key={m.id} m={m} fecha={i === 0 || dia(detalle.mensajes[i - 1].cuando) !== dia(m.cuando)} compacto={compacto} />
                ))}
            </div>

            {error && (
                <p className="flex items-start gap-2 border-t border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                    <TriangleAlert className="mt-0.5 size-3.5 shrink-0" /> {error}
                </p>
            )}

            {/* Escribir */}
            {c.ventana_abierta ? (
                <div className="space-y-2 border-t p-2">
                    {elegido && elegido.imagenes.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs text-muted-foreground">Enviar imagen:</span>
                            {elegido.imagenes.map((u) => (
                                <button
                                    key={u}
                                    type="button"
                                    disabled={enviando}
                                    onClick={() => mandar(`/whatsapp/conversaciones/${conversacionId}/imagen`, { url: u })}
                                    title="Enviar esta imagen"
                                    className="size-10 overflow-hidden rounded border transition hover:ring-2 hover:ring-emerald-500 disabled:opacity-50"
                                >
                                    <img src={u} alt="" className="size-full object-cover" />
                                </button>
                            ))}
                        </div>
                    )}
                    <div className="flex items-end gap-1.5">
                        <button type="button" onClick={() => archivo.current?.click()} title="Adjuntar foto o documento" className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted">
                            <Paperclip className="size-4" />
                        </button>
                        {detalle.textos.length > 0 && (
                            <label
                                title="Insertar un texto de prospección"
                                className="relative grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground hover:bg-muted"
                            >
                                <MessageSquareText className="size-4" />
                                <select
                                    value=""
                                    onChange={(e) => {
                                        const t = detalle.textos.find((x) => x.id === Number(e.target.value));
                                        if (t) {
                                            setTexto(t.contenido);
                                            setTextoElegido(t.id);
                                        }
                                    }}
                                    className="absolute inset-0 cursor-pointer opacity-0"
                                >
                                    <option value="">Texto de prospección…</option>
                                    {detalle.textos.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {t.titulo}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        )}
                        <textarea
                            value={texto}
                            onChange={(e) => setTexto(e.target.value)}
                            onKeyDown={teclas}
                            rows={Math.min(compacto ? 4 : 6, Math.max(1, texto.split('\n').length))}
                            placeholder="Escribe un mensaje"
                            className="max-h-40 min-h-9 flex-1 resize-none rounded-2xl border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
                        />
                        <button
                            type="button"
                            onClick={enviarTexto}
                            disabled={enviando || !texto.trim()}
                            className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-600 text-white transition hover:bg-emerald-700 disabled:opacity-40"
                            title="Enviar (Enter)"
                        >
                            {enviando ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />}
                        </button>
                    </div>
                    <input
                        ref={archivo}
                        type="file"
                        hidden
                        accept="image/jpeg,image/png,image/webp,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
                        onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) enviarArchivo(f);
                            e.target.value = '';
                        }}
                    />
                </div>
            ) : (
                <EnviarPlantilla detalle={detalle} enviando={enviando} onEnviar={(cuerpo) => mandar(`/whatsapp/conversaciones/${conversacionId}/plantilla`, cuerpo)} />
            )}
        </div>
    );
}

const dia = (iso: string | null) => (iso ? new Date(iso).toDateString() : '');

function Burbuja({ m, fecha, compacto }: { m: Mensaje; fecha: boolean; compacto: boolean }) {
    const mio = m.direccion === 'saliente';
    const esImagen = m.media?.url && (m.media.mime ?? '').startsWith('image/');
    // El texto "[Imagen]" sobra si se ve la imagen.
    const textoVisible = esImagen ? (m.texto ?? '').replace(/^\[Imagen\]\s*/, '') : m.texto;

    return (
        <>
            {fecha && m.cuando && (
                <div className="py-1 text-center">
                    <span className="rounded-md bg-white/90 px-2 py-0.5 text-[11px] text-muted-foreground shadow-xs dark:bg-neutral-800">
                        {new Date(m.cuando).toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })}
                    </span>
                </div>
            )}
            <div className={cn('flex', mio ? 'justify-end' : 'justify-start')}>
                <div
                    className={cn(
                        'relative rounded-lg px-2.5 py-1.5 text-sm shadow-xs',
                        compacto ? 'max-w-[85%]' : 'max-w-[70%]',
                        mio ? 'bg-[#d9fdd3] text-neutral-900 dark:bg-emerald-900/60 dark:text-emerald-50' : 'bg-white text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100',
                        m.estado === 'fallido' && 'ring-1 ring-red-400',
                    )}
                >
                    {m.autor === 'campana' && <p className="mb-0.5 text-[10px] font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">Campaña</p>}
                    {m.tipo === 'template' && m.autor !== 'campana' && (
                        <p className="mb-0.5 text-[10px] font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">Plantilla</p>
                    )}
                    {esImagen && (
                        <a href={m.media!.url!} target="_blank" rel="noreferrer" className="mb-1 block">
                            <img src={m.media!.url!} alt="" className="max-h-60 rounded-md object-cover" loading="lazy" />
                        </a>
                    )}
                    {m.media?.url && !esImagen && (
                        <a href={m.media.url} target="_blank" rel="noreferrer" className="mb-1 flex items-center gap-2 rounded-md bg-black/5 px-2 py-1.5 text-xs hover:bg-black/10 dark:bg-white/10">
                            <FileText className="size-4 shrink-0" /> <span className="truncate">{m.media.nombre ?? 'Archivo'}</span>
                        </a>
                    )}
                    {m.media && !m.media.url && m.direccion === 'entrante' && (
                        <p className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                            <ImageIcon className="size-3.5" /> {m.error ?? 'Descargando archivo…'}
                        </p>
                    )}
                    {textoVisible && <p className="break-words whitespace-pre-wrap">{textoVisible}</p>}
                    <p className="mt-0.5 flex items-center justify-end gap-1 text-[10px] text-neutral-500 dark:text-neutral-400">
                        {m.autor === 'telefono' && <span>desde el celular ·</span>}
                        {horaCorta(m.cuando)}
                        {mio && <Tics estado={m.estado} />}
                    </p>
                    {m.estado === 'fallido' && m.error && <p className="mt-1 text-[11px] text-red-600 dark:text-red-400">{m.error}</p>}
                </div>
            </div>
        </>
    );
}

function Tics({ estado }: { estado: string }) {
    if (estado === 'enviando') return <Clock className="size-3" />;
    if (estado === 'fallido') return <X className="size-3 text-red-500" />;
    if (estado === 'enviado') return <Check className="size-3.5" />;

    return <CheckCheck className={cn('size-3.5', estado === 'leido' && 'text-sky-500')} />;
}

/** Fuera de las 24 horas: una plantilla aprobada por Meta, con sus variables y su imagen. */
function EnviarPlantilla({ detalle, enviando, onEnviar }: { detalle: Detalle; enviando: boolean; onEnviar: (cuerpo: Record<string, unknown>) => Promise<boolean> }) {
    const plantillas = detalle.plantillas_meta;
    const [id, setId] = useState<number | null>(plantillas[0]?.id ?? null);
    const plantilla = plantillas.find((p) => p.id === id) ?? null;
    const imagenes = [...new Set(detalle.textos.flatMap((t) => t.imagenes))];
    const nombre = detalle.conversacion.prospecto?.nombre ?? detalle.conversacion.nombre_perfil ?? '';
    // Lo escrito en cada plantilla; sin tocar, {{1}} lleva el nombre y el resto va vacío.
    const [escritas, setEscritas] = useState<Record<number, string[]>>({});
    const variables = (plantilla && escritas[plantilla.id]) || Array.from({ length: plantilla?.variables ?? 0 }, (_, i) => (i === 0 ? nombre : ''));
    const setVariables = (f: (vs: string[]) => string[]) => plantilla && setEscritas((e) => ({ ...e, [plantilla.id]: f(variables) }));
    const [imagen, setImagen] = useState<string | null>(imagenes[0] ?? null);

    if (plantillas.length === 0) {
        return (
            <div className="border-t p-3 text-xs text-muted-foreground">
                <p className="font-medium text-foreground">Fuera de la ventana de 24 horas</p>
                <p className="mt-1">
                    Para escribirle hace falta una plantilla aprobada por Meta. Créala en el Administrador de WhatsApp y luego{' '}
                    <a href="/whatsapp/conexion" className="font-medium text-emerald-700 underline dark:text-emerald-400">
                        sincroniza las plantillas
                    </a>
                    .
                </p>
            </div>
        );
    }

    const vista = (plantilla?.cuerpo ?? '').replace(/\{\{(\d+)\}\}/g, (_, n) => variables[Number(n) - 1] || `{{${n}}}`);

    return (
        <div className="space-y-2 border-t p-2.5">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Sparkles className="size-3.5 text-amber-500" />
                {detalle.mensajes.some((m) => m.direccion === 'entrante')
                    ? 'Pasaron más de 24 horas desde su último mensaje: sólo se puede enviar una plantilla aprobada.'
                    : 'Nunca ha escrito: el primer mensaje tiene que ser una plantilla aprobada por Meta (Meta la cobra).'}
            </p>
            <select value={id ?? ''} onChange={(e) => setId(Number(e.target.value))} className={control}>
                {plantillas.map((p) => (
                    <option key={p.id} value={p.id}>
                        {p.nombre} ({p.idioma}){p.categoria ? ` · ${p.categoria.toLowerCase()}` : ''}
                    </option>
                ))}
            </select>
            {variables.length > 0 && (
                <div className="grid gap-1.5 sm:grid-cols-2">
                    {variables.map((v, i) => (
                        <input
                            key={i}
                            value={v}
                            onChange={(e) => setVariables((vs) => vs.map((x, j) => (j === i ? e.target.value : x)))}
                            placeholder={`{{${i + 1}}}`}
                            className={control}
                        />
                    ))}
                </div>
            )}
            {plantilla?.encabezado === 'IMAGE' && (
                <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-muted-foreground">Imagen:</span>
                    {imagenes.length === 0 && <span className="text-xs text-destructive">Sube una imagen en Plantillas de Prospección.</span>}
                    {imagenes.map((u) => (
                        <button
                            key={u}
                            type="button"
                            onClick={() => setImagen(u)}
                            className={cn('size-10 overflow-hidden rounded border', imagen === u && 'ring-2 ring-emerald-500 ring-offset-1')}
                        >
                            <img src={u} alt="" className="size-full object-cover" />
                        </button>
                    ))}
                </div>
            )}
            {vista && <p className="max-h-28 overflow-y-auto rounded-md bg-muted/60 px-2.5 py-2 text-xs whitespace-pre-wrap">{vista}</p>}
            <div className="flex justify-end">
                <Button
                    size="sm"
                    disabled={enviando || !plantilla || (plantilla.encabezado === 'IMAGE' && !imagen)}
                    onClick={() => onEnviar({ plantilla_id: plantilla!.id, variables, imagen_url: plantilla!.encabezado === 'IMAGE' ? imagen : null })}
                    className="bg-emerald-600 text-white hover:bg-emerald-700"
                >
                    {enviando ? <LoaderCircle className="animate-spin" /> : <Send />} Enviar plantilla
                </Button>
            </div>
        </div>
    );
}
