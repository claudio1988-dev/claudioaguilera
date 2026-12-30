import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    Camera,
    Check,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    Copy,
    Download,
    History,
    Image as ImageIcon,
    Loader2,
    LogOut,
    Pencil,
    Plus,
    Receipt,
    ShoppingBasket,
    Sparkles,
    Trash2,
    Upload,
    UserCog,
    Wallet,
    X,
} from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';

interface FiadoItem {
    id: number;
    detalle: string;
    precio: number;
    registrado_por?: string | null;
    registrado_por_avatar?: string | null;
    created_at: string | null;
}

interface FiadoPagoHistorial {
    id: number;
    total: number;
    cantidad_items: number;
    nota: string | null;
    pagado_por?: string | null;
    pagado_por_avatar?: string | null;
    pagado_at: string | null;
    comprobante_url?: string | null;
    items: FiadoItem[];
}

const clp = (n: number) => '$' + Math.round(Number(n) || 0).toLocaleString('es-CL');

function formatearInputPrecio(raw: string): string {
    const digitos = raw.replace(/\D/g, '');
    if (!digitos) return '';
    return Number(digitos).toLocaleString('es-CL');
}

function fechaHumana(iso: string | null): string {
    if (!iso) return '';
    try {
        const d = new Date(iso);
        const ahora = new Date();
        const mismoDia =
            d.getDate() === ahora.getDate() &&
            d.getMonth() === ahora.getMonth() &&
            d.getFullYear() === ahora.getFullYear();

        const hora = d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
        if (mismoDia) return `Hoy · ${hora}`;

        const ayer = new Date(ahora);
        ayer.setDate(ayer.getDate() - 1);
        const esAyer =
            d.getDate() === ayer.getDate() &&
            d.getMonth() === ayer.getMonth() &&
            d.getFullYear() === ayer.getFullYear();
        if (esAyer) return `Ayer · ${hora}`;

        const dia = d.toLocaleDateString('es-CL', { day: '2-digit', month: 'short' });
        return `${dia} · ${hora}`;
    } catch {
        return '';
    }
}

