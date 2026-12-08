import { type SharedData } from '@/types';
import { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Code, ExternalLink, Zap, CheckCircle, X, Home, ShoppingBag, Layers, Globe, Users, Compass, Thermometer, Quote, Ticket, Glasses, Boxes, Anchor } from 'lucide-react';

export default function Welcome() {
    const [selectedProject, setSelectedProject] = useState<any>(null);
    const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Portafolio | Claudio Aguilera - Desarrollador Full-Stack">
                <meta name="description" content="Portafolio de Claudio Aguilera, Desarrollador Full-Stack y Diseñador Web. Especialista en React, Laravel y Cloud Computing. Mira mis proyectos destacados como LunaSuite y Malalca Loft." />
                <meta name="keywords" content="Portafolio, Claudio Aguilera, Full-Stack Developer, Web Design, React, Laravel, Node.js, Cloud Computing, Case Studies, Proyectos" />
                <meta property="og:title" content="Portafolio | Claudio Aguilera - Desarrollador Full-Stack" />
                <meta property="og:description" content="Explora mis proyectos y descubre cómo puedo ayudar a tu negocio a crecer con tecnología de vanguardia." />
                <meta property="og:image" content="/claudioaguilera.jpg" />
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600"
                    rel="stylesheet"
                />
            </Head>
            <div className="flex min-h-screen flex-col items-center bg-[#FDFDFC] p-6 text-[#1b1b18] lg:justify-center lg:p-8 dark:bg-[#0a0a0a]">
                <header className="mb-6 w-full max-w-[335px] text-sm not-has-[nav]:hidden lg:max-w-4xl">
                    <nav className="flex items-center justify-end gap-4">
                        <Link
                            href="#about"
                            className="inline-block rounded-sm border border-transparent px-5 py-1.5 text-sm leading-normal text-[#1b1b18] hover:border-[#19140035] dark:text-[#EDEDEC] dark:hover:border-[#3E3E3A]"
                        >
                            About
                        </Link>
                        <Link
                            href="#projects"
                            className="inline-block rounded-sm border border-transparent px-5 py-1.5 text-sm leading-normal text-[#1b1b18] hover:border-[#19140035] dark:text-[#EDEDEC] dark:hover:border-[#3E3E3A]"
                        >
                            Projects
                        </Link>
                        <Link
                            href="#contact"
                            className="inline-block rounded-sm border border-[#19140035] px-5 py-1.5 text-sm leading-normal text-[#1b1b18] hover:border-[#1915014a] dark:border-[#3E3E3A] dark:text-[#EDEDEC] dark:hover:border-[#62605b]"
                        >
                            Contact
                        </Link>
                    </nav>
                </header>
                <div className="flex w-full items-center justify-center opacity-100 transition-opacity duration-750 lg:grow starting:opacity-0">
                    <main className="flex w-full max-w-[335px] flex-col-reverse lg:max-w-[95vw] 2xl:max-w-[1600px] lg:flex-row">
                        <div className="flex-1 rounded-br-lg rounded-bl-lg bg-white p-6 pb-12 text-[13px] leading-[20px] shadow-[inset_0px_0px_0px_1px_rgba(26,26,0,0.16)] lg:rounded-tl-lg lg:rounded-br-none lg:p-20 dark:bg-[#161615] dark:text-[#EDEDEC] dark:shadow-[inset_0px_0px_0px_1px_#fffaed2d]">
                            <h1 className="mb-1 font-medium text-2xl lg:text-4xl">
                                Hi, I'm Claudio Aguilera
                            </h1>
                            <p className="mb-6 text-[#706f6c] dark:text-[#A1A09A] text-lg">
                                Full-Stack Developer & Web Designer
                                <br />
                                Creating digital experiences that matter.
                            </p>

                            <div id="about" className="mb-8">
                                <h2 className="text-xl font-semibold mb-4">About Me</h2>
                                <p className="mb-4 text-[#706f6c] dark:text-[#A1A09A]">
                                    Passionate developer with expertise in modern web technologies including React, Laravel, Node.js, and cloud platforms.
                                    I specialize in creating scalable, user-friendly applications that solve real-world problems.
                                </p>
                                <p className="text-[#706f6c] dark:text-[#A1A09A]">
                                    With over 5 years of experience, I've worked on diverse projects from e-commerce platforms to complex web applications,
                                    always focusing on clean code, performance, and exceptional user experiences.
                                </p>
                            </div>

                            <div id="projects" className="mb-8">
                                <h2 className="text-xl font-semibold mb-4">Featured Projects</h2>
                                <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                                    {[
                                        {
                                            nombre: 'LunaSuite',
                                            descripcion: 'Ecosistema SaaS multi-tenant diseñado para la digitalización integral de PyMES. Gestiona CRM, ventas e inventarios con arquitectura escalable.',
                                            url: 'https://www.lunasuite.cl',
                                            imagen: '/tecnologias/portafolio/lunasuite2.jpg',
                                            tags: ['SaaS', 'Cloud', 'ERP'],
                                            icon: <Layers className="w-5 h-5" />,
                                            color: '#4D79FF',
                                            lightColor: 'rgba(77, 121, 255, 0.1)'
                                        },
                                        {
                                            nombre: 'Malalca Loft',
                                            descripcion: 'Aplicación de reservas con motor iCal para sincronizar Airbnb y Booking.com. Solución integral para la gestión de alojamientos turísticos con actualización en tiempo real.',
                                            url: 'https://www.malalcaloft.cl',
                                            imagen: '/tecnologias/portafolio/malalcaloft.jpg',
                                            tags: ['Hospitality', 'iCal', 'React'],
                                            icon: <Home className="w-5 h-5" />,
                                            color: '#FF4D4D',
                                            lightColor: 'rgba(255, 77, 77, 0.1)',
                                            testimonial: {
                                                text: 'Excelente lugar! Tinaja siempre disponible. Muy buena ubicación, perfecto para el descanso...',
                                                author: 'Emilio Araya',
                                                location: 'Puerto Montt'
                                            }
                                        },
                                        {
                                            nombre: 'Arroz Santa Regina',
                                            descripcion: 'E-commerce de alto rendimiento con pasarela de pagos avanzada Getnet y motor de recetas interactivo para captación de clientes.',
                                            url: 'https://www.arrozsantaregina.cl',
                                            imagen: '/tecnologias/portafolio/arrozsantaregina.jpg',
                                            tags: ['E-commerce', 'UX', 'Fintech'],
                                            icon: <ShoppingBag className="w-5 h-5" />,
                                            color: '#22C55E',
                                            lightColor: 'rgba(34, 197, 94, 0.1)'
                                        },
                                        {
                                            nombre: 'Cabañas de Catillo',
                                            descripcion: 'Sitio web para reservas y muestra de cabañas turísticas. Desarrollado para brindar una experiencia de usuario amigable y resaltar los atractivos de la zona.',
                                            url: 'https://www.cabañasdecatillo.cl',
                                            imagen: '/tecnologias/portafolio/cabanasdecatillo.jpg',
                                            tags: ['Hospitality', 'Turismo', 'Web'],
                                            icon: <Home className="w-5 h-5" />,
                                            color: '#10B981',
                                            lightColor: 'rgba(16, 185, 129, 0.1)'
                                        },
                                        {
                                            nombre: 'Ópticas Sabayaty',
                                            descripcion: 'Plataforma integral para ópticas con dos sucursales: tienda online con probador virtual, reserva de horas, fichas clínicas, ventas en sucursal con facturación electrónica, inventario y campañas por WhatsApp.',
                                            url: 'https://www.opticasabayaty.cl',
                                            imagen: '/tecnologias/portafolio/opticasabayaty.jpg',
                                            tags: ['ERP', 'E-commerce', 'Salud visual'],
                                            icon: <Glasses className="w-5 h-5" />,
                                            color: '#65A30D',
                                            lightColor: 'rgba(101, 163, 13, 0.1)'
                                        },
                                        {
                                            nombre: 'Concanon',
                                            descripcion: 'ERP para importadora y distribuidora mayorista de marquería óptica: catálogo B2B para ópticas, notas de venta, bodegas, despachos y facturación electrónica en lote ante el SII.',
                                            url: 'https://www.concanon.cl/b2b',
                                            imagen: '/tecnologias/portafolio/concanon.jpg',
                                            tags: ['ERP', 'B2B', 'Distribución'],
                                            icon: <Boxes className="w-5 h-5" />,
                                            color: '#F59E0B',
                                            lightColor: 'rgba(245, 158, 11, 0.1)'
                                        },
                                        {
                                            nombre: 'Edimoa',
                                            descripcion: 'Sitio corporativo para empresa de dragado por succión y limpieza de tranques, con cotizaciones por WhatsApp y módulo de facturación electrónica integrado.',
                                            url: 'https://edimoa.cl',
                                            imagen: '/tecnologias/portafolio/edimoa.jpg',
                                            tags: ['Corporate', 'Industrial', 'Facturación'],
                                            icon: <Anchor className="w-5 h-5" />,
                                            color: '#EAB308',
                                            lightColor: 'rgba(234, 179, 8, 0.1)'
                                        },
                                        {
                                            nombre: 'Arau Electricidad',
                                            descripcion: 'Plataforma corporativa para servicios de electricidad e ingeniería. Diseño moderno enfocado en la presentación de proyectos industriales y corporativos.',
                                            url: 'https://www.arauelectricidad.cl',
                                            imagen: '/tecnologias/portafolio/arauelectricidad.jpg',
                                            tags: ['Corporate', 'Servicios', 'Ingeniería'],
                                            icon: <Zap className="w-5 h-5" />,
                                            color: '#F59E0B',
                                            lightColor: 'rgba(245, 158, 11, 0.1)'
                                        },
                                        {
                                            nombre: 'DNS Climatización',
                                            descripcion: 'Solución corporativa optimizada para conversión y SEO. Integra canales de soporte digital y catálogos técnicos industriales.',
                                            url: 'https://www.dnsservicios.cl',
                                            imagen: '/tecnologias/portafolio/dnsservicios.jpg',
                                            tags: ['SEO', 'Corporate', 'Next.js'],
                                            icon: <Thermometer className="w-5 h-5" />,
                                            color: '#6366F1',
                                            lightColor: 'rgba(99, 102, 241, 0.1)'
                                        },
                                        {
                                            nombre: 'Cumbres Arquitectura',
                                            descripcion: 'Exclusiva plataforma visual para estudio de arquitectura. Fusiona diseño minimalista con interactividad avanzada y navegación inmersiva.',
                                            url: 'https://www.cumbresarq.com',
                                            imagen: '/tecnologias/portafolio/cumbresarquitectura.jpg',
                                            tags: ['Design', 'UX/UI', 'Portfolio'],
                                            icon: <Compass className="w-5 h-5" />,
                                            color: '#F59E0B',
                                            lightColor: 'rgba(245, 158, 11, 0.1)'
                                        },
                                        {
                                            nombre: 'Felipe Contreras',
                                            descripcion: 'Plataforma de marca personal para consultoría organizacional. Facilita la gestión de capacitaciones SENCE con diseño orientado a conversión.',
                                            url: 'https://www.felipecontreras.cl',
                                            imagen: '/tecnologias/portafolio/felipecontreras.jpg',
                                            tags: ['HR Tech', 'Consultoría', 'SENCE'],
                                            icon: <Users className="w-5 h-5" />,
                                            color: '#8B5CF6',
                                            lightColor: 'rgba(139, 92, 246, 0.1)'
                                        },
                                        {
                                            nombre: 'Facchile Outdoor',
                                            descripcion: 'Plataforma E-commerce especializada para la industria outdoor. Ofrece una experiencia de compra optimizada, gestión de catálogo avanzada e integración logística.',
                                            url: 'https://www.dev.facchile.cl',
                                            imagen: '/tecnologias/portafolio/facchile.jpg',
                                            tags: ['E-commerce', 'B2B', 'UX/UI'],
                                            icon: <Globe className="w-5 h-5" />,
                                            color: '#0EA5E9',
                                            lightColor: 'rgba(14, 165, 233, 0.1)'
                                        },
                                        {
                                            nombre: 'RPM Electro',
                                            descripcion: 'Sitio corporativo y catálogo para soluciones electromecánicas y servicios de mantenimiento. Interfaz optimizada y orientada a la conversión.',
                                            url: 'https://www.rpmelectro.cl',
                                            imagen: '/tecnologias/portafolio/rpmelectro.jpg',
                                            tags: ['Corporate', 'Catálogo', 'Servicios'],
                                            icon: <Zap className="w-5 h-5" />,
                                            color: '#3B82F6',
                                            lightColor: 'rgba(59, 130, 246, 0.1)'
                                        },
                                        {
                                            nombre: 'TuSueño.cl',
                                            descripcion: 'Plataforma innovadora de sorteos mediante stickers digitales coleccionables en Chile. Implementa un sistema de transparencia total, integración de pagos Flow y automatización de marketing.',
                                            url: 'https://www.tusueno.cl',
                                            imagen: '/tecnologias/portafolio/tusueno.jpg',
                                            tags: ['TALL Stack', 'Fintech', 'Sorteos'],
                                            icon: <Ticket className="w-5 h-5" />,
                                            color: '#FF750F',
                                            lightColor: 'rgba(255, 117, 15, 0.1)'
                                        }
                                    ].map((project, idx) => (
                                        <div 
                                            key={idx}
                                            onClick={() => {
                                                setSelectedProject(project);
                                                setIsProjectModalOpen(true);
                                            }}
                                            className="group relative bg-white dark:bg-[#1A1A1A] border border-gray-100 dark:border-[#2A2A2A] rounded-2xl shadow-sm hover:shadow-[0_20px_50px_rgba(0,0,0,0.05)] dark:hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)] transition-all duration-500 cursor-pointer overflow-hidden flex flex-col h-full"
                                        >
                                            {/* Image Container */}
                                            <div className="relative h-48 overflow-hidden">
                                                <img 
                                                    src={project.imagen} 
                                                    alt={project.nombre}
                                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                                
                                                {/* Corner Accent Overlay */}
                                                <div 
                                                    className="absolute top-0 right-0 w-24 h-24 -mr-12 -mt-12 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-700 blur-2xl"
                                                    style={{ backgroundColor: project.color }}
                                                />
                                            </div>

                                            <div className="p-7 flex flex-col flex-grow relative">
                                                <div className="flex items-start justify-between mb-6">
                                                    <div 
                                                        className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-500 group-hover:scale-110 shadow-lg shadow-black/5"
                                                        style={{ 
                                                            backgroundColor: project.lightColor,
                                                            color: project.color,
                                                            border: `1px solid ${project.color}20` 
                                                        }}
                                                    >
                                                        {project.icon}
                                                    </div>
                                                    <div className="flex items-center space-x-1 opacity-100 dark:opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                                                        <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Ver Proyecto</span>
                                                        <ArrowRight className="w-3 h-3 text-gray-400 ml-1" />
                                                    </div>
                                                </div>

                                            <div className="mb-4">
                                                <h3 className="font-bold text-xl group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300 mb-1">
                                                    {project.nombre}
                                                </h3>
                                                <div 
                                                    className="h-0.5 w-0 group-hover:w-12 transition-all duration-500 rounded-full"
                                                    style={{ backgroundColor: project.color }}
                                                />
                                            </div>

                                            <p className="text-sm text-[#706f6c] dark:text-[#A1A09A] mb-6 text-justify leading-relaxed line-clamp-3">
                                                {project.descripcion}
                                            </p>

                                            <div className="flex flex-wrap gap-2">
                                                {project.tags.map(tag => (
                                                    <span 
                                                        key={tag} 
                                                        className="px-3 py-1 bg-gray-50 dark:bg-[#252525] text-gray-600 dark:text-gray-400 rounded-lg text-[10px] uppercase font-bold tracking-wider border border-gray-100 dark:border-[#333] group-hover:border-transparent transition-colors duration-300"
                                                    >
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>

                                            {/* Hover Glow Effect */}
                                            <div 
                                                className="absolute bottom-0 left-0 w-full h-1 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                                                style={{ backgroundColor: project.color }}
                                            />
                                            </div>
                                        </div>
                                    ))}
                                </div>

                            </div>


                            <div className="mb-8">
                                <h2 className="text-xl font-semibold mb-4">Skills & Technologies</h2>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    {[
                                        { name: 'React', icon: '⚛️' },
                                        { name: 'Laravel', icon: '🎯' },
                                        { name: 'Node.js', icon: '🟢' },
                                        { name: 'TypeScript', icon: '🔷' },
                                        { name: 'Tailwind CSS', icon: '🎨' },
                                        { name: 'PostgreSQL', icon: '🐘' },
                                        { name: 'AWS', icon: '☁️' },
                                        { name: 'Docker', icon: '🐳' }
                                    ].map((skill) => (
                                        <div key={skill.name} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 text-[#1b1b18] rounded-lg text-sm font-medium dark:from-gray-700 dark:to-gray-600 dark:text-[#EDEDEC] hover:shadow-md transition-shadow">
                                            <span className="text-lg">{skill.icon}</span>
                                            <span>{skill.name}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div id="contact">
                                <h2 className="text-xl font-semibold mb-4">Get In Touch</h2>
                                <p className="mb-4 text-[#706f6c] dark:text-[#A1A09A]">
                                    I'm always interested in new opportunities and exciting projects.
                                    Let's discuss how we can work together to bring your ideas to life.
                                </p>
                                <ul className="flex gap-3 text-sm leading-normal">
                                    <li>
                                        <a
                                            href="mailto:claudio@example.com"
                                            className="inline-block rounded-sm border border-black bg-[#1b1b18] px-5 py-1.5 text-sm leading-normal text-white hover:border-black hover:bg-black dark:border-[#eeeeec] dark:bg-[#eeeeec] dark:text-[#1C1C1A] dark:hover:border-white dark:hover:bg-white"
                                        >
                                            Email Me
                                        </a>
                                    </li>
                                    <li>
                                        <a
                                            href="https://linkedin.com/in/claudioaguilera"
                                            target="_blank"
                                            className="inline-block rounded-sm border border-[#19140035] px-5 py-1.5 text-sm leading-normal text-[#1b1b18] hover:border-[#1915014a] dark:border-[#3E3E3A] dark:text-[#EDEDEC] dark:hover:border-[#62605b]"
                                        >
                                            LinkedIn
                                        </a>
                                    </li>
                                    <li>
                                        <a
                                            href="https://github.com/claudioaguilera"
                                            target="_blank"
                                            className="inline-block rounded-sm border border-[#19140035] px-5 py-1.5 text-sm leading-normal text-[#1b1b18] hover:border-[#1915014a] dark:border-[#3E3E3A] dark:text-[#EDEDEC] dark:hover:border-[#62605b]"
                                        >
                                            GitHub
                                        </a>
                                    </li>
                                </ul>
                            </div>
                        </div>
                        <div className="relative -mb-px aspect-[335/376] w-full shrink-0 overflow-hidden rounded-t-lg bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-100 lg:mb-0 lg:-ml-px lg:aspect-auto lg:w-[500px] lg:rounded-t-none lg:rounded-r-lg dark:from-gray-800 dark:via-gray-700 dark:to-gray-900">
                            <svg
                                className="w-full max-w-none translate-y-0 text-blue-600 opacity-100 transition-all duration-750 dark:text-blue-400 starting:translate-y-6 starting:opacity-0"
                                viewBox="0 0 438 104"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="text-4xl font-bold">
                                    CA
                                </text>
                            </svg>
                            <div className="relative -mt-[4.9rem] -ml-8 w-[500px] max-w-none lg:-mt-[6.6rem] lg:ml-0 dark:hidden flex items-center justify-center h-full">
                                <div className="text-center">
                                    <div className="w-40 h-40 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-4xl font-bold mx-auto mb-6 shadow-lg">
                                        CA
                                    </div>
                                    <p className="text-gray-700 text-xl font-semibold">Claudio Aguilera</p>
                                    <p className="text-gray-600 text-lg">Full-Stack Developer</p>
                                    <div className="mt-4 flex justify-center space-x-4">
                                        <a href="https://github.com/claudioaguilera" className="text-gray-500 hover:text-blue-600 transition-colors">
                                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                                        </a>
                                        <a href="https://linkedin.com/in/claudioaguilera" className="text-gray-500 hover:text-blue-600 transition-colors">
                                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div className="relative -mt-[4.9rem] -ml-8 w-[500px] max-w-none lg:-mt-[6.6rem] lg:ml-0 hidden dark:block flex items-center justify-center h-full">
                                <div className="text-center">
                                    <div className="w-40 h-40 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white text-4xl font-bold mx-auto mb-6 shadow-lg">
                                        CA
                                    </div>
                                    <p className="text-gray-200 text-xl font-semibold">Claudio Aguilera</p>
                                    <p className="text-gray-300 text-lg">Full-Stack Developer</p>
                                    <div className="mt-4 flex justify-center space-x-4">
                                        <a href="https://github.com/claudioaguilera" className="text-gray-400 hover:text-blue-400 transition-colors">
                                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                                        </a>
                                        <a href="https://linkedin.com/in/claudioaguilera" className="text-gray-400 hover:text-blue-400 transition-colors">
                                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <svg
                                className="relative -mt-[4.9rem] -ml-8 w-[448px] max-w-none lg:-mt-[6.6rem] lg:ml-0 hidden"
                                viewBox="0 0 440 376"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <g className="translate-y-0 opacity-100 transition-all delay-300 duration-750 starting:translate-y-4 starting:opacity-0">
                                    <path
                                        d="M188.263 355.73L188.595 355.73C195.441 348.845 205.766 339.761 219.569 328.477C232.93 317.193 242.978 308.205 249.714 301.511C256.34 294.626 260.867 287.358 263.296 279.708C265.725 272.058 264.565 264.121 259.816 255.896C254.516 246.716 247.062 239.352 237.454 233.805C227.957 228.067 217.908 225.198 207.307 225.198C196.927 225.197 190.136 227.97 186.934 233.516C183.621 238.872 184.726 246.331 190.247 255.894L125.647 255.891C116.371 239.825 112.395 225.481 113.72 212.858C115.265 200.235 121.559 190.481 132.602 183.596C143.754 176.52 158.607 172.982 177.159 172.983C196.594 172.984 215.863 176.523 234.968 183.6C253.961 190.486 271.299 200.241 286.98 212.864C302.661 225.488 315.14 239.833 324.416 255.899C333.03 270.817 336.841 283.918 335.847 295.203C335.075 306.487 331.376 316.336 324.75 324.751C318.346 333.167 308.408 343.494 294.936 355.734L377.094 355.737L405.917 405.656L217.087 405.649L188.263 355.73Z"
                                        fill="black"
                                    />
                                    <path
                                        d="M9.11884 226.339L-13.7396 226.338L-42.7286 176.132L43.0733 176.135L175.595 405.649L112.651 405.647L9.11884 226.339Z"
                                        fill="black"
                                    />
                                    <path
                                        d="M188.263 355.73L188.595 355.73C195.441 348.845 205.766 339.761 219.569 328.477C232.93 317.193 242.978 308.205 249.714 301.511C256.34 294.626 260.867 287.358 263.296 279.708C265.725 272.058 264.565 264.121 259.816 255.896C254.516 246.716 247.062 239.352 237.454 233.805C227.957 228.067 217.908 225.198 207.307 225.198C196.927 225.197 190.136 227.97 186.934 233.516C183.621 238.872 184.726 246.331 190.247 255.894L125.647 255.891C116.371 239.825 112.395 225.481 113.72 212.858C115.265 200.235 121.559 190.481 132.602 183.596C143.754 176.52 158.607 172.982 177.159 172.983C196.594 172.984 215.863 176.523 234.968 183.6C253.961 190.486 271.299 200.241 286.98 212.864C302.661 225.488 315.14 239.833 324.416 255.899C333.03 270.817 336.841 283.918 335.847 295.203C335.075 306.487 331.376 316.336 324.75 324.751C318.346 333.167 308.408 343.494 294.936 355.734L377.094 355.737L405.917 405.656L217.087 405.649L188.263 355.73Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                    />
                                    <path
                                        d="M9.11884 226.339L-13.7396 226.338L-42.7286 176.132L43.0733 176.135L175.595 405.649L112.651 405.647L9.11884 226.339Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                    />
                                    <path
                                        d="M204.592 327.449L204.923 327.449C211.769 320.564 222.094 311.479 235.897 300.196C249.258 288.912 259.306 279.923 266.042 273.23C272.668 266.345 277.195 259.077 279.624 251.427C282.053 243.777 280.893 235.839 276.145 227.615C270.844 218.435 263.39 211.071 253.782 205.524C244.285 199.786 234.236 196.917 223.635 196.916C213.255 196.916 206.464 199.689 203.262 205.235C199.949 210.59 201.054 218.049 206.575 227.612L141.975 227.61C132.699 211.544 128.723 197.2 130.048 184.577C131.593 171.954 137.887 162.2 148.93 155.315C160.083 148.239 174.935 144.701 193.487 144.702C212.922 144.703 232.192 148.242 251.296 155.319C270.289 162.205 287.627 171.96 303.308 184.583C318.989 197.207 331.468 211.552 340.745 227.618C349.358 242.536 353.169 255.637 352.175 266.921C351.403 278.205 347.704 288.055 341.078 296.47C334.674 304.885 324.736 315.213 311.264 327.453L393.422 327.456L422.246 377.375L233.415 377.368L204.592 327.449Z"
                                        fill="#F8B803"
                                    />
                                    <path
                                        d="M25.447 198.058L2.58852 198.057L-26.4005 147.851L59.4015 147.854L191.923 377.368L128.979 377.365L25.447 198.058Z"
                                        fill="#F8B803"
                                    />
                                    <path
                                        d="M204.592 327.449L204.923 327.449C211.769 320.564 222.094 311.479 235.897 300.196C249.258 288.912 259.306 279.923 266.042 273.23C272.668 266.345 277.195 259.077 279.624 251.427C282.053 243.777 280.893 235.839 276.145 227.615C270.844 218.435 263.39 211.071 253.782 205.524C244.285 199.786 234.236 196.917 223.635 196.916C213.255 196.916 206.464 199.689 203.262 205.235C199.949 210.59 201.054 218.049 206.575 227.612L141.975 227.61C132.699 211.544 128.723 197.2 130.048 184.577C131.593 171.954 137.887 162.2 148.93 155.315C160.083 148.239 174.935 144.701 193.487 144.702C212.922 144.703 232.192 148.242 251.296 155.319C270.289 162.205 287.627 171.96 303.308 184.583C318.989 197.207 331.468 211.552 340.745 227.618C349.358 242.536 353.169 255.637 352.175 266.921C351.403 278.205 347.704 288.055 341.078 296.47C334.674 304.885 324.736 315.213 311.264 327.453L393.422 327.456L422.246 377.375L233.415 377.368L204.592 327.449Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                    />
                                    <path
                                        d="M25.447 198.058L2.58852 198.057L-26.4005 147.851L59.4015 147.854L191.923 377.368L128.979 377.365L25.447 198.058Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                    />
                                </g>
                                <g
                                    style={{ mixBlendMode: 'hard-light' }}
                                    className="translate-y-0 opacity-100 transition-all delay-300 duration-750 starting:translate-y-4 starting:opacity-0"
                                >
                                    <path
                                        d="M217.342 305.363L217.673 305.363C224.519 298.478 234.844 289.393 248.647 278.11C262.008 266.826 272.056 257.837 278.792 251.144C285.418 244.259 289.945 236.991 292.374 229.341C294.803 221.691 293.643 213.753 288.895 205.529C283.594 196.349 276.14 188.985 266.532 183.438C257.035 177.7 246.986 174.831 236.385 174.83C226.005 174.83 219.214 177.603 216.012 183.149C212.699 188.504 213.804 195.963 219.325 205.527L154.725 205.524C145.449 189.458 141.473 175.114 142.798 162.491C144.343 149.868 150.637 140.114 161.68 133.229C172.833 126.153 187.685 122.615 206.237 122.616C225.672 122.617 244.942 126.156 264.046 133.233C283.039 140.119 300.377 149.874 316.058 162.497C331.739 175.121 344.218 189.466 353.495 205.532C362.108 220.45 365.919 233.551 364.925 244.835C364.153 256.12 360.454 265.969 353.828 274.384C347.424 282.799 337.486 293.127 324.014 305.367L406.172 305.37L434.996 355.289L246.165 355.282L217.342 305.363Z"
                                        fill="#F0ACB8"
                                    />
                                    <path
                                        d="M38.197 175.972L15.3385 175.971L-13.6505 125.765L72.1515 125.768L204.673 355.282L141.729 355.279L38.197 175.972Z"
                                        fill="#F0ACB8"
                                    />
                                    <path
                                        d="M217.342 305.363L217.673 305.363C224.519 298.478 234.844 289.393 248.647 278.11C262.008 266.826 272.056 257.837 278.792 251.144C285.418 244.259 289.945 236.991 292.374 229.341C294.803 221.691 293.643 213.753 288.895 205.529C283.594 196.349 276.14 188.985 266.532 183.438C257.035 177.7 246.986 174.831 236.385 174.83C226.005 174.83 219.214 177.603 216.012 183.149C212.699 188.504 213.804 195.963 219.325 205.527L154.725 205.524C145.449 189.458 141.473 175.114 142.798 162.491C144.343 149.868 150.637 140.114 161.68 133.229C172.833 126.153 187.685 122.615 206.237 122.616C225.672 122.617 244.942 126.156 264.046 133.233C283.039 140.119 300.377 149.874 316.058 162.497C331.739 175.121 344.218 189.466 353.495 205.532C362.108 220.45 365.919 233.551 364.925 244.835C364.153 256.12 360.454 265.969 353.828 274.384C347.424 282.799 337.486 293.127 324.014 305.367L406.172 305.37L434.996 355.289L246.165 355.282L217.342 305.363Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                    />
                                    <path
                                        d="M38.197 175.972L15.3385 175.971L-13.6505 125.765L72.1515 125.768L204.673 355.282L141.729 355.279L38.197 175.972Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                    />
                                </g>
                                <g className="translate-y-0 opacity-100 mix-blend-plus-darker transition-all delay-300 duration-750 starting:translate-y-4 starting:opacity-0">
                                    <path
                                        d="M230.951 281.792L231.282 281.793C238.128 274.907 248.453 265.823 262.256 254.539C275.617 243.256 285.666 234.267 292.402 227.573C299.027 220.688 303.554 213.421 305.983 205.771C308.412 198.12 307.253 190.183 302.504 181.959C297.203 172.778 289.749 165.415 280.142 159.868C270.645 154.13 260.596 151.26 249.995 151.26C239.615 151.26 232.823 154.033 229.621 159.579C226.309 164.934 227.413 172.393 232.935 181.956L168.335 181.954C159.058 165.888 155.082 151.543 156.407 138.92C157.953 126.298 164.247 116.544 175.289 109.659C186.442 102.583 201.294 99.045 219.846 99.0457C239.281 99.0464 258.551 102.585 277.655 109.663C296.649 116.549 313.986 126.303 329.667 138.927C345.349 151.551 357.827 165.895 367.104 181.961C375.718 196.88 379.528 209.981 378.535 221.265C377.762 232.549 374.063 242.399 367.438 250.814C361.033 259.229 351.095 269.557 337.624 281.796L419.782 281.8L448.605 331.719L259.774 331.712L230.951 281.792Z"
                                        fill="#F3BEC7"
                                    />
                                    <path
                                        d="M51.8063 152.402L28.9479 152.401L-0.0411453 102.195L85.7608 102.198L218.282 331.711L155.339 331.709L51.8063 152.402Z"
                                        fill="#F3BEC7"
                                    />
                                    <path
                                        d="M230.951 281.792L231.282 281.793C238.128 274.907 248.453 265.823 262.256 254.539C275.617 243.256 285.666 234.267 292.402 227.573C299.027 220.688 303.554 213.421 305.983 205.771C308.412 198.12 307.253 190.183 302.504 181.959C297.203 172.778 289.749 165.415 280.142 159.868C270.645 154.13 260.596 151.26 249.995 151.26C239.615 151.26 232.823 154.033 229.621 159.579C226.309 164.934 227.413 172.393 232.935 181.956L168.335 181.954C159.058 165.888 155.082 151.543 156.407 138.92C157.953 126.298 164.247 116.544 175.289 109.659C186.442 102.583 201.294 99.045 219.846 99.0457C239.281 99.0464 258.551 102.585 277.655 109.663C296.649 116.549 313.986 126.303 329.667 138.927C345.349 151.551 357.827 165.895 367.104 181.961C375.718 196.88 379.528 209.981 378.535 221.265C377.762 232.549 374.063 242.399 367.438 250.814C361.033 259.229 351.095 269.557 337.624 281.796L419.782 281.8L448.605 331.719L259.774 331.712L230.951 281.792Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                    />
                                    <path
                                        d="M51.8063 152.402L28.9479 152.401L-0.0411453 102.195L85.7608 102.198L218.282 331.711L155.339 331.709L51.8063 152.402Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                    />
                                </g>
                                <g className="translate-y-0 opacity-100 transition-all delay-300 duration-750 starting:translate-y-4 starting:opacity-0">
                                    <path
                                        d="M188.467 355.363L188.798 355.363C195.644 348.478 205.969 339.393 219.772 328.11C233.133 316.826 243.181 307.837 249.917 301.144C253.696 297.217 256.792 293.166 259.205 288.991C261.024 285.845 262.455 282.628 263.499 279.341C265.928 271.691 264.768 263.753 260.02 255.529C254.719 246.349 247.265 238.985 237.657 233.438C228.16 227.7 218.111 224.831 207.51 224.83C197.13 224.83 190.339 227.603 187.137 233.149C183.824 238.504 184.929 245.963 190.45 255.527L125.851 255.524C116.574 239.458 112.598 225.114 113.923 212.491C114.615 206.836 116.261 201.756 118.859 197.253C122.061 191.704 126.709 187.03 132.805 183.229C143.958 176.153 158.81 172.615 177.362 172.616C196.797 172.617 216.067 176.156 235.171 183.233C254.164 190.119 271.502 199.874 287.183 212.497C302.864 225.121 315.343 239.466 324.62 255.532C333.233 270.45 337.044 283.551 336.05 294.835C335.46 303.459 333.16 311.245 329.151 318.194C327.915 320.337 326.515 322.4 324.953 324.384C318.549 332.799 308.611 343.127 295.139 355.367L377.297 355.37L406.121 405.289L217.29 405.282L188.467 355.363Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M9.32197 225.972L-13.5365 225.971L-42.5255 175.765L43.2765 175.768L175.798 405.282L112.854 405.279L9.32197 225.972Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M345.247 111.915C329.566 99.2919 312.229 89.5371 293.235 82.6512L235.167 183.228C254.161 190.114 271.498 199.869 287.179 212.492L345.247 111.915Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M382.686 154.964C373.41 138.898 360.931 124.553 345.25 111.93L287.182 212.506C302.863 225.13 315.342 239.475 324.618 255.541L382.686 154.964Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M293.243 82.6472C274.139 75.57 254.869 72.031 235.434 72.0303L177.366 172.607C196.801 172.608 216.071 176.147 235.175 183.224L293.243 82.6472Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M394.118 194.257C395.112 182.973 391.301 169.872 382.688 154.953L324.619 255.53C333.233 270.448 337.044 283.55 336.05 294.834L394.118 194.257Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M235.432 72.0311C216.88 72.0304 202.027 75.5681 190.875 82.6442L132.806 183.221C143.959 176.145 158.812 172.607 177.363 172.608L235.432 72.0311Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M265.59 124.25C276.191 124.251 286.24 127.12 295.737 132.858L237.669 233.435C228.172 227.697 218.123 224.828 207.522 224.827L265.59 124.25Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M295.719 132.859C305.326 138.406 312.78 145.77 318.081 154.95L260.013 255.527C254.712 246.347 247.258 238.983 237.651 233.436L295.719 132.859Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M387.218 217.608C391.227 210.66 393.527 202.874 394.117 194.25L336.049 294.827C335.459 303.451 333.159 311.237 329.15 318.185L387.218 217.608Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M245.211 132.577C248.413 127.03 255.204 124.257 265.584 124.258L207.516 224.835C197.136 224.834 190.345 227.607 187.143 233.154L245.211 132.577Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M318.094 154.945C322.842 163.17 324.002 171.107 321.573 178.757L263.505 279.334C265.934 271.684 264.774 263.746 260.026 255.522L318.094 154.945Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M176.925 96.6737C180.127 91.1249 184.776 86.4503 190.871 82.6499L132.803 183.227C126.708 187.027 122.059 191.702 118.857 197.25L176.925 96.6737Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M387.226 217.606C385.989 219.749 384.59 221.813 383.028 223.797L324.96 324.373C326.522 322.39 327.921 320.326 329.157 318.183L387.226 217.606Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M317.269 188.408C319.087 185.262 320.519 182.045 321.562 178.758L263.494 279.335C262.451 282.622 261.019 285.839 259.201 288.985L317.269 188.408Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M245.208 132.573C241.895 137.928 243 145.387 248.522 154.95L190.454 255.527C184.932 245.964 183.827 238.505 187.14 233.15L245.208 132.573Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M176.93 96.6719C174.331 101.175 172.686 106.255 171.993 111.91L113.925 212.487C114.618 206.831 116.263 201.752 118.862 197.249L176.93 96.6719Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M317.266 188.413C314.853 192.589 311.757 196.64 307.978 200.566L249.91 301.143C253.689 297.216 256.785 293.166 259.198 288.99L317.266 188.413Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M464.198 304.708L435.375 254.789L377.307 355.366L406.13 405.285L464.198 304.708Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M353.209 254.787C366.68 242.548 376.618 232.22 383.023 223.805L324.955 324.382C318.55 332.797 308.612 343.124 295.141 355.364L353.209 254.787Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M435.37 254.787L353.212 254.784L295.144 355.361L377.302 355.364L435.37 254.787Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M183.921 154.947L248.521 154.95L190.453 255.527L125.853 255.524L183.921 154.947Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M171.992 111.914C170.668 124.537 174.643 138.881 183.92 154.947L125.852 255.524C116.575 239.458 112.599 225.114 113.924 212.491L171.992 111.914Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M307.987 200.562C301.251 207.256 291.203 216.244 277.842 227.528L219.774 328.105C233.135 316.821 243.183 307.832 249.919 301.139L307.987 200.562Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M15.5469 75.1797L44.5359 125.386L-13.5321 225.963L-42.5212 175.756L15.5469 75.1797Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M277.836 227.536C264.033 238.82 253.708 247.904 246.862 254.789L188.794 355.366C195.64 348.481 205.965 339.397 219.768 328.113L277.836 227.536Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M275.358 304.706L464.189 304.713L406.12 405.29L217.29 405.283L275.358 304.706Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M44.5279 125.39L67.3864 125.39L9.31834 225.967L-13.5401 225.966L44.5279 125.39Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M101.341 75.1911L233.863 304.705L175.795 405.282L43.2733 175.768L101.341 75.1911ZM15.5431 75.19L-42.525 175.767L43.277 175.77L101.345 75.1932L15.5431 75.19Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M246.866 254.784L246.534 254.784L188.466 355.361L188.798 355.361L246.866 254.784Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M246.539 254.781L275.362 304.701L217.294 405.277L188.471 355.358L246.539 254.781Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M67.3906 125.391L170.923 304.698L112.855 405.275L9.32257 225.967L67.3906 125.391Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M170.921 304.699L233.865 304.701L175.797 405.278L112.853 405.276L170.921 304.699Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                </g>
                                <g
                                    style={{ mixBlendMode: 'hard-light' }}
                                    className="translate-y-0 opacity-100 transition-all delay-300 duration-750 starting:translate-y-4 starting:opacity-0"
                                >
                                    <path
                                        d="M246.544 254.79L246.875 254.79C253.722 247.905 264.046 238.82 277.849 227.537C291.21 216.253 301.259 207.264 307.995 200.57C314.62 193.685 319.147 186.418 321.577 178.768C324.006 171.117 322.846 163.18 318.097 154.956C312.796 145.775 305.342 138.412 295.735 132.865C286.238 127.127 276.189 124.258 265.588 124.257C255.208 124.257 248.416 127.03 245.214 132.576C241.902 137.931 243.006 145.39 248.528 154.953L183.928 154.951C174.652 138.885 170.676 124.541 172 111.918C173.546 99.2946 179.84 89.5408 190.882 82.6559C202.035 75.5798 216.887 72.0421 235.439 72.0428C254.874 72.0435 274.144 75.5825 293.248 82.6598C312.242 89.5457 329.579 99.3005 345.261 111.924C360.942 124.548 373.421 138.892 382.697 154.958C391.311 169.877 395.121 182.978 394.128 194.262C393.355 205.546 389.656 215.396 383.031 223.811C376.627 232.226 366.688 242.554 353.217 254.794L435.375 254.797L464.198 304.716L275.367 304.709L246.544 254.79Z"
                                        fill="#F0ACB8"
                                    />
                                    <path
                                        d="M246.544 254.79L246.875 254.79C253.722 247.905 264.046 238.82 277.849 227.537C291.21 216.253 301.259 207.264 307.995 200.57C314.62 193.685 319.147 186.418 321.577 178.768C324.006 171.117 322.846 163.18 318.097 154.956C312.796 145.775 305.342 138.412 295.735 132.865C286.238 127.127 276.189 124.258 265.588 124.257C255.208 124.257 248.416 127.03 245.214 132.576C241.902 137.931 243.006 145.39 248.528 154.953L183.928 154.951C174.652 138.885 170.676 124.541 172 111.918C173.546 99.2946 179.84 89.5408 190.882 82.6559C202.035 75.5798 216.887 72.0421 235.439 72.0428C254.874 72.0435 274.144 75.5825 293.248 82.6598C312.242 89.5457 329.579 99.3005 345.261 111.924C360.942 124.548 373.421 138.892 382.697 154.958C391.311 169.877 395.121 182.978 394.128 194.262C393.355 205.546 389.656 215.396 383.031 223.811C376.627 232.226 366.688 242.554 353.217 254.794L435.375 254.797L464.198 304.716L275.367 304.709L246.544 254.79Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                        strokeLinejoin="round"
                                    />
                                </g>
                                <g
                                    style={{ mixBlendMode: 'hard-light' }}
                                    className="translate-y-0 opacity-100 transition-all delay-300 duration-750 starting:translate-y-4 starting:opacity-0"
                                >
                                    <path
                                        d="M67.41 125.402L44.5515 125.401L15.5625 75.1953L101.364 75.1985L233.886 304.712L170.942 304.71L67.41 125.402Z"
                                        fill="#F0ACB8"
                                    />
                                    <path
                                        d="M67.41 125.402L44.5515 125.401L15.5625 75.1953L101.364 75.1985L233.886 304.712L170.942 304.71L67.41 125.402Z"
                                        stroke="#1B1B18"
                                        strokeWidth={1}
                                    />
                                </g>
                            </svg>
                            <svg
                                className="relative -mt-[4.9rem] -ml-8 hidden w-[448px] max-w-none lg:-mt-[6.6rem] lg:ml-0 dark:block"
                                viewBox="0 0 440 376"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <g className="translate-y-0 opacity-100 transition-all delay-300 duration-750 starting:translate-y-4 starting:opacity-0">
                                    <path
                                        d="M188.263 355.73L188.595 355.73C195.441 348.845 205.766 339.761 219.569 328.477C232.93 317.193 242.978 308.205 249.714 301.511C256.34 294.626 260.867 287.358 263.296 279.708C265.725 272.058 264.565 264.121 259.816 255.896C254.516 246.716 247.062 239.352 237.454 233.805C227.957 228.067 217.908 225.198 207.307 225.198C196.927 225.197 190.136 227.97 186.934 233.516C183.621 238.872 184.726 246.331 190.247 255.894L125.647 255.891C116.371 239.825 112.395 225.481 113.72 212.858C115.265 200.235 121.559 190.481 132.602 183.596C143.754 176.52 158.607 172.982 177.159 172.983C196.594 172.984 215.863 176.523 234.968 183.6C253.961 190.486 271.299 200.241 286.98 212.864C302.661 225.488 315.14 239.833 324.416 255.899C333.03 270.817 336.841 283.918 335.847 295.203C335.075 306.487 331.376 316.336 324.75 324.751C318.346 333.167 308.408 343.494 294.936 355.734L377.094 355.737L405.917 405.656L217.087 405.649L188.263 355.73Z"
                                        fill="black"
                                    />
                                    <path
                                        d="M9.11884 226.339L-13.7396 226.338L-42.7286 176.132L43.0733 176.135L175.595 405.649L112.651 405.647L9.11884 226.339Z"
                                        fill="black"
                                    />
                                    <path
                                        d="M188.263 355.73L188.595 355.73C195.441 348.845 205.766 339.761 219.569 328.477C232.93 317.193 242.978 308.205 249.714 301.511C256.34 294.626 260.867 287.358 263.296 279.708C265.725 272.058 264.565 264.121 259.816 255.896C254.516 246.716 247.062 239.352 237.454 233.805C227.957 228.067 217.908 225.198 207.307 225.198C196.927 225.197 190.136 227.97 186.934 233.516C183.621 238.872 184.726 246.331 190.247 255.894L125.647 255.891C116.371 239.825 112.395 225.481 113.72 212.858C115.265 200.235 121.559 190.481 132.602 183.596C143.754 176.52 158.607 172.982 177.159 172.983C196.594 172.984 215.863 176.523 234.968 183.6C253.961 190.486 271.299 200.241 286.98 212.864C302.661 225.488 315.14 239.833 324.416 255.899C333.03 270.817 336.841 283.918 335.847 295.203C335.075 306.487 331.376 316.336 324.75 324.751C318.346 333.167 308.408 343.494 294.936 355.734L377.094 355.737L405.917 405.656L217.087 405.649L188.263 355.73Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                    />
                                    <path
                                        d="M9.11884 226.339L-13.7396 226.338L-42.7286 176.132L43.0733 176.135L175.595 405.649L112.651 405.647L9.11884 226.339Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                    />
                                    <path
                                        d="M204.592 327.449L204.923 327.449C211.769 320.564 222.094 311.479 235.897 300.196C249.258 288.912 259.306 279.923 266.042 273.23C272.668 266.345 277.195 259.077 279.624 251.427C282.053 243.777 280.893 235.839 276.145 227.615C270.844 218.435 263.39 211.071 253.782 205.524C244.285 199.786 234.236 196.917 223.635 196.916C213.255 196.916 206.464 199.689 203.262 205.235C199.949 210.59 201.054 218.049 206.575 227.612L141.975 227.61C132.699 211.544 128.723 197.2 130.048 184.577C131.593 171.954 137.887 162.2 148.93 155.315C160.083 148.239 174.935 144.701 193.487 144.702C212.922 144.703 232.192 148.242 251.296 155.319C270.289 162.205 287.627 171.96 303.308 184.583C318.989 197.207 331.468 211.552 340.745 227.618C349.358 242.536 353.169 255.637 352.175 266.921C351.403 278.205 347.704 288.055 341.078 296.47C334.674 304.885 324.736 315.213 311.264 327.453L393.422 327.456L422.246 377.375L233.415 377.368L204.592 327.449Z"
                                        fill="#391800"
                                    />
                                    <path
                                        d="M25.447 198.058L2.58852 198.057L-26.4005 147.851L59.4015 147.854L191.923 377.368L128.979 377.365L25.447 198.058Z"
                                        fill="#391800"
                                    />
                                    <path
                                        d="M204.592 327.449L204.923 327.449C211.769 320.564 222.094 311.479 235.897 300.196C249.258 288.912 259.306 279.923 266.042 273.23C272.668 266.345 277.195 259.077 279.624 251.427C282.053 243.777 280.893 235.839 276.145 227.615C270.844 218.435 263.39 211.071 253.782 205.524C244.285 199.786 234.236 196.917 223.635 196.916C213.255 196.916 206.464 199.689 203.262 205.235C199.949 210.59 201.054 218.049 206.575 227.612L141.975 227.61C132.699 211.544 128.723 197.2 130.048 184.577C131.593 171.954 137.887 162.2 148.93 155.315C160.083 148.239 174.935 144.701 193.487 144.702C212.922 144.703 232.192 148.242 251.296 155.319C270.289 162.205 287.627 171.96 303.308 184.583C318.989 197.207 331.468 211.552 340.745 227.618C349.358 242.536 353.169 255.637 352.175 266.921C351.403 278.205 347.704 288.055 341.078 296.47C334.674 304.885 324.736 315.213 311.264 327.453L393.422 327.456L422.246 377.375L233.415 377.368L204.592 327.449Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                    />
                                    <path
                                        d="M25.447 198.058L2.58852 198.057L-26.4005 147.851L59.4015 147.854L191.923 377.368L128.979 377.365L25.447 198.058Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                    />
                                </g>
                                <g
                                    className="translate-y-0 opacity-100 transition-all delay-300 duration-750 starting:translate-y-4 starting:opacity-0"
                                    style={{ mixBlendMode: 'hard-light' }}
                                >
                                    <path
                                        d="M217.342 305.363L217.673 305.363C224.519 298.478 234.844 289.393 248.647 278.11C262.008 266.826 272.056 257.837 278.792 251.144C285.418 244.259 289.945 236.991 292.374 229.341C294.803 221.691 293.643 213.753 288.895 205.529C283.594 196.349 276.14 188.985 266.532 183.438C257.035 177.7 246.986 174.831 236.385 174.83C226.005 174.83 219.214 177.603 216.012 183.149C212.699 188.504 213.804 195.963 219.325 205.527L154.725 205.524C145.449 189.458 141.473 175.114 142.798 162.491C144.343 149.868 150.637 140.114 161.68 133.229C172.833 126.153 187.685 122.615 206.237 122.616C225.672 122.617 244.942 126.156 264.046 133.233C283.039 140.119 300.377 149.874 316.058 162.497C331.739 175.121 344.218 189.466 353.495 205.532C362.108 220.45 365.919 233.551 364.925 244.835C364.153 256.12 360.454 265.969 353.828 274.384C347.424 282.799 337.486 293.127 324.014 305.367L406.172 305.37L434.996 355.289L246.165 355.282L217.342 305.363Z"
                                        fill="#733000"
                                    />
                                    <path
                                        d="M38.197 175.972L15.3385 175.971L-13.6505 125.765L72.1515 125.768L204.673 355.282L141.729 355.279L38.197 175.972Z"
                                        fill="#733000"
                                    />
                                    <path
                                        d="M217.342 305.363L217.673 305.363C224.519 298.478 234.844 289.393 248.647 278.11C262.008 266.826 272.056 257.837 278.792 251.144C285.418 244.259 289.945 236.991 292.374 229.341C294.803 221.691 293.643 213.753 288.895 205.529C283.594 196.349 276.14 188.985 266.532 183.438C257.035 177.7 246.986 174.831 236.385 174.83C226.005 174.83 219.214 177.603 216.012 183.149C212.699 188.504 213.804 195.963 219.325 205.527L154.725 205.524C145.449 189.458 141.473 175.114 142.798 162.491C144.343 149.868 150.637 140.114 161.68 133.229C172.833 126.153 187.685 122.615 206.237 122.616C225.672 122.617 244.942 126.156 264.046 133.233C283.039 140.119 300.377 149.874 316.058 162.497C331.739 175.121 344.218 189.466 353.495 205.532C362.108 220.45 365.919 233.551 364.925 244.835C364.153 256.12 360.454 265.969 353.828 274.384C347.424 282.799 337.486 293.127 324.014 305.367L406.172 305.37L434.996 355.289L246.165 355.282L217.342 305.363Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                    />
                                    <path
                                        d="M38.197 175.972L15.3385 175.971L-13.6505 125.765L72.1515 125.768L204.673 355.282L141.729 355.279L38.197 175.972Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                    />
                                </g>
                                <g className="translate-y-0 opacity-100 transition-all delay-300 duration-750 starting:translate-y-4 starting:opacity-0">
                                    <path
                                        d="M217.342 305.363L217.673 305.363C224.519 298.478 234.844 289.393 248.647 278.11C262.008 266.826 272.056 257.837 278.792 251.144C285.418 244.259 289.945 236.991 292.374 229.341C294.803 221.691 293.643 213.753 288.895 205.529C283.594 196.349 276.14 188.985 266.532 183.438C257.035 177.7 246.986 174.831 236.385 174.83C226.005 174.83 219.214 177.603 216.012 183.149C212.699 188.504 213.804 195.963 219.325 205.527L154.726 205.524C145.449 189.458 141.473 175.114 142.798 162.491C144.343 149.868 150.637 140.114 161.68 133.229C172.833 126.153 187.685 122.615 206.237 122.616C225.672 122.617 244.942 126.156 264.046 133.233C283.039 140.119 300.377 149.874 316.058 162.497C331.739 175.121 344.218 189.466 353.495 205.532C362.108 220.45 365.919 233.551 364.925 244.835C364.153 256.12 360.454 265.969 353.828 274.384C347.424 282.799 337.486 293.127 324.014 305.367L406.172 305.37L434.996 355.289L246.165 355.282L217.342 305.363Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                    />
                                    <path
                                        d="M38.197 175.972L15.3385 175.971L-13.6505 125.765L72.1515 125.768L204.673 355.282L141.729 355.279L38.197 175.972Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                    />
                                </g>
                                <g className="translate-y-0 opacity-100 transition-all delay-300 duration-750 starting:translate-y-4 starting:opacity-0">
                                    <path
                                        d="M188.467 355.363L188.798 355.363C195.644 348.478 205.969 339.393 219.772 328.11C233.133 316.826 243.181 307.837 249.917 301.144C253.696 297.217 256.792 293.166 259.205 288.991C261.024 285.845 262.455 282.628 263.499 279.341C265.928 271.691 264.768 263.753 260.02 255.529C254.719 246.349 247.265 238.985 237.657 233.438C228.16 227.7 218.111 224.831 207.51 224.83C197.13 224.83 190.339 227.603 187.137 233.149C183.824 238.504 184.929 245.963 190.45 255.527L125.851 255.524C116.574 239.458 112.598 225.114 113.923 212.491C114.615 206.836 116.261 201.756 118.859 197.253C122.061 191.704 126.709 187.03 132.805 183.229C143.958 176.153 158.81 172.615 177.362 172.616C196.797 172.617 216.067 176.156 235.171 183.233C254.164 190.119 271.502 199.874 287.183 212.497C302.864 225.121 315.343 239.466 324.62 255.532C333.233 270.45 337.044 283.551 336.05 294.835C335.46 303.459 333.16 311.245 329.151 318.194C327.915 320.337 326.515 322.4 324.953 324.384C318.549 332.799 308.611 343.127 295.139 355.367L377.297 355.37L406.121 405.289L217.29 405.282L188.467 355.363Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M9.32197 225.972L-13.5365 225.971L-42.5255 175.765L43.2765 175.768L175.798 405.282L112.854 405.279L9.32197 225.972Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M345.247 111.915C329.566 99.2919 312.229 89.5371 293.235 82.6512L235.167 183.228C254.161 190.114 271.498 199.869 287.179 212.492L345.247 111.915Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M382.686 154.964C373.41 138.898 360.931 124.553 345.25 111.93L287.182 212.506C302.863 225.13 315.342 239.475 324.618 255.541L382.686 154.964Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M293.243 82.6472C274.139 75.57 254.869 72.031 235.434 72.0303L177.366 172.607C196.801 172.608 216.071 176.147 235.175 183.224L293.243 82.6472Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M394.118 194.257C395.112 182.973 391.301 169.872 382.688 154.953L324.619 255.53C333.233 270.448 337.044 283.55 336.05 294.834L394.118 194.257Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M235.432 72.0311C216.88 72.0304 202.027 75.5681 190.875 82.6442L132.806 183.221C143.959 176.145 158.812 172.607 177.363 172.608L235.432 72.0311Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M265.59 124.25C276.191 124.251 286.24 127.12 295.737 132.858L237.669 233.435C228.172 227.697 218.123 224.828 207.522 224.827L265.59 124.25Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M295.719 132.859C305.326 138.406 312.78 145.77 318.081 154.95L260.013 255.527C254.712 246.347 247.258 238.983 237.651 233.436L295.719 132.859Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M387.218 217.608C391.227 210.66 393.527 202.874 394.117 194.25L336.049 294.827C335.459 303.451 333.159 311.237 329.15 318.185L387.218 217.608Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M245.211 132.577C248.413 127.03 255.204 124.257 265.584 124.258L207.516 224.835C197.136 224.834 190.345 227.607 187.143 233.154L245.211 132.577Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M318.094 154.945C322.842 163.17 324.002 171.107 321.573 178.757L263.505 279.334C265.934 271.684 264.774 263.746 260.026 255.522L318.094 154.945Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M176.925 96.6737C180.127 91.1249 184.776 86.4503 190.871 82.6499L132.803 183.227C126.708 187.027 122.059 191.702 118.857 197.25L176.925 96.6737Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M387.226 217.606C385.989 219.749 384.59 221.813 383.028 223.797L324.96 324.373C326.522 322.39 327.921 320.326 329.157 318.183L387.226 217.606Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M317.269 188.408C319.087 185.262 320.519 182.045 321.562 178.758L263.494 279.335C262.451 282.622 261.019 285.839 259.201 288.985L317.269 188.408Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M245.208 132.573C241.895 137.928 243 145.387 248.522 154.95L190.454 255.527C184.932 245.964 183.827 238.505 187.14 233.15L245.208 132.573Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M176.93 96.6719C174.331 101.175 172.686 106.255 171.993 111.91L113.925 212.487C114.618 206.831 116.263 201.752 118.862 197.249L176.93 96.6719Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M317.266 188.413C314.853 192.589 311.757 196.64 307.978 200.566L249.91 301.143C253.689 297.216 256.785 293.166 259.198 288.99L317.266 188.413Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M464.198 304.708L435.375 254.789L377.307 355.366L406.13 405.285L464.198 304.708Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M353.209 254.787C366.68 242.548 376.618 232.22 383.023 223.805L324.955 324.382C318.55 332.797 308.612 343.124 295.141 355.364L353.209 254.787Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M435.37 254.787L353.212 254.784L295.144 355.361L377.302 355.364L435.37 254.787Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M183.921 154.947L248.521 154.95L190.453 255.527L125.853 255.524L183.921 154.947Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M171.992 111.914C170.668 124.537 174.643 138.881 183.92 154.947L125.852 255.524C116.575 239.458 112.599 225.114 113.924 212.491L171.992 111.914Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M307.987 200.562C301.251 207.256 291.203 216.244 277.842 227.528L219.774 328.105C233.135 316.821 243.183 307.832 249.919 301.139L307.987 200.562Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M15.5469 75.1797L44.5359 125.386L-13.5321 225.963L-42.5212 175.756L15.5469 75.1797Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M277.836 227.536C264.033 238.82 253.708 247.904 246.862 254.789L188.794 355.366C195.64 348.481 205.965 339.397 219.768 328.113L277.836 227.536Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M275.358 304.706L464.189 304.713L406.12 405.29L217.29 405.283L275.358 304.706Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M44.5279 125.39L67.3864 125.39L9.31834 225.967L-13.5401 225.966L44.5279 125.39Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M101.341 75.1911L233.863 304.705L175.795 405.282L43.2733 175.768L101.341 75.1911ZM15.5431 75.19L-42.525 175.767L43.277 175.77L101.345 75.1932L15.5431 75.19Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M246.866 254.784L246.534 254.784L188.466 355.361L188.798 355.361L246.866 254.784Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M246.539 254.781L275.362 304.701L217.294 405.277L188.471 355.358L246.539 254.781Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M67.3906 125.391L170.923 304.698L112.855 405.275L9.32257 225.967L67.3906 125.391Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                    <path
                                        d="M170.921 304.699L233.865 304.701L175.797 405.278L112.853 405.276L170.921 304.699Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="bevel"
                                    />
                                </g>
                                <g
                                    className="translate-y-0 opacity-100 transition-all delay-300 duration-750 starting:translate-y-4 starting:opacity-0"
                                    style={{ mixBlendMode: 'hard-light' }}
                                >
                                    <path
                                        d="M246.544 254.79L246.875 254.79C253.722 247.905 264.046 238.82 277.849 227.537C291.21 216.253 301.259 207.264 307.995 200.57C314.62 193.685 319.147 186.418 321.577 178.768C324.006 171.117 322.846 163.18 318.097 154.956C312.796 145.775 305.342 138.412 295.735 132.865C286.238 127.127 276.189 124.258 265.588 124.257C255.208 124.257 248.416 127.03 245.214 132.576C241.902 137.931 243.006 145.39 248.528 154.953L183.928 154.951C174.652 138.885 170.676 124.541 172 111.918C173.546 99.2946 179.84 89.5408 190.882 82.6559C202.035 75.5798 216.887 72.0421 235.439 72.0428C254.874 72.0435 274.144 75.5825 293.248 82.6598C312.242 89.5457 329.579 99.3005 345.261 111.924C360.942 124.548 373.421 138.892 382.697 154.958C391.311 169.877 395.121 182.978 394.128 194.262C393.355 205.546 389.656 215.396 383.031 223.811C376.627 232.226 366.688 242.554 353.217 254.794L435.375 254.797L464.198 304.716L275.367 304.709L246.544 254.79Z"
                                        fill="#4B0600"
                                    />
                                    <path
                                        d="M246.544 254.79L246.875 254.79C253.722 247.905 264.046 238.82 277.849 227.537C291.21 216.253 301.259 207.264 307.995 200.57C314.62 193.685 319.147 186.418 321.577 178.768C324.006 171.117 322.846 163.18 318.097 154.956C312.796 145.775 305.342 138.412 295.735 132.865C286.238 127.127 276.189 124.258 265.588 124.257C255.208 124.257 248.416 127.03 245.214 132.576C241.902 137.931 243.006 145.39 248.528 154.953L183.928 154.951C174.652 138.885 170.676 124.541 172 111.918C173.546 99.2946 179.84 89.5408 190.882 82.6559C202.035 75.5798 216.887 72.0421 235.439 72.0428C254.874 72.0435 274.144 75.5825 293.248 82.6598C312.242 89.5457 329.579 99.3005 345.261 111.924C360.942 124.548 373.421 138.892 382.697 154.958C391.311 169.877 395.121 182.978 394.128 194.262C393.355 205.546 389.656 215.396 383.031 223.811C376.627 232.226 366.688 242.554 353.217 254.794L435.375 254.797L464.198 304.716L275.367 304.709L246.544 254.79Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                        strokeLinejoin="round"
                                    />
                                </g>
                                <g
                                    className="translate-y-0 opacity-100 transition-all delay-300 duration-750 starting:translate-y-4 starting:opacity-0"
                                    style={{ mixBlendMode: 'hard-light' }}
                                >
                                    <path
                                        d="M67.41 125.402L44.5515 125.401L15.5625 75.1953L101.364 75.1985L233.886 304.712L170.942 304.71L67.41 125.402Z"
                                        fill="#4B0600"
                                    />
                                    <path
                                        d="M67.41 125.402L44.5515 125.401L15.5625 75.1953L101.364 75.1985L233.886 304.712L170.942 304.71L67.41 125.402Z"
                                        stroke="#FF750F"
                                        strokeWidth={1}
                                    />
                                </g>
                            </svg>
                            <div className="absolute inset-0 rounded-t-lg shadow-[inset_0px_0px_0px_1px_rgba(26,26,0,0.16)] lg:rounded-t-none lg:rounded-r-lg dark:shadow-[inset_0px_0px_0px_1px_#fffaed2d]" />
                        </div>
                    </main>
                </div>
                <div className="hidden h-14.5 lg:block"></div>
            </div>

            {/* Project Details Modal */}
            {isProjectModalOpen && selectedProject && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in" onClick={() => setIsProjectModalOpen(false)}>
                    <div 
                        className="bg-white dark:bg-gray-900 w-full max-w-4xl max-h-[90vh] rounded-3xl overflow-hidden shadow-2xl animate-scale-in"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="relative h-64 sm:h-80 overflow-hidden">
                            <img 
                                src={selectedProject.imagen} 
                                alt={selectedProject.nombre}
                                className="w-full h-full object-cover"
                            />
                            <button 
                                onClick={() => setIsProjectModalOpen(false)}
                                className="absolute top-4 right-4 bg-black/20 hover:bg-black/40 backdrop-blur-md text-white p-2 rounded-full transition-colors"
                            >
                                <X className="w-6 h-6" /> 
                            </button>
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-8">
                                <div>
                                    <h3 className="text-3xl font-bold text-white mb-2">{selectedProject.nombre}</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedProject.tags.map((tag: string) => (
                                            <span key={tag} className="bg-[#01D0FF]/20 text-[#01D0FF] border border-[#01D0FF]/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="p-8 overflow-y-auto max-h-[calc(90vh-20rem)] sm:max-h-[calc(90vh-25rem)]">
                            <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Sobre el proyecto</h4>
                            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6 text-lg">
                                {selectedProject.descripcion}
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                                <div>
                                    <h5 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-4 border-b pb-2">Características Clave</h5>
                                    <ul className="space-y-3">
                                        <li className="flex items-start text-gray-600 dark:text-gray-400">
                                            <CheckCircle className="w-5 h-5 text-[#01D0FF] mr-3 flex-shrink-0 mt-0.5" />
                                            <span>Sincronización en tiempo real</span>
                                        </li>
                                        <li className="flex items-start text-gray-600 dark:text-gray-400">
                                            <CheckCircle className="w-5 h-5 text-[#01D0FF] mr-3 flex-shrink-0 mt-0.5" />
                                            <span>Interfaz de usuario intuitiva</span>
                                        </li>
                                        <li className="flex items-start text-gray-600 dark:text-gray-400">
                                            <CheckCircle className="w-5 h-5 text-[#01D0FF] mr-3 flex-shrink-0 mt-0.5" />
                                            <span>Arquitectura escalable</span>
                                        </li>
                                    </ul>
                                </div>
                                <div>
                                    <h5 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-4 border-b pb-2">Tecnologías</h5>
                                    <div className="flex flex-wrap gap-2">
                                        {['React', 'TypeScript', 'Tailwind CSS', 'Laravel', 'Vite'].map(tech => (
                                            <span key={tech} className="px-3 py-1.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-xs font-medium border border-gray-200 dark:border-gray-700">
                                                {tech}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-100 dark:border-gray-800">
                                <a 
                                    href={selectedProject.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-8 py-4 bg-[#01D0FF] hover:bg-[#01D0FF]/90 text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#01D0FF]/20 group"
                                >
                                    Visitar Proyecto <ExternalLink className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                </a>
                                <button 
                                    onClick={() => setIsProjectModalOpen(false)}
                                    className="px-8 py-4 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-2xl font-bold transition-all"
                                >
                                    Volver al Portafolio
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
