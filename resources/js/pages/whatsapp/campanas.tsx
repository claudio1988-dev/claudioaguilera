import { Avisos, Campo, control } from '@/components/panel/comun';
import { Button } from '@/components/ui/button';
import { EtiquetaEstado } from '@/components/whatsapp/estado-campana';
import Pestanas from '@/components/whatsapp/pestanas';
import AppLayout from '@/layouts/app-layout';
import { api, type PlantillaMeta } from '@/lib/whatsapp';
import { cn } from '@/lib/utils';
import { Head, Link, useForm } from '@inertiajs/react';
import { LoaderCircle, Megaphone, Plus, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

type Resultados = { destinatarios: number; enviados: number; entregados: number; leidos: number; fallidos: number; respondieron: number; pendientes: number };
type Campana = {
    id: number;
    nombre: string;
    plantilla: string | null;
    estado: string;
    filtros: { rubro: string | null; ciudad: string | null; estados: string[] };
    destinatarios: number;
    costo: number;
    creada: string;
    resultados: Resultados | null;
};
type Segmento = { rubro: string; ciudad: string; n: number };
type Previa = { total: number; bajas: number; a_enviar: number; costo_usd: number; maximo: number; muestra: { nombre: string; ciudad: string; estado: string }[] };

/** WhatsApp → Campañas: una plantilla de Meta a un grupo de prospectos. */
export default function Campanas({
    campanas,
    plantillas,
    segmentos,
    estados,
    tiposVariable,
    imagenes,
    precio,
    porMinuto,
}: {
    campanas: Campana[];
    plantillas: PlantillaMeta[];
    segmentos: Segmento[];
    estados: Record<string, string>;
    tiposVariable: Record<string, string>;
    imagenes: { url: string; titulo: string }[];
    precio: number;
    porMinuto: number;
}) {
    const [nueva, setNueva] = useState(campanas.length === 0);

    return (
        <AppLayout breadcrumbs={[{ title: 'WhatsApp', href: '/whatsapp' }, { title: 'Campañas', href: '/whatsapp/campanas' }]}>
            <Head title="WhatsApp · Campañas" />
            <div className="mx-auto w-full max-w-6xl space-y-5 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Pestanas />
                    {!nueva && (
                        <Button onClick={() => setNueva(true)} className="bg-emerald-600 text-white hover:bg-emerald-700">
                            <Plus /> Nueva campaña
                        </Button>
                    )}
                </div>
                <Avisos />

                {nueva && (
                    <NuevaCampana
                        plantillas={plantillas}
                        segmentos={segmentos}
                        estados={estados}
                        tiposVariable={tiposVariable}
                        imagenes={imagenes}
                        precio={precio}
                        porMinuto={porMinuto}
                        onCancelar={campanas.length ? () => setNueva(false) : undefined}
                    />
                )}

                <div className="overflow-hidden rounded-xl border">
                    {campanas.length === 0 ? (
                        <p className="flex items-center justify-center gap-2 p-8 text-sm text-muted-foreground">
                            <Megaphone className="size-4" /> Aún no hay campañas.
                        </p>
                    ) : (
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-2.5 font-medium">Campaña</th>
                                    <th className="px-4 py-2.5 font-medium">Segmento</th>
                                    <th className="px-4 py-2.5 font-medium">Estado</th>
                                    <th className="px-4 py-2.5 text-right font-medium">Enviados</th>
                                    <th className="px-4 py-2.5 text-right font-medium">Leídos</th>
                                    <th className="px-4 py-2.5 text-right font-medium">Respondieron</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {campanas.map((c) => (
                                    <tr key={c.id} className="hover:bg-muted/30">
                                        <td className="px-4 py-3">
                                            <Link href={`/whatsapp/campanas/${c.id}`} className="font-medium hover:underline">
                                                {c.nombre}
                                            </Link>
                                            <p className="font-mono text-xs text-muted-foreground">{c.plantilla}</p>
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">{[c.filtros.rubro ?? 'Todos los rubros', c.filtros.ciudad].filter(Boolean).join(' · ')}</td>
                                        <td className="px-4 py-3">
                                            <EtiquetaEstado estado={c.estado} />
                                        </td>
                                        <td className="px-4 py-3 text-right tabular-nums">{c.resultados ? `${c.resultados.enviados} / ${c.resultados.destinatarios}` : '—'}</td>
                                        <td className="px-4 py-3 text-right tabular-nums">{c.resultados?.leidos ?? '—'}</td>
                                        <td className="px-4 py-3 text-right font-semibold tabular-nums">{c.resultados?.respondieron ?? '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}

function NuevaCampana({
    plantillas,
    segmentos,
    estados,
    tiposVariable,
    imagenes,
    precio,
    porMinuto,
    onCancelar,
}: {
    plantillas: PlantillaMeta[];
    segmentos: Segmento[];
    estados: Record<string, string>;
    tiposVariable: Record<string, string>;
    imagenes: { url: string; titulo: string }[];
    precio: number;
    porMinuto: number;
    onCancelar?: () => void;
}) {
    const rubros = useMemo(() => [...new Set(segmentos.map((s) => s.rubro))], [segmentos]);
    const form = useForm({
        nombre: '',
        plantilla_id: plantillas[0]?.id ?? 0,
        variables: [] as { tipo: string; valor: string }[],
        imagen_url: imagenes[0]?.url ?? '',
        filtros: { rubro: rubros[0] ?? '', ciudad: '', estados: ['pendiente'] as string[] },
    });
    const plantilla = plantillas.find((p) => p.id === form.data.plantilla_id) ?? null;
    const ciudades = segmentos.filter((s) => s.rubro === form.data.filtros.rubro);
    const [previa, setPrevia] = useState<Previa | null>(null);

    // Al cambiar de plantilla: {{1}} con el nombre del prospecto; el resto, texto fijo.
    useEffect(() => {
        form.setData('variables', Array.from({ length: plantilla?.variables ?? 0 }, (_, i) => ({ tipo: i === 0 ? 'nombre' : 'fijo', valor: '' })));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [plantilla?.id]);

    // Cuántos recibirían, al cambiar el segmento.
    useEffect(() => {
        const t = setTimeout(async () => {
            try {
                setPrevia(await api<Previa>('/whatsapp/campanas/previsualizar', { filtros: form.data.filtros }));
            } catch {
                setPrevia(null);
            }
        }, 300);

        return () => clearTimeout(t);
    }, [form.data.filtros]);

    if (plantillas.length === 0) {
        return (
            <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                No hay plantillas aprobadas por Meta. Créalas en el Administrador de WhatsApp y luego{' '}
                <Link href="/whatsapp/conexion" className="font-medium text-emerald-700 underline dark:text-emerald-400">
                    sincronízalas en Conexión
                </Link>
                .
            </div>
        );
    }

    const vista = (plantilla?.cuerpo ?? '').replace(/\{\{(\d+)\}\}/g, (_, n) => {
        const v = form.data.variables[Number(n) - 1];
        if (!v) return `{{${n}}}`;

        return v.tipo === 'fijo' ? v.valor || `{{${n}}}` : v.tipo === 'nombre' ? (previa?.muestra[0]?.nombre ?? 'Óptica Ejemplo') : v.tipo === 'ciudad' ? (previa?.muestra[0]?.ciudad ?? 'San Fernando') : form.data.filtros.rubro || 'Ópticas';
    });

    const setFiltro = (k: 'rubro' | 'ciudad', v: string) => form.setData('filtros', { ...form.data.filtros, [k]: v, ...(k === 'rubro' ? { ciudad: '' } : {}) });
    const alternarEstado = (e: string) =>
        form.setData('filtros', {
            ...form.data.filtros,
            estados: form.data.filtros.estados.includes(e) ? form.data.filtros.estados.filter((x) => x !== e) : [...form.data.filtros.estados, e],
        });

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                form.post('/whatsapp/campanas');
            }}
            className="grid gap-5 rounded-xl border p-5 lg:grid-cols-[1.1fr_1fr]"
        >
            <div className="space-y-4">
                <h2 className="font-semibold">Nueva campaña</h2>
                <Campo etiqueta="Nombre (para ti)" error={form.errors.nombre}>
                    <input value={form.data.nombre} onChange={(e) => form.setData('nombre', e.target.value)} placeholder="Ópticas San Fernando · diciembre" className={control} />
                </Campo>
                <Campo etiqueta="Plantilla aprobada por Meta" error={form.errors.plantilla_id}>
                    <select value={form.data.plantilla_id} onChange={(e) => form.setData('plantilla_id', Number(e.target.value))} className={control}>
                        {plantillas.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.nombre} ({p.idioma})
                            </option>
                        ))}
                    </select>
                </Campo>
                {form.data.variables.map((v, i) => (
                    <div key={i} className="grid grid-cols-[auto_1fr_1fr] items-center gap-2">
                        <span className="font-mono text-xs text-muted-foreground">{`{{${i + 1}}}`}</span>
                        <select value={v.tipo} onChange={(e) => form.setData('variables', form.data.variables.map((x, j) => (j === i ? { ...x, tipo: e.target.value } : x)))} className={control}>
                            {Object.entries(tiposVariable).map(([k, n]) => (
                                <option key={k} value={k}>
                                    {n}
                                </option>
                            ))}
                        </select>
                        {v.tipo === 'fijo' ? (
                            <input value={v.valor} onChange={(e) => form.setData('variables', form.data.variables.map((x, j) => (j === i ? { ...x, valor: e.target.value } : x)))} placeholder="Texto" className={control} />
                        ) : (
                            <span className="text-xs text-muted-foreground">Se completa por prospecto</span>
                        )}
                    </div>
                ))}
                {plantilla?.encabezado === 'IMAGE' && (
                    <div>
                        <p className="mb-1.5 text-sm font-medium">Imagen del encabezado</p>
                        {imagenes.length === 0 ? (
                            <p className="text-sm text-destructive">Sube una imagen en Plantillas de Prospección para usarla aquí.</p>
                        ) : (
                            <div className="flex flex-wrap gap-2">
                                {imagenes.map((img) => (
                                    <button
                                        key={img.url}
                                        type="button"
                                        title={img.titulo}
                                        onClick={() => form.setData('imagen_url', img.url)}
                                        className={cn('size-16 overflow-hidden rounded-md border', form.data.imagen_url === img.url && 'ring-2 ring-emerald-500 ring-offset-2')}
                                    >
                                        <img src={img.url} alt="" className="size-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}
                {vista && (
                    <div>
                        <p className="mb-1.5 text-sm font-medium">Así le llega</p>
                        <div className="rounded-lg bg-[#efeae2] p-3 dark:bg-neutral-900">
                            <div className="max-w-sm rounded-lg bg-white p-2.5 text-sm whitespace-pre-wrap shadow-xs dark:bg-neutral-800">
                                {plantilla?.encabezado === 'IMAGE' && form.data.imagen_url && <img src={form.data.imagen_url} alt="" className="mb-2 max-h-40 w-full rounded object-cover" />}
                                {vista}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="space-y-4 lg:border-l lg:pl-5">
                <h3 className="flex items-center gap-2 font-semibold">
                    <Users className="size-4" /> A quién
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Campo etiqueta="Rubro">
                        <select value={form.data.filtros.rubro} onChange={(e) => setFiltro('rubro', e.target.value)} className={control}>
                            <option value="">Todos</option>
                            {rubros.map((r) => (
                                <option key={r}>{r}</option>
                            ))}
                        </select>
                    </Campo>
                    <Campo etiqueta="Ciudad">
                        <select value={form.data.filtros.ciudad} onChange={(e) => setFiltro('ciudad', e.target.value)} className={control}>
                            <option value="">Todas</option>
                            {(form.data.filtros.rubro ? ciudades : segmentos).map((s) => (
                                <option key={s.rubro + s.ciudad} value={s.ciudad}>
                                    {s.ciudad} ({s.n})
                                </option>
                            ))}
                        </select>
                    </Campo>
                </div>
                <div>
                    <p className="mb-1.5 text-sm font-medium">Estado del prospecto</p>
                    <div className="flex flex-wrap gap-1.5">
                        {Object.entries(estados).map(([k, n]) => (
                            <button
                                key={k}
                                type="button"
                                onClick={() => alternarEstado(k)}
                                className={cn('rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset transition', form.data.filtros.estados.includes(k) ? 'bg-foreground text-background ring-foreground' : 'ring-border hover:bg-muted')}
                            >
                                {n}
                            </button>
                        ))}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">Sin ninguno marcado entran todos los estados.</p>
                </div>

                <div className="rounded-lg bg-muted/50 p-4 text-sm">
                    {previa === null ? (
                        <LoaderCircle className="size-4 animate-spin text-muted-foreground" />
                    ) : (
                        <>
                            <p className="text-2xl font-semibold tabular-nums">{previa.a_enviar}</p>
                            <p className="text-muted-foreground">
                                prospectos con WhatsApp recibirían el mensaje
                                {previa.bajas > 0 && ` (${previa.bajas} pidieron no recibir más y se omiten)`}
                                {previa.total - previa.bajas > previa.maximo && ` · tope de ${previa.maximo} por campaña`}.
                            </p>
                            <p className="mt-2 text-muted-foreground">
                                Costo estimado en Meta: <b className="text-foreground">US$ {previa.costo_usd.toFixed(2)}</b> (referencia: US$ {precio} por mensaje de marketing, sin confirmar). Sale de a {porMinuto} por minuto.
                            </p>
                            {previa.muestra.length > 0 && (
                                <p className="mt-2 text-xs text-muted-foreground">
                                    Por ejemplo: {previa.muestra.slice(0, 5).map((m) => m.nombre).join(', ')}
                                    {previa.a_enviar > 5 ? '…' : '.'}
                                </p>
                            )}
                        </>
                    )}
                </div>

                <div className="flex justify-end gap-2">
                    {onCancelar && (
                        <Button type="button" variant="ghost" onClick={onCancelar}>
                            Cancelar
                        </Button>
                    )}
                    <Button type="submit" disabled={form.processing || !previa?.a_enviar} className="bg-emerald-600 text-white hover:bg-emerald-700">
                        {form.processing ? <LoaderCircle className="animate-spin" /> : <Plus />} Crear borrador
                    </Button>
                </div>
                <p className="text-right text-xs text-muted-foreground">Nada se envía hasta que la apruebes en la pantalla siguiente.</p>
            </div>
        </form>
    );
}
