import Heading from '@/components/heading';
import { Campo, control } from '@/components/panel/comun';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';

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
};

export default function ClienteForm({ cliente, estados }: { cliente: Cliente | null; estados: Record<string, string> }) {
    const { data, setData, post, put, processing, errors } = useForm({
        nombre: cliente?.nombre ?? '',
        rut: cliente?.rut ?? '',
        rubro: cliente?.rubro ?? '',
        contacto_nombre: cliente?.contacto_nombre ?? '',
        contacto_cargo: cliente?.contacto_cargo ?? '',
        email: cliente?.email ?? '',
        telefono: cliente?.telefono ?? '',
        sitio_web: cliente?.sitio_web ?? '',
        ciudad: cliente?.ciudad ?? '',
        estado: cliente?.estado ?? 'activo',
        notas: cliente?.notas ?? '',
    });

    const titulo = cliente ? `Editar ${cliente.nombre}` : 'Nuevo cliente';
    const volver = cliente ? `/clientes/${cliente.id}` : '/clientes';
    const texto = (campo: keyof typeof data) => ({
        value: data[campo],
        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setData(campo, e.target.value),
    });

    return (
        <AppLayout breadcrumbs={[{ title: 'Clientes', href: '/clientes' }, ...(cliente ? [{ title: cliente.nombre, href: volver }] : []), { title: cliente ? 'Editar' : 'Nuevo', href: '#' }]}>
            <Head title={titulo} />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <Heading title={titulo} />
                <form
                    className="max-w-3xl space-y-6"
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (cliente) put(`/clientes/${cliente.id}`);
                        else post('/clientes');
                    }}
                >
                    <section className="grid gap-4 sm:grid-cols-2">
                        <Campo etiqueta="Nombre o razón social *" error={errors.nombre} ancho="sm:col-span-2">
                            <input {...texto('nombre')} className={control} autoFocus />
                        </Campo>
                        <Campo etiqueta="RUT" error={errors.rut}>
                            <input {...texto('rut')} className={control} placeholder="76.123.456-7" />
                        </Campo>
                        <Campo etiqueta="Rubro" error={errors.rubro}>
                            <input {...texto('rubro')} className={control} placeholder="Óptica, turismo, alimentos…" />
                        </Campo>
                        <Campo etiqueta="Ciudad" error={errors.ciudad}>
                            <input {...texto('ciudad')} className={control} />
                        </Campo>
                        <Campo etiqueta="Estado" error={errors.estado}>
                            <select {...texto('estado')} className={control}>
                                {Object.entries(estados).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                            </select>
                        </Campo>
                        <Campo etiqueta="Sitio web" error={errors.sitio_web} ancho="sm:col-span-2">
                            <input {...texto('sitio_web')} className={control} placeholder="www.ejemplo.cl" />
                        </Campo>
                    </section>

                    <section className="space-y-4">
                        <h3 className="text-sm font-semibold text-muted-foreground">Contacto</h3>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Campo etiqueta="Nombre" error={errors.contacto_nombre}>
                                <input {...texto('contacto_nombre')} className={control} />
                            </Campo>
                            <Campo etiqueta="Cargo" error={errors.contacto_cargo}>
                                <input {...texto('contacto_cargo')} className={control} placeholder="Gerente, dueño…" />
                            </Campo>
                            <Campo etiqueta="Correo" error={errors.email}>
                                <input {...texto('email')} type="email" className={control} />
                            </Campo>
                            <Campo etiqueta="Teléfono" error={errors.telefono}>
                                <input {...texto('telefono')} className={control} placeholder="+56 9 …" />
                            </Campo>
                        </div>
                    </section>

                    <Campo etiqueta="Notas" error={errors.notas}>
                        <textarea {...texto('notas')} rows={5} className={`${control} h-auto py-2`} placeholder="Acuerdos, accesos que maneja, cómo prefiere que le escriban…" />
                    </Campo>

                    <div className="flex gap-2">
                        <Button type="submit" disabled={processing}>{cliente ? 'Guardar cambios' : 'Crear cliente'}</Button>
                        <Button variant="outline" asChild>
                            <Link href={volver}>Cancelar</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
