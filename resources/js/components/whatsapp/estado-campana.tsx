import { cn } from '@/lib/utils';

export const ESTADO_CAMPANA: Record<string, [string, string]> = {
    borrador: ['Borrador', 'bg-neutral-100 text-neutral-700 dark:bg-neutral-500/15 dark:text-neutral-300'],
    enviando: ['Enviando', 'bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300'],
    pausada: ['Pausada', 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'],
    terminada: ['Terminada', 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'],
    cancelada: ['Cancelada', 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300'],
};

export function EtiquetaEstado({ estado }: { estado: string }) {
    const [nombre, color] = ESTADO_CAMPANA[estado] ?? [estado, 'bg-muted'];

    return <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap', color)}>{nombre}</span>;
}
