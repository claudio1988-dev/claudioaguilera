import Heading from '@/components/heading';
import { Campo, control } from '@/components/panel/comun';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';

type Proyecto = {
    id: number;
    cliente_id: number;
    nombre: string;
    tipo: string;
    estado: string;
    url: string | null;
    repositorio: string | null;
    servidor: string | null;
    tecnologias: string | null;
    fecha_inicio: string | null;
    fecha_entrega: string | null;
    monto: number | null;
    cobro: string;
    descripcion: string | null;
};

export default function ProyectoForm({ proyecto, clienteInicial, clientes, estados, tipos, cobros }: {
    proyecto: Proyecto | null;
    clienteInicial: number | null;
    clientes: { id: number; nombre: string }[];
    estados: Record<string, string>;
    tipos: Record<string, string>;
    cobros: Record<string, string>;
}) {
    const { data, setData, transform, post, put, processing, errors } = useForm({
        cliente_id: String(proyecto?.cliente_id ?? clienteInicial ?? ''),
        nombre: proyecto?.nombre ?? '',
        tipo: proyecto?.tipo ?? 'web',
        estado: proyecto?.estado ?? 'cotizacion',
        url: proyecto?.url ?? '',
        repositorio: proyecto?.repositorio ?? '',
        servidor: proyecto?.servidor ?? '',
        tecnologias: proyecto?.tecnologias ?? '',
        fecha_inicio: proyecto?.fecha_inicio ?? '',
        fecha_entrega: proyecto?.fecha_entrega ?? '',
        monto: proyecto?.monto != null ? String(proyecto.monto) : '',
        cobro: proyecto?.cobro ?? 'unico',
        descripcion: proyecto?.descripcion ?? '',
    });

    // El monto se escribe con puntos de miles; al servidor va solo el número.
    transform((d) => ({ ...d, monto: d.monto.replace(/\D/g, '') }));

    const cliente = clientes.find((c) => String(c.id) === data.cliente_id);
    const titulo = proyecto ? `Editar ${proyecto.nombre}` : 'Nuevo proyecto';
    const volver = cliente ? `/clientes/${cliente.id}` : '/proyectos';
    const texto = (campo: keyof typeof data) => ({
        value: data[campo],
        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setData(campo, e.target.value),
    });
    const montoVisible = data.monto.replace(/\D/g, '') === '' ? '' : Number(data.monto.replace(/\D/g, '')).toLocaleString('es-CL');

    return (
        <AppLayout breadcrumbs={[{ title: 'Proyectos', href: '/proyectos' }, { title: proyecto ? proyecto.nombre : 'Nuevo', href: '#' }]}>
            <Head title={titulo} />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <Heading title={titulo} description={cliente ? `Cliente: ${cliente.nombre}` : undefined} />

                {clientes.length === 0 ? (
                    <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                        Primero crea un cliente: cada proyecto pertenece a uno. <Link href="/clientes/create" className="font-medium underline">Nuevo cliente</Link>
                    </p>
                ) : (
                    <form
                        className="max-w-3xl space-y-6"
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (proyecto) put(`/proyectos/${proyecto.id}`);
                            else post('/proyectos');
                        }}
                    >
                        <section className="grid gap-4 sm:grid-cols-2">
                            <Campo etiqueta="Cliente *" error={errors.cliente_id}>
                                <select {...texto('cliente_id')} className={control}>
                                    <option value="">Elige un cliente</option>
                                    {clientes.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                                </select>
                            </Campo>
                            <Campo etiqueta="Nombre del proyecto *" error={errors.nombre}>
                                <input {...texto('nombre')} className={control} placeholder="Tienda online, ERP, sitio corporativo…" />
                            </Campo>
                            <Campo etiqueta="Tipo" error={errors.tipo}>
                                <select {...texto('tipo')} className={control}>
                                    {Object.entries(tipos).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </Campo>
                            <Campo etiqueta="Estado" error={errors.estado}>
                                <select {...texto('estado')} className={control}>
                                    {Object.entries(estados).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </Campo>
                            <Campo etiqueta="Inicio" error={errors.fecha_inicio}>
                                <input {...texto('fecha_inicio')} type="date" className={control} />
                            </Campo>
                            <Campo etiqueta="Entrega" error={errors.fecha_entrega}>
                                <input {...texto('fecha_entrega')} type="date" className={control} />
                            </Campo>
                            <Campo etiqueta="Monto (CLP)" error={errors.monto}>
                                <div className="relative">
                                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
                                    <input value={montoVisible} onChange={(e) => setData('monto', e.target.value.replace(/\D/g, ''))} inputMode="numeric" className={`${control} pl-6 tabular-nums`} placeholder="0" />
                                </div>
                            </Campo>
                            <Campo etiqueta="Cobro" error={errors.cobro}>
                                <select {...texto('cobro')} className={control}>
                                    {Object.entries(cobros).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </Campo>
                        </section>

                        <section className="space-y-4">
                            <h3 className="text-sm font-semibold text-muted-foreground">Datos técnicos</h3>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Campo etiqueta="URL" error={errors.url}>
                                    <input {...texto('url')} className={control} placeholder="www.cliente.cl" />
                                </Campo>
                                <Campo etiqueta="Repositorio" error={errors.repositorio}>
                                    <input {...texto('repositorio')} className={control} placeholder="github.com/usuario/proyecto" />
                                </Campo>
                                <Campo etiqueta="Servidor" error={errors.servidor}>
                                    <input {...texto('servidor')} className={control} placeholder="VPS, ruta, hosting…" />
                                </Campo>
                                <Campo etiqueta="Tecnologías" error={errors.tecnologias}>
                                    <input {...texto('tecnologias')} className={control} placeholder="Laravel, React, MySQL…" />
                                </Campo>
                            </div>
                            <p className="text-xs text-muted-foreground">No guardes contraseñas aquí: solo dónde está cada cosa.</p>
                        </section>

                        <Campo etiqueta="Descripción" error={errors.descripcion}>
                            <textarea {...texto('descripcion')} rows={5} className={`${control} h-auto py-2`} placeholder="Alcance, módulos, lo acordado…" />
                        </Campo>

                        <div className="flex gap-2">
                            <Button type="submit" disabled={processing}>{proyecto ? 'Guardar cambios' : 'Crear proyecto'}</Button>
                            <Button variant="outline" asChild>
                                <Link href={volver}>Cancelar</Link>
                            </Button>
                        </div>
                    </form>
                )}
            </div>
        </AppLayout>
    );
}
