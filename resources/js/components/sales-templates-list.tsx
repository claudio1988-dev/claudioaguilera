import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
} from '@/components/ui/card';
import {
    compartirTodo,
    copiarImagen,
    puedeCompartirImagenes,
    reducirImagen,
} from '@/lib/envio-con-imagenes';
import { cn } from '@/lib/utils';
import { router } from '@inertiajs/react';
import {
    Check,
    Copy,
    Image as ImageIcon,
    ImagePlus,
    LoaderCircle,
    Mail,
    MessageCircle,
    Pencil,
    Share2,
    X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

export interface ImagenPlantilla {
    id: number;
    url: string;
}

export interface SalesTemplate {
    id: number;
    industry: string;
    channel: string;
    content: string;
    imagenes: ImagenPlantilla[];
}

const ALL = 'Todos';

function FilterGroup({
    label,
    options,
    value,
    onChange,
}: {
    label: string;
    options: string[];
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <div className="flex flex-col gap-2">
            <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {label}
            </span>
            <div className="flex flex-wrap gap-2">
                {[ALL, ...options].map((option) => (
                    <button
                        key={option}
                        type="button"
                        onClick={() => onChange(option)}
                        className={cn(
                            'rounded-full border px-3 py-1 text-sm transition-colors',
                            value === option
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-border bg-background text-foreground hover:bg-accent',
                        )}
                    >
                        {option}
                    </button>
                ))}
            </div>
        </div>
    );
}

function ChannelIcon({ channel }: { channel: string }) {
    const Icon = channel.toLowerCase() === 'email' ? Mail : MessageCircle;

    return <Icon className="size-3.5" />;
}

/** El mensaje de la plantilla, editable en el mismo lugar. */
function Texto({ template }: { template: SalesTemplate }) {
    const [editando, setEditando] = useState(false);
    const [texto, setTexto] = useState(template.content);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const abrir = () => {
        setTexto(template.content);
        setError(null);
        setEditando(true);
    };

    const guardar = () => {
        setGuardando(true);
        router.patch(
            `/sales-templates/${template.id}`,
            { content: texto },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => setEditando(false),
                onError: (e) => setError(e.content ?? 'No se pudo guardar.'),
                onFinish: () => setGuardando(false),
            },
        );
    };

    if (!editando) {
        return (
            <div className="group relative">
                <p className="pr-8 text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                    {template.content}
                </p>
                <button
                    type="button"
                    onClick={abrir}
                    title="Editar el texto"
                    className="absolute top-0 right-0 grid size-7 place-items-center rounded-md text-muted-foreground transition hover:bg-accent hover:text-foreground"
                >
                    <Pencil className="size-4" />
                </button>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-2">
            <textarea
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Escape') setEditando(false);
                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey))
                        guardar();
                }}
                rows={Math.min(18, Math.max(6, texto.split('\n').length + 2))}
                autoFocus
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm leading-relaxed shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
            <div className="flex items-center justify-end gap-2">
                <span className="mr-auto text-xs text-muted-foreground">
                    {texto.length} caracteres · Ctrl+Enter guarda
                </span>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditando(false)}
                    disabled={guardando}
                >
                    Cancelar
                </Button>
                <Button
                    size="sm"
                    onClick={guardar}
                    disabled={
                        guardando ||
                        texto.trim() === '' ||
                        texto === template.content
                    }
                >
                    {guardando ? (
                        <LoaderCircle className="animate-spin" />
                    ) : (
                        <Check />
                    )}
                    Guardar
                </Button>
            </div>
        </div>
    );
}

/**
 * Las imágenes de una plantilla: se agregan con el botón, arrastrándolas o
 * pegándolas (Ctrl+V) sobre la tarjeta.
 */
