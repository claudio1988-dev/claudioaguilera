import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { type BreadcrumbItem } from '@/types';
import { usePage } from '@inertiajs/react';
import { lazy, Suspense, type PropsWithChildren } from 'react';

// Las burbujas de WhatsApp: se cargan aparte y sólo con la cuenta conectada.
const Burbujas = lazy(() => import('@/components/whatsapp/burbujas'));

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: PropsWithChildren<{ breadcrumbs?: BreadcrumbItem[] }>) {
    const { props, url } = usePage<{ whatsappConectado?: boolean }>();
    // En la bandeja ya está todo a la vista: ahí no van.
    const enLaBandeja = url === '/whatsapp' || url.startsWith('/whatsapp?');

    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar" className="overflow-x-hidden">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                {children}
            </AppContent>
            {props.whatsappConectado && !enLaBandeja && (
                <Suspense fallback={null}>
                    <Burbujas />
                </Suspense>
            )}
        </AppShell>
    );
}
