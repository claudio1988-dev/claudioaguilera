import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, CheckCircle, ExternalLink } from 'lucide-react';
import { CASOS, caso as buscarCaso } from '@/data/casos';

/**
 * Un caso de éxito en su propia página: /casos/{slug}.
 *
 * Con el mismo lenguaje oscuro del home, pero liviana: barra, el caso y una
 * invitación a contactar. Los datos viven en resources/js/data/casos.ts.
 */
export default function CasoDeExito({ slug }: { slug: string }) {
    const c = buscarCaso(slug)!;
    const otros = CASOS.filter((o) => o.slug !== slug);

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white antialiased">
            <Head title={`${c.titulo} · Caso de éxito`}>
                <meta name="description" content={c.bajada} />
                <meta property="og:title" content={`${c.titulo} · Caso de éxito | Claudio Aguilera`} />
                <meta property="og:description" content={c.bajada} />
                <meta property="og:image" content={c.imagenes[0]} />
            </Head>

            {/* Barra */}
            <nav className="fixed top-4 left-0 right-0 z-50 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                <div className="bg-[#050505]/70 backdrop-blur-2xl border border-white/10 rounded-[2rem] shadow-[0_8px_32px_rgba(0,0,0,0.5)] px-6">
                    <div className="flex justify-between items-center h-16">
                        <Link href="/" className="flex items-center">
                            <img src="/logoclaudioaguilera.png" alt="Claudio Aguilera" className="h-10 w-auto object-contain" />
                        </Link>
                        <div className="flex items-center gap-6">
                            <a href="/#portafolio" className="hidden sm:inline text-sm font-medium text-white/70 hover:text-[#01D0FF] transition-colors">
                                Portafolio
                            </a>
                            <a
                                href="/#contacto"
                                className="bg-gradient-to-r from-[#01D0FF] to-[#0085EE] text-white px-6 py-2.5 rounded-full text-sm font-bold shadow-[0_0_15px_rgba(1,208,255,0.3)] hover:scale-105 transition-all"
                            >
                                Contacto
                            </a>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Portada del caso */}
            <header className="relative overflow-hidden pt-36 pb-20">
                <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full blur-[140px] pointer-events-none" style={{ backgroundColor: c.colorSuave }} />
                <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <Link href="/" className="flex w-fit items-center gap-2 text-sm text-white/60 hover:text-white mb-8">
                        <ArrowLeft className="h-4 w-4" /> Volver al inicio
                    </Link>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-5 border" style={{ backgroundColor: c.colorSuave, borderColor: `${c.color}33` }}>
                        <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: c.color }} />
                        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: c.color }}>Caso de éxito</span>
                    </div>
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-5">{c.titulo}</h1>
                    <p className="text-xl text-gray-300 max-w-3xl mb-8">{c.bajada}</p>
                    <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-gray-400 mb-12">
                        <span><b className="text-white">Cliente:</b> {c.cliente}</span>
                        <span><b className="text-white">Rubro:</b> {c.sector}</span>
                        <span><b className="text-white">Desde:</b> {c.desde}</span>
                        {c.url && (
                            <a href={c.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold hover:underline" style={{ color: c.color }}>
                                Ver sitio <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                        )}
                    </div>
                    <div className={`grid gap-4 ${c.imagenes.length > 1 ? 'md:grid-cols-2' : ''}`}>
                        {c.imagenes.map((src) => (
                            <img key={src} src={src} alt={c.titulo} className="w-full max-h-[420px] object-cover object-top rounded-2xl border border-white/10 shadow-2xl" />
                        ))}
                    </div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 space-y-20">
                {/* Resultados */}
                <section className={`grid gap-4 grid-cols-2 ${c.resultados.length > 2 ? 'lg:grid-cols-4' : ''}`}>
                    {c.resultados.map((r) => (
                        <div key={r.texto} className="bg-[#111]/80 rounded-2xl p-6 text-center border" style={{ borderColor: `${c.color}33` }}>
                            <div className="text-4xl font-extrabold mb-2" style={{ color: c.color }}>{r.cifra}</div>
                            <div className="text-sm text-gray-400">{r.texto}</div>
                        </div>
                    ))}
                </section>

                {/* Desafío */}
                <section className="grid lg:grid-cols-[220px_1fr] gap-8">
                    <h2 className="text-2xl font-bold">El desafío</h2>
                    <div className="space-y-4 text-gray-300 leading-relaxed text-lg">
                        {c.desafio.map((p) => <p key={p}>{p}</p>)}
                    </div>
                </section>

                {/* Solución */}
                <section className="grid lg:grid-cols-[220px_1fr] gap-8">
                    <h2 className="text-2xl font-bold">La solución</h2>
                    <div className="grid sm:grid-cols-2 gap-4">
                        {c.solucion.map((s) => (
                            <div key={s.titulo} className="bg-white/5 rounded-2xl p-6 border border-white/10">
                                <h3 className="flex items-start gap-2 font-semibold text-white mb-2">
                                    <CheckCircle className="h-5 w-5 shrink-0 mt-0.5" style={{ color: c.color }} />
                                    {s.titulo}
                                </h3>
                                <p className="text-sm text-gray-400 leading-relaxed">{s.texto}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Tecnologías */}
                <section className="grid lg:grid-cols-[220px_1fr] gap-8">
                    <h2 className="text-2xl font-bold">Tecnologías</h2>
                    <div className="flex flex-wrap gap-2">
                        {c.tecnologias.map((t) => (
                            <span key={t} className="px-4 py-2 rounded-full text-sm font-medium border border-white/10 bg-white/5 text-gray-200">{t}</span>
                        ))}
                    </div>
                </section>

                {/* Testimonio */}
                {c.testimonio && (
                    <section className="bg-white/5 rounded-[2rem] border border-white/10 p-8 sm:p-12 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-48 h-48 rounded-full blur-[60px]" style={{ backgroundColor: c.colorSuave }} />
                        <div className="relative">
                            <div className="flex text-yellow-400 gap-1 mb-6">
                                {'★★★★★'.split('').map((s, i) => <span key={i} className="text-xl">{s}</span>)}
                            </div>
                            <div className="space-y-4 text-xl text-gray-100 font-serif italic leading-relaxed border-l-4 pl-6" style={{ borderColor: `${c.color}80` }}>
                                {c.testimonio.texto.map((p) => <p key={p}>"{p}"</p>)}
                            </div>
                            <div className="flex items-center mt-8">
                                {c.testimonio.imagen ? (
                                    <img src={c.testimonio.imagen} alt={c.testimonio.nombre} className="w-14 h-14 rounded-full object-cover mr-4 border-2" style={{ borderColor: c.color }} />
                                ) : (
                                    <div className="w-14 h-14 rounded-full mr-4 border-2 bg-gray-800 flex items-center justify-center font-bold text-lg" style={{ borderColor: c.color }}>
                                        {c.testimonio.iniciales}
                                    </div>
                                )}
                                <div>
                                    <p className="font-bold text-white">{c.testimonio.nombre}</p>
                                    <p className="text-sm text-gray-400">{c.testimonio.cargo}</p>
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {/* Invitación */}
                <section className="text-center bg-gradient-to-r from-[#01D0FF]/10 to-[#0085EE]/10 rounded-[2rem] p-10 border border-[#01D0FF]/20">
                    <h2 className="text-2xl sm:text-3xl font-bold mb-3">¿Quieres ser el próximo caso de éxito?</h2>
                    <p className="text-gray-300 mb-6">Cuéntame qué necesita tu empresa y te propongo una solución a tu medida.</p>
                    <a
                        href="/#contacto"
                        className="inline-flex items-center px-8 py-3 bg-gradient-to-r from-[#01D0FF] to-[#0085EE] text-white font-semibold rounded-xl hover:shadow-lg transition-all group"
                    >
                        Conversemos <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </a>
                </section>

                {/* Otros casos */}
                <section>
                    <h2 className="text-xl font-bold mb-6">Otros casos</h2>
                    <div className="grid sm:grid-cols-2 gap-4">
                        {otros.map((o) => (
                            <Link key={o.slug} href={`/casos/${o.slug}`} className="group flex min-w-0 items-center gap-4 bg-white/5 rounded-2xl p-4 border border-white/10 hover:border-white/25 transition-colors">
                                <img src={o.imagenes[0]} alt={o.titulo} className="w-24 h-16 shrink-0 object-cover rounded-lg" />
                                <div className="min-w-0">
                                    <p className="font-semibold text-white group-hover:underline">{o.titulo}</p>
                                    <p className="text-sm text-gray-400 truncate">{o.bajada}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            </main>

            <footer className="border-t border-white/10 py-8 text-center text-sm text-gray-500">
                © {new Date().getFullYear()} Claudio Aguilera · <Link href="/" className="hover:text-white">claudioaguilera.cl</Link>
            </footer>
        </div>
    );
}
