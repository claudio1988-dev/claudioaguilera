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
    copiarTodo,
    puedeCompartirImagenes,
    reducirImagen,
} from '@/lib/envio-con-imagenes';
import { cn } from '@/lib/utils';
import { router } from '@inertiajs/react';
import {
    Check,
    Copy,
    ImagePlus,
    LoaderCircle,
    Mail,
    MessageCircle,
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

/**
 * Las imágenes de una plantilla: se agregan con el botón, arrastrándolas o
 * pegándolas (Ctrl+V) sobre la tarjeta.
 */
function Imagenes({ template, max }: { template: SalesTemplate; max: number }) {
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
                {template.imagenes.map((img) => (
                    <div
                        key={img.id}
                        className="group relative size-20 overflow-hidden rounded-md border bg-muted"
                    >
                        <a href={img.url} target="_blank" rel="noreferrer">
                            <img
                                src={img.url}
                                alt=""
                                className="size-full object-cover"
                                loading="lazy"
                            />
                        </a>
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
    const [copiedId, setCopiedId] = useState<number | null>(null);
    const [aviso, setAviso] = useState<{ id: number; texto: string } | null>(
        null,
    );
    const [compartiendo, setCompartiendo] = useState<number | null>(null);
    // Copiado por pasos para WhatsApp Web: cada imagen y al final el texto.
    const [paso, setPaso] = useState<{ id: number; n: number } | null>(null);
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

    /** En WhatsApp va por pasos; en un correo se pega todo junto. */
    const porPasos = (t: SalesTemplate) =>
        t.imagenes.length > 0 && t.channel.toLowerCase() !== 'email';

    const copiarPorPasos = async (template: SalesTemplate) => {
        const n = paso?.id === template.id ? paso.n : 0;
        const total = template.imagenes.length;
        try {
            if (n < total) {
                await copiarImagen(template.imagenes[n].url);
                setPaso({ id: template.id, n: n + 1 });
                setAviso({
                    id: template.id,
                    texto: `Imagen ${n + 1} copiada: pégala en el chat con Ctrl+V${n + 1 < total ? '. Luego copia la siguiente.' : ' y después copia el texto.'}`,
                });

                return;
            }
            await navigator.clipboard.writeText(template.content);
        } catch {
            setAviso({
                id: template.id,
                texto: 'El navegador no dejó copiar. Prueba de nuevo.',
            });

            return;
        }
        setPaso(null);
        setAviso({
            id: template.id,
            texto: 'Texto copiado: pégalo en la descripción de la imagen o como mensaje.',
        });
        setCopiedId(template.id);
        clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => setCopiedId(null), 2000);
    };

    const copy = async (template: SalesTemplate) => {
        let completo = true;
        try {
            completo = await copiarTodo(
                template.content,
                template.imagenes.map((i) => i.url),
            );
        } catch {
            return;
        }

        setAviso(
            completo
                ? null
                : {
                      id: template.id,
                      texto: 'Este navegador sólo dejó copiar el texto.',
                  },
        );
        setCopiedId(template.id);
        clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => setCopiedId(null), 2000);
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
                        const copied = copiedId === template.id;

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
                                    <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                                        {template.content}
                                    </p>
                                    <Imagenes
                                        template={template}
                                        max={maxImagenes}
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
                                    <Button
                                        onClick={() =>
                                            porPasos(template)
                                                ? copiarPorPasos(template)
                                                : copy(template)
                                        }
                                        variant={
                                            copied ? 'secondary' : 'default'
                                        }
                                        className={cn(
                                            copied &&
                                                'text-green-600 dark:text-green-400',
                                        )}
                                    >
                                        {copied ? <Check /> : <Copy />}
                                        {copied
                                            ? '¡Copiado!'
                                            : !porPasos(template)
                                              ? template.imagenes.length > 0
                                                  ? 'Copiar todo'
                                                  : 'Copiar'
                                              : (() => {
                                                    const n =
                                                        paso?.id === template.id
                                                            ? paso.n
                                                            : 0;
                                                    const total =
                                                        template.imagenes
                                                            .length;
                                                    if (n >= total)
                                                        return 'Copiar texto';

                                                    return total === 1
                                                        ? 'Copiar imagen'
                                                        : `Copiar imagen ${n + 1} de ${total}`;
                                                })()}
                                    </Button>
                                </CardFooter>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
