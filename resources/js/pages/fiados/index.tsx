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
    Trash2,
    Upload,
    Wallet,
    X,
} from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';

interface FiadoItem {
    id: number;
    detalle: string;
    precio: number;
    registrado_por?: string | null;
    created_at: string | null;
}

interface FiadoPagoHistorial {
    id: number;
    total: number;
    cantidad_items: number;
    nota: string | null;
    pagado_por?: string | null;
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

export default function FiadosIndex({
    usuario,
    pendientes = [],
    saldoActual = 0,
    pagos = [],
    totalPagadoHistorico = 0,
}: {
    usuario: { nombre: string; email: string };
    pendientes: FiadoItem[];
    saldoActual: number;
    pagos: FiadoPagoHistorial[];
    totalPagadoHistorico: number;
}) {
    const { flash } = usePage().props as any;
    const inputDetalle = useRef<HTMLInputElement | null>(null);

    const formNuevo = useForm({
        detalle: '',
        precio: '',
    });

    const formPago = useForm<{ nota: string; comprobante: File | null }>({
        nota: '',
        comprobante: null,
    });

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

    useEffect(() => {
        return () => {
            if (previewComprobante) URL.revokeObjectURL(previewComprobante);
        };
    }, [previewComprobante]);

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
                window.setTimeout(() => inputDetalle.current?.focus(), 30);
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
            ...pendientes.slice().reverse().map((i) => `• ${i.detalle}: ${clp(i.precio)}`),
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

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            <Head title="Cuenta N° 34 · Fiados Minimarket" />

            {/* Barra superior minimalista */}
            <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
                <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2.5">
                        <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                            <span className="text-base font-extrabold tracking-tight">34</span>
                        </div>
                        <div>
                            <h1 className="flex items-center gap-1.5 text-base font-bold leading-tight text-slate-900 dark:text-white">
                                Cuenta Minimarket
                                <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[11px] font-extrabold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                                    N° 34
                                </span>
                            </h1>
                            <p className="text-[11px] text-slate-500">Fiados · Claudio y Mireya</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="hidden rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 sm:inline-block dark:bg-slate-800 dark:text-slate-200">
                            {usuario.nombre}
                        </span>
                        <button
                            type="button"
                            onClick={() => router.post('/fiados/logout')}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
                            title="Cerrar sesión"
                        >
                            <LogOut className="h-3.5 w-3.5" /> Salir
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-2xl space-y-5 px-4 py-5 pb-16">
                {flash?.mensaje && (
                    <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>{flash.mensaje}</span>
                    </div>
                )}

                {flash?.error && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200">
                        {flash.error}
                    </div>
                )}

                {/* Tarjeta principal de saldo actual */}
                <section
                    className={`rounded-3xl border p-6 shadow-sm transition ${
                        alDia
                            ? 'border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-white dark:border-emerald-900/50 dark:from-emerald-950/30 dark:via-slate-900 dark:to-slate-900'
                            : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                    }`}
                >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Saldo acumulado por pagar
                            </p>
                            <p
                                className={`mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl ${
                                    alDia
                                        ? 'text-emerald-600 dark:text-emerald-400'
                                        : 'text-slate-900 dark:text-white'
                                }`}
                            >
                                {clp(saldoActual)}
                            </p>
                            <p className="mt-1.5 text-xs text-slate-500">
                                {alDia
                                    ? 'Estás al día. Agrega una compra abajo para empezar una nueva cuenta.'
                                    : `${pendientes.length} ${pendientes.length === 1 ? 'compra anotada' : 'compras anotadas'}${
                                          fechaMasAntigua ? ` · desde ${fechaHumana(fechaMasAntigua)}` : ''
                                      }`}
                            </p>
                        </div>

