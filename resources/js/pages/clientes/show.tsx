import Heading from '@/components/heading';
import { Avisos, enlace, Estado, fecha, pesos } from '@/components/panel/comun';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';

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
};

type Cliente = {
    id: number;
    nombre: string;
    rut: string | null;
    rubro: string | null;
    contacto_nombre: string | null;
    contacto_cargo: string | null;
    email: string | null;
    telefono: string | null;
    sitio_web: string | null;
    ciudad: string | null;
    estado: string;
    notas: string | null;
    created_at: string;
    proyectos: Proyecto[];
};

function Dato({ etiqueta, children }: { etiqueta: string; children: React.ReactNode }) {
    return (
        <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{etiqueta}</dt>
            <dd className="mt-0.5 text-sm">{children || '—'}</dd>
        </div>
    );
}

export default function ClienteShow({ cliente, estados, estadosProyecto, tipos }: {
    cliente: Cliente;
    estados: Record<string, string>;
    estadosProyecto: Record<string, string>;
    tipos: Record<string, string>;
}) {
    const borrar = () => {
        if (confirm(`¿Eliminar a ${cliente.nombre}?`)) router.delete(`/clientes/${cliente.id}`);
    };
    const borrarProyecto = (p: Proyecto) => {
        if (confirm(`¿Eliminar el proyecto ${p.nombre}?`)) router.delete(`/proyectos/${p.id}`, { preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Clientes', href: '/clientes' }, { title: cliente.nombre, href: `/clientes/${cliente.id}` }]}>
            <Head title={cliente.nombre} />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Heading title={cliente.nombre} description={cliente.rubro ?? undefined} />
                        <Estado valor={cliente.estado} nombres={estados} />
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link href={`/clientes/${cliente.id}/edit`}><Pencil /> Editar</Link>
                        </Button>
                        <Button variant="outline" onClick={borrar} className="text-red-600 hover:text-red-700 dark:text-red-400">
                            <Trash2 /> Eliminar
                        </Button>
                    </div>
                </div>

                <Avisos />

                <dl className="grid gap-4 rounded-xl border border-sidebar-border/70 p-5 sm:grid-cols-2 lg:grid-cols-4 dark:border-sidebar-border">
                    <Dato etiqueta="Contacto">
                        {cliente.contacto_nombre}
                        {cliente.contacto_cargo && <span className="text-muted-foreground"> · {cliente.contacto_cargo}</span>}
                    </Dato>
                    <Dato etiqueta="Correo">{cliente.email && <a href={`mailto:${cliente.email}`} className="hover:underline">{cliente.email}</a>}</Dato>
                    <Dato etiqueta="Teléfono">{cliente.telefono && <a href={`tel:${cliente.telefono.replace(/\s/g, '')}`} className="hover:underline">{cliente.telefono}</a>}</Dato>
                    <Dato etiqueta="Sitio web">
                        {cliente.sitio_web && (
                            <a href={enlace(cliente.sitio_web)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                                {cliente.sitio_web} <ExternalLink className="h-3 w-3" />
                            </a>
                        )}
                    </Dato>
                    <Dato etiqueta="RUT">{cliente.rut}</Dato>
                    <Dato etiqueta="Ciudad">{cliente.ciudad}</Dato>
                    <Dato etiqueta="Cliente desde">{fecha(cliente.created_at)}</Dato>
                    {cliente.notas && (
                        <div className="sm:col-span-2 lg:col-span-4">
                            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Notas</dt>
                            <dd className="mt-0.5 whitespace-pre-line text-sm">{cliente.notas}</dd>
                        </div>
                    )}
                </dl>

                <div className="mt-2 flex items-center justify-between gap-4">
                    <h2 className="text-lg font-semibold">Proyectos ({cliente.proyectos.length})</h2>
                    <Button asChild size="sm">
                        <Link href={`/proyectos/create?cliente=${cliente.id}`}><Plus /> Nuevo proyecto</Link>
                    </Button>
                </div>

                <div className="overflow-x-auto rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">Proyecto</th>
                                <th className="px-4 py-3 font-medium">Tipo</th>
                                <th className="px-4 py-3 font-medium">Fechas</th>
                                <th className="px-4 py-3 text-right font-medium">Monto</th>
                                <th className="px-4 py-3 font-medium">Estado</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-sidebar-border/70">
                            {cliente.proyectos.map((p) => (
                                <tr key={p.id} className="hover:bg-muted/40">
                                    <td className="px-4 py-3">
                                        <Link href={`/proyectos/${p.id}/edit`} className="font-medium hover:underline">{p.nombre}</Link>
                                        {p.url && (
                                            <a href={enlace(p.url)} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-muted-foreground hover:underline">
                                                {p.url} <ExternalLink className="h-3 w-3" />
                                            </a>
                                        )}
                                        {p.tecnologias && <p className="text-xs text-muted-foreground">{p.tecnologias}</p>}
                                    </td>
                                    <td className="px-4 py-3 text-muted-foreground">{tipos[p.tipo] ?? p.tipo}</td>
                                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                                        {p.fecha_inicio || p.fecha_entrega ? `${fecha(p.fecha_inicio) || '…'} → ${fecha(p.fecha_entrega) || '…'}` : '—'}
                                    </td>
                                    <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">
                                        {pesos(p.monto) || '—'}
                                        {p.monto !== null && p.cobro === 'mensual' && <span className="text-xs text-muted-foreground"> /mes</span>}
                                    </td>
                                    <td className="px-4 py-3"><Estado valor={p.estado} nombres={estadosProyecto} /></td>
                                    <td className="px-4 py-3 text-right whitespace-nowrap">
                                        <Button variant="ghost" size="icon" asChild title="Editar">
                                            <Link href={`/proyectos/${p.id}/edit`}><Pencil /></Link>
                                        </Button>
                                        <Button variant="ghost" size="icon" title="Eliminar" onClick={() => borrarProyecto(p)} className="text-red-600 dark:text-red-400">
                                            <Trash2 />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                            {cliente.proyectos.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">Este cliente todavía no tiene proyectos.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