function fechaPago(iso: string | null): string {
    if (!iso) return '—';
    try {
        return new Date(iso).toLocaleString('es-CL', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    } catch {
        return iso;
    }
}

function badgeAutor(nombre?: string | null): string {
    if (!nombre) return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';
    return nombre.toLowerCase().startsWith('mireya')
        ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-800/50'
        : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800/50';
}

function AvatarUsuario({
    nombre,
    url,
    size = 'xs',
}: {
    nombre?: string | null;
    url?: string | null;
    size?: 'xs' | 'sm' | 'lg';
}) {
    const inicial = (nombre || '?').trim().slice(0, 1).toUpperCase();
    const esMireya = (nombre || '').toLowerCase().startsWith('mireya');
    const dims =
        size === 'lg'
            ? 'h-20 w-20 text-2xl'
            : size === 'sm'
              ? 'h-7 w-7 text-xs'
              : 'h-5 w-5 text-[10px]';

    if (url) {
        return (
            <img
                src={url}
                alt={nombre || 'Avatar'}
                className={`${dims} shrink-0 rounded-full object-cover ring-1 ring-black/10 dark:ring-white/15`}
            />
        );
    }

    return (
        <span
            className={`${dims} inline-flex shrink-0 items-center justify-center rounded-full font-bold ${
                esMireya
                    ? 'bg-amber-500 text-white'
                    : 'bg-emerald-800 text-amber-200'
            }`}
        >
            {inicial}
        </span>
    );
}

export default function FiadosIndex({
    usuario,
    pendientes = [],
    saldoActual = 0,
    pagos = [],
    totalPagadoHistorico = 0,
}: {
    usuario: { id: number; nombre: string; email: string; avatar_url?: string | null };
    pendientes: FiadoItem[];
    saldoActual: number;
    pagos: FiadoPagoHistorial[];
    totalPagadoHistorico: number;
}) {
    const { flash } = usePage().props as any;
    const inputPrecio = useRef<HTMLInputElement | null>(null);

    const formNuevo = useForm({
        detalle: '',
        precio: '',
    });

    const formPago = useForm<{ nota: string; comprobante: File | null }>({
        nota: '',
        comprobante: null,
    });

    const formPerfil = useForm<{
        nombre: string;
        avatar: File | null;
        eliminar_avatar: boolean;
        password: string;
        password_confirmation: string;
    }>({
        nombre: usuario.nombre,
        avatar: null,
        eliminar_avatar: false,
        password: '',
        password_confirmation: '',
    });

    const [menuUsuarioAbierto, setMenuUsuarioAbierto] = useState(false);
    const [perfilAbierto, setPerfilAbierto] = useState(false);
    const [previewAvatar, setPreviewAvatar] = useState<string | null>(null);
    const [confirmandoPago, setConfirmandoPago] = useState(false);
    const [previewComprobante, setPreviewComprobante] = useState<string | null>(null);
    const [comprobanteModal, setComprobanteModal] = useState<{ url: string; titulo: string } | null>(null);
    const [subiendoPagoId, setSubiendoPagoId] = useState<number | null>(null);
    const [copiado, setCopiado] = useState(false);
    const [editandoId, setEditandoId] = useState<number | null>(null);
    const [editDetalle, setEditDetalle] = useState('');
    const [editPrecio, setEditPrecio] = useState('');
    const [guardandoEdit, setGuardandoEdit] = useState(false);
    const [pagoExpandido, setPagoExpandido] = useState<number | null>(null);

    const inputCamaraPago = useRef<HTMLInputElement | null>(null);
    const inputArchivoPago = useRef<HTMLInputElement | null>(null);
    const inputCamaraAvatar = useRef<HTMLInputElement | null>(null);
    const inputArchivoAvatar = useRef<HTMLInputElement | null>(null);
    const menuUsuarioRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        return () => {
            if (previewComprobante) URL.revokeObjectURL(previewComprobante);
        };
    }, [previewComprobante]);

    useEffect(() => {
        return () => {
            if (previewAvatar) URL.revokeObjectURL(previewAvatar);
        };
    }, [previewAvatar]);

    useEffect(() => {
        if (!menuUsuarioAbierto) return;
        const clickAfuera = (e: MouseEvent) => {
            if (menuUsuarioRef.current && !menuUsuarioRef.current.contains(e.target as Node)) {
                setMenuUsuarioAbierto(false);
            }
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setMenuUsuarioAbierto(false);
        };
        document.addEventListener('mousedown', clickAfuera);
        window.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', clickAfuera);
            window.removeEventListener('keydown', onKey);
        };
    }, [menuUsuarioAbierto]);

    useEffect(() => {
        if (!perfilAbierto) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setPerfilAbierto(false);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [perfilAbierto]);

    const abrirPerfil = () => {
        setMenuUsuarioAbierto(false);
        formPerfil.setData({
            nombre: usuario.nombre,
            avatar: null,
            eliminar_avatar: false,
            password: '',
            password_confirmation: '',
        });
        formPerfil.clearErrors();
        if (previewAvatar) URL.revokeObjectURL(previewAvatar);
        setPreviewAvatar(null);
        setPerfilAbierto(true);
    };

    const seleccionarAvatar = (archivo: File | null) => {
        formPerfil.setData((prev) => ({ ...prev, avatar: archivo, eliminar_avatar: false }));
        if (previewAvatar) URL.revokeObjectURL(previewAvatar);
        setPreviewAvatar(archivo ? URL.createObjectURL(archivo) : null);
    };

    const guardarPerfil = (e: FormEvent) => {
        e.preventDefault();
        formPerfil.post('/fiados/perfil', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setPerfilAbierto(false);
                if (previewAvatar) URL.revokeObjectURL(previewAvatar);
                setPreviewAvatar(null);
            },
        });
    };

    useEffect(() => {
        if (!comprobanteModal) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setComprobanteModal(null);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [comprobanteModal]);

    const seleccionarComprobantePago = (archivo: File | null) => {
        formPago.setData('comprobante', archivo);
        if (previewComprobante) URL.revokeObjectURL(previewComprobante);
        setPreviewComprobante(archivo ? URL.createObjectURL(archivo) : null);
    };

    const subirComprobanteHistorial = (pagoId: number, archivo: File | null) => {
        if (!archivo) return;
        setSubiendoPagoId(pagoId);
        router.post(
            `/fiados/pagos/${pagoId}/comprobante`,
            { comprobante: archivo },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => setSubiendoPagoId(null),
            },
        );
    };

    const agregarItem = (e: FormEvent) => {
        e.preventDefault();
        if (!formNuevo.data.precio.trim()) return;

        formNuevo.post('/fiados', {
            preserveScroll: true,
            onSuccess: () => {
                formNuevo.reset();
                window.setTimeout(() => inputPrecio.current?.focus(), 30);
            },
        });
    };

    const iniciarEdicion = (item: FiadoItem) => {
        setEditandoId(item.id);
        setEditDetalle(item.detalle);
        setEditPrecio(item.precio.toLocaleString('es-CL'));
    };

    const guardarEdicion = (item: FiadoItem) => {
        if (!editPrecio.trim()) return;
        setGuardandoEdit(true);
        router.put(
            `/fiados/${item.id}`,
            { detalle: editDetalle.trim(), precio: editPrecio },
            {
                preserveScroll: true,
                onSuccess: () => setEditandoId(null),
                onFinish: () => setGuardandoEdit(false),
            },
        );
    };

    const eliminarItem = (item: FiadoItem) => {
        if (!window.confirm(`¿Quitar "${item.detalle}" (${clp(item.precio)}) de la cuenta?`)) return;
        router.delete(`/fiados/${item.id}`, { preserveScroll: true });
    };

    const confirmarPagoCuenta = (e: FormEvent) => {
        e.preventDefault();
        formPago.post('/fiados/pagar', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                formPago.reset();
                seleccionarComprobantePago(null);
                setConfirmandoPago(false);
            },
        });
    };

    const copiarResumen = async () => {
        if (pendientes.length === 0) return;
        const lineas = [
            'Cuenta Minimarket · N° 34:',
            ...pendientes
                .slice()
                .reverse()
                .map((i) => `• ${i.detalle}: ${clp(i.precio)}`),
            `Total: ${clp(saldoActual)}`,
        ].join('\n');

        try {
            await navigator.clipboard.writeText(lineas);
            setCopiado(true);
            window.setTimeout(() => setCopiado(false), 2000);
        } catch {
            // Navegador sin permiso de portapapeles
        }
    };

    const alDia = saldoActual === 0;
    const fechaMasAntigua = pendientes.length > 0 ? pendientes[pendientes.length - 1].created_at : null;
    const ultimaCompra = pendientes.length > 0 ? pendientes[0] : null;
    const avatarActualPreview = formPerfil.data.eliminar_avatar ? null : previewAvatar ?? usuario.avatar_url ?? null;

    return (
        <div
            className="relative min-h-screen overflow-x-hidden bg-[#faf8f3] bg-cover bg-fixed bg-center text-slate-900 dark:bg-slate-950 dark:text-slate-100"
            style={{ backgroundImage: 'url(/images/fiados/page-bg.jpg)' }}
        >
            {/* En modo oscuro atenúa el fondo claro */}
            <div className="pointer-events-none fixed inset-0 bg-transparent dark:bg-slate-950/92" />

            <Head title="Cuenta N° 34 · Fiados Minimarket" />

            {/* Barra superior frosted-glass */}
            <header className="sticky top-0 z-20 border-b border-emerald-950/[0.07] bg-white/80 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/85">
                <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-4 py-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-700 text-white shadow-sm ring-1 ring-emerald-950/10">
                            <ShoppingBasket className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                            <h1 className="truncate text-base font-bold leading-tight tracking-tight text-slate-900 dark:text-white">
                                Cuenta Minimarket
                            </h1>
                            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                Libreta compartida · Claudio & Mireya
                            </p>
                        </div>
                    </div>

                    {/* Menú desplegable de usuario: configurar perfil/avatar y cerrar sesión */}
                    <div ref={menuUsuarioRef} className="relative shrink-0">
                        <button
                            type="button"
                            onClick={() => setMenuUsuarioAbierto((v) => !v)}
                            className="inline-flex items-center gap-2 rounded-full border border-emerald-950/10 bg-white/90 py-1 pl-1.5 pr-3 text-xs font-semibold text-slate-800 shadow-2xs transition hover:bg-emerald-50/70 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                            aria-expanded={menuUsuarioAbierto}
                            aria-haspopup="menu"
                        >
                            <AvatarUsuario nombre={usuario.nombre} url={usuario.avatar_url} size="sm" />
                            <span>{usuario.nombre}</span>
                            <ChevronDown
                                className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                                    menuUsuarioAbierto ? 'rotate-180' : ''
                                }`}
                            />
                        </button>

                        {menuUsuarioAbierto && (
                            <div
                                role="menu"
                                className="absolute right-0 z-30 mt-2 w-60 overflow-hidden rounded-2xl border border-emerald-950/10 bg-white/98 p-1.5 shadow-xl backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900"
                            >
                                <div className="flex items-center gap-2.5 border-b border-slate-100 px-3 py-2.5 dark:border-slate-800">
                                    <AvatarUsuario nombre={usuario.nombre} url={usuario.avatar_url} size="sm" />
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                                            {usuario.nombre}
                                        </p>
                                        <p className="truncate text-[11px] text-slate-500">{usuario.email}</p>
                                    </div>
                                </div>
                                <div className="mt-1 space-y-0.5">
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={abrirPerfil}
                                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-900 dark:text-slate-200 dark:hover:bg-slate-800"
                                    >
                                        <UserCog className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                                        Configurar usuario y avatar
                                    </button>
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => router.post('/fiados/logout')}
                                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-700 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        Cerrar sesión
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <main className="relative z-10 mx-auto max-w-2xl space-y-5 px-4 py-6 pb-20">
                {flash?.mensaje && (
                    <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200/90 bg-emerald-50/95 px-4 py-3 text-sm font-medium text-emerald-950 shadow-sm backdrop-blur-md dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-200">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{flash.mensaje}</span>
                    </div>
                )}

                {flash?.error && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50/95 px-4 py-3 text-sm font-medium text-rose-900 shadow-sm backdrop-blur-md dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-200">
                        {flash.error}
                    </div>
                )}

                {/* Tarjeta Hero estilo Fintech Emerald Metal con fondo generado */}
                <section className="overflow-hidden rounded-[28px] shadow-[0_24px_55px_-20px_rgba(2,44,34,0.48)] ring-1 ring-emerald-950/20">
                    <div
                        className="relative bg-[#032b22] bg-cover bg-center p-6 text-white sm:p-7"
                        style={{ backgroundImage: 'url(/images/fiados/card-bg.jpg)' }}
                    >
                        {/* Degradado sutil para garantizar contraste perfecto sobre la izquierda */}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#02221b]/80 via-[#02221b]/45 to-transparent" />

                        <div className="relative z-10">
                            {/* Fila superior: Saldo acumulado + burbuja circular N° 34 */}
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                    <div className="inline-flex items-center gap-2 rounded-full bg-white/10 py-1 pl-3 pr-1.5 ring-1 ring-white/20 backdrop-blur-md">
                                        <span className={`h-2 w-2 rounded-full ${alDia ? 'bg-emerald-400' : 'bg-amber-300'}`} />
                                        <span className="text-xs font-bold uppercase tracking-wider text-white/95">
                                            {alDia ? 'Saldo al día' : 'Saldo acumulado'}
                                        </span>
                                        <span
                                            className="ml-0.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-200 via-amber-300 to-amber-500 font-mono text-sm font-black tracking-tight text-emerald-950 shadow-[0_0_18px_rgba(251,191,36,0.45)] ring-2 ring-white/40"
                                            title="Cuenta N° 34"
                                        >
                                            34
                                        </span>
                                    </div>
                                </div>

                                {!alDia && (
                                    <button
                                        type="button"
                                        onClick={copiarResumen}
                                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white/12 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20 backdrop-blur-md transition hover:bg-white/20"
                                        title="Copiar resumen para WhatsApp"
                                    >
                                        {copiado ? (
                                            <>
                                                <Check className="h-3.5 w-3.5 text-amber-300" /> Copiado
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="h-3.5 w-3.5" /> Copiar
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>

                            {/* Monto principal */}
                            <div className="mt-5 flex flex-wrap items-end justify-between gap-5">
                                <div>
                                    <p className="font-mono text-5xl font-extrabold tracking-tight text-white tabular-nums sm:text-[3.5rem]">
                                        {clp(saldoActual)}
                                    </p>
                                    <p className="mt-2 text-xs text-emerald-100/80">
                                        {alDia
                                            ? 'Saldo en $0. Anota una nueva compra abajo cuando pidas en el minimarket.'
                                            : `${pendientes.length} ${pendientes.length === 1 ? 'compra pendiente' : 'compras pendientes'}${
                                                  fechaMasAntigua ? ` · desde ${fechaHumana(fechaMasAntigua)}` : ''
                                              }`}
                                    </p>
                                </div>

                                {!alDia && !confirmandoPago && (
                                    <button
                                        type="button"
                                        onClick={() => setConfirmandoPago(true)}
                                        className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-300 to-amber-400 px-5 py-3 text-sm font-bold text-emerald-950 shadow-lg shadow-black/25 transition hover:from-amber-200 hover:to-amber-300 active:scale-[0.98]"
                                    >
                                        <Wallet className="h-4 w-4" />
                                        Pagar y dejar en $0
                                    </button>
                                )}
                            </div>

                            {/* Barra inferior de mini-métricas dentro de la tarjeta */}
                            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-1.5 border-t border-white/12 pt-3.5 text-[11px] text-emerald-100/70">
                                {ultimaCompra && (
                                    <span>
                                        Última anotación:{' '}
                                        <strong className="font-mono text-white">{clp(ultimaCompra.precio)}</strong>
                                    </span>
                                )}
                                <span>
                                    Total pagado histórico:{' '}
                                    <strong className="font-mono text-amber-200">{clp(totalPagadoHistorico)}</strong>
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Panel desplegable de confirmación de pago + foto de comprobante */}
                    {confirmandoPago && !alDia && (
                        <form
                            onSubmit={confirmarPagoCuenta}
                            className="space-y-3.5 border-t border-emerald-900/15 bg-white/95 p-5 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <p className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
                                        Saldar cuenta de {clp(saldoActual)}
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                        Las {pendientes.length} compras pasarán al historial y tu saldo volverá a $0.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        seleccionarComprobantePago(null);
                                        setConfirmandoPago(false);
                                    }}
                                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                                    aria-label="Cerrar"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            {/* Foto opcional del comprobante */}
                            <div className="rounded-2xl border border-dashed border-emerald-300/90 bg-emerald-50/50 p-3.5 dark:border-emerald-800 dark:bg-emerald-950/25">
                                <input
                                    ref={inputCamaraPago}
                                    type="file"
                                    accept="image/*"
                                    capture="environment"
                                    className="hidden"
                                    onChange={(e) => seleccionarComprobantePago(e.target.files?.[0] ?? null)}
                                />
                                <input
                                    ref={inputArchivoPago}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    className="hidden"
                                    onChange={(e) => seleccionarComprobantePago(e.target.files?.[0] ?? null)}
                                />

                                {previewComprobante ? (
                                    <div className="flex items-center gap-3">
                                        <img
                                            src={previewComprobante}
                                            alt="Vista previa comprobante"
                                            className="h-16 w-16 rounded-xl border border-emerald-200 object-cover shadow-xs dark:border-emerald-800"
                                        />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-bold text-emerald-900 dark:text-emerald-200">
                                                Comprobante listo para guardar
                                            </p>
                                            <p className="text-[11px] text-slate-500">
                                                Quedará archivado en el historial de pagos.
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => seleccionarComprobantePago(null)}
                                            className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-rose-600 dark:hover:bg-slate-800"
                                            title="Quitar foto"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                                        <div>
                                            <p className="text-xs font-semibold text-emerald-950 dark:text-emerald-200">
                                                Foto del comprobante (opcional)
                                            </p>
                                            <p className="text-[11px] text-slate-500">
                                                Boleta, cuaderno o pantallazo de transferencia
                                            </p>
                                        </div>
                                        <div className="flex flex-wrap gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => inputCamaraPago.current?.click()}
                                                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-900"
                                            >
                                                <Camera className="h-3.5 w-3.5" /> Sacar foto
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => inputArchivoPago.current?.click()}
                                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                                            >
                                                <Upload className="h-3.5 w-3.5" /> Subir imagen
                                            </button>
                                        </div>
                                    </div>
                                )}
                                {formPago.errors.comprobante && (
                                    <p className="mt-1.5 text-xs font-medium text-rose-600">{formPago.errors.comprobante}</p>
                                )}
                            </div>

                            <div className="flex flex-col gap-2 sm:flex-row">
                                <input
                                    type="text"
                                    value={formPago.data.nota}
                                    onChange={(e) => formPago.setData('nota', e.target.value)}
                                    placeholder="Nota opcional (ej: Transferencia, Efectivo...)"
                                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                />
                                <button
                                    type="submit"
                                    disabled={formPago.processing}
                                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-50"
                                >
                                    {formPago.processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                                    Confirmar pago
                                </button>
                            </div>
                        </form>
                    )}
                </section>

                {/* Formulario rápido de carga (1 fila en escritorio, ergonómico en móvil) */}
                <form
                    onSubmit={agregarItem}
                    className="rounded-3xl bg-white/88 p-5 shadow-[0_10px_35px_-12px_rgba(2,44,34,0.1)] ring-1 ring-emerald-950/[0.07] backdrop-blur-xl dark:bg-slate-900/90 dark:ring-white/10"
                >
                    <div className="mb-3 flex items-center justify-between">
                        <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-900/80 dark:text-emerald-300">
                            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                            Anotar nueva compra
                        </h2>
                        <span className="text-[11px] text-slate-400">Solo el precio es obligatorio</span>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_165px_auto]">
                        <div>
                            <label htmlFor="fiado-detalle" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                                Detalle <span className="font-normal text-slate-400">(opcional)</span>
                            </label>
                            <input
                                id="fiado-detalle"
                                type="text"
                                value={formNuevo.data.detalle}
                                onChange={(e) => formNuevo.setData('detalle', e.target.value)}
                                placeholder="Ej: Pan, leche, bebida..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                            {formNuevo.errors.detalle && (
                                <p className="mt-1 text-xs text-rose-600">{formNuevo.errors.detalle}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="fiado-precio" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                                Precio
                            </label>
                            <div className="relative">
                                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-emerald-700/70 dark:text-emerald-400">
                                    $
                                </span>
                                <input
                                    ref={inputPrecio}
                                    id="fiado-precio"
                                    type="text"
                                    inputMode="numeric"
                                    required
                                    value={formNuevo.data.precio}
                                    onChange={(e) => formNuevo.setData('precio', formatearInputPrecio(e.target.value))}
                                    placeholder="2.500"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-8 pr-3.5 text-right font-mono text-sm font-bold text-slate-900 tabular-nums placeholder:font-normal placeholder:text-slate-400 transition focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                />
                            </div>
                            {formNuevo.errors.precio && (
                                <p className="mt-1 text-xs text-rose-600">{formNuevo.errors.precio}</p>
                            )}
                        </div>

                        <div className="flex items-end">
                            <button
                                type="submit"
                                disabled={formNuevo.processing || !formNuevo.data.precio.trim()}
                                className="inline-flex h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-800 to-emerald-700 px-5 text-sm font-bold text-white shadow-md shadow-emerald-950/15 transition hover:from-emerald-900 hover:to-emerald-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
                            >
                                {formNuevo.processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                                Agregar
                            </button>
                        </div>
                    </div>
                </form>

                {/* Listado de la cuenta actual */}
                <section className="overflow-hidden rounded-3xl bg-white/88 shadow-[0_10px_35px_-12px_rgba(2,44,34,0.1)] ring-1 ring-emerald-950/[0.07] backdrop-blur-xl dark:bg-slate-900/90 dark:ring-white/10">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                <Receipt className="h-4 w-4" />
                            </span>
                            Cuenta abierta
                        </h2>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {pendientes.length} {pendientes.length === 1 ? 'compra' : 'compras'}
                        </span>
                    </div>

                    {pendientes.length === 0 ? (
                        <div className="px-6 py-12 text-center">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70 dark:bg-emerald-950/40 dark:text-emerald-400">
                                <CheckCircle2 className="h-6 w-6" />
                            </div>
                            <p className="mt-3 text-sm font-bold text-slate-800 dark:text-slate-200">
                                Cuenta N° 34 en $0
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                                No tienes compras pendientes por pagar en el minimarket.
                            </p>
                        </div>
                    ) : (
                        <>
                            <ul className="divide-y divide-slate-100/90 dark:divide-slate-800">
                                {pendientes.map((item) => {
                                    const estaEditando = editandoId === item.id;

                                    return (
                                        <li
                                            key={item.id}
                                            className="px-5 py-3.5 transition hover:bg-emerald-50/35 dark:hover:bg-slate-800/40"
                                        >
                                            {estaEditando ? (
                                                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                                    <input
                                                        type="text"
                                                        value={editDetalle}
                                                        onChange={(e) => setEditDetalle(e.target.value)}
                                                        placeholder="Detalle (opcional)"
                                                        className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                                                    />
                                                    <div className="flex items-center gap-2">
                                                        <div className="relative w-28">
                                                            <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                                                                $
                                                            </span>
                                                            <input
                                                                type="text"
                                                                inputMode="numeric"
                                                                value={editPrecio}
                                                                onChange={(e) => setEditPrecio(formatearInputPrecio(e.target.value))}
                                                                className="w-full rounded-xl border border-slate-300 py-1.5 pl-6 pr-2.5 text-right font-mono text-sm font-bold tabular-nums dark:border-slate-700 dark:bg-slate-950"
                                                            />
                                                        </div>
                                                        <button
                                                            type="button"
                                                            disabled={guardandoEdit}
                                                            onClick={() => guardarEdicion(item)}
                                                            className="rounded-xl bg-emerald-700 p-2 text-white hover:bg-emerald-800 disabled:opacity-50"
                                                            title="Guardar"
                                                        >
                                                            {guardandoEdit ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setEditandoId(null)}
                                                            className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                                                            title="Cancelar"
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-between gap-3">
                                                    <div className="min-w-0">
                                                        <p className="truncate text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                                                            {item.detalle}
                                                        </p>
                                                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                                            <span className="font-medium">{fechaHumana(item.created_at)}</span>
                                                            {item.registrado_por && (
                                                                <span
                                                                    className={`inline-flex items-center gap-1.5 rounded-full py-0.5 pl-1 pr-2.5 text-xs font-semibold ${badgeAutor(item.registrado_por)}`}
                                                                >
                                                                    <AvatarUsuario
                                                                        nombre={item.registrado_por}
                                                                        url={item.registrado_por_avatar}
                                                                        size="xs"
                                                                    />
                                                                    {item.registrado_por}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="flex shrink-0 items-center gap-1.5">
                                                        <span className="mr-1 font-mono text-base font-bold text-slate-900 tabular-nums dark:text-white">
                                                            {clp(item.precio)}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => iniciarEdicion(item)}
                                                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-emerald-700 dark:hover:bg-slate-800 dark:hover:text-emerald-300"
                                                            title="Editar"
                                                            aria-label={`Editar ${item.detalle}`}
                                                        >
                                                            <Pencil className="h-3.5 w-3.5" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => eliminarItem(item)}
                                                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                                                            title="Eliminar"
                                                            aria-label={`Eliminar ${item.detalle}`}
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                            <div className="flex items-center justify-between border-t border-emerald-950/10 bg-emerald-950/[0.03] px-5 py-3.5 dark:border-slate-800 dark:bg-slate-950/50">
                                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Total acumulado
                                </span>
                                <span className="font-mono text-lg font-extrabold text-emerald-900 tabular-nums dark:text-emerald-300">
                                    {clp(saldoActual)}
                                </span>
                            </div>
                        </>
                    )}
                </section>

                {/* Historial de pagos anteriores */}
                {pagos.length > 0 && (
                    <section className="overflow-hidden rounded-3xl bg-white/88 shadow-[0_10px_35px_-12px_rgba(2,44,34,0.1)] ring-1 ring-emerald-950/[0.07] backdrop-blur-xl dark:bg-slate-900/90 dark:ring-white/10">
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
                                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                                    <History className="h-4 w-4" />
                                </span>
                                Histórico de pagos
                            </h2>
                            <span className="text-xs font-semibold text-slate-500">
                                {pagos.length} {pagos.length === 1 ? 'pago' : 'pagos'}
                            </span>
                        </div>

                        <div className="divide-y divide-slate-100/90 dark:divide-slate-800">
                            {pagos.map((pago) => {
                                const abierto = pagoExpandido === pago.id;
                                return (
                                    <div key={pago.id}>
                                        <button
                                            type="button"
                                            onClick={() => setPagoExpandido(abierto ? null : pago.id)}
                                            className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition hover:bg-emerald-50/35 dark:hover:bg-slate-800/40"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                                    {fechaPago(pago.pagado_at)}
                                                </p>
                                                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                                                    <span>
                                                        {pago.cantidad_items} {pago.cantidad_items === 1 ? 'compra' : 'compras'}
                                                    </span>
                                                    {pago.pagado_por && (
                                                        <span
                                                            className={`inline-flex items-center gap-1.5 rounded-full py-0.5 pl-1 pr-2 text-xs font-semibold ${badgeAutor(pago.pagado_por)}`}
                                                        >
                                                            <AvatarUsuario
                                                                nombre={pago.pagado_por}
                                                                url={pago.pagado_por_avatar}
                                                                size="xs"
                                                            />
                                                            {pago.pagado_por}
                                                        </span>
                                                    )}
                                                    {pago.nota && <span className="truncate">· {pago.nota}</span>}
                                                </div>
                                            </div>
                                            <div className="flex shrink-0 items-center gap-2">
                                                {pago.comprobante_url && (
                                                    <span
                                                        className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-800/60"
                                                        title="Tiene foto de comprobante"
                                                    >
                                                        <ImageIcon className="h-3 w-3" /> Foto
                                                    </span>
                                                )}
                                                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-900 tabular-nums dark:bg-emerald-950/60 dark:text-emerald-300">
                                                    {clp(pago.total)}
                                                </span>
                                                {abierto ? (
                                                    <ChevronUp className="h-4 w-4 text-slate-400" />
                                                ) : (
                                                    <ChevronDown className="h-4 w-4 text-slate-400" />
                                                )}
                                            </div>
                                        </button>

                                        {abierto && (
                                            <div className="border-t border-slate-100 bg-slate-50/75 px-5 py-3.5 text-xs dark:border-slate-800 dark:bg-slate-950/50">
                                                {/* Comprobante de pago adjunto o botones para tomar/subir foto */}
                                                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                                                    {pago.comprobante_url ? (
                                                        <div className="flex items-center gap-3">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setComprobanteModal({
                                                                        url: pago.comprobante_url!,
                                                                        titulo: `Comprobante · ${fechaPago(pago.pagado_at)} (${clp(pago.total)})`,
                                                                    })
                                                                }
                                                                className="h-12 w-12 overflow-hidden rounded-xl border border-emerald-200 shadow-2xs dark:border-slate-700"
                                                                title="Ver comprobante en grande"
                                                            >
                                                                <img
                                                                    src={pago.comprobante_url}
                                                                    alt="Comprobante de pago"
                                                                    className="h-full w-full object-cover"
                                                                />
                                                            </button>
                                                            <div>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setComprobanteModal({
                                                                            url: pago.comprobante_url!,
                                                                            titulo: `Comprobante · ${fechaPago(pago.pagado_at)} (${clp(pago.total)})`,
                                                                        })
                                                                    }
                                                                    className="font-bold text-emerald-800 hover:underline dark:text-emerald-400"
                                                                >
                                                                    Ver comprobante
                                                                </button>
                                                                <p className="text-[11px] text-slate-400">Toca para ampliar</p>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <span className="text-slate-500">Sin foto de comprobante todavía</span>
                                                    )}

                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-emerald-800 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-emerald-900">
                                                            {subiendoPagoId === pago.id ? (
                                                                <Loader2 className="h-3 w-3 animate-spin" />
                                                            ) : (
                                                                <Camera className="h-3 w-3" />
                                                            )}
                                                            {pago.comprobante_url ? 'Cambiar foto' : 'Sacar foto'}
                                                            <input
                                                                type="file"
                                                                accept="image/*"
                                                                capture="environment"
                                                                className="hidden"
                                                                disabled={subiendoPagoId === pago.id}
                                                                onChange={(e) => subirComprobanteHistorial(pago.id, e.target.files?.[0] ?? null)}
                                                            />
                                                        </label>
                                                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                                                            <Upload className="h-3 w-3" /> Subir
                                                            <input
                                                                type="file"
                                                                accept="image/jpeg,image/png,image/webp"
                                                                className="hidden"
                                                                disabled={subiendoPagoId === pago.id}
                                                                onChange={(e) => subirComprobanteHistorial(pago.id, e.target.files?.[0] ?? null)}
                                                            />
                                                        </label>
                                                    </div>
                                                </div>

                                                {pago.items.length > 0 && (
                                                    <ul className="divide-y divide-slate-200/60 dark:divide-slate-800/80">
                                                        {pago.items.map((it) => (
                                                            <li
                                                                key={it.id}
                                                                className="flex items-center justify-between gap-2 py-2 text-xs text-slate-700 dark:text-slate-300"
                                                            >
                                                                <div className="flex min-w-0 flex-wrap items-center gap-2">
                                                                    <span className="truncate font-medium">{it.detalle}</span>
                                                                    <span className="text-[11px] text-slate-400">
                                                                        {fechaHumana(it.created_at)}
                                                                    </span>
                                                                    {it.registrado_por && (
                                                                        <span
                                                                            className={`inline-flex items-center gap-1 rounded-full py-0.5 pl-1 pr-2 text-[11px] font-semibold ${badgeAutor(it.registrado_por)}`}
                                                                        >
                                                                            <AvatarUsuario
                                                                                nombre={it.registrado_por}
                                                                                url={it.registrado_por_avatar}
                                                                                size="xs"
                                                                            />
                                                                            {it.registrado_por}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <span className="shrink-0 font-mono text-xs font-bold tabular-nums">
                                                                    {clp(it.precio)}
                                                                </span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}
            </main>

            {/* Modal de configuración de usuario y avatar */}
            {perfilAbierto && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
                    onClick={() => setPerfilAbierto(false)}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Configurar usuario y avatar"
                >
                    <form
                        onSubmit={guardarPerfil}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-md overflow-hidden rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-emerald-950/10 dark:bg-slate-900 dark:ring-white/10"
                    >
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                            <div>
                                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                                    Configurar usuario y avatar
                                </h3>
                                <p className="text-xs text-slate-500">{usuario.email}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setPerfilAbierto(false)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                                aria-label="Cerrar"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-5 space-y-5">
                            {/* Avatar con cámara / galería */}
                            <div className="flex flex-col items-center gap-3">
                                <AvatarUsuario nombre={formPerfil.data.nombre} url={avatarActualPreview} size="lg" />

                                <input
                                    ref={inputCamaraAvatar}
                                    type="file"
                                    accept="image/*"
                                    capture="user"
                                    className="hidden"
                                    onChange={(e) => seleccionarAvatar(e.target.files?.[0] ?? null)}
                                />
                                <input
                                    ref={inputArchivoAvatar}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    className="hidden"
                                    onChange={(e) => seleccionarAvatar(e.target.files?.[0] ?? null)}
                                />

                                <div className="flex flex-wrap justify-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => inputCamaraAvatar.current?.click()}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900"
                                    >
                                        <Camera className="h-3.5 w-3.5" /> Tomar foto
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => inputArchivoAvatar.current?.click()}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                    >
                                        <Upload className="h-3.5 w-3.5" /> Subir imagen
                                    </button>
                                    {avatarActualPreview && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (previewAvatar) URL.revokeObjectURL(previewAvatar);
                                                setPreviewAvatar(null);
                                                formPerfil.setData((prev) => ({
                                                    ...prev,
                                                    avatar: null,
                                                    eliminar_avatar: true,
                                                }));
                                            }}
                                            className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" /> Quitar
                                        </button>
                                    )}
                                </div>
                                {formPerfil.errors.avatar && (
                                    <p className="text-xs font-medium text-rose-600">{formPerfil.errors.avatar}</p>
                                )}
                            </div>

                            {/* Nombre visible */}
                            <div>
                                <label htmlFor="perfil-nombre" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                                    Nombre visible
                                </label>
                                <input
                                    id="perfil-nombre"
                                    type="text"
                                    required
                                    value={formPerfil.data.nombre}
                                    onChange={(e) => formPerfil.setData('nombre', e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                />
                                {formPerfil.errors.nombre && (
                                    <p className="mt-1 text-xs font-medium text-rose-600">{formPerfil.errors.nombre}</p>
                                )}
                            </div>

                            {/* Cambio de contraseña opcional */}
                            <div className="space-y-2.5 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/40">
                                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                    Cambiar contraseña <span className="font-normal text-slate-400">(opcional)</span>
                                </p>
                                <div className="grid gap-2 sm:grid-cols-2">
                                    <input
                                        type="password"
                                        autoComplete="new-password"
                                        value={formPerfil.data.password}
                                        onChange={(e) => formPerfil.setData('password', e.target.value)}
                                        placeholder="Nueva contraseña"
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                    />
                                    <input
                                        type="password"
                                        autoComplete="new-password"
                                        value={formPerfil.data.password_confirmation}
                                        onChange={(e) => formPerfil.setData('password_confirmation', e.target.value)}
                                        placeholder="Repetir contraseña"
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                    />
                                </div>
                                {formPerfil.errors.password && (
                                    <p className="text-xs font-medium text-rose-600">{formPerfil.errors.password}</p>
                                )}
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                            <button
                                type="button"
                                onClick={() => setPerfilAbierto(false)}
                                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={formPerfil.processing}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-50"
                            >
                                {formPerfil.processing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                                Guardar cambios
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Visor modal del comprobante de pago */}
            {comprobanteModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-sm sm:p-6"
                    onClick={() => setComprobanteModal(null)}
                    role="dialog"
                    aria-modal="true"
                    aria-label={comprobanteModal.titulo}
                >
                    <div
                        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-slate-900 shadow-2xl ring-1 ring-white/15"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-4 py-3 text-white">
                            <p className="truncate text-sm font-semibold">{comprobanteModal.titulo}</p>
                            <div className="flex items-center gap-1.5">
                                <a
                                    href={comprobanteModal.url}
                                    download="comprobante-pago-cuenta-34.jpg"
                                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600"
                                >
                                    <Download className="h-3.5 w-3.5" /> Descargar
                                </a>
                                <button
                                    type="button"
                                    onClick={() => setComprobanteModal(null)}
                                    className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                                    aria-label="Cerrar"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                        <div className="flex flex-1 items-center justify-center overflow-auto bg-slate-950 p-4">
                            <img
                                src={comprobanteModal.url}
                                alt={comprobanteModal.titulo}
                                className="max-h-[76vh] w-auto rounded-xl object-contain"
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
