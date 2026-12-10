import Heading from '@/components/heading';
import { Avisos, control, Estado, Tarjeta } from '@/components/panel/comun';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import { useState } from 'react';

type Cliente = {
    id: number;
    nombre: string;
    rubro: string | null;
    contacto_nombre: string | null;
    email: string | null;
    telefono: string | null;
    ciudad: string | null;
    estado: string;
    proyectos_count: number;
    proyectos_vigentes_count: number;
};

export default function ClientesIndex({ clientes, filtros, estados, resumen }: {
    clientes: Cliente[];
    filtros: { buscar: string; estado: string };
    estados: Record<string, string>;
    resumen: { total: number; activos: number; prospectos: number };
}) {
    const [buscar, setBuscar] = useState(filtros.buscar);
    const filtrar = (cambios: Partial<typeof filtros>) =>
        router.get('/clientes', { ...filtros, buscar, ...cambios }, { preserveState: true, preserveScroll: true, replace: true });

    return (
        <AppLayout breadcrumbs={[{ title: 'Clientes', href: '/clientes' }]}>
            <Head title="Clientes" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading title="Clientes" description="Las empresas a las que les trabajas y sus proyectos." />
                    <Button asChild>
                        <Link href="/clientes/create"><Plus /> Nuevo cliente</Link>
                    </Button>
                </div>

                <Avisos />

                <div className="grid grid-cols-3 gap-4">
                    <Tarjeta titulo="Clientes" cifra={resumen.total} />
                    <Tarjeta titulo="Activos" cifra={resumen.activos} />
                    <Tarjeta titulo="Prospectos" cifra={resumen.prospectos} />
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
                        <input value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar por nombre, RUT, contacto, correo o rubro" className={`${control} pl-9`} />
                    </div>
                    <select value={filtros.estado} onChange={(e) => filtrar({ estado: e.target.value })} className={`${control} w-44`}>
                        <option value="">Todos los estados</option>
                        {Object.entries(estados).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <Button type="submit" variant="outline">Buscar</Button>
                </form>

                <div className="overflow-x-auto rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">Cliente</th>
                                <th className="px-4 py-3 font-medium">Contacto</th>
                                <th className="px-4 py-3 font-medium">Ciudad</th>
                                <th className="px-4 py-3 text-center font-medium">Proyectos</th>
                                <th className="px-4 py-3 font-medium">Estado</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-sidebar-border/70">
                            {clientes.map((c) => (
                                <tr key={c.id} className="cursor-pointer hover:bg-muted/40" onClick={() => router.visit(`/clientes/${c.id}`)}>
                                    <td className="px-4 py-3">
                                        <Link href={`/clientes/${c.id}`} className="font-medium hover:underline" onClick={(e) => e.stopPropagation()}>{c.nombre}</Link>
                                        {c.rubro && <p className="text-xs text-muted-foreground">{c.rubro}</p>}
                                    </td>
                                    <td className="px-4 py-3">
                                        <p>{c.contacto_nombre || '—'}</p>
                                        <p className="text-xs text-muted-foreground">{[c.email, c.telefono].filter(Boolean).join(' · ')}</p>
                                    </td>
                                    <td className="px-4 py-3 text-muted-foreground">{c.ciudad || '—'}</td>
                                    <td className="px-4 py-3 text-center tabular-nums">
                                        {c.proyectos_count}
                                        {c.proyectos_vigentes_count > 0 && <span className="ml-1 text-xs text-emerald-600 dark:text-emerald-400">({c.proyectos_vigentes_count} vigentes)</span>}
                                    </td>
                                    <td className="px-4 py-3"><Estado valor={c.estado} nombres={estados} /></td>
                                </tr>
                            ))}
                            {clientes.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                                        {filtros.buscar || filtros.estado ? 'Ningún cliente coincide con la búsqueda.' : 'Todavía no hay clientes. Crea el primero con "Nuevo cliente".'}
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