function Imagenes({
    template,
    max,
    elegida,
    onElegir,
}: {
    template: SalesTemplate;
    max: number;
    elegida: number;
    onElegir: (i: number) => void;
}) {
    const [subiendo, setSubiendo] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [encima, setEncima] = useState(false);
    const input = useRef<HTMLInputElement>(null);
    const quedan = max - template.imagenes.length;

    const subir = async (archivos: File[]) => {
        const imagenes = archivos
            .filter((a) => a.type.startsWith('image/'))
            .slice(0, Math.max(0, quedan));
        setError(
            archivos.length > 0 && imagenes.length === 0
                ? quedan <= 0
                    ? `Máximo ${max} imágenes por plantilla.`
                    : 'Eso no es una imagen.'
                : null,
        );

        for (const archivo of imagenes) {
            setSubiendo((n) => n + 1);
            const reducida = await reducirImagen(archivo).catch(() => archivo);
            await new Promise<void>((listo) =>
                router.post(
                    `/sales-templates/${template.id}/imagenes`,
                    { imagen: reducida },
                    {
                        forceFormData: true,
                        preserveScroll: true,
                        preserveState: true,
                        onError: (e) =>
                            setError(e.imagen ?? 'No se pudo subir la imagen.'),
                        onFinish: () => {
                            setSubiendo((n) => n - 1);
                            listo();
                        },
                    },
                ),
            );
        }
    };

    const borrar = (id: number) =>
        router.delete(`/sales-templates/imagenes/${id}`, {
            preserveScroll: true,
            preserveState: true,
        });

    return (
        <div
            tabIndex={-1}
            onPaste={(e) => {
                const archivos = Array.from(e.clipboardData.files);
                if (archivos.length) {
                    e.preventDefault();
                    subir(archivos);
                }
            }}
            onDragOver={(e) => {
                e.preventDefault();
                setEncima(true);
            }}
            onDragLeave={() => setEncima(false)}
            onDrop={(e) => {
                e.preventDefault();
                setEncima(false);
                subir(Array.from(e.dataTransfer.files));
            }}
            className={cn(
                'rounded-lg transition outline-none',
                encima && 'ring-dashed bg-primary/5 ring-2 ring-primary/40',
            )}
        >
            <div className="flex flex-wrap gap-2">
                {template.imagenes.map((img, i) => (
                    <div
                        key={img.id}
                        className={cn(
                            'group relative size-20 overflow-hidden rounded-md border bg-muted transition',
                            i === elegida &&
                                template.imagenes.length > 1 &&
                                'ring-2 ring-primary ring-offset-2 ring-offset-card',
                        )}
                    >
                        <button
                            type="button"
                            onClick={() => onElegir(i)}
                            title="Elegir y copiar esta imagen"
                            className="block size-full cursor-copy"
                        >
                            <img
                                src={img.url}
                                alt=""
                                className="size-full object-cover"
                                loading="lazy"
                            />
                        </button>
                        {i === elegida && template.imagenes.length > 1 && (
                            <span className="pointer-events-none absolute bottom-1 left-1 grid size-5 place-items-center rounded-full bg-primary text-primary-foreground">
                                <Check className="size-3" />
                            </span>
                        )}
                        <button
                            type="button"
                            onClick={() => borrar(img.id)}
                            title="Quitar imagen"
                            className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100 focus:opacity-100"
                        >
                            <X className="size-3.5" />
                        </button>
                    </div>
                ))}
                {Array.from({ length: subiendo }).map((_, i) => (
                    <div
                        key={`s${i}`}
                        className="grid size-20 place-items-center rounded-md border bg-muted"
                    >
                        <LoaderCircle className="size-5 animate-spin text-muted-foreground" />
                    </div>
                ))}
                {quedan > 0 && (
                    <button
                        type="button"
                        onClick={() => input.current?.click()}
                        className="flex size-20 flex-col items-center justify-center gap-1 rounded-md border border-dashed text-xs text-muted-foreground transition hover:border-primary hover:text-foreground"
                    >
                        <ImagePlus className="size-5" />
                        Imagen
                    </button>
                )}
            </div>
            <input
                ref={input}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                hidden
                onChange={(e) => {
                    subir(Array.from(e.target.files ?? []));
                    e.target.value = '';
                }}
            />
            {error ? (
                <p className="mt-1.5 text-xs text-destructive">{error}</p>
            ) : template.imagenes.length === 0 && subiendo === 0 ? (
                <p className="mt-1.5 text-xs text-muted-foreground">
                    Agrega imágenes, arrástralas aquí o pégalas con Ctrl+V.
                </p>
            ) : null}
        </div>
    );
}