                        {!alDia && (
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={copiarResumen}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                                    title="Copiar detalle para WhatsApp"
                                >
                                    {copiado ? (
                                        <>
                                            <Check className="h-3.5 w-3.5 text-emerald-600" /> Copiado
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="h-3.5 w-3.5" /> Copiar
                                        </>
                                    )}
                                </button>
                                {!confirmandoPago && (
                                    <button
                                        type="button"
                                        onClick={() => setConfirmandoPago(true)}
                                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                                    >
                                        <Wallet className="h-4 w-4" />
                                        Pagar y dejar en $0
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Confirmación inline de pago con foto opcional de comprobante */}
                    {confirmandoPago && !alDia && (
                        <form
                            onSubmit={confirmarPagoCuenta}
                            className="mt-4 space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30"
                        >
                            <div>
                                <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-200">
                                    ¿Confirmas el pago de {clp(saldoActual)}?
                                </p>
                                <p className="mt-0.5 text-xs text-emerald-800/80 dark:text-emerald-300/80">
                                    Las {pendientes.length} compras pasarán al historial y tu saldo quedará en $0.
                                </p>
                            </div>

                            {/* Foto opcional del comprobante (boleta, voucher o pantallazo de transferencia) */}
                            <div className="rounded-xl border border-dashed border-emerald-300 bg-white/80 p-3 dark:border-emerald-800 dark:bg-slate-900/60">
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
                                            className="h-16 w-16 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                                        />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                                                Comprobante listo para guardar
                                            </p>
                                            <p className="text-[11px] text-slate-500">
                                                Quedará archivado en el historial de pagos.
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => seleccionarComprobantePago(null)}
                                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800"
                                            title="Quitar foto"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                                            Comprobante de pago (opcional)
                                        </span>
                                        <div className="flex flex-wrap gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => inputCamaraPago.current?.click()}
                                                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                                            >
                                                <Camera className="h-3.5 w-3.5" /> Sacar foto
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => inputArchivoPago.current?.click()}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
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
                                    className="flex-1 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-emerald-800 dark:bg-slate-900 dark:text-white"
                                />
                                <div className="flex gap-2">
                                    <button
                                        type="submit"
                                        disabled={formPago.processing}
                                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 sm:flex-none"
                                    >
                                        {formPago.processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                                        Confirmar pago
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            seleccionarComprobantePago(null);
                                            setConfirmandoPago(false);
                                        }}
                                        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                                    >
                                        Cancelar
                                    </button>
                                </div>
                            </div>
                        </form>
                    )}
                </section>

