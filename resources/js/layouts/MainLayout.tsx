import { Link, router, usePage, Head } from '@inertiajs/react';
import { type ReactNode, useState, useEffect, useRef, useCallback } from 'react';
import { ArrowRight, Code, Cog, Database, Zap, Mail, Phone, MapPin, Github, Linkedin, ExternalLink, Sun, Moon, CheckCircle, Star, Home, ShoppingBag, Layers, Globe, Users, Plane, Thermometer, Compass, Quote, Glasses, Boxes, Anchor } from 'lucide-react';

interface MainLayoutProps {
    children?: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
    const { flash } = usePage().props as any;
    const [quizStep, setQuizStep] = useState(0);
    const [quizAnswers, setQuizAnswers] = useState({ industry: '', goal: '', urgency: '' });
    const [showRecommendation, setShowRecommendation] = useState(false);
    const [draggedSphere, setDraggedSphere] = useState<string | null>(null);
    const [spherePositions, setSpherePositions] = useState<Record<string, { x: number; y: number }>>({});
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; vx: number; vy: number; driftX?: number; driftY?: number }>>([]);
    const [isVisible, setIsVisible] = useState(false);
    const [typewriterText, setTypewriterText] = useState('');
    const [taglineIndex, setTaglineIndex] = useState(0);
    const [showTooltip, setShowTooltip] = useState<string | null>(null);
    const [spheresVisible, setSpheresVisible] = useState(false);
    const [showAchievementPanel, setShowAchievementPanel] = useState(false);
    const [showFloatingCTA, setShowFloatingCTA] = useState(false);
    const [showProgressBars, setShowProgressBars] = useState(false);
    const [showLiveStats, setShowLiveStats] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [countUpValues, setCountUpValues] = useState({ sales: 0, time: 0, satisfaction: 0 });
    const [darkMode, setDarkMode] = useState(false);
    const [contactForm, setContactForm] = useState({
        nombre: '',
        email: '',
        empresa: '',
        servicio: '',
        mensaje: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [selectedProject, setSelectedProject] = useState<any>(null);
    const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const heroRef = useRef<HTMLElement>(null);

    const taglines = [
        'Impulso tu negocio con tecnología eficiente y escalable.',
       
    ];

    // Mouse tracking removed - particles now move autonomously

    // Al llegar desde otra página con un ancla (/#contacto, /#portafolio, desde
    // un caso de éxito), ir a esa sección: el home se dibuja en el navegador y
    // el salto nativo del ancla ocurre antes de que la sección exista.
    useEffect(() => {
        const id = window.location.hash.slice(1);
        if (!id) return;
        const t = window.setTimeout(() => {
            const el = document.getElementById(id);
            if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 80, behavior: 'smooth' });
        }, 300);
        return () => window.clearTimeout(t);
    }, []);

    // Particle system
    useEffect(() => {
        const createParticles = () => {
            const newParticles = Array.from({ length: 50 }, (_, i) => ({
                id: i,
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                vx: (Math.random() - 0.5) * 0.8,
                vy: (Math.random() - 0.5) * 0.8,
                // Add some variation to make movement more interesting
                driftX: Math.sin(i * 0.1) * 0.02,
                driftY: Math.cos(i * 0.1) * 0.02
            }));
            setParticles(newParticles);
        };

        const updateParticles = () => {
            setParticles(prev => prev.map(particle => {
                let newX = particle.x + particle.vx + (particle.driftX || 0);
                let newY = particle.y + particle.vy + (particle.driftY || 0);

                // Boundary checks with bounce
                if (newX < 0 || newX > window.innerWidth) {
                    particle.vx *= -0.8; // Slight energy loss on bounce
                    newX = Math.max(0, Math.min(window.innerWidth, newX));
                }
                if (newY < 0 || newY > window.innerHeight) {
                    particle.vy *= -0.8; // Slight energy loss on bounce
                    newY = Math.max(0, Math.min(window.innerHeight, newY));
                }

                // Add subtle random drift to keep movement interesting
                particle.vx += (Math.random() - 0.5) * 0.01;
                particle.vy += (Math.random() - 0.5) * 0.01;

                // Limit velocity to prevent particles from moving too fast
                particle.vx = Math.max(-1, Math.min(1, particle.vx));
                particle.vy = Math.max(-1, Math.min(1, particle.vy));

                return {
                    ...particle,
                    x: newX,
                    y: newY
                };
            }));
        };

        createParticles();
        const interval = setInterval(updateParticles, 16); // ~60fps

        return () => clearInterval(interval);
    }, []); // Removed mousePosition dependency

    // Typewriter effect
    useEffect(() => {
        const fullText = 'Claudio Aguilera';
        let index = 0;
        const timer = setInterval(() => {
            if (index < fullText.length) {
                setTypewriterText(fullText.slice(0, index + 1));
                index++;
            } else {
                clearInterval(timer);
                setTimeout(() => {
                    setIsVisible(true);
                    // Start spheres animation after logo entrance (1s delay + 1.5s animation)
                    setTimeout(() => setSpheresVisible(true), 2500);
                // Show progress bars after spheres appear
                setTimeout(() => setShowProgressBars(true), 3000);
                // Show floating CTA after spheres appear
                setTimeout(() => setShowFloatingCTA(true), 4000);
                // Show live stats after CTA
                setTimeout(() => setShowLiveStats(true), 5000);
                }, 500);
            }
        }, 100);

        return () => clearInterval(timer);
    }, []);

    // Dynamic tagline rotation
    useEffect(() => {
        const interval = setInterval(() => {
            setTaglineIndex(prev => (prev + 1) % taglines.length);
        }, 4000);

        return () => clearInterval(interval);
    }, [taglines.length]);

    // Count-up animation for stats
    useEffect(() => {
        if (showProgressBars) {
            const duration = 2000; // 2 seconds
            const steps = 60; // 60 fps
            const increment = duration / steps;

            let currentStep = 0;
            const timer = setInterval(() => {
                currentStep++;
                const progress = currentStep / steps;

                // Easing function for smooth animation
                const easeOutQuart = 1 - Math.pow(1 - progress, 4);

                setCountUpValues({
                    sales: Math.floor(200 * easeOutQuart),
                    time: Math.floor(80 * easeOutQuart),
                    satisfaction: Math.floor(95 * easeOutQuart)
                });

                if (currentStep >= steps) {
                    clearInterval(timer);
                    // Ensure final values are exact
                    setCountUpValues({ sales: 200, time: 80, satisfaction: 95 });
                }
            }, increment);

            return () => clearInterval(timer);
        }
    }, [showProgressBars]);

    // Intersection observer for animations
    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-fade-in');
                }
            },
            { threshold: 0.1 }
        );

        if (heroRef.current) {
            observer.observe(heroRef.current);
        }

        return () => observer.disconnect();
    }, []);

    // Performance optimization: Reduce motion for users who prefer it
    useEffect(() => {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReducedMotion) {
            document.documentElement.style.setProperty('--animation-duration', '0s');
        }
    }, []);

    // Theme and mouse listeners
    useEffect(() => {
        // Check for saved theme preference or default to light theme
        const savedTheme = localStorage.getItem('theme');
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

        // Default to light theme unless explicitly set to dark
        if (savedTheme === 'dark') {
            setDarkMode(true);
            document.documentElement.classList.add('dark');
        } else {
            setDarkMode(false);
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }

        // Mouse tracking removed - particles move autonomously
    }, []);

    // Handle flash messages from backend
    useEffect(() => {
        if (flash?.success) {
            setSubmitMessage({ type: 'success', text: flash.success });
        }
        if (flash?.error) {
            setSubmitMessage({ type: 'error', text: flash.error });
        }
    }, [flash]);

    const toggleDarkMode = () => {
        const newDarkMode = !darkMode;
        setDarkMode(newDarkMode);
        localStorage.setItem('theme', newDarkMode ? 'dark' : 'light');
        document.documentElement.classList.toggle('dark', newDarkMode);
    };

    const handleQuizAnswer = (question: string, answer: string) => {
        setQuizAnswers(prev => ({ ...prev, [question]: answer }));
        if (quizStep < 2) {
            setQuizStep(prev => prev + 1);
        } else {
            setShowRecommendation(true);
        }
    };

    const getRecommendation = () => {
        const { industry, goal, urgency } = quizAnswers;
        if (goal === 'digitalizar') return 'Desarrollo Web Profesional';
        if (goal === 'automatizar') return 'Automatización de Procesos';
        if (goal === 'vender') return 'Tiendas E-commerce';
        if (goal === 'analizar') return 'Sistemas ERP/CRM a Medida';
        return 'Plataformas SaaS (LunaSuite)';
    };

    const scrollToContact = (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
        e.preventDefault();
        e.stopPropagation();
        const contactoElement = document.getElementById('contacto');
        if (contactoElement) {
            const offset = 80; // Offset para el header fijo
            const elementPosition = contactoElement.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;
            
            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    };

    const quoteService = (e: React.MouseEvent, serviceKey: string) => {
        e.preventDefault();
        setContactForm(prev => ({ ...prev, servicio: serviceKey }));
        
        const contactoElement = document.getElementById('contacto');
        if (contactoElement) {
            const offset = 80; // Offset para el header fijo
            const elementPosition = contactoElement.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;
            
            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    };

    const scrollToServicios = (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
        e.preventDefault();
        e.stopPropagation();
        const serviciosElement = document.getElementById('servicios');
        if (serviciosElement) {
            const offset = 80; // Offset para el header fijo
            const elementPosition = serviciosElement.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;
            
            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    };

    const scrollToHero = (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        e.stopPropagation();
        const heroElement = document.getElementById('hero');
        if (heroElement) {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        }
    };

    const scrollToSobreMi = (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        e.stopPropagation();
        const sobreMiElement = document.getElementById('sobre-mi');
        if (sobreMiElement) {
            const offset = 80; // Offset para el header fijo
            const elementPosition = sobreMiElement.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;
            
            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    };

    const scrollToPortafolio = (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        e.stopPropagation();
        const portafolioElement = document.getElementById('portafolio');
        if (portafolioElement) {
            const offset = 80; // Offset para el header fijo
            const elementPosition = portafolioElement.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;
            
            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    };

    const scrollToContactFromLink = (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        e.stopPropagation();
        const contactoElement = document.getElementById('contacto');
        if (contactoElement) {
            const offset = 80; // Offset para el header fijo
            const elementPosition = contactoElement.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;
            
            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    };

    const handleDragStart = (e: React.DragEvent, sphereId: string) => {
        setDraggedSphere(sphereId);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragEnd = () => {
        setDraggedSphere(null);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        if (draggedSphere && containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            setSpherePositions(prev => ({
                ...prev,
                [draggedSphere]: { x, y }
            }));
        }
    };

    const handleContactFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setContactForm(prev => ({
            ...prev,
            [name]: value
        }));
        // Limpiar mensaje de error/éxito cuando el usuario empiece a escribir
        if (submitMessage) {
            setSubmitMessage(null);
        }
    };

    const handleContactFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setSubmitMessage(null);

        router.post('/contact', contactForm, {
            preserveScroll: true,
            onSuccess: () => {
                setSubmitMessage({ type: 'success', text: '¡Mensaje enviado exitosamente! Te responderé pronto.' });
                setContactForm({
                    nombre: '',
                    email: '',
                    empresa: '',
                    servicio: '',
                    mensaje: ''
                });
                setIsSubmitting(false);
            },
            onError: (errors) => {
                setSubmitMessage({ 
                    type: 'error', 
                    text: errors.message || 'Hubo un error al enviar el mensaje. Por favor, intenta nuevamente.' 
                });
                setIsSubmitting(false);
            },
            onFinish: () => {
                setIsSubmitting(false);
            }
        });
    };

    return (
        <div className="dark min-h-screen bg-gray-50 dark:bg-gray-900">
            <Head>
                <title>Claudio Aguilera | Desarrollador Full-Stack & Experto en SaaS</title>
                <meta name="description" content="Desarrollador Full-Stack especializado en sistemas ERP/CRM, e-commerce y soluciones SaaS para PyMEs. Transforma tu negocio con tecnología eficiente y escalable." />
                <meta name="keywords" content="Claudio Aguilera, Desarrollador Full-Stack, ERP, CRM, SaaS, LunaSuite, Laravel, React, TypeScript, eCommerce, Chile, Desarrollo Web, Automatización" />
                <meta name="author" content="Claudio Aguilera" />
                
                {/* Open Graph / Facebook */}
                <meta property="og:type" content="website" />
                <meta property="og:url" content="https://www.claudioaguilera.cl/" />
                <meta property="og:title" content="Claudio Aguilera | Desarrollador Full-Stack & Experto en SaaS" />
                <meta property="og:description" content="Soluciones tecnológicas a medida para PyMEs: ERP, CRM y eCommerce de alto impacto." />
                <meta property="og:image" content="/claudioaguilera.jpg" />

                {/* Twitter */}
                <meta property="twitter:card" content="summary_large_image" />
                <meta property="twitter:url" content="https://www.claudioaguilera.cl/" />
                <meta property="twitter:title" content="Claudio Aguilera | Desarrollador Full-Stack & Experto en SaaS" />
                <meta property="twitter:description" content="Soluciones tecnológicas a medida para PyMEs: ERP, CRM y eCommerce de alto impacto." />
                <meta property="twitter:image" content="/claudioaguilera.jpg" />
            </Head>
            {/* Floating Navigation Pill */}
            <nav className="fixed top-4 left-0 right-0 z-50 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 transition-all duration-500">
                <div className="bg-[#050505]/70 backdrop-blur-2xl border border-white/10 rounded-[2rem] shadow-[0_8px_32px_rgba(0,0,0,0.5)] px-6 relative">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center">
                            <Link href="/" className="flex items-center">
                                <img
                                    src="/logoclaudioaguilera.png"
                                    alt="Claudio Aguilera Logo"
                                    className="h-10 w-auto object-contain hover:scale-105 transition-transform duration-300"
                                />
                            </Link>
                        </div>
                        <div className="hidden md:flex items-center space-x-8">
                            <a
                                href="#hero"
                                className="text-sm font-medium text-white/70 hover:text-[#01D0FF] hover:drop-shadow-[0_0_10px_rgba(1,208,255,0.5)] transition-all duration-300"
                            >
                                Inicio
                            </a>
                            <a
                                href="#sobre-mi"
                                className="text-sm font-medium text-white/70 hover:text-[#01D0FF] hover:drop-shadow-[0_0_10px_rgba(1,208,255,0.5)] transition-all duration-300"
                            >
                                Sobre mí
                            </a>
                            <a
                                href="#servicios"
                                onClick={(e) => {
                                    e.preventDefault();
                                    scrollToServicios(e as any);
                                }}
                                className="text-sm font-medium text-white/70 hover:text-[#01D0FF] hover:drop-shadow-[0_0_10px_rgba(1,208,255,0.5)] transition-all duration-300"
                            >
                                Servicios
                            </a>
                            <a
                                href="#portafolio"
                                className="text-sm font-medium text-white/70 hover:text-[#01D0FF] hover:drop-shadow-[0_0_10px_rgba(1,208,255,0.5)] transition-all duration-300"
                            >
                                Portafolio
                            </a>
                            <a
                                href="#contacto"
                                className="bg-gradient-to-r from-[#01D0FF] to-[#0085EE] text-white px-6 py-2.5 rounded-full text-sm font-bold shadow-[0_0_15px_rgba(1,208,255,0.3)] hover:shadow-[0_0_25px_rgba(1,208,255,0.5)] hover:scale-105 transition-all duration-300"
                            >
                                Contacto
                            </a>
                        </div>
                        {/* Mobile menu button */}
                        <div className="md:hidden flex items-center">
                            <button
                                type="button"
                                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                className="text-white/70 hover:text-[#01D0FF] focus:outline-none transition-colors p-2"
                                aria-label="Toggle menu"
                                aria-expanded={isMobileMenuOpen}
                            >
                                <svg className={`h-6 w-6 fill-current transition-transform duration-300 ${isMobileMenuOpen ? 'rotate-90 text-[#01D0FF]' : ''}`} viewBox="0 0 24 24">
                                    {isMobileMenuOpen ? (
                                        <path fillRule="evenodd" d="M18.278 16.864a1 1 0 0 1-1.414 1.414l-4.829-4.828-4.828 4.828a1 1 0 0 1-1.414-1.414l4.828-4.829-4.828-4.828a1 1 0 0 1 1.414-1.414l4.829 4.828 4.828-4.828a1 1 0 0 1 1.414 1.414l-4.828 4.829 4.828 4.828z"/>
                                    ) : (
                                        <path fillRule="evenodd" d="M4 5h16a1 1 0 0 1 0 2H4a1 1 0 1 1 0-2zm0 6h16a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2zm0 6h16a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2z"/>
                                    )}
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
                
                {/* Mobile menu - collapsible floating pill */}
                <div className={`md:hidden absolute top-full left-4 right-4 mt-2 rounded-[2rem] overflow-hidden transition-all duration-300 ease-in-out bg-[#050505]/80 backdrop-blur-2xl border border-white/10 shadow-[0_20px_40px_rgba(0,0,0,0.5)] ${isMobileMenuOpen ? 'max-h-96 opacity-100 border-opacity-100 visible' : 'max-h-0 opacity-0 border-opacity-0 invisible'}`}>
                    <div className="px-6 py-6 space-y-2 flex flex-col">
                        <a
                            href="#hero"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="block px-4 py-3 text-sm font-medium text-white/80 hover:text-[#01D0FF] hover:bg-white/5 rounded-xl transition-colors"
                        >
                            Inicio
                        </a>
                        <a
                            href="#sobre-mi"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="block px-4 py-3 text-sm font-medium text-white/80 hover:text-[#01D0FF] hover:bg-white/5 rounded-xl transition-colors"
                        >
                            Sobre mí
                        </a>
                        <a
                            href="#servicios"
                            onClick={(e) => {
                                e.preventDefault();
                                setIsMobileMenuOpen(false);
                                scrollToServicios(e as any);
                            }}
                            className="block px-4 py-3 text-sm font-medium text-white/80 hover:text-[#01D0FF] hover:bg-white/5 rounded-xl transition-colors"
                        >
                            Servicios
                        </a>
                        <a
                            href="#portafolio"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="block px-4 py-3 text-sm font-medium text-white/80 hover:text-[#01D0FF] hover:bg-white/5 rounded-xl transition-colors"
                        >
                            Portafolio
                        </a>
                        <a
                            href="#contacto"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="block px-4 py-3 text-sm font-bold text-center bg-gradient-to-r from-[#01D0FF] to-[#0085EE] text-white rounded-xl mt-4 shadow-[0_0_15px_rgba(1,208,255,0.3)] hover:shadow-[0_0_25px_rgba(1,208,255,0.5)] transition-all"
                        >
                            Contacto
                        </a>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="flex-1 pt-0">
                {/* Hero Section - Space Module */}
                <section id="hero" ref={heroRef} className="relative overflow-hidden bg-[#0a0a0a] text-white min-h-[80vh] flex items-center justify-center">
                    
                    {/* Abstract Premium Background Image */}
                    <div className="absolute inset-0">
                        <img 
                            src="/portfolio_dark_background_1787438020005.jpg" 
                            alt="Premium Technology Background" 
                            className="w-full h-full object-cover opacity-40"
                        />
                        {/* Overlay to ensure text readability */}
                        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/40 via-transparent to-[#0a0a0a]"></div>
                        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/80 via-transparent to-[#0a0a0a]/30"></div>
                    </div>

                    {/* Aurora effect on edges */}
                    <div className="aurora-effect opacity-50"></div>

                    {/* Stars effect */}
                    <div className="absolute inset-0">
                        <div className="stars-small"></div>
                        <div className="stars-medium"></div>
                        <div className="stars-large"></div>
                    </div>

                    {/* Nebula effect */}
                    <div className="absolute inset-0 opacity-10">
                        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#fca311]/5 rounded-full blur-3xl"></div>
                        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#14213d]/5 rounded-full blur-3xl"></div>
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#fca311]/3 rounded-full blur-2xl"></div>
                    </div>

                    {/* Particle system */}
                    <div className="absolute inset-0 pointer-events-none">
                        {particles.map(particle => (
                            <div
                                key={particle.id}
                                className="particle"
                                style={{
                                    left: particle.x,
                                    top: particle.y,
                                }}
                            />
                        ))}
                    </div>

                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
                        {/* Top Stats Row */}
                        <div className="flex justify-center items-start mb-8">
                            {/* Welcome Message - REMOVED */}
                        </div>

                        {/* Main Content Grid */}
                        <div className="grid lg:grid-cols-2 gap-8 items-center">
                            {/* Left Column - Text Content */}
                            <div className="lg:col-span-1 space-y-6">
                                <div>
                                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6 backdrop-blur-md shadow-xl animate-fade-in">
                                        <span className="text-xl">✨</span>
                                        <span className="text-sm font-medium text-gray-300 tracking-wide uppercase">Innovación & Diseño Elite</span>
                                    </div>
                                    <h1 className="text-4xl md:text-6xl font-extrabold mb-4 tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-[#E0F2FE] to-[#01D0FF] drop-shadow-sm">
                                        {typewriterText}<span className="animate-pulse text-[#01D0FF]">|</span>
                                    </h1>
                                    <h2 className="text-xl md:text-2xl font-light mb-6 text-[#01D0FF] opacity-0 animate-fade-in drop-shadow-sm" style={{ animationDelay: '1s' }}>
                                        Desarrollo Full-Stack para PyMEs
                                    </h2>
                                    <p className={`text-lg md:text-xl text-slate-300 font-light leading-relaxed transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`} style={{ minHeight: '1.25em', display: 'block' }}>
                                        {taglines[taglineIndex]}
                                    </p>
                                </div>

                                <div className={`flex flex-col sm:flex-row gap-4 mt-8 transition-all duration-1000 delay-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                                    <button
                                        type="button"
                                        onClick={scrollToServicios}
                                        className="ripple-effect inline-flex items-center justify-center px-8 py-4 bg-white text-black font-bold rounded-2xl hover:bg-[#01D0FF] hover:text-white transition-all duration-500 shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:shadow-[0_0_40px_rgba(1,208,255,0.6)] hover:-translate-y-1 group"
                                    >
                                        Ver Servicios
                                        <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={scrollToContact}
                                        className="ripple-effect inline-flex items-center justify-center px-8 py-4 border-2 border-white/20 text-white font-bold rounded-2xl hover:border-[#01D0FF] hover:bg-[#01D0FF]/10 backdrop-blur-md transition-all duration-500 shadow-lg hover:shadow-[0_0_20px_rgba(1,208,255,0.3)] hover:-translate-y-1"
                                    >
                                        Solicitar presupuesto
                                    </button>
                                </div>
                            </div>

                            {/* Center Column - Profile Image */}
                            <div className="lg:col-span-1 flex justify-center" ref={containerRef} onDragOver={handleDragOver} onDrop={handleDrop}>
                                <div className="relative">
                                <div className={`w-80 h-80 mx-auto bg-gradient-to-br from-white/20 to-white/5 rounded-full flex items-center justify-center backdrop-blur-sm transition-all duration-1000 delay-300 ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}>
                                    <img
                                        src="/claudioaguilera.jpg"
                                        alt="Claudio Aguilera - Desarrollador Full Stack"
                                        className="w-64 h-64 object-cover rounded-full border-4 border-white/20 shadow-2xl logo-entrance"
                                        style={{ animation: 'logo-entrance 1.5s ease-out 1s forwards' }}
                                    />
                                </div>

                                {/* Interactive orbiting technology spheres */}
                                <div className={`absolute inset-0 transition-opacity duration-1000 ${spheresVisible ? 'opacity-100' : 'opacity-0'}`}>
                                    {[
                                        { id: 'react', logo: '/tecnologias/react.webp', color: 'slate', animation: 'orbit-a 25s linear infinite', delay: 0 },
                                        { id: 'laravel', logo: '/tecnologias/Laravel_logo-700x508.webp', color: 'slate', animation: 'orbit-b 28s linear infinite', delay: 0.2 },
                                        { id: 'typescript', logo: '/tecnologias/typescript.webp', color: 'slate', animation: 'orbit-c 32s linear infinite', delay: 0.4 },
                                        { id: 'nodejs', logo: '/tecnologias/node.webp', color: 'white', animation: 'orbit-d 26s linear infinite', delay: 0.6 },
                                        { id: 'postgres', logo: '/tecnologias/postgresql.webp', color: 'slate', animation: 'orbit-e 30s linear infinite', delay: 0.8 },
                                        { id: 'php', logo: '/tecnologias/php.webp', color: 'slate', animation: 'orbit-f 35s linear infinite', delay: 1.0 },
                                        { id: 'python', logo: '/tecnologias/python.webp', color: 'slate', animation: 'orbit-g 38s linear infinite', delay: 1.2 },
                                        { id: 'digitalocean', logo: '/tecnologias/digitalocean.webp', color: 'slate', animation: 'orbit-h 22s linear infinite', delay: 1.4 }
                                    ].map((sphere) => {
                                        const position = spherePositions[sphere.id];
                                        const isDragged = draggedSphere === sphere.id;

                                        return (
                                            <div key={sphere.id}>
                                                {/* Trail effect */}
                                                <div
                                                    className={`absolute w-16 h-16 bg-${sphere.color}-500 rounded-full opacity-30 shadow-lg`}
                                                    style={{
                                                        top: '50%',
                                                        left: '50%',
                                                        marginTop: '-32px',
                                                        marginLeft: '-32px',
                                                        ...(position && { transform: `translate(${position.x}px, ${position.y}px)` }),
                                                        animation: position ? 'none' : `${sphere.animation}, trail 2s ease-out infinite`,
                                                        transformOrigin: '50% 50%',
                                                        animationDelay: spheresVisible ? `${sphere.delay}s, ${sphere.delay + 0.5}s` : '0s, 0s'
                                                    }}
                                                />

                                                <div
                                                    draggable
                                                    onDragStart={(e) => handleDragStart(e, sphere.id)}
                                                    onDragEnd={handleDragEnd}
                                                    onMouseEnter={() => {
                                                        setShowTooltip(sphere.id);
                                                        setShowAchievementPanel(true);
                                                    }}
                                                    onMouseLeave={() => {
                                                        setShowTooltip(null);
                                                        setShowAchievementPanel(false);
                                                    }}
                                                    className={`absolute w-16 h-16 bg-${sphere.color}-500 rounded-full opacity-80 shadow-lg draggable orbiting hover:scale-110 transition-transform duration-300 ${isDragged ? 'scale-110 z-10' : ''}`}
                                                    style={{
                                                        top: '50%',
                                                        left: '50%',
                                                        marginTop: '-32px',
                                                        marginLeft: '-32px',
                                                        ...(position && { transform: `translate(${position.x}px, ${position.y}px)` }),
                                                        animation: position ? 'none' : sphere.animation,
                                                        transformOrigin: '50% 50%',
                                                        animationDelay: spheresVisible ? `${sphere.delay}s` : '0s'
                                                    }}
                                                >
                                                    <div className={`w-full h-full bg-gradient-to-br from-${sphere.color}-400 to-${sphere.color}-600 rounded-full flex items-center justify-center shadow-inner overflow-hidden hover:shadow-2xl transition-shadow duration-300`}>
                                                        {sphere.logo.includes('.webp') || sphere.logo.includes('.png') || sphere.logo.includes('.jpg') ? (
                                                            <img
                                                                src={sphere.logo}
                                                                alt={`${sphere.id} logo`}
                                                                className="w-12 h-12 object-contain select-none"
                                                                draggable={false}
                                                            />
                                                        ) : (
                                                            <span className="text-white text-2xl select-none">{sphere.logo}</span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Tooltip */}
                                                {showTooltip === sphere.id && (
                                                    <div
                                                        className="tooltip"
                                                        style={{
                                                            left: position ? `${position.x + 32}px` : '50%',
                                                            top: position ? `${position.y + 32}px` : '50%',
                                                            transform: position ? 'translate(-50%, -100%)' : 'translate(-50%, -100%)'
                                                        }}
                                                    >
                                                        {sphere.id.charAt(0).toUpperCase() + sphere.id.slice(1)}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Decorative elements */}
                            </div>
                        </div>


                    </div>
                    </div>

                    {/* Scroll indicator */}
                    <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
                        <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center">
                            <div className="w-1 h-3 bg-white/50 rounded-full mt-2 animate-pulse"></div>
                        </div>
                    </div>
                </section>



                {/* Sobre mí Section - After Hero Section */}
                <section id="sobre-mi" className="py-20 bg-gradient-to-br from-[#000100] via-[#001122] to-[#000100] relative overflow-hidden">
                    {/* Background pattern for cards */}
                    <div className="absolute inset-0 opacity-5">
                        <div className="absolute inset-0" style={{
                            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(1, 208, 255, 0.3) 1px, transparent 0)`,
                            backgroundSize: '50px 50px'
                        }}></div>
                    </div>
                    {/* Dynamic background effects */}
                    <div className="absolute inset-0">
                        {/* Animated grid pattern */}
                        <div className="absolute inset-0 opacity-10">
                            <div className="absolute inset-0" style={{
                                backgroundImage: `radial-gradient(circle at 1px 1px, rgba(1, 208, 255, 0.3) 1px, transparent 0)`,
                                backgroundSize: '50px 50px'
                            }}></div>
                        </div>

                        {/* Floating geometric shapes */}
                        <div className="absolute top-20 left-20 w-32 h-32 border border-[#01D0FF]/20 rounded-full animate-spin" style={{ animationDuration: '20s' }}></div>
                        <div className="absolute bottom-32 right-16 w-24 h-24 border border-[#0085EE]/20 rotate-45 animate-pulse"></div>
                        <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-[#01D0FF]/10 rounded-lg animate-bounce" style={{ animationDuration: '3s' }}></div>

                        {/* Nebula effects */}
                        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-[#01D0FF]/5 to-transparent rounded-full blur-3xl"></div>
                        <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-[#0085EE]/5 to-transparent rounded-full blur-3xl"></div>
                    </div>

                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
                        <div className="mb-16">
                            <div className="max-w-3xl mx-auto text-center">
                                <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white via-[#E0F2FE] to-[#01D0FF]">
                                    Sobre mí
                                </h2>
                                <p className="text-lg text-[#E0F2FE]/80 max-w-2xl mx-auto leading-relaxed font-light text-center">
                                    Desarrollador especializado en soluciones tecnológicas.
                                    Entiendo los desafíos únicos de las empresas de todos los tamaños.
                                </p>
                            </div>
                        </div>

                        <div className="grid lg:grid-cols-3 gap-8 items-start">
                            {/* Left Column - Experience */}
                            <div className="space-y-6">
                                <div className="bg-[#111111]/80 backdrop-blur-md rounded-2xl p-6 shadow-[0_0_30px_rgba(0,0,0,0.5)] border border-white/10 hover:border-[#01D0FF]/40 hover:shadow-[0_0_30px_rgba(1,208,255,0.15)] transition-all duration-300 group">
                                    <div className="flex items-center mb-4">
                                        <div className="w-10 h-10 bg-gradient-to-r from-[#01D0FF] to-[#0085EE] rounded-lg flex items-center justify-center mr-3 shadow-lg group-hover:scale-110 transition-transform">
                                            <span className="text-white text-lg">🚀</span>
                                        </div>
                                        <h3 className="text-2xl font-bold text-white group-hover:text-[#01D0FF] transition-colors">
                                            Mi experiencia
                                        </h3>
                                    </div>
                                    <p className="text-gray-300 text-sm leading-relaxed mb-4 text-justify font-light">
                                        Con más de 10 años desarrollando soluciones tecnológicas, me especializo en entender
                                        las necesidades reales de mis clientes. Mi trayectoria profesional incluye haber trabajado en Mzzo.com,
                                        la <strong className="text-white">Vicerrectoría de Ciencias de la Información de la Universidad de Chile</strong>, <strong className="text-[#01D0FF]">KameERP</strong> y Safira Energia (Brasil).
                                    </p>
                                    <div className="bg-gradient-to-br from-[#01D0FF]/10 to-[#0085EE]/10 rounded-lg p-3 border border-[#01D0FF]/30">
                                        <div className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#01D0FF] to-[#0085EE] mb-1">10+</div>
                                        <div className="text-xs text-gray-400 font-medium">Años de experiencia</div>
                                    </div>
                                </div>

                                <div className="bg-[#111111]/80 backdrop-blur-md rounded-2xl p-6 shadow-[0_0_30px_rgba(0,0,0,0.5)] border border-white/10 hover:border-[#0085EE]/40 hover:shadow-[0_0_30px_rgba(0,133,238,0.15)] transition-all duration-300 group">
                                    <div className="flex items-center mb-4">
                                        <div className="w-10 h-10 bg-gradient-to-r from-[#0065E1] to-[#01D0FF] rounded-lg flex items-center justify-center mr-3 shadow-lg group-hover:scale-110 transition-transform">
                                            <span className="text-white text-lg">🎯</span>
                                        </div>
                                        <h3 className="text-2xl font-bold text-white group-hover:text-[#01D0FF] transition-colors">
                                            Mi enfoque
                                        </h3>
                                    </div>
                                    <p className="text-gray-300 text-sm leading-relaxed mb-4 text-justify font-light">
                                        Desarrollo soluciones que se adaptan a tu presupuesto,
                                        escalan con tu crecimiento y resuelven problemas concretos.
                                    </p>
                                    <div className="bg-gradient-to-br from-[#0065E1]/10 to-[#01D0FF]/10 rounded-lg p-3 border border-[#0065E1]/30">
                                        <div className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#0085EE] to-[#01D0FF] mb-1">30+</div>
                                        <div className="text-xs text-gray-400 font-medium">Clientes satisfechos</div>
                                    </div>
                                </div>
                            </div>

                            {/* Center Column - Philosophy & Values */}
                            <div className="space-y-6">
                                <div className="bg-gradient-to-r from-[#01D0FF] to-[#0085EE] rounded-2xl p-6 text-white shadow-xl">
                                    <div className="flex items-center mb-4">
                                        <span className="text-2xl mr-3">💡</span>
                                        <h3 className="text-2xl font-bold text-white">
                                            Mi filosofía
                                        </h3>
                                    </div>
                                    <p className="text-white text-sm leading-relaxed mb-4 text-justify">
                                        Creo en el poder de la tecnología para transformar negocios. Cada proyecto es una oportunidad
                                        para crear soluciones que no solo funcionen, sino que impulsen el crecimiento sostenible.
                                    </p>
                                    <div className="flex items-center text-xs text-white/80">
                                        <div className="w-1.5 h-1.5 bg-[#01D0FF] rounded-full mr-2"></div>
                                        Resultados medibles y ROI claro
                                    </div>
                                </div>

                                <div className="bg-[#111111]/80 backdrop-blur-md rounded-2xl p-6 shadow-[0_0_30px_rgba(0,0,0,0.5)] border border-white/10 group hover:border-[#01D0FF]/40 hover:shadow-[0_0_30px_rgba(1,208,255,0.15)] transition-all duration-300">
                                    <h4 className="text-lg font-bold text-white mb-4 flex items-center group-hover:text-[#01D0FF] transition-colors">
                                        <span className="text-xl mr-2">🎯</span>
                                        Valores que me guían
                                    </h4>
                                    <div className="space-y-3">
                                        {[
                                            { icon: '🤝', text: 'Transparencia total' },
                                            { icon: '⚡', text: 'Entregas rápidas' },
                                            { icon: '📈', text: 'Resultados medibles' },
                                            { icon: '🔄', text: 'Soporte continuo' }
                                        ].map((value, index) => (
                                            <div key={index} className="flex items-center text-sm">
                                                <span className="mr-3 text-lg">{value.icon}</span>
                                                <span className="text-gray-300 font-light">{value.text}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Right Column - Technologies */}
                            <div className="space-y-6">
                                <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/10 hover:shadow-2xl transition-all duration-300">
                                    <div className="flex items-center mb-4">
                                        <div className="w-10 h-10 bg-gradient-to-r from-[#0065E1] to-[#01D0FF] rounded-lg flex items-center justify-center mr-3 shadow-lg">
                                            <span className="text-white text-lg">⚡</span>
                                        </div>
                                        <h4 className="text-lg font-bold text-white">
                                            Tecnologías que domino
                                        </h4>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        {[
                                            { name: 'React', icon: '⚛️' },
                                            { name: 'Laravel', icon: '🎯' },
                                            { name: 'Node.js', icon: '🟢' },
                                            { name: 'TypeScript', icon: '🔷' },
                                            { name: 'Tailwind', icon: '🎨' },
                                            { name: 'PostgreSQL', icon: '🐘' },
                                            { name: 'AWS', icon: '☁️' },
                                            { name: 'Docker', icon: '🐳' }
                                        ].map((tech) => (
                                            <div key={tech.name} className="flex items-center p-2 rounded-lg hover:bg-[#01D0FF]/5 transition-colors group cursor-pointer">
                                                <span className="mr-2 text-lg group-hover:scale-110 transition-transform">{tech.icon}</span>
                                                <span className="text-xs font-medium text-white group-hover:text-[#01D0FF] transition-colors">{tech.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Skills Progress Bars */}
                                <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/10">
                                    <h4 className="text-sm font-bold text-white mb-4 flex items-center">
                                        <span className="text-lg mr-2">📈</span>
                                        Nivel de expertise
                                    </h4>
                                    <div className="space-y-3">
                                        {[
                                            { skill: 'Frontend', level: 95 },
                                            { skill: 'Backend', level: 95 },
                                            { skill: 'Arquitectura', level: 95 },
                                            { skill: 'DevOps', level: 95 }
                                        ].map((item) => (
                                            <div key={item.skill}>
                                                <div className="flex justify-between text-xs mb-1">
                                                    <span className="text-white font-medium">{item.skill}</span>
                                                    <span className="text-[#01D0FF] font-semibold">{item.level}%</span>
                                                </div>
                                                <div className="w-full bg-[#F3F4F6] rounded-full h-1.5">
                                                    <div
                                                        className="bg-gradient-to-r from-[#01D0FF] to-[#0085EE] h-1.5 rounded-full transition-all duration-1000 ease-out"
                                                        style={{ width: `${item.level}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Testimonios */}
                        <div className="mt-16">
                            <div className="text-center mb-12">
                                <h3 className="text-2xl font-bold text-white mb-4">
                                    Lo que dicen mis clientes
                                </h3>
                                <p className="text-[#E0F2FE] max-w-2xl mx-auto">
                                    Historias reales de transformación digital que he ayudado a crear
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {[
                                    {
                                        nombre: 'Javiera',
                                        empresa: 'Ascolor - Diseño Publicitario y Producción en Artes Gráficas',
                                        desde: '2023',
                                        imagen: '/tecnologias/personas/javiera.png',
                                        texto: 'Claudio transformó completamente nuestra gestión con LunaSuite. Antes de implementar el sistema, en As Color trabajábamos todo con planillas Excel y archivadores repletos de papeles. Teníamos que imprimir cada pedido con dobles copias, una para el taller y otra para el cliente; era un caos logístico.\n\nHoy, el cambio ha sido absoluto. Ahora tengo el control total y en tiempo real de cada pedido, órdenes de trabajo y despachos. Todo está automatizado, incluyendo las notificaciones directas por WhatsApp al cliente.',
                                        proyecto: 'LunaSuite',
                                        caso: 'lunasuite-ascolor',
                                        color: '#01D0FF'
                                    },
                                    {
                                        nombre: 'Emilio Araya',
                                        empresa: 'Malalca Loft - Lodge de Montaña',
                                        desde: '2024',
                                        iniciales: 'EA',
                                        texto: 'Claudio desarrolló una solución excepcional para Malalca Loft. La implementación del motor iCal y la sincronización con Airbnb y Booking han optimizado totalmente nuestra operación. Ahora gestionamos reservas sin errores de overbooking y con una automatización que antes parecía imposible. Un profesional técnico de primer nivel.',
                                        proyecto: 'Malalca Loft',
                                        caso: 'malalca-loft',
                                        color: '#FF4D4D'
                                    },
                                    {
                                        nombre: 'Juan Pablo',
                                        empresa: 'Gerente - Concanon y Ópticas Sabayaty',
                                        desde: '2026',
                                        iniciales: 'JP',
                                        texto: 'Claudio reemplazó los sistemas antiguos de la distribuidora y de las ópticas sin que dejáramos de operar. Hoy las ópticas compran en nuestro catálogo B2B, facturamos ante el SII desde el mismo sistema y la tienda tiene probador virtual y reserva de horas. Responde rápido y cada mejora que pedimos llega bien hecha.',
                                        proyecto: 'Concanon + Sabayaty',
                                        caso: 'concanon-opticas-sabayaty',
                                        color: '#a3e635'
                                    }
                                ].map((t, i) => (
                                    <div key={i} className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/10 hover:shadow-2xl transition-all duration-300 group flex flex-col h-full">
                                        <div className="flex items-start mb-4">
                                            <div className="relative">
                                                <div className="w-14 h-14 rounded-full overflow-hidden border-3 shadow-lg group-hover:scale-110 transition-transform flex items-center justify-center bg-gray-800" style={{ borderColor: t.color }}>
                                                    {t.imagen ? (
                                                        <img
                                                            src={t.imagen}
                                                            alt={t.nombre}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <span className="text-white font-bold text-lg">{t.iniciales}</span>
                                                    )}
                                                </div>
                                                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center" style={{ backgroundColor: t.color }}>
                                                    <span className="text-white text-[10px]">✓</span>
                                                </div>
                                            </div>
                                            <div className="ml-4 flex-1">
                                                <div className="flex items-center mb-1">
                                                    <h4 className="font-bold text-white text-lg">{t.nombre}</h4>
                                                    <div className="ml-2 flex text-yellow-400">
                                                        {'★★★★★'.split('').map((star, i) => (
                                                            <span key={i} className="text-sm">{star}</span>
                                                        ))}
                                                    </div>
                                                </div>
                                                <p className="text-xs text-[#E0F2FE] font-medium leading-tight">{t.empresa}</p>
                                                <div className="flex items-center mt-1">
                                                    <span className="text-[10px] font-semibold" style={{ color: t.color }}>Cliente desde {t.desde}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="relative flex-grow">
                                            <div className="text-4xl font-serif absolute -top-2 -left-2 opacity-20" style={{ color: t.color }}>"</div>
                                            <div className="text-[13px] text-[#E0F2FE] italic leading-relaxed pl-4 text-justify space-y-4">
                                                <p>{t.texto}</p>
                                            </div>
                                            <div className="text-4xl font-serif absolute -bottom-4 right-0 opacity-20" style={{ color: t.color }}>"</div>
                                        </div>

                                        <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                                            <div className="flex items-center text-[10px] text-[#E0F2FE]">
                                                <span className="mr-2">🏆</span>
                                                <span>Proyecto destacado: {t.proyecto}</span>
                                            </div>
                                            <Link href={`/casos/${t.caso}`} className="text-[10px] font-bold transition-colors hover:opacity-80" style={{ color: t.color }}>Ver caso completo →</Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                            {/* Call to Action */}
                            <div className="text-center mt-12">
                                <div className="bg-gradient-to-r from-[#01D0FF]/10 to-[#0085EE]/10 rounded-2xl p-6 border border-[#01D0FF]/20">
                                    <h4 className="text-lg font-bold text-white mb-2">¿Quieres ser el próximo caso de éxito?</h4>
                                    <p className="text-[#E0F2FE] mb-4 text-center">Únete a más de 30 empresas que han transformado su negocio con mis soluciones</p>
                                    <button
                                        type="button"
                                        onClick={scrollToContact}
                                        className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-[#01D0FF] to-[#0085EE] text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-300 group"
                                    >
                                        Comienza tu transformación
                                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                    </button>
                                </div>
                            </div>
                        </div>
                </section>

                {/* Servicios Section */}
                <section id="servicios" className="py-24 bg-white dark:bg-[#050505] relative overflow-hidden transition-colors duration-500">
                    {/* Background decorative elements */}
                    <div className="absolute inset-0 opacity-20 dark:opacity-30 pointer-events-none">
                        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#01D0FF]/30 dark:bg-[#01D0FF]/20 rounded-full blur-[120px]"></div>
                        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#0085EE]/30 dark:bg-[#0085EE]/20 rounded-full blur-[120px]"></div>
                    </div>

                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        <div className="text-center mb-20">
                            <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white via-[#E0F2FE] to-[#01D0FF]">
                                Servicios para tu Empresa
                            </h2>
                            <p className="text-lg text-[#E0F2FE]/80 max-w-2xl mx-auto leading-relaxed font-light text-center">
                                Soluciones tecnológicas premium adaptadas a las necesidades de tu empresa. Diseño excepcional, rendimiento superior.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 xl:gap-12 mb-20">
                            {/* Servicio 1 - ERP/CRM */}
                            <div className="group relative bg-white/70 dark:bg-[#0a0a0a]/60 backdrop-blur-2xl rounded-[2rem] p-10 border border-gray-200 dark:border-white/10 hover:border-[#01D0FF]/50 transition-all duration-500 hover:-translate-y-4 hover:shadow-[0_20px_40px_-15px_rgba(1,208,255,0.3)] dark:hover:shadow-[0_20px_40px_-15px_rgba(1,208,255,0.15)] overflow-hidden">
                                <div className="absolute -inset-px bg-gradient-to-br from-[#01D0FF]/20 to-[#0085EE]/20 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="w-16 h-16 bg-gradient-to-br from-[#01D0FF] to-[#0085EE] rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-500 group-hover:rotate-6">
                                            <span className="text-3xl text-white">📊</span>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[10px] text-gray-500 dark:text-gray-400 font-bold tracking-widest uppercase mb-1">Inversión</div>
                                            <div className="text-sm font-extrabold text-[#01D0FF]">A Medida</div>
                                        </div>
                                    </div>

                                    <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-[#01D0FF] transition-colors duration-300">
                                        Sistemas ERP y CRM
                                    </h3>
                                    <p className="text-base text-gray-300 mb-8 leading-relaxed font-light text-justify">
                                        Centraliza tu operativa. Gestiona clientes, automatiza procesos y toma decisiones basadas en datos reales.
                                    </p>

                                    <div className="space-y-4 mb-10">
                                        {[
                                            { icon: '📦', text: 'Inventarios en tiempo real' },
                                            { icon: '👥', text: 'Gestión avanzada de clientes' },
                                            { icon: '📈', text: 'Reportes y analítica visual' },
                                            { icon: '🔗', text: 'Integración multiplataforma' }
                                        ].map((feature, index) => (
                                            <div key={index} className="flex items-center">
                                                <div className="w-8 h-8 rounded-full bg-[#01D0FF]/10 dark:bg-[#01D0FF]/20 flex items-center justify-center mr-4 shrink-0 group-hover:bg-[#01D0FF]/20 transition-colors">
                                                    <span className="text-sm">{feature.icon}</span>
                                                </div>
                                                <span className="text-gray-700 dark:text-gray-300 font-medium text-sm">{feature.text}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="flex items-center justify-between pt-6 border-t border-gray-100 dark:border-white/10 mt-auto">
                                        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 font-medium">
                                            <span className="mr-2 text-base">⏱️</span>
                                            <span>2-4 semanas</span>
                                        </div>
                                        <button
                                            onClick={(e) => quoteService(e, 'erp')}
                                            className="inline-flex items-center justify-center px-5 py-2.5 bg-transparent text-[#01D0FF] border-2 border-[#01D0FF]/30 hover:border-[#01D0FF] rounded-xl text-sm font-bold hover:bg-[#01D0FF] hover:text-white transition-all duration-300 group/btn"
                                        >
                                            Cotizar <ArrowRight className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Servicio 2 - E-commerce */}
                            <div className="group relative bg-white/70 dark:bg-[#0a0a0a]/60 backdrop-blur-2xl rounded-[2rem] p-10 border border-gray-200 dark:border-white/10 hover:border-[#0065E1]/50 transition-all duration-500 hover:-translate-y-4 hover:shadow-[0_20px_40px_-15px_rgba(0,101,225,0.3)] dark:hover:shadow-[0_20px_40px_-15px_rgba(0,101,225,0.15)] overflow-hidden">
                                <div className="absolute -inset-px bg-gradient-to-br from-[#0065E1]/20 to-[#01D0FF]/20 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="w-16 h-16 bg-gradient-to-br from-[#0065E1] to-[#01D0FF] rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-500 group-hover:-rotate-6">
                                            <span className="text-3xl text-white">🛍️</span>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[10px] text-gray-500 dark:text-gray-400 font-bold tracking-widest uppercase mb-1">Inversión</div>
                                            <div className="text-sm font-extrabold text-[#0065E1]">A Medida</div>
                                        </div>
                                    </div>

                                    <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-[#0065E1] transition-colors duration-300">
                                        Tiendas E-commerce
                                    </h3>
                                    <p className="text-base text-gray-300 mb-8 leading-relaxed font-light text-justify">
                                        Eleva tus ventas al siguiente nivel con plataformas escalables, ultrarrápidas y optimizadas para conversión.
                                    </p>

                                    <div className="space-y-4 mb-10">
                                        {[
                                            { icon: '🛒', text: 'Catálogo de alto rendimiento' },
                                            { icon: '💳', text: 'Pasarelas de pago seguras' },
                                            { icon: '🚚', text: 'Logística integrada' },
                                            { icon: '⚙️', text: 'Panel de control intuitivo' }
                                        ].map((feature, index) => (
                                            <div key={index} className="flex items-center">
                                                <div className="w-8 h-8 rounded-full bg-[#0065E1]/10 dark:bg-[#0065E1]/20 flex items-center justify-center mr-4 shrink-0 group-hover:bg-[#0065E1]/20 transition-colors">
                                                    <span className="text-sm">{feature.icon}</span>
                                                </div>
                                                <span className="text-gray-700 dark:text-gray-300 font-medium text-sm">{feature.text}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="flex items-center justify-between pt-6 border-t border-gray-100 dark:border-white/10 mt-auto">
                                        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 font-medium">
                                            <span className="mr-2 text-base">⏱️</span>
                                            <span>3-6 semanas</span>
                                        </div>
                                        <button
                                            onClick={(e) => quoteService(e, 'ecommerce')}
                                            className="inline-flex items-center justify-center px-5 py-2.5 bg-transparent text-[#0065E1] border-2 border-[#0065E1]/30 hover:border-[#0065E1] rounded-xl text-sm font-bold hover:bg-[#0065E1] hover:text-white transition-all duration-300 group/btn"
                                        >
                                            Cotizar <ArrowRight className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Servicio 3 - Sitios Web */}
                            <div className="group relative bg-white/70 dark:bg-[#0a0a0a]/60 backdrop-blur-2xl rounded-[2rem] p-10 border border-gray-200 dark:border-white/10 hover:border-[#0085EE]/50 transition-all duration-500 hover:-translate-y-4 hover:shadow-[0_20px_40px_-15px_rgba(0,133,238,0.3)] dark:hover:shadow-[0_20px_40px_-15px_rgba(0,133,238,0.15)] overflow-hidden">
                                <div className="absolute -inset-px bg-gradient-to-br from-[#0085EE]/20 to-[#0065E1]/20 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="w-16 h-16 bg-gradient-to-br from-[#0085EE] to-[#0065E1] rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-500 group-hover:rotate-12">
                                            <span className="text-3xl text-white">🌐</span>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[10px] text-gray-500 dark:text-gray-400 font-bold tracking-widest uppercase mb-1">Inversión</div>
                                            <div className="text-sm font-extrabold text-[#0085EE]">A Medida</div>
                                        </div>
                                    </div>

                                    <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-[#0085EE] transition-colors duration-300">
                                        Sitios Web Corporativos
                                    </h3>
                                    <p className="text-base text-gray-300 mb-8 leading-relaxed font-light text-justify">
                                        Presencia digital premium. Diseños deslumbrantes y responsivos que posicionan tu marca en el mercado.
                                    </p>

                                    <div className="space-y-4 mb-10">
                                        {[
                                            { icon: '📱', text: 'Mobile-first & Ultra-responsive' },
                                            { icon: '🔍', text: 'Optimización SEO técnica' },
                                            { icon: '⚡', text: 'Velocidad de carga extrema' },
                                            { icon: '🎨', text: 'Diseño UX/UI inmersivo' }
                                        ].map((feature, index) => (
                                            <div key={index} className="flex items-center">
                                                <div className="w-8 h-8 rounded-full bg-[#0085EE]/10 dark:bg-[#0085EE]/20 flex items-center justify-center mr-4 shrink-0 group-hover:bg-[#0085EE]/20 transition-colors">
                                                    <span className="text-sm">{feature.icon}</span>
                                                </div>
                                                <span className="text-gray-700 dark:text-gray-300 font-medium text-sm">{feature.text}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="flex items-center justify-between pt-6 border-t border-gray-100 dark:border-white/10 mt-auto">
                                        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 font-medium">
                                            <span className="mr-2 text-base">⏱️</span>
                                            <span>1-3 semanas</span>
                                        </div>
                                        <button
                                            onClick={(e) => quoteService(e, 'web')}
                                            className="inline-flex items-center justify-center px-5 py-2.5 bg-transparent text-[#0085EE] border-2 border-[#0085EE]/30 hover:border-[#0085EE] rounded-xl text-sm font-bold hover:bg-[#0085EE] hover:text-white transition-all duration-300 group/btn"
                                        >
                                            Cotizar <ArrowRight className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Portafolio Section */}
                <section id="portafolio" className="py-24 bg-[#F8FAFC] dark:bg-[#0a0a0a] transition-colors duration-500">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-20">
                            <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white via-[#E0F2FE] to-[#01D0FF]">
                                Portafolio de Proyectos
                            </h2>
                            <p className="text-lg text-[#E0F2FE]/80 max-w-2xl mx-auto leading-relaxed font-light text-center">
                                Casos de éxito que demuestran cómo mis soluciones tecnológicas han impulsado el crecimiento de empresas como la tuya.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                            {[
                                {
                                    nombre: 'LunaSuite',
                                    descripcion: 'Ecosistema SaaS multi-tenant diseñado para la digitalización integral de PyMES. Gestiona CRM, ventas e inventarios con arquitectura escalable.',
                                    url: 'https://www.lunasuite.cl',
                                    casoSlug: 'lunasuite-ascolor',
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
                                    casoSlug: 'malalca-loft',
                                    imagen: '/tecnologias/portafolio/malalcaloft.jpg',
                                    tags: ['Hospitality', 'iCal', 'Reservas'],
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
                                    descripcion: 'Plataforma integral de alojamiento turístico: motor de reservas directas sin comisiones, sincronización bidireccional con Airbnb y Booking.com, pagos con Webpay y Mercado Pago, facturación electrónica SII, WhatsApp con Agente IA 24/7 y asistente gerencial.',
                                    url: 'https://www.xn--cabaasdecatillo-1qb.cl/',
                                    casoSlug: 'cabanas-de-catillo',
                                    imagen: '/tecnologias/portafolio/cabanasdecatillo.jpg',
                                    tags: ['Reservas', 'WhatsApp IA', 'Facturación SII'],
                                    icon: <Home className="w-5 h-5" />,
                                    color: '#10B981',
                                    lightColor: 'rgba(16, 185, 129, 0.1)',
                                    caracteristicas: [
                                        'Motor de reservas directas sin comisiones y portal privado por reserva',
                                        'Pagos con Webpay Plus, Mercado Pago, transferencia y abono del 50%',
                                        'Channel Manager iCal bidireccional cada 15 min con Airbnb y Booking.com',
                                        'WhatsApp Business + Agente IA 24/7 (audios, imágenes, PDF y campañas)',
                                        'Facturación electrónica SII integrada (boletas, facturas y notas de crédito)',
                                        'Recepción diaria, check-in/out automático, tarifas por temporada y extras',
                                        'Asistente Gerencial IA en tiempo real, dashboard financiero y gastos',
                                        'Correos automáticos, tarjeta digital NFC/QR, SEO administrable y 2FA'
                                    ]
                                },
                                {
                                    nombre: 'Ópticas Sabayaty',
                                    descripcion: 'Plataforma integral para ópticas con dos sucursales: tienda online con probador virtual, reserva de horas, fichas clínicas, ventas en sucursal con facturación electrónica, inventario y campañas por WhatsApp.',
                                    url: 'https://www.opticasabayaty.cl',
                                    casoSlug: 'concanon-opticas-sabayaty',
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
                                    casoSlug: 'concanon-opticas-sabayaty',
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
                                    descripcion: 'Completa plataforma e-commerce especializada en materiales eléctricos e iluminación. Cuenta con catálogo dinámico, carrito de compras avanzado y pasarela de pagos integrada para B2C y B2B.',
                                    url: 'https://www.arauelectricidad.cl',
                                    imagen: '/tecnologias/portafolio/arauelectricidad.jpg',
                                    tags: ['E-commerce', 'Retail', 'B2B'],
                                    icon: <ShoppingBag className="w-5 h-5" />,
                                    color: '#F59E0B',
                                    lightColor: 'rgba(245, 158, 11, 0.1)'
                                },
                                {
                                    nombre: 'Servicios Austral',
                                    descripcion: 'Sitio corporativo enfocado en la presentación de servicios integrales. Diseño adaptativo y optimizado para una navegación rápida y orientada a la conversión.',
                                    url: 'https://www.serviciosaustral.com',
                                    imagen: '/tecnologias/portafolio/serviciosaustral.jpg',
                                    tags: ['Servicios', 'Corporate', 'Web'],
                                    icon: <Cog className="w-5 h-5" />,
                                    color: '#EF4444',
                                    lightColor: 'rgba(239, 68, 68, 0.1)'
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
                                    nombre: 'Geotop',
                                    descripcion: 'Plataforma corporativa para servicios de topografía y geomensura. Presentación de servicios especializados con un diseño técnico y profesional.',
                                    url: 'https://www.geotop.cl',
                                    imagen: '/tecnologias/portafolio/geotop.jpg',
                                    tags: ['Topografía', 'Corporate', 'Servicios'],
                                    icon: <MapPin className="w-5 h-5" />,
                                    color: '#EAB308',
                                    lightColor: 'rgba(234, 179, 8, 0.1)'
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
                                    nombre: 'DNS Climatización',
                                    descripcion: 'Solución corporativa optimizada para conversión y SEO. Integra canales de soporte digital y catálogos técnicos industriales.',
                                    url: 'https://www.dnsservicios.cl',
                                    imagen: '/tecnologias/portafolio/dnsservicios.jpg',
                                    tags: ['SEO', 'Corporate', 'Climatización'],
                                    icon: <Thermometer className="w-5 h-5" />,
                                    color: '#6366F1',
                                    lightColor: 'rgba(99, 102, 241, 0.1)'
                                }
                            ].map((project, idx) => (
                                <div 
                                    key={idx}
                                    onClick={() => {
                                        setSelectedProject(project);
                                        setIsProjectModalOpen(true);
                                    }}
                                    className="group relative bg-white dark:bg-[#0A0A0A] border border-gray-100 dark:border-white/5 rounded-[2rem] shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer flex flex-col h-full transform hover:-translate-y-2 overflow-hidden"
                                >
                                    {/* Glow Effect behind the card that fades in */}
                                    <div 
                                        className="absolute inset-0 opacity-0 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity duration-700 blur-2xl"
                                        style={{ backgroundColor: project.color }}
                                    />

                                    {/* Image Container */}
                                    <div className="relative h-64 overflow-hidden rounded-t-[2rem]">
                                        <img 
                                            src={project.imagen} 
                                            alt={project.nombre}
                                            className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-110"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 via-transparent to-transparent opacity-50 group-hover:opacity-80 transition-opacity duration-500" />
                                        
                                        {/* Floating Icon overlapping image and content */}
                                        <div 
                                            className="absolute bottom-4 right-4 w-14 h-14 rounded-2xl flex items-center justify-center transform transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6 shadow-xl backdrop-blur-md border border-white/20"
                                            style={{ 
                                                backgroundColor: `${project.color}DD`,
                                                color: '#fff'
                                            }}
                                        >
                                            {project.icon}
                                        </div>
                                    </div>

                                    <div className="p-8 flex flex-col flex-grow relative z-10 bg-white dark:bg-[#0A0A0A] transition-colors duration-500 rounded-b-[2rem]">
                                        
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="font-bold text-2xl text-gray-900 dark:text-white transition-all duration-300">
                                                {project.nombre}
                                            </h3>
                                            
                                            <div className="w-8 h-8 rounded-full bg-gray-50 dark:bg-white/5 flex items-center justify-center transform -rotate-45 group-hover:rotate-0 group-hover:bg-gray-900 dark:group-hover:bg-white group-hover:text-white dark:group-hover:text-black transition-all duration-500">
                                                <ArrowRight className="w-4 h-4" />
                                            </div>
                                        </div>

                                        <p className="text-base text-gray-600 dark:text-gray-300 leading-relaxed mb-8 flex-grow line-clamp-3 font-light text-justify">
                                            {project.descripcion}
                                        </p>

                                        <div className="flex flex-wrap gap-2 mt-auto pt-6 border-t border-gray-100 dark:border-white/5">
                                            {project.tags.map((tag: any) => (
                                                <span 
                                                    key={tag} 
                                                    className="px-4 py-1.5 bg-gray-50 dark:bg-white/5 text-gray-600 dark:text-gray-300 rounded-full text-[11px] font-semibold tracking-wide border border-gray-100 dark:border-transparent group-hover:border-gray-200 dark:group-hover:border-white/10 transition-colors duration-300"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                        
                                        {/* Dynamic bottom accent line */}
                                        <div 
                                            className="absolute bottom-0 left-0 h-1 w-0 group-hover:w-full transition-all duration-700 ease-out"
                                            style={{ backgroundColor: project.color }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>



                <section className="py-24 bg-[#0a0a0a] relative overflow-hidden">
                    <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[500px] h-[500px] bg-[#01D0FF]/10 rounded-full blur-[120px] pointer-events-none"></div>
                    <div className="absolute top-1/4 right-0 w-[400px] h-[400px] bg-[#0085EE]/10 rounded-full blur-[100px] pointer-events-none"></div>
                    
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        {/* Proyecto destacado (Caso de Éxito) */}
                        <div className="mb-16">
                            <div className="bg-[#111111]/80 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden">
                                <div className="md:flex">
                                    <div className="md:w-1/2 bg-gradient-to-br from-[#000100] via-[#004A99] to-[#0085EE] p-10 text-white relative overflow-hidden min-h-[500px] flex flex-col justify-center">
                                        {/* Aurora effect on edges */}
                                        <div className="aurora-effect"></div>

                                        {/* Space background effect */}
                                        <div className="absolute inset-0 bg-gradient-to-br from-[#000100]/80 via-[#0065E1]/40 to-[#0085EE]/60"></div>

                                        {/* Stars effect */}
                                        <div className="absolute inset-0">
                                            <div className="stars-small"></div>
                                            <div className="stars-medium"></div>
                                            <div className="stars-large"></div>
                                        </div>

                                        {/* Nebula effect */}
                                        <div className="absolute inset-0 opacity-15">
                                            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#fca311]/8 rounded-full blur-3xl"></div>
                                            <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#14213d]/8 rounded-full blur-3xl"></div>
                                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#fca311]/5 rounded-full blur-2xl"></div>
                                        </div>

                                        {/* Floating geometric shapes */}
                                        <div className="absolute top-20 left-20 w-16 h-16 border border-[#01D0FF]/30 rounded-full animate-spin" style={{ animationDuration: '15s' }}></div>
                                        <div className="absolute bottom-20 right-16 w-12 h-12 border border-[#0085EE]/30 rotate-45 animate-pulse"></div>
                                        <div className="absolute top-1/2 left-1/4 w-8 h-8 bg-[#01D0FF]/20 rounded-lg animate-bounce" style={{ animationDuration: '2s' }}></div>

                                        {/* Particle system */}
                                        <div className="absolute inset-0 pointer-events-none">
                                            {particles.slice(0, 30).map(particle => (
                                                <div
                                                    key={`lunasuite-${particle.id}`}
                                                    className="particle"
                                                    style={{
                                                        left: particle.x % 300,
                                                        top: particle.y % 500,
                                                    }}
                                                />
                                            ))}
                                        </div>

                                        <div className="relative z-10">
                                            <div className="mb-6">
                                                <img
                                                    src="/tecnologias/portafolio/lunasuite2.jpg"
                                                    alt="LunaSuite"
                                                    className="w-full h-48 object-cover rounded-xl shadow-2xl mb-6"
                                                />
                                            </div>
                                            <h3 className="text-4xl font-bold mb-4 text-center">LunaSuite</h3>
                                            <p className="text-slate-200 mb-8 text-center text-lg">
                                                Sistema de Gestión Empresarial completo
                                            </p>
                                            <div className="space-y-4">
                                                <div className="flex items-center">
                                                    <div className="w-3 h-3 bg-[#01D0FF] rounded-full mr-4 shadow-lg shadow-[#01D0FF]/50"></div>
                                                    <span className="text-white font-medium">Gestión de clientes y pedidos</span>
                                                </div>
                                                <div className="flex items-center">
                                                    <div className="w-3 h-3 bg-[#01D0FF] rounded-full mr-4 shadow-lg shadow-[#01D0FF]/50"></div>
                                                    <span className="text-white font-medium">Control de inventario en tiempo real</span>
                                                </div>
                                                <div className="flex items-center">
                                                    <div className="w-3 h-3 bg-[#01D0FF] rounded-full mr-4 shadow-lg shadow-[#01D0FF]/50"></div>
                                                    <span className="text-white font-medium">Reportes y análisis automáticos</span>
                                                </div>
                                                <div className="flex items-center">
                                                    <div className="w-3 h-3 bg-[#01D0FF] rounded-full mr-4 shadow-lg shadow-[#01D0FF]/50"></div>
                                                    <span className="text-white font-medium">Facturación electrónica integrada</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="md:w-1/2 p-10 bg-[#0a0a0a]/50">
                                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#01D0FF]/10 border border-[#01D0FF]/20 mb-4">
                                            <span className="w-1.5 h-1.5 rounded-full bg-[#01D0FF] animate-pulse"></span>
                                            <span className="text-xs font-bold text-[#01D0FF] uppercase tracking-wider">Caso de Éxito Destacado</span>
                                        </div>
                                        <h4 className="text-3xl font-bold text-white mb-6">
                                            Transformación Digital Total
                                        </h4>
                                        <p className="text-gray-400 mb-8 text-justify leading-relaxed font-light">
                                            LunaSuite nació como solución a una necesidad real de Ascolor, empresa de diseño publicitario que necesitaba digitalizar sus procesos de gestión.
                                            A través de este desafío, desarrollé este ecosistema SaaS multi-tenant con arquitectura cloud,
                                            que actualmente automatiza la operación completa de la compañía.
                                        </p>
                                        <div className="grid grid-cols-2 gap-4 mb-8">
                                            <div className="bg-[#111]/80 rounded-2xl p-4 text-center border border-[#01D0FF]/20 hover:border-[#01D0FF]/50 hover:shadow-[0_0_20px_rgba(1,208,255,0.15)] transition-all duration-300 group backdrop-blur-sm">
                                                <div className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#01D0FF] to-[#0085EE] mb-2 group-hover:scale-105 transition-transform">80%</div>
                                                <div className="text-xs text-gray-400 font-medium">Reducción en tiempos de reporte</div>
                                            </div>
                                            <div className="bg-[#111]/80 rounded-2xl p-4 text-center border border-[#0085EE]/20 hover:border-[#0085EE]/50 hover:shadow-[0_0_20px_rgba(0,133,238,0.15)] transition-all duration-300 group backdrop-blur-sm">
                                                <div className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#0085EE] to-[#004A99] mb-2 group-hover:scale-105 transition-transform">100%</div>
                                                <div className="text-xs text-gray-400 font-medium">Trazabilidad de producción</div>
                                            </div>
                                        </div>
                                        <Link
                                            href="/casos/lunasuite-ascolor"
                                            className="inline-flex items-center gap-2 mb-8 px-6 py-3 rounded-xl font-semibold text-sm border transition-all duration-300 hover:scale-[1.02] group/ver"
                                            style={{ color: '#01D0FF', borderColor: '#01D0FF55', backgroundColor: 'rgba(1, 208, 255, 0.08)' }}
                                        >
                                            Ver caso completo
                                            <ArrowRight className="h-4 w-4 group-hover/ver:translate-x-1 transition-transform" />
                                        </Link>
                                        
                                        {/* Premium Testimonial Card */}
                                        <div className="bg-white/5 rounded-2xl shadow-2xl border border-white/10 p-6 relative overflow-hidden hover:border-white/20 transition-all duration-500 backdrop-blur-xl group">
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-[#01D0FF]/10 rounded-full blur-[40px] group-hover:bg-[#01D0FF]/20 transition-colors duration-500"></div>
                                            
                                            {/* Header with profile and company */}
                                            <div className="flex items-center justify-between mb-6 relative z-10">
                                                <div className="flex items-center">
                                                    <img
                                                        src="/tecnologias/personas/javiera.png"
                                                        alt="Javiera Fuentes - Ascolor"
                                                        className="w-14 h-14 rounded-full object-cover mr-4 border-2 border-[#01D0FF]/50 shadow-[0_0_15px_rgba(1,208,255,0.3)]"
                                                    />
                                                    <div>
                                                        <p className="font-bold text-white text-base">Javiera Fuentes</p>
                                                        <p className="text-xs text-gray-400">Ascolor - Diseño Publicitario</p>
                                                    </div>
                                                </div>
                                                <div className="hidden sm:flex items-center space-x-2">
                                                    <img
                                                        src="/tecnologias/ascolor.png"
                                                        alt="Ascolor Logo"
                                                        className="w-12 h-12 object-contain brightness-0 invert opacity-50"
                                                    />
                                                </div>
                                            </div>

                                            {/* Testimonial content */}
                                            <div className="text-gray-200 leading-relaxed mb-6 text-base text-justify space-y-4 relative z-10 font-serif italic border-l-4 border-[#01D0FF]/50 pl-4 py-2">
                                                <p>
                                                    "Claudio transformó completamente nuestra gestión con LunaSuite. Antes de implementar el sistema, en As Color trabajábamos todo con planillas Excel y archivadores repletos de papeles. Era un caos logístico."
                                                </p>
                                                <p>
                                                    "Hoy, el cambio ha sido absoluto. Tengo el control total y en tiempo real de cada pedido y despacho. Todo está automatizado, incluyendo las <span className="font-semibold text-white">notificaciones directas por WhatsApp</span> al cliente."
                                                </p>
                                            </div>

                                            {/* Star rating */}
                                            <div className="flex items-center pt-4 border-t border-white/10 relative z-10">
                                                <div className="flex text-yellow-400 gap-1">
                                                    {'★★★★★'.split('').map((star, i) => (
                                                        <span key={i} className="text-lg filter drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]">{star}</span>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Ascolor logo watermark */}
                                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-8 pointer-events-none">
                                                <img
                                                    src="/tecnologias/ascolor.png"
                                                    alt="Ascolor Logo Watermark"
                                                    className="w-20 h-20 object-contain transform rotate-12"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Segundo caso destacado: de los sistemas antiguos de Concanon y Ópticas Sabayaty a los nuevos */}
                        <div className="mb-16">
                            <div className="bg-[#111111]/80 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden">
                                <div className="md:flex md:flex-row-reverse">
                                    <div className="md:w-1/2 bg-gradient-to-br from-[#000100] via-[#1f3d0c] to-[#65A30D] p-10 text-white relative overflow-hidden min-h-[500px] flex flex-col justify-center">
                                        <div className="absolute inset-0 bg-gradient-to-br from-[#000100]/80 via-[#3f6212]/30 to-[#F59E0B]/30"></div>
                                        <div className="absolute top-16 right-16 w-16 h-16 border border-[#F59E0B]/30 rounded-full animate-spin" style={{ animationDuration: '18s' }}></div>
                                        <div className="absolute bottom-20 left-16 w-12 h-12 border border-[#a3e635]/30 rotate-45 animate-pulse"></div>

                                        <div className="relative z-10">
                                            <div className="grid grid-cols-2 gap-3 mb-6">
                                                <img
                                                    src="/tecnologias/portafolio/concanon.jpg"
                                                    alt="Concanon"
                                                    className="w-full h-36 object-cover rounded-xl shadow-2xl"
                                                />
                                                <img
                                                    src="/tecnologias/portafolio/opticasabayaty.jpg"
                                                    alt="Ópticas Sabayaty"
                                                    className="w-full h-36 object-cover rounded-xl shadow-2xl"
                                                />
                                            </div>
                                            <h3 className="text-4xl font-bold mb-4 text-center">Concanon + Ópticas Sabayaty</h3>
                                            <p className="text-slate-200 mb-8 text-center text-lg">
                                                Dos sistemas antiguos reemplazados sin detener la operación
                                            </p>
                                            <div className="space-y-4">
                                                {[
                                                    'Catálogo B2B para que las ópticas compren en línea',
                                                    'Facturación electrónica ante el SII, también en lote',
                                                    'Tienda online con probador virtual y reserva de horas',
                                                    'Ventas en sucursal, recetas, inventario y bodegas',
                                                    'Campañas por WhatsApp e imágenes de producto con IA',
                                                ].map((item) => (
                                                    <div key={item} className="flex items-center">
                                                        <div className="w-3 h-3 bg-[#a3e635] rounded-full mr-4 shadow-lg shadow-[#a3e635]/50 flex-shrink-0"></div>
                                                        <span className="text-white font-medium">{item}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="md:w-1/2 p-10 bg-[#0a0a0a]/50">
                                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#a3e635]/10 border border-[#a3e635]/20 mb-4">
                                            <span className="w-1.5 h-1.5 rounded-full bg-[#a3e635] animate-pulse"></span>
                                            <span className="text-xs font-bold text-[#a3e635] uppercase tracking-wider">Caso de Éxito Destacado</span>
                                        </div>
                                        <h4 className="text-3xl font-bold text-white mb-6">
                                            Modernización sin pausa
                                        </h4>
                                        <p className="text-gray-400 mb-4 text-justify leading-relaxed font-light">
                                            Concanon, importadora y distribuidora mayorista de marcos ópticos, y Ópticas Sabayaty, su cadena de ópticas,
                                            trabajaban con sistemas antiguos que ya no daban abasto: un ERP heredado para la distribuidora y una
                                            tienda con panel obsoleto para las ópticas.
                                        </p>
                                        <p className="text-gray-400 mb-8 text-justify leading-relaxed font-light">
                                            Desarrollé plataformas nuevas que conviven con los sistemas anteriores sobre los mismos
                                            datos. Así la migración se hizo por etapas, módulo a módulo, mientras la empresa seguía vendiendo,
                                            facturando y atendiendo.
                                        </p>
                                        <div className="grid grid-cols-2 gap-4 mb-8">
                                            <div className="bg-[#111]/80 rounded-2xl p-4 text-center border border-[#a3e635]/20 hover:border-[#a3e635]/50 transition-all duration-300 group backdrop-blur-sm">
                                                <div className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#a3e635] to-[#65A30D] mb-2 group-hover:scale-105 transition-transform">2 en 1</div>
                                                <div className="text-xs text-gray-400 font-medium">Distribuidora y ópticas conectadas en tiempo real</div>
                                            </div>
                                            <div className="bg-[#111]/80 rounded-2xl p-4 text-center border border-[#F59E0B]/20 hover:border-[#F59E0B]/50 transition-all duration-300 group backdrop-blur-sm">
                                                <div className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#F59E0B] to-[#EAB308] mb-2 group-hover:scale-105 transition-transform">+7.000</div>
                                                <div className="text-xs text-gray-400 font-medium">Productos migrados sin perder historial</div>
                                            </div>
                                        </div>
                                        <Link
                                            href="/casos/concanon-opticas-sabayaty"
                                            className="inline-flex items-center gap-2 mb-8 px-6 py-3 rounded-xl font-semibold text-sm border transition-all duration-300 hover:scale-[1.02] group/ver"
                                            style={{ color: '#a3e635', borderColor: '#a3e63555', backgroundColor: 'rgba(163, 230, 53, 0.08)' }}
                                        >
                                            Ver caso completo
                                            <ArrowRight className="h-4 w-4 group-hover/ver:translate-x-1 transition-transform" />
                                        </Link>

                                        <div className="bg-white/5 rounded-2xl shadow-2xl border border-white/10 p-6 relative overflow-hidden hover:border-white/20 transition-all duration-500 backdrop-blur-xl group">
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-[#a3e635]/10 rounded-full blur-[40px] group-hover:bg-[#a3e635]/20 transition-colors duration-500"></div>
                                            <div className="flex items-center mb-6 relative z-10">
                                                <div className="w-14 h-14 rounded-full mr-4 border-2 border-[#a3e635]/50 bg-gray-800 flex items-center justify-center text-white font-bold text-lg shadow-[0_0_15px_rgba(163,230,53,0.3)]">JP</div>
                                                <div>
                                                    <p className="font-bold text-white text-base">Juan Pablo</p>
                                                    <p className="text-xs text-gray-400">Gerente · Concanon y Ópticas Sabayaty</p>
                                                </div>
                                            </div>
                                            <div className="text-gray-200 leading-relaxed mb-6 text-base text-justify space-y-4 relative z-10 font-serif italic border-l-4 border-[#a3e635]/50 pl-4 py-2">
                                                <p>
                                                    "Teníamos dos sistemas antiguos, uno para la distribuidora y otro para las ópticas, que ya no daban para más. Claudio los reemplazó por plataformas nuevas sin que tuviéramos que detener la operación."
                                                </p>
                                                <p>
                                                    "Hoy las ópticas nos compran en un <span className="font-semibold text-white">catálogo B2B</span>, facturamos ante el SII desde el mismo sistema y la tienda tiene probador virtual. Lo que más valoro es la respuesta: cada ajuste que pedimos llega rápido y bien hecho."
                                                </p>
                                            </div>
                                            <div className="flex items-center pt-4 border-t border-white/10 relative z-10">
                                                <div className="flex text-yellow-400 gap-1">
                                                    {'★★★★★'.split('').map((star, i) => (
                                                        <span key={i} className="text-lg filter drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]">{star}</span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Tercer caso destacado: Cabañas de Catillo */}
                        <div className="mb-16">
                            <div className="bg-[#111111]/80 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden">
                                <div className="md:flex">
                                    <div className="md:w-1/2 bg-gradient-to-br from-[#000100] via-[#064e3b] to-[#10B981] p-10 text-white relative overflow-hidden min-h-[500px] flex flex-col justify-center">
                                        <div className="absolute inset-0 bg-gradient-to-br from-[#000100]/80 via-[#047857]/30 to-[#10B981]/30"></div>
                                        <div className="absolute top-16 left-16 w-16 h-16 border border-[#34d399]/30 rounded-full animate-spin" style={{ animationDuration: '18s' }}></div>
                                        <div className="absolute bottom-20 right-16 w-12 h-12 border border-[#10B981]/40 rotate-45 animate-pulse"></div>

                                        <div className="relative z-10">
                                            <div className="mb-6">
                                                <img
                                                    src="/tecnologias/portafolio/cabanasdecatillo.jpg"
                                                    alt="Cabañas de Catillo"
                                                    className="w-full h-48 object-cover rounded-xl shadow-2xl mb-6"
                                                />
                                            </div>
                                            <h3 className="text-4xl font-bold mb-4 text-center">Cabañas de Catillo</h3>
                                            <p className="text-slate-200 mb-8 text-center text-lg">
                                                Reservas directas, Channel Manager, SII y Agente IA 24/7
                                            </p>
                                            <div className="space-y-4">
                                                {[
                                                    'Motor de reservas directas sin comisiones con abono del 50%',
                                                    'Pagos online con Webpay Plus, Mercado Pago y transferencia',
                                                    'Sincronización iCal bidireccional cada 15 min con Airbnb y Booking',
                                                    'WhatsApp Business con Agente IA 24/7, campañas y envío de accesos',
                                                    'Facturación electrónica SII, recepción diaria y asistente gerencial IA',
                                                ].map((item) => (
                                                    <div key={item} className="flex items-center">
                                                        <div className="w-3 h-3 bg-[#34d399] rounded-full mr-4 shadow-lg shadow-[#34d399]/50 flex-shrink-0"></div>
                                                        <span className="text-white font-medium">{item}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="md:w-1/2 p-10 bg-[#0a0a0a]/50 flex flex-col justify-center">
                                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#10B981]/10 border border-[#10B981]/20 mb-4 w-fit">
                                            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse"></span>
                                            <span className="text-xs font-bold text-[#10B981] uppercase tracking-wider">Caso de Éxito Destacado</span>
                                        </div>
                                        <h4 className="text-3xl font-bold text-white mb-6">
                                            Operación Hotelera Automatizada de Punta a Punta
                                        </h4>
                                        <p className="text-gray-400 mb-4 text-justify leading-relaxed font-light">
                                            Cabañas de Catillo necesitaba centralizar su operación turística para captar reservas directas sin pagar comisiones, evitar sobreventas entre canales y automatizar la atención al cliente fuera de horario.
                                        </p>
                                        <p className="text-gray-400 mb-8 text-justify leading-relaxed font-light">
                                            Construí una plataforma completa que une buscador de disponibilidad en tiempo real, cobros online, sincronización automática con Airbnb y Booking.com, facturación ante el SII, un Agente IA en WhatsApp que cotiza con disponibilidad real y un asistente gerencial para consultar finanzas al instante.
                                        </p>
                                        <div className="grid grid-cols-2 gap-4 mb-8">
                                            <div className="bg-[#111]/80 rounded-2xl p-4 text-center border border-[#10B981]/20 hover:border-[#10B981]/50 transition-all duration-300 group backdrop-blur-sm">
                                                <div className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#34d399] to-[#10B981] mb-2 group-hover:scale-105 transition-transform">0%</div>
                                                <div className="text-xs text-gray-400 font-medium">Comisión en reservas directas por la web</div>
                                            </div>
                                            <div className="bg-[#111]/80 rounded-2xl p-4 text-center border border-[#34d399]/20 hover:border-[#34d399]/50 transition-all duration-300 group backdrop-blur-sm">
                                                <div className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#34d399] to-[#059669] mb-2 group-hover:scale-105 transition-transform">24/7</div>
                                                <div className="text-xs text-gray-400 font-medium">Atención y cotización automática con IA</div>
                                            </div>
                                        </div>
                                        <Link
                                            href="/casos/cabanas-de-catillo"
                                            className="inline-flex items-center gap-2 w-fit px-6 py-3 rounded-xl font-semibold text-sm border transition-all duration-300 hover:scale-[1.02] group/ver"
                                            style={{ color: '#34d399', borderColor: '#10B98155', backgroundColor: 'rgba(16, 185, 129, 0.08)' }}
                                        >
                                            Ver caso completo
                                            <ArrowRight className="h-4 w-4 group-hover/ver:translate-x-1 transition-transform" />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </section>

                {/* Contacto Section - Ultimate Experience */}
                <section id="contacto" className="py-20 bg-gradient-to-br from-[#000100] via-[#001122] to-[#000100] relative overflow-hidden">
                    {/* Dynamic background effects */}
                    <div className="absolute inset-0">
                        {/* Animated grid pattern */}
                        <div className="absolute inset-0 opacity-10">
                            <div className="absolute inset-0" style={{
                                backgroundImage: `radial-gradient(circle at 1px 1px, rgba(1, 208, 255, 0.3) 1px, transparent 0)`,
                                backgroundSize: '50px 50px'
                            }}></div>
                        </div>

                        {/* Floating geometric shapes */}
                        <div className="absolute top-20 left-20 w-32 h-32 border border-[#01D0FF]/20 rounded-full animate-spin" style={{ animationDuration: '20s' }}></div>
                        <div className="absolute bottom-32 right-16 w-24 h-24 border border-[#0085EE]/20 rotate-45 animate-pulse"></div>
                        <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-[#01D0FF]/10 rounded-lg animate-bounce" style={{ animationDuration: '3s' }}></div>

                        {/* Nebula effects */}
                        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-[#01D0FF]/5 to-transparent rounded-full blur-3xl"></div>
                        <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-[#0085EE]/5 to-transparent rounded-full blur-3xl"></div>
                    </div>

                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
                        
                        {/* Interactive Contact Experience */}
                        <div className="grid lg:grid-cols-2 gap-16 items-start">
                            {/* Left Column - Contact Info & Benefits */}
                            <div className="space-y-8">
                                {/* Why work with me */}
                                <div className="bg-gradient-to-r from-[#01D0FF]/10 to-[#0085EE]/10 backdrop-blur-sm rounded-2xl p-8 border border-[#01D0FF]/20">
                                    <h4 className="text-xl font-bold text-white mb-6 flex items-center">
                                        <span className="text-2xl mr-3">✨</span>
                                        ¿Por qué trabajar conmigo?
                                    </h4>

                                    <div className="grid grid-cols-1 gap-4">
                                        {[
                                            { icon: '🎯', title: 'Enfoque especializado', desc: 'PyMEs son mi pasión' },
                                            { icon: '💰', title: 'Presupuesto adaptado', desc: 'Soluciones que caben en tu bolsillo' },
                                            { icon: '🛠️', title: 'Soporte continuo', desc: 'Estoy contigo en cada paso' },
                                            { icon: '⚡', title: 'Entregas rápidas', desc: 'Resultados que importan' }
                                        ].map((benefit, index) => (
                                            <div key={index} className="flex items-start group">
                                                <div className="w-10 h-10 bg-gradient-to-r from-[#01D0FF] to-[#0085EE] rounded-lg flex items-center justify-center mr-4 group-hover:scale-110 transition-transform shadow-lg flex-shrink-0">
                                                    <span className="text-lg">{benefit.icon}</span>
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-white group-hover:text-[#01D0FF] transition-colors">{benefit.title}</div>
                                                    <div className="text-[#E0F2FE]/80 text-sm">{benefit.desc}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Right Column - Contact Form */}
                            <div id="contact-form" className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10">
                                <div className="text-center mb-8">
                                    <div className="w-16 h-16 bg-gradient-to-r from-[#01D0FF] to-[#0085EE] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                                        <span className="text-2xl">💬</span>
                                    </div>
                                    <h3 className="text-2xl font-bold text-white mb-2">
                                        Envíame un mensaje
                                    </h3>
                                    <p className="text-[#E0F2FE]/80 text-justify">
                                        Cuéntame sobre tu proyecto y comencemos a trabajar juntos
                                    </p>
                                </div>

                                <form className="space-y-6" onSubmit={handleContactFormSubmit}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label htmlFor="nombre" className="block text-sm font-semibold text-white mb-2">
                                                Nombre *
                                            </label>
                                            <input
                                                type="text"
                                                id="nombre"
                                                name="nombre"
                                                value={contactForm.nombre}
                                                onChange={handleContactFormChange}
                                                required
                                                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-[#01D0FF] focus:border-transparent backdrop-blur-sm transition-all duration-300"
                                                placeholder="Tu nombre completo"
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="empresa" className="block text-sm font-semibold text-white mb-2">
                                                Empresa
                                            </label>
                                            <input
                                                type="text"
                                                id="empresa"
                                                name="empresa"
                                                value={contactForm.empresa}
                                                onChange={handleContactFormChange}
                                                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-[#01D0FF] focus:border-transparent backdrop-blur-sm transition-all duration-300"
                                                placeholder="Nombre de tu empresa"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="email" className="block text-sm font-semibold text-white mb-2">
                                            Email *
                                        </label>
                                        <input
                                            type="email"
                                            id="email"
                                            name="email"
                                            value={contactForm.email}
                                            onChange={handleContactFormChange}
                                            required
                                            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-[#01D0FF] focus:border-transparent backdrop-blur-sm transition-all duration-300"
                                            placeholder="tu@empresa.com"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="servicio" className="block text-sm font-semibold text-white mb-2">
                                            Servicio de interés
                                        </label>
                                        <select
                                            id="servicio"
                                            name="servicio"
                                            value={contactForm.servicio}
                                            onChange={handleContactFormChange}
                                            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#01D0FF] focus:border-transparent backdrop-blur-sm transition-all duration-300"
                                        >
                                            <option value="" className="text-gray-900">Selecciona un servicio</option>
                                            <option value="erp" className="text-gray-900">Sistema ERP/CRM</option>
                                            <option value="ecommerce" className="text-gray-900">Tienda E-commerce</option>
                                            <option value="web" className="text-gray-900">Sitio Web Corporativo</option>
                                            <option value="otro" className="text-gray-900">Otro proyecto</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label htmlFor="mensaje" className="block text-sm font-semibold text-white mb-2">
                                            Mensaje *
                                        </label>
                                        <textarea
                                            id="mensaje"
                                            name="mensaje"
                                            value={contactForm.mensaje}
                                            onChange={handleContactFormChange}
                                            rows={4}
                                            required
                                            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-[#01D0FF] focus:border-transparent backdrop-blur-sm transition-all duration-300 resize-none"
                                            placeholder="Cuéntame sobre tu proyecto, presupuesto aproximado y plazos..."
                                        ></textarea>
                                    </div>

                                    {submitMessage && (
                                        <div className={`p-4 rounded-xl ${
                                            submitMessage.type === 'success' 
                                                ? 'bg-green-500/20 border border-green-500/50 text-green-300' 
                                                : 'bg-red-500/20 border border-red-500/50 text-red-300'
                                        }`}>
                                            {submitMessage.text}
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full bg-gradient-to-r from-[#01D0FF] to-[#0085EE] text-[#000100] py-4 px-6 rounded-xl font-bold hover:shadow-2xl transition-all duration-300 hover:scale-105 group disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                                    >
                                        <span className="flex items-center justify-center">
                                            <span className="text-lg mr-2">🚀</span>
                                            {isSubmitting ? 'Enviando...' : 'Enviar Mensaje'}
                                            {!isSubmitting && <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />}
                                        </span>
                                    </button>

                                    <p className="text-center text-xs text-[#E0F2FE]/60">
                                        * Campos obligatorios • Respuesta en menos de 24 horas
                                    </p>
                                </form>
                            </div>
                        </div>
                    </div>
                </section>

                {children}
            </main>

            {/* Footer */}
            <footer className="bg-[#050505] border-t border-[#01D0FF]/20 pt-20 pb-10 relative overflow-hidden">
                {/* Background decorative elements */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#01D0FF]/40 to-transparent shadow-[0_0_20px_rgba(1,208,255,0.5)]"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#0085EE]/10 rounded-full blur-[100px] -z-10"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-16">
                        {/* Brand Column */}
                        <div className="space-y-6">
                            <Link href="/" className="inline-block group">
                                <div className="bg-gray-900 px-4 py-2 rounded-xl border border-gray-800 shadow-xl transition-all duration-300 group-hover:bg-[#000100] group-hover:border-[#01D0FF]/30 group-hover:shadow-[#01D0FF]/5">
                                    <img
                                        src="/logoclaudioaguilera.png"
                                        alt="Claudio Aguilera Logo"
                                        className="h-10 w-auto object-contain"
                                    />
                                </div>
                            </Link>
                            <p className="text-gray-400 text-sm leading-relaxed text-justify max-w-xs font-light">
                                Desarrollador Full-Stack especializado en transformar negocios a través de soluciones tecnológicas innovadoras y diseño centrado en el usuario.
                            </p>
                            <div className="flex space-x-3 pt-2">
                                <a 
                                    href="https://linkedin.com/in/claudioaguilera" 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-400 hover:text-[#01D0FF] hover:bg-[#01D0FF]/10 transition-all duration-300 border border-white/10 hover:border-[#01D0FF]/50 hover:shadow-[0_0_15px_rgba(1,208,255,0.3)]"
                                    aria-label="LinkedIn"
                                >
                                    <Linkedin className="w-5 h-5" />
                                </a>
                                <a 
                                    href="https://github.com/claudio1988-dev" 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all duration-300 border border-white/10 hover:border-white/50 hover:shadow-[0_0_15px_rgba(255,255,255,0.2)]"
                                    aria-label="GitHub"
                                >
                                    <Github className="w-5 h-5" />
                                </a>
                            </div>
                        </div>

                        {/* Quick Links */}
                        <div>
                            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-8">Navegación</h4>
                            <ul className="space-y-4">
                                {[
                                    { label: 'Inicio', href: '#hero', onClick: scrollToHero },
                                    { label: 'Sobre mí', href: '#sobre-mi', onClick: scrollToSobreMi },
                                    { label: 'Servicios', href: '#servicios', onClick: scrollToServicios },
                                    { label: 'Portafolio', href: '#portafolio', onClick: scrollToPortafolio },
                                    { label: 'Contacto', href: '#contacto', onClick: scrollToContactFromLink }
                                ].map((link) => (
                                    <li key={link.label}>
                                        <a 
                                            href={link.href} 
                                            onClick={link.onClick}
                                            className="text-gray-400 hover:text-[#01D0FF] transition-colors flex items-center group text-sm"
                                        >
                                            <span className="w-1.5 h-1.5 bg-gray-700 rounded-full mr-3 group-hover:bg-[#01D0FF] group-hover:shadow-[0_0_8px_rgba(1,208,255,0.8)] transition-all"></span>
                                            {link.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Services/Tech */}
                        <div>
                            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-8">Especialidades</h4>
                            <ul className="space-y-4">
                                {[
                                    'Sistemas ERP & CRM',
                                    'E-commerce Pro',
                                    'Web Corporativas',
                                    'Arquitectura Cloud',
                                    'Design Systems'
                                ].map((item) => (
                                    <li key={item} className="text-gray-400 text-sm flex items-center group">
                                        <CheckCircle className="w-4 h-4 mr-3 text-[#01D0FF] group-hover:shadow-[0_0_8px_rgba(1,208,255,0.8)] rounded-full transition-shadow" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Contact Info */}
                        <div>
                            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-8">Contacto Directo</h4>
                            <div className="space-y-6">
                                <div className="flex items-start group">
                                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-[#01D0FF] mr-4 flex-shrink-0 group-hover:bg-[#01D0FF]/10 group-hover:shadow-[0_0_15px_rgba(1,208,255,0.3)] transition-all border border-white/5 group-hover:border-[#01D0FF]/30">
                                        <Mail className="w-5 h-5" />
                                    </div>
                                    <div className="flex flex-col">
                                        <p className="text-xs text-gray-500 uppercase tracking-tighter mb-1 font-semibold">Email</p>
                                        
                                        <a href="mailto:claudio.datos@gmail.com" className="text-sm text-gray-300 hover:text-[#01D0FF] transition-colors leading-tight mt-1">
                                            claudio.datos@gmail.com
                                        </a>
                                    </div>
                                </div>
                                <div className="flex items-start group">
                                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-[#01D0FF] mr-4 flex-shrink-0 group-hover:bg-[#01D0FF]/10 group-hover:shadow-[0_0_15px_rgba(1,208,255,0.3)] transition-all border border-white/5 group-hover:border-[#01D0FF]/30">
                                        <MapPin className="w-5 h-5" />
                                    </div>
                                    <div className="flex flex-col">
                                        <p className="text-xs text-gray-500 uppercase tracking-tighter mb-1 font-semibold">Ubicación</p>
                                        
                                        <p className="text-sm text-gray-300 leading-tight mt-1 border-t border-white/10 pt-1">
                                            San Carlos, Ñuble, Chile
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-8 border-t border-white/10 text-center">
                        <p className="text-gray-500 text-xs">
                            © 2024 Claudio Aguilera. Todos los derechos reservados.
                        </p>
                    </div>
                </div>
            </footer>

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
                                <Zap className="w-6 h-6 rotate-45" /> 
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
                            
                            <div className="mb-8 space-y-4">
                                <h5 className="font-bold text-gray-900 dark:text-white flex items-center">
                                    <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                                    Características Principales
                                </h5>
                                <ul className={`grid grid-cols-1 ${(selectedProject.caracteristicas?.length ?? 0) > 3 ? 'sm:grid-cols-2' : ''} gap-x-6 gap-y-2.5 text-gray-600 dark:text-gray-400`}>
                                    {(selectedProject.caracteristicas ?? [
                                        'Diseño Responsivo de alta fidelidad',
                                        'Optimización de rendimiento y SEO',
                                        'Panel de administración personalizado',
                                    ]).map((item: string) => (
                                        <li key={item} className="flex items-start text-sm leading-relaxed">
                                            <span className="w-1.5 h-1.5 bg-[#01D0FF] rounded-full mr-2.5 mt-2 shrink-0"></span>
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-4">
                                {selectedProject.casoSlug && (
                                    <Link
                                        href={`/casos/${selectedProject.casoSlug}`}
                                        onClick={() => setIsProjectModalOpen(false)}
                                        className="flex-1 bg-emerald-500/10 hover:bg-emerald-500/20 border-2 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-bold py-4 rounded-2xl text-center transition-all flex items-center justify-center group"
                                    >
                                        Ver caso completo
                                        <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </Link>
                                )}
                                <a 
                                    href={selectedProject.url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex-1 bg-[#01D0FF] hover:bg-[#0085EE] text-[#000100] font-bold py-4 rounded-2xl text-center transition-all shadow-lg hover:shadow-[#01D0FF]/25 flex items-center justify-center group"
                                >
                                    Visitar Proyecto
                                    <ExternalLink className="ml-2 w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                </a>
                                <button 
                                    onClick={(e) => {
                                        quoteService(e, selectedProject.nombre);
                                        setIsProjectModalOpen(false);
                                    }}
                                    className="flex-1 bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 text-gray-900 dark:text-white font-bold py-4 rounded-2xl text-center transition-all hover:border-[#01D0FF]/50"
                                >
                                    Cotizar similar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}