export default function SalesTemplatesList({
    templates,
    maxImagenes = 6,
}: {
    templates: SalesTemplate[];
    maxImagenes?: number;
}) {
    const [industry, setIndustry] = useState(ALL);
    const [channel, setChannel] = useState(ALL);
    // Qué se acaba de copiar, para marcar ese botón con el check.
    const [copiado, setCopiado] = useState<{
        id: number;
        que: 'texto' | 'imagen';
    } | null>(null);
    const [aviso, setAviso] = useState<{ id: number; texto: string } | null>(
        null,
    );
    const [compartiendo, setCompartiendo] = useState<number | null>(null);
    // La próxima imagen que copia el botón, cuando la plantilla tiene varias.
    const [elegida, setElegida] = useState<Record<number, number>>({});
    const compartible = useMemo(() => puedeCompartirImagenes(), []);
    const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

    useEffect(() => () => clearTimeout(timeoutRef.current), []);

    const industries = useMemo(
        () => [...new Set(templates.map((t) => t.industry))],
        [templates],
    );
    const channels = useMemo(
        () => [...new Set(templates.map((t) => t.channel))],
        [templates],
    );

    const filtered = templates.filter(
        (t) =>
            (industry === ALL || t.industry === industry) &&
            (channel === ALL || t.channel === channel),
    );

    const marcar = (
        id: number,
        que: 'texto' | 'imagen',
        texto: string | null,
    ) => {
        setCopiado({ id, que });
        setAviso(texto ? { id, texto } : null);
        clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => setCopiado(null), 2000);
    };

    const copiarTexto = async (template: SalesTemplate) => {
        try {
            await navigator.clipboard.writeText(template.content);
        } catch {
            setAviso({
                id: template.id,
                texto: 'El navegador no dejó copiar. Prueba de nuevo.',
            });

            return;
        }
        marcar(template.id, 'texto', null);
    };

    /** WhatsApp Web no acepta texto e imagen en el mismo pegado: van por separado. */
    const copiarLaImagen = async (template: SalesTemplate, cual?: number) => {
        const total = template.imagenes.length;
        const n = Math.min(cual ?? elegida[template.id] ?? 0, total - 1);
        setElegida((s) => ({ ...s, [template.id]: n }));
        try {
            await copiarImagen(template.imagenes[n].url);
        } catch {
            setAviso({
                id: template.id,
                texto: 'El navegador no dejó copiar la imagen. Prueba de nuevo.',
            });

            return;
        }
        marcar(
            template.id,
            'imagen',
            total > 1
                ? `Imagen ${n + 1} de ${total} copiada: pégala con Ctrl+V.`
                : 'Imagen copiada: pégala con Ctrl+V.',
        );
    };

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4 rounded-xl border bg-card p-4">
                <FilterGroup
                    label="Rubro"
                    options={industries}
                    value={industry}
                    onChange={setIndustry}
                />
                <FilterGroup
                    label="Canal"
                    options={channels}
                    value={channel}
                    onChange={setChannel}
                />
            </div>

            {filtered.length === 0 ? (
                <p className="py-12 text-center text-sm text-muted-foreground">
                    No hay plantillas para estos filtros.
                </p>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {filtered.map((template) => {
                        return (
                            <Card key={template.id} className="gap-4">
                                <CardHeader className="flex flex-row flex-wrap items-center gap-2">
                                    <Badge variant="secondary">
                                        {template.industry}
                                    </Badge>
                                    <Badge variant="outline" className="gap-1">
                                        <ChannelIcon
                                            channel={template.channel}
                                        />
                                        {template.channel}
                                    </Badge>
                                </CardHeader>
                                <CardContent className="flex flex-1 flex-col gap-4">
                                    <Texto template={template} />
                                    <Imagenes
                                        template={template}
                                        max={maxImagenes}
                                        elegida={Math.min(
                                            elegida[template.id] ?? 0,
                                            Math.max(
                                                0,
                                                template.imagenes.length - 1,
                                            ),
                                        )}
                                        onElegir={(i) =>
                                            copiarLaImagen(template, i)
                                        }
                                    />
                                </CardContent>
                                <CardFooter className="flex-wrap items-center justify-end gap-2">
                                    {aviso?.id === template.id && (
                                        <span className="mr-auto text-xs text-muted-foreground">
                                            {aviso.texto}
                                        </span>
                                    )}
                                    {compartible &&
                                        template.imagenes.length > 0 && (
                                            <Button
                                                variant="outline"
                                                disabled={
                                                    compartiendo === template.id
                                                }
                                                onClick={async () => {
                                                    setCompartiendo(
                                                        template.id,
                                                    );
                                                    await compartirTodo(
                                                        template.content,
                                                        template.imagenes.map(
                                                            (i) => i.url,
                                                        ),
                                                    ).catch(() => false);
                                                    setCompartiendo(null);
                                                }}
                                                title="Abre el menú Compartir con el texto y todas las imágenes: elige WhatsApp y el chat"
                                            >
                                                {compartiendo ===
                                                template.id ? (
                                                    <LoaderCircle className="animate-spin" />
                                                ) : (
                                                    <Share2 />
                                                )}
                                                Compartir
                                            </Button>
                                        )}
                                    {template.imagenes.length > 0 &&
                                        (() => {
                                            const hecho =
                                                copiado?.id === template.id &&
                                                copiado.que === 'imagen';
                                            const total =
                                                template.imagenes.length;
                                            const n = Math.min(
                                                elegida[template.id] ?? 0,
                                                total - 1,
                                            );

                                            return (
                                                <Button
                                                    variant="outline"
                                                    onClick={() =>
                                                        copiarLaImagen(template)
                                                    }
                                                    className={cn(
                                                        hecho &&
                                                            'text-green-600 dark:text-green-400',
                                                    )}
                                                >
                                                    {hecho ? (
                                                        <Check />
                                                    ) : (
                                                        <ImageIcon />
                                                    )}
                                                    {hecho
                                                        ? '¡Copiada!'
                                                        : total > 1
                                                          ? `Copiar imagen ${n + 1}`
                                                          : 'Copiar imagen'}
                                                </Button>
                                            );
                                        })()}
                                    {(() => {
                                        const hecho =
                                            copiado?.id === template.id &&
                                            copiado.que === 'texto';

                                        return (
                                            <Button
                                                onClick={() =>
                                                    copiarTexto(template)
                                                }
                                                variant={
                                                    hecho
                                                        ? 'secondary'
                                                        : 'default'
                                                }
                                                className={cn(
                                                    hecho &&
                                                        'text-green-600 dark:text-green-400',
                                                )}
                                            >
                                                {hecho ? <Check /> : <Copy />}
                                                {hecho
                                                    ? '¡Copiado!'
                                                    : 'Copiar texto'}
                                            </Button>
                                        );
                                    })()}
                                </CardFooter>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
