import { Avisos } from '@/components/panel/comun';
import { Button } from '@/components/ui/button';
import Pestanas from '@/components/whatsapp/pestanas';
import AppLayout from '@/layouts/app-layout';
import { abrirChat, type PlantillaMeta, verTelefono } from '@/lib/whatsapp';
import { EtiquetaEstado } from '@/components/whatsapp/estado-campana';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Ban, MessageCircle, Pause, Play, Send } from 'lucide-react';
import { useEffect } from 'react';

type Campana = {
    id: number;
    nombre: string;
    estado: string;
    filtros: { rubro: string | null; ciudad: string | null; estados: string[] };
    motivo_pausa: string | null;
    imagen_url: string | null;
    destinatarios: number;
    costo: number;
    aprobada_en: string | null;
    terminada_en: string | null;
    plantilla: PlantillaMeta | null;
    ejemplo: string;
};
type Envio = { id: number; prospecto_id: number | null; nombre: string | null; ciudad: string | null; telefono: string; estado: string; error: string | null; enviado_en: string | null; conversacion_id: number | null };

const ESTADO_ENVIO: Record<string, string> = {
    pendiente: 'Pendiente',
    enviado: 'Enviado',
    entregado: 'Entregado',
    leido: 'Leído',
    fallido: 'Falló',
    omitido: 'Omitido',
};

