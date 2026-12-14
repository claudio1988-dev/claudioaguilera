import { control } from '@/components/panel/comun';
import { Button } from '@/components/ui/button';
import { api, type Detalle, type PlantillaMeta } from '@/lib/whatsapp';
import { cn } from '@/lib/utils';
import { LoaderCircle, Send, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';

type Estado = { conversacion_id: number | null; ventana_abierta: boolean; plantillas_meta: PlantillaMeta[] };

/**
 * Enviar a un prospecto por la API de WhatsApp, desde Contactar.
 *
 * Si escribió en las últimas 24 horas va el mensaje tal cual, con sus
 * imágenes. Si no, WhatsApp sólo deja abrir con una plantilla aprobada por
 * Meta: se elige aquí, con el nombre ya puesto y la imagen del encabezado.
 * Al terminar avisa qué se envió para anotarlo en el historial.
 */
export default function EnvioProspecto({
    prospectoId,
    nombre,
    mensaje,
    imagenes,
    deshabilitado,
    onEnviado,
}: {
    prospectoId: number;
    nombre: string;
    mensaje: string;
    imagenes: string[];
    deshabilitado?: boolean;
    onEnviado: (textoEnviado: string, conversacionId: number) => void;
}) {
    const [estado, setEstado] = useState<Estado | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [enviando, setEnviando] = useState(false);
    const [plantillaId, setPlantillaId] = useState<number | null>(null);
    const [escritas, setEscritas] = useState<Record<number, string[]>>({});
    const [imagenElegida, setImagen] = useState<string | null>(null);

    useEffect(() => {
        api<Estado>(`/whatsapp/prospecto/${prospectoId}`)
            .then((e) => {
                setEstado(e);
                setPlantillaId(e.plantillas_meta[0]?.id ?? null);
            })
            .catch((e) => setError((e as Error).message));
    }, [prospectoId]);

    const plantilla = estado?.plantillas_meta.find((p) => p.id === plantillaId) ?? null;
    // Sin tocar, {{1}} lleva el nombre del prospecto y el resto va vacío.
    const variables = (plantilla && escritas[plantilla.id]) || Array.from({ length: plantilla?.variables ?? 0 }, (_, i) => (i === 0 ? nombre : ''));
    const setVariables = (f: (vs: string[]) => string[]) => plantilla && setEscritas((e) => ({ ...e, [plantilla.id]: f(variables) }));
    // La imagen elegida, si sigue entre las de la plantilla de prospección; si no, la primera.
    const imagen = imagenElegida && imagenes.includes(imagenElegida) ? imagenElegida : (imagenes[0] ?? null);

    if (!estado) {
        return error ? <p className="text-xs text-destructive">{error}</p> : <LoaderCircle className="size-4 animate-spin text-muted-foreground" />;
    }

    const enviar = async () => {
        setEnviando(true);
        setError(null);
        try {
            const inicio = await api<Detalle>('/whatsapp/iniciar', { prospecto_id: prospectoId });
            const id = inicio.conversacion.id;
            let texto: string;

            if (inicio.conversacion.ventana_abierta) {
                await api<Detalle>(`/whatsapp/conversaciones/${id}/enviar`, { texto: mensaje });
                for (const url of imagenes) await api<Detalle>(`/whatsapp/conversaciones/${id}/imagen`, { url });
                texto = mensaje + (imagenes.length ? `\n[+ ${imagenes.length} imagen${imagenes.length > 1 ? 'es' : ''}]` : '');
            } else {
                if (!plantilla) throw new Error('Elige una plantilla aprobada por Meta.');
                const d = await api<Detalle>(`/whatsapp/conversaciones/${id}/plantilla`, {
                    plantilla_id: plantilla.id,
                    variables,
                    imagen_url: plantilla.encabezado === 'IMAGE' ? imagen : null,
                    anotar: false,
                });
                texto = `Plantilla de WhatsApp "${plantilla.nombre}": ` + (d.mensajes.at(-1)?.texto ?? '');
            }

            onEnviado(texto, id);
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setEnviando(false);
        }
    };

    if (estado.ventana_abierta) {
        return (
            <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Escribió en las últimas 24 horas: se envía este mensaje tal cual{imagenes.length ? `, con ${imagenes.length === 1 ? 'su imagen' : `sus ${imagenes.length} imágenes`}` : ''}, desde tu número.</p>
                {error && <p className="text-xs text-destructive">{error}</p>}
                <Button onClick={enviar} disabled={enviando || deshabilitado || !mensaje.trim()} className="w-full bg-emerald-600 text-white hover:bg-emerald-700">
                    {enviando ? <LoaderCircle className="animate-spin" /> : <Send />} Enviar por WhatsApp y registrar
                </Button>
            </div>
        );
    }

    if (estado.plantillas_meta.length === 0) {
        return (
            <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
                No te ha escrito, así que por la API el primer mensaje tiene que ser una plantilla aprobada por Meta, y aún no hay ninguna.{' '}
                <a href="/whatsapp/conexion" className="font-medium underline">
                    Sincronízalas en Conexión
                </a>{' '}
                o usa WhatsApp Web.
            </p>
        );
    }

    const vista = (plantilla?.cuerpo ?? '').replace(/\{\{(\d+)\}\}/g, (_, n) => variables[Number(n) - 1] || `{{${n}}}`);

    return (
        <div className="space-y-2 rounded-lg border p-3">
            <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                <Sparkles className="mt-0.5 size-3.5 shrink-0 text-amber-500" />
                No te ha escrito: por la API el primer mensaje es una plantilla aprobada por Meta (Meta la cobra). Cuando responda, le escribes libre desde la burbuja.
            </p>
            <select value={plantillaId ?? ''} onChange={(e) => setPlantillaId(Number(e.target.value))} className={control}>
                {estado.plantillas_meta.map((p) => (
                    <option key={p.id} value={p.id}>
                        {p.nombre} ({p.idioma})
                    </option>
                ))}
            </select>
            {variables.length > 0 && (
                <div className="grid gap-1.5 sm:grid-cols-2">
                    {variables.map((v, i) => (
                        <input key={i} value={v} onChange={(e) => setVariables((vs) => vs.map((x, j) => (j === i ? e.target.value : x)))} placeholder={`{{${i + 1}}}`} className={control} />
                    ))}
                </div>
            )}
            {plantilla?.encabezado === 'IMAGE' && (
                <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-muted-foreground">Imagen:</span>
                    {imagenes.length === 0 && <span className="text-xs text-destructive">La plantilla de prospección elegida no tiene imágenes.</span>}
                    {imagenes.map((u) => (
                        <button key={u} type="button" onClick={() => setImagen(u)} className={cn('size-10 overflow-hidden rounded border', imagen === u && 'ring-2 ring-emerald-500 ring-offset-1')}>
                            <img src={u} alt="" className="size-full object-cover" />
                        </button>
                    ))}
                </div>
            )}
            {vista && <p className="max-h-28 overflow-y-auto rounded-md bg-muted/60 px-2.5 py-2 text-xs whitespace-pre-wrap">{vista}</p>}
            {error && <p className="text-xs text-destructive">{error}</p>}
            <Button onClick={enviar} disabled={enviando || deshabilitado || !plantilla || (plantilla.encabezado === 'IMAGE' && !imagen)} className="w-full bg-emerald-600 text-white hover:bg-emerald-700">
                {enviando ? <LoaderCircle className="animate-spin" /> : <Send />} Enviar plantilla y registrar
            </Button>
        </div>
    );
}
