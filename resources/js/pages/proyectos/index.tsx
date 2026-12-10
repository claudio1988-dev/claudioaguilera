import Heading from '@/components/heading';
import { Avisos, control, enlace, Estado, fecha, pesos, Tarjeta } from '@/components/panel/comun';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { ExternalLink, Plus, Search } from 'lucide-react';
import { useState } from 'react';

type Proyecto = {
    id: number;
    nombre: string;
    tipo: string;
    estado: string;
    url: string | null;
    tecnologias: string | null;
    fecha_inicio: string | null;
    fecha_entrega: string | null;
    monto: number | null;
    cobro: string;
    cliente: { id: number; nombre: string };
};

export default function ProyectosIndex({ proyectos, filtros, estados, tipos, resumen }: {
    proyectos: Proyecto[];
    filtros: { buscar: string; estado: string; tipo: string };
    estados: Record<string, string>;
    tipos: Record<string, string>;
    resumen: { en_desarrollo: number; en_produccion: number; cotizacion: number; mensual: number };
}) {
    const [buscar, setBuscar] = useState(filtros.buscar);
    const filtrar = (cambios: Partial<typeof filtros>) =>
        router.get('/proyectos', { ...filtros, buscar, ...cambios }, { preserveState: true, preserveScroll: true, replace: true });

    return (
        <AppLayout breadcrumbs={[{ title: 'Proyectos', href: '/proyectos' }]}>
            <Head title="Proyectos" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading title="Proyectos" description="Todo lo que estás desarrollando, lo que ya está en producción y lo que está por cerrarse." />
                    <Button asChild>
                        <Link href="/proyectos/create"><Plus /> Nuevo proyecto</Link>
                    </Button>
                </div>

                <Avisos />

                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    <Tarjeta titulo="En desarrollo" cifra={resumen.en_desarrollo} />
                    <Tarjeta titulo="En producción" cifra={resumen.en_produccion} detalle="Incluye los en mantención" />
                    <Tarjeta titulo="Cotizaciones" cifra={resumen.cotizacion} />
                    <Tarjeta titulo="Ingreso mensual" cifra={pesos(resumen.mensual) || '$0'} detalle="Proyectos vigentes con cobro mensual" />
                </div>

                <form
                    className="flex flex-wrap gap-2"
                    onSubmit={(e) => {
                        e.preventDefault();
                        filtrar({});
                    }}
                >
                    <div className="relative min-w-60 flex-1">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <input value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar por proyecto, cliente, URL o tecnología" className={`${control} pl-9`} />
                    </div>
                    <select value={filtros.estado} onChange={(e) => filtrar({ estado: e.target.value })} className={`${control} w-44`}>
                        <option value="">Todos los estados</option>
                        {Object.entries(estados).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <select value={filtros.tipo} onChange={(e) => filtrar({ tipo: e.target.value })} className={`${control} w-44`}>
                        <option value="">Todos los tipos</option>
                        {Object.entries(tipos).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <Button type="submit" variant="outline">Buscar</Button>
                </form>

                <div className="overflow-x-auto rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">Proyecto</th>
                                <th className="px-4 py-3 font-medium">Cliente</th>
                                <th className="px-4 py-3 font-medium">Tipo</th>
                                <th className="px-4 py-3 font-medium">Entrega</th>
                                <th className="px-4 py-3 text-right font-medium">Monto</th>
                                <th className="px-4 py-3 font-medium">Estado</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-sidebar-border/70">
                            {proyectos.map((p) => (
                                <tr key={p.id} className="hover:bg-muted/40">
                                    <td className="px-4 py-3">
                                        <Link href={`/proyectos/${p.id}/edit`} className="font-medium hover:underline">{p.nombre}</Link>
                                        {p.url && (
                                            <a href={enlace(p.url)} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-muted-foreground hover:underline">
                                                {p.url} <ExternalLink className="h-3 w-3" />
                                            </a>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <Link href={`/clientes/${p.cliente.id}`} className="hover:underline">{p.cliente.nombre}</Link>
                                    </td>
                                    <td className="px-4 py-3 text-muted-foreground">{tipos[p.tipo] ?? p.tipo}</td>
                                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{fecha(p.fecha_entrega) || '—'}</td>
                                    <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">
                                        {pesos(p.monto) || '—'}
                                        {p.monto !== null && p.cobro === 'mensual' && <span className="text-xs text-muted-foreground"> /mes</span>}
                                    </td>
                                    <td className="px-4 py-3"><Estado valor={p.estado} nombres={estados} /></td>
                                </tr>
                            ))}
                            {proyectos.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                                        {filtros.buscar || filtros.estado || filtros.tipo ? 'Ningún proyecto coincide con la búsqueda.' : 'Todavía no hay proyectos.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