                {/* Formulario ultra rápido: SOLO Detalle + Precio */}
                <form
                    onSubmit={agregarItem}
                    className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr,160px,auto]">
                        <div>
                            <label htmlFor="fiado-detalle" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                                Detalle <span className="font-normal text-slate-400">(opcional)</span>
                            </label>
                            <input
                                ref={inputDetalle}
                                id="fiado-detalle"
                                type="text"
                                autoFocus
                                value={formNuevo.data.detalle}
                                onChange={(e) => formNuevo.setData('detalle', e.target.value)}
                                placeholder="Ej: Pan, leche y huevos (opcional)"
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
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
                                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                                    $
                                </span>
                                <input
                                    id="fiado-precio"
                                    type="text"
                                    inputMode="numeric"
                                    required
                                    value={formNuevo.data.precio}
                                    onChange={(e) => formNuevo.setData('precio', formatearInputPrecio(e.target.value))}
                                    placeholder="2.500"
                                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-7 pr-3 text-right font-mono text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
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
                                className="inline-flex h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto dark:bg-emerald-600 dark:hover:bg-emerald-500"
                            >
                                {formNuevo.processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                                Agregar
                            </button>
                        </div>
                    </div>
                </form>

                {/* Listado de la cuenta actual */}
                <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
                        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                            <Receipt className="h-4 w-4 text-emerald-600" />
                            Cuenta abierta
                        </h2>
                        <span className="text-xs font-semibold text-slate-500">
                            {pendientes.length} {pendientes.length === 1 ? 'ítem' : 'ítems'}
                        </span>
                    </div>

                    {pendientes.length === 0 ? (
                        <div className="px-6 py-10 text-center">
                            <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-400" />
                            <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                                Cuenta en $0
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                                No tienes compras pendientes por pagar.
                            </p>
                        </div>
                    ) : (
                        <>
                            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                                {pendientes.map((item) => {
                                    const estaEditando = editandoId === item.id;

                                    return (
                                        <li key={item.id} className="px-5 py-3.5 transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                                            {estaEditando ? (
                                                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                                    <input
                                                        type="text"
                                                        value={editDetalle}
                                                        onChange={(e) => setEditDetalle(e.target.value)}
                                                        className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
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
                                                                className="w-full rounded-lg border border-slate-300 py-1.5 pl-6 pr-2 text-right font-mono text-sm font-semibold dark:border-slate-700 dark:bg-slate-950"
                                                            />
                                                        </div>
                                                        <button
                                                            type="button"
                                                            disabled={guardandoEdit}
                                                            onClick={() => guardarEdicion(item)}
                                                            className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700 disabled:opacity-50"
                                                            title="Guardar"
                                                        >
                                                            {guardandoEdit ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setEditandoId(null)}
                                                            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                                                            title="Cancelar"
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-between gap-3">
                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                                                            {item.detalle}
                                                        </p>
                                                        <p className="text-[11px] text-slate-400">
                                                            {fechaHumana(item.created_at)}
                                                            {item.registrado_por ? ` · ${item.registrado_por}` : ''}
                                                        </p>
                                                    </div>
                                                    <div className="flex shrink-0 items-center gap-2">
                                                        <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                                                            {clp(item.precio)}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => iniciarEdicion(item)}
                                                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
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
                            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/80 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/50">
                                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total acumulado</span>
                                <span className="font-mono text-base font-extrabold text-slate-900 dark:text-white">
                                    {clp(saldoActual)}
                                </span>
                            </div>
                        </>
                    )}
                </section>

                {/* Historial de pagos anteriores */}
                {pagos.length > 0 && (
                    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
                            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                                <History className="h-4 w-4 text-slate-400" />
                                Pagos anteriores
                            </h2>
                            <span className="text-[11px] text-slate-400">
                                Histórico: {clp(totalPagadoHistorico)}
                            </span>
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {pagos.map((pago) => {
                                const abierto = pagoExpandido === pago.id;
                                return (
                                    <div key={pago.id}>
                                        <button
                                            type="button"
                                            onClick={() => setPagoExpandido(abierto ? null : pago.id)}
                                            className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                                    {fechaPago(pago.pagado_at)}
                                                </p>
                                                <p className="truncate text-xs text-slate-500">
                                                    {pago.cantidad_items} {pago.cantidad_items === 1 ? 'compra' : 'compras'}
                                                    {pago.pagado_por ? ` · por ${pago.pagado_por}` : ''}
                                                    {pago.nota ? ` · ${pago.nota}` : ''}
                                                </p>
                                            </div>
                                            <div className="flex shrink-0 items-center gap-2">
                                                {pago.comprobante_url && (
                                                    <span
                                                        className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700 dark:bg-sky-950/50 dark:text-sky-300"
                                                        title="Tiene foto de comprobante"
                                                    >
                                                        <ImageIcon className="h-3 w-3" /> Foto
                                                    </span>
                                                )}
                                                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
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
                                            <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-xs dark:border-slate-800 dark:bg-slate-950/40">
                                                {/* Comprobante de pago adjunto o botones para tomar/subir foto */}
                                                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900">
                                                    {pago.comprobante_url ? (
                                                        <div className="flex items-center gap-2.5">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setComprobanteModal({
                                                                        url: pago.comprobante_url!,
                                                                        titulo: `Comprobante · ${fechaPago(pago.pagado_at)} (${clp(pago.total)})`,
                                                                    })
                                                                }
                                                                className="group relative h-12 w-12 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700"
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
                                                                    className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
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
                                                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700">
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
                                                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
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
                                                    <ul>
                                                        {pago.items.map((it) => (
                                                            <li
                                                                key={it.id}
                                                                className="flex items-center justify-between gap-2 py-1 text-slate-600 dark:text-slate-300"
                                                            >
                                                                <span className="truncate">
                                                                    {it.detalle}
                                                                    <span className="ml-1.5 text-[10px] text-slate-400">
                                                                        ({fechaHumana(it.created_at)}
                                                                        {it.registrado_por ? ` · ${it.registrado_por}` : ''})
                                                                    </span>
                                                                </span>
                                                                <span className="shrink-0 font-mono font-semibold">{clp(it.precio)}</span>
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
                        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-slate-900 shadow-2xl ring-1 ring-white/10"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-4 py-3 text-white">
                            <p className="truncate text-sm font-semibold">{comprobanteModal.titulo}</p>
                            <div className="flex items-center gap-1.5">
                                <a
                                    href={comprobanteModal.url}
                                    download="comprobante-pago.jpg"
                                    className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
                                >
                                    <Download className="h-3.5 w-3.5" /> Descargar
                                </a>
                                <button
                                    type="button"
                                    onClick={() => setComprobanteModal(null)}
                                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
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
                                className="max-h-[76vh] w-auto rounded-lg object-contain"
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