export default function CampanaPage({
    campana,
    previa,
    resultados,
    envios,
}: {
    campana: Campana;
    previa: { a_enviar: number; costo_usd: number; bajas: number } | null;
    resultados: Record<string, number> | null;
    envios: Envio[];
}) {
    // Mientras se envía, se actualiza sola.
    useEffect(() => {
        if (campana.estado !== 'enviando') return;
        const t = setInterval(() => router.reload({ only: ['campana', 'resultados', 'envios'] }), 10000);

        return () => clearInterval(t);
    }, [campana.estado]);

    const accion = (a: 'pausar' | 'reanudar' | 'cancelar') => router.post(`/whatsapp/campanas/${campana.id}/estado`, { accion: a }, { preserveScroll: true });

    return (
        <AppLayout breadcrumbs={[{ title: 'WhatsApp', href: '/whatsapp' }, { title: 'Campañas', href: '/whatsapp/campanas' }, { title: campana.nombre, href: `/whatsapp/campanas/${campana.id}` }]}>
            <Head title={`Campaña · ${campana.nombre}`} />
            <div className="mx-auto w-full max-w-6xl space-y-5 p-4">
                <Pestanas />
                <Avisos />

                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <Link href="/whatsapp/campanas" className="mb-1 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                            <ArrowLeft className="size-4" /> Campañas
                        </Link>
                        <h1 className="flex items-center gap-3 text-xl font-semibold">
                            {campana.nombre} <EtiquetaEstado estado={campana.estado} />
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {[campana.filtros.rubro ?? 'Todos los rubros', campana.filtros.ciudad ?? 'todas las ciudades'].join(' · ')}
                            {campana.filtros.estados.length > 0 && ` · ${campana.filtros.estados.length} estados`} · plantilla <span className="font-mono">{campana.plantilla?.nombre}</span>
                        </p>
                    </div>
                    <div className="flex gap-2">
                        {campana.estado === 'enviando' && (
                            <Button variant="outline" onClick={() => accion('pausar')}>
                                <Pause /> Pausar
                            </Button>
                        )}
                        {campana.estado === 'pausada' && (
                            <Button variant="outline" onClick={() => accion('reanudar')}>
                                <Play /> Reanudar
                            </Button>
                        )}
                        {['borrador', 'enviando', 'pausada'].includes(campana.estado) && (
                            <Button variant="outline" onClick={() => confirm('¿Cancelar la campaña? No se envía nada más.') && accion('cancelar')}>
                                <Ban /> Cancelar
                            </Button>
                        )}
                    </div>
                </div>

                {campana.motivo_pausa && campana.estado === 'pausada' && <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">{campana.motivo_pausa}</p>}

                <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
                    <div className="rounded-xl border p-4">
                        <p className="mb-2 text-sm font-medium">Así le llega (ejemplo)</p>
                        <div className="rounded-lg bg-[#efeae2] p-3 dark:bg-neutral-900">
                            <div className="max-w-sm rounded-lg bg-white p-2.5 text-sm whitespace-pre-wrap shadow-xs dark:bg-neutral-800">
                                {campana.imagen_url && <img src={campana.imagen_url} alt="" className="mb-2 max-h-48 w-full rounded object-cover" />}
                                {campana.ejemplo}
                            </div>
                        </div>
                    </div>

                    {campana.estado === 'borrador' && previa ? (
                        <div className="flex flex-col justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-5 dark:border-emerald-500/30 dark:bg-emerald-500/5">
                            <div>
                                <p className="text-sm text-muted-foreground">Lista para enviar a</p>
                                <p className="text-4xl font-semibold tabular-nums">{previa.a_enviar}</p>
                                <p className="text-sm text-muted-foreground">
                                    prospectos. Costo estimado en Meta: <b className="text-foreground">US$ {previa.costo_usd.toFixed(2)}</b> (referencia sin confirmar).
                                    {previa.bajas > 0 && ` Se omiten ${previa.bajas} que pidieron no recibir más.`}
                                </p>
                                <p className="mt-2 text-xs text-muted-foreground">
                                    Ojo: Meta baja la calidad del número si muchos lo reportan o bloquean. Conviene empezar con pocos y mirar cuántos responden. Quien conteste "BAJA" deja de recibir.
                                </p>
                            </div>
                            <Button
                                onClick={() => confirm(`¿Enviar la campaña a ${previa.a_enviar} prospectos? Costo estimado US$ ${previa.costo_usd.toFixed(2)}.`) && router.post(`/whatsapp/campanas/${campana.id}/aprobar`, {}, { preserveScroll: true })}
                                className="bg-emerald-600 text-white hover:bg-emerald-700"
                            >
                                <Send /> Aprobar y enviar
                            </Button>
                        </div>
                    ) : resultados ? (
                        <div className="grid grid-cols-3 gap-3">
                            {(
                                [
                                    ['Destinatarios', resultados.destinatarios],
                                    ['Enviados', resultados.enviados],
                                    ['Entregados', resultados.entregados],
                                    ['Leídos', resultados.leidos],
                                    ['Respondieron', resultados.respondieron],
                                    ['Fallidos', resultados.fallidos],
                                ] as const
                            ).map(([t, n]) => (
                                <div key={t} className="rounded-xl border p-4">
                                    <p className="text-xs text-muted-foreground">{t}</p>
                                    <p className="text-2xl font-semibold tabular-nums">{n}</p>
                                </div>
                            ))}
                        </div>
                    ) : null}
                </div>

                {envios.length > 0 && (
                    <div className="overflow-hidden rounded-xl border">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-2.5 font-medium">Prospecto</th>
                                    <th className="px-4 py-2.5 font-medium">WhatsApp</th>
                                    <th className="px-4 py-2.5 font-medium">Estado</th>
                                    <th className="px-4 py-2.5" />
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {envios.map((e) => (
                                    <tr key={e.id}>
                                        <td className="px-4 py-2.5">
                                            <p className="font-medium">{e.nombre}</p>
                                            <p className="text-xs text-muted-foreground">{e.ciudad}</p>
                                        </td>
                                        <td className="px-4 py-2.5 text-muted-foreground tabular-nums">{verTelefono(e.telefono)}</td>
                                        <td className="px-4 py-2.5">
                                            <span className={e.estado === 'fallido' ? 'text-red-600' : e.estado === 'leido' ? 'text-sky-600' : ''}>{ESTADO_ENVIO[e.estado] ?? e.estado}</span>
                                            {e.error && <p className="text-xs text-red-600">{e.error}</p>}
                                        </td>
                                        <td className="px-4 py-2.5 text-right">
                                            {e.conversacion_id && (
                                                <button type="button" onClick={() => abrirChat({ conversacionId: e.conversacion_id! })} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/10">
                                                    <MessageCircle className="size-3.5" /> Chat
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
