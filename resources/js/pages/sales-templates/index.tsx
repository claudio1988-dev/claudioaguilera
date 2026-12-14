import Heading from '@/components/heading';
import SalesTemplatesList, {
    type SalesTemplate,
} from '@/components/sales-templates-list';
import AppLayout from '@/layouts/app-layout';
import { index } from '@/routes/sales-templates';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Plantillas de Prospección',
        href: index().url,
    },
];

export default function SalesTemplatesIndex({
    templates,
    maxImagenes,
}: {
    templates: SalesTemplate[];
    maxImagenes: number;
}) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Plantillas de Prospección" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <Heading
                    title="Plantillas de Prospección"
                    description="Mensajes de venta listos para copiar y enviar por WhatsApp o correo, con sus imágenes."
                />
                <SalesTemplatesList templates={templates} maxImagenes={maxImagenes} />
            </div>
        </AppLayout>
    );
}
