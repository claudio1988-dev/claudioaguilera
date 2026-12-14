import { cn } from '@/lib/utils';
import { Link, usePage } from '@inertiajs/react';
import { Megaphone, MessagesSquare, PlugZap } from 'lucide-react';

const PESTANAS = [
    { href: '/whatsapp', titulo: 'Bandeja', icono: MessagesSquare },
    { href: '/whatsapp/campanas', titulo: 'Campañas', icono: Megaphone },
    { href: '/whatsapp/conexion', titulo: 'Conexión', icono: PlugZap },
];

/** Las secciones de WhatsApp. */
export default function Pestanas() {
    const { url } = usePage();
    const actual = (href: string) => (href === '/whatsapp' ? url === '/whatsapp' || url.startsWith('/whatsapp?') : url.startsWith(href));

    return (
        <nav className="flex gap-1 rounded-lg bg-muted p-1">
            {PESTANAS.map((p) => (
                <Link
                    key={p.href}
                    href={p.href}
                    className={cn(
                        'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition',
                        actual(p.href) ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
                    )}
                >
                    <p.icono className="size-4" /> {p.titulo}
                </Link>
            ))}
        </nav>
    );
}
