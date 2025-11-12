/**
 * Velzia Index Page - Funcionalidad específica de la página principal
 */

class VelziaIndexPage {
    constructor() {
        this.heroCarousel = null;
        this.statsCounters = new Map();
        this.testimonialsCarousel = null;
        this.ctaForm = null;
        this.isInitialized = false;
        
        // Bind methods
        this.init = this.init.bind(this);
        this.initHeroCarousel = this.initHeroCarousel.bind(this);
        this.initStatsCounters = this.initStatsCounters.bind(this);
        this.initTestimonialsCarousel = this.initTestimonialsCarousel.bind(this);
        this.initCTAForm = this.initCTAForm.bind(this);
    }

    /**
     * Inicializar página principal
     */
    init() {
        if (this.isInitialized) return;

        // Verificar que estamos en la página correcta
        if (!document.body.classList.contains('page-index')) {
            return;
        }

        this.initHeroCarousel();
        this.initStatsCounters();
        this.initTestimonialsCarousel();
        this.initCTAForm();
        this.initScrollAnimations();
        this.initFloatingElements();
        this.initContactPreview();
        
        this.isInitialized = true;
        console.log('🏠 Página principal inicializada');
    }

    /**
     * Inicializar carrusel del hero
     */
    initHeroCarousel() {
        const heroCarousel = document.querySelector('.hero-carousel');
        if (!heroCarousel) return;

        // Configurar carrusel del hero
        heroCarousel.dataset.carousel = 'true';
        heroCarousel.dataset.carouselAutoplay = 'true';
        heroCarousel.dataset.carouselAutoplayDelay = '6000';
        heroCarousel.dataset.carouselLoop = 'true';
        heroCarousel.dataset.carouselShowDots = 'true';
        heroCarousel.dataset.carouselShowArrows = 'false';
        heroCarousel.dataset.carouselAnimation = 'fade';
        heroCarousel.dataset.carouselPauseOnHover = 'true';

        // Inicializar carrusel si VelziaCarousel está disponible
        if (window.VelziaCarousel) {
            const carousel = new VelziaCarousel();
            carousel.registerCarousel(heroCarousel);
            this.heroCarousel = carousel;
        }

        console.log('🎠 Carrusel del hero inicializado');
    }

    /**
     * Inicializar contadores de estadísticas
     */
    initStatsCounters() {
        const statsSection = document.querySelector('.stats-section');
        if (!statsSection) return;

        const counters = statsSection.querySelectorAll('[data-counter]');
        
        counters.forEach(counter => {
            const target = parseInt(counter.dataset.counter);
            const duration = parseInt(counter.dataset.counterDuration) || 2000;
            const suffix = counter.dataset.counterSuffix || '';
            const prefix = counter.dataset.counterPrefix || '';
            
            this.statsCounters.set(counter, {
                target,
                duration,
                suffix,
                prefix,
                current: 0,
                isAnimated: false
            });
        });

        // Configurar intersection observer para animar cuando sea visible
        this.setupStatsObserver();

        console.log(`📊 ${counters.length} contadores de estadísticas configurados`);
    }

    /**
     * Configurar observer para estadísticas
     */
    setupStatsObserver() {
        if (!window.IntersectionObserver) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counter = entry.target;
                    const counterData = this.statsCounters.get(counter);
                    
                    if (counterData && !counterData.isAnimated) {
                        this.animateCounter(counter, counterData);
                        counterData.isAnimated = true;
                    }
                }
            });
        }, {
            threshold: 0.5,
            rootMargin: '0px 0px -50px 0px'
        });

        this.statsCounters.forEach((data, counter) => {
            observer.observe(counter);
        });
    }

    /**
     * Animar contador
     */
    animateCounter(element, data) {
        const { target, duration, suffix, prefix } = data;
        const startTime = performance.now();
        const startValue = 0;

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Usar easing para una animación más suave
            const easedProgress = VelziaCore.Math.easeInOutQuad(progress);
            const currentValue = Math.floor(startValue + (target - startValue) * easedProgress);
            
            // Formatear número
            const formattedValue = this.formatNumber(currentValue);
            element.textContent = `${prefix}${formattedValue}${suffix}`;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                // Asegurar valor final exacto
                const finalValue = this.formatNumber(target);
                element.textContent = `${prefix}${finalValue}${suffix}`;
            }
        };

        requestAnimationFrame(animate);
    }

    /**
     * Formatear número con separadores de miles
     */
    formatNumber(num) {
        return num.toLocaleString('es-ES');
    }

    /**
     * Inicializar carrusel de testimonios
     */
    initTestimonialsCarousel() {
        const testimonialsCarousel = document.querySelector('.testimonials-carousel');
        if (!testimonialsCarousel) return;

        // Configurar carrusel de testimonios
        testimonialsCarousel.dataset.carousel = 'true';
        testimonialsCarousel.dataset.carouselAutoplay = 'true';
        testimonialsCarousel.dataset.carouselAutoplayDelay = '5000';
        testimonialsCarousel.dataset.carouselLoop = 'true';
        testimonialsCarousel.dataset.carouselShowDots = 'true';
        testimonialsCarousel.dataset.carouselShowArrows = 'true';
        testimonialsCarousel.dataset.carouselSlidesToShow = '1';
        testimonialsCarousel.dataset.carouselResponsive = JSON.stringify([
            {
                breakpoint: 768,
                settings: {
                    slidesToShow: 1,
                    showArrows: false
                }
            },
            {
                breakpoint: 1024,
                settings: {
                    slidesToShow: 2
                }
            }
        ]);

        // Inicializar carrusel si VelziaCarousel está disponible
        if (window.VelziaCarousel) {
            const carousel = new VelziaCarousel();
            carousel.registerCarousel(testimonialsCarousel);
            this.testimonialsCarousel = carousel;
        }

        console.log('💬 Carrusel de testimonios inicializado');
    }

    /**
     * Inicializar formulario CTA
     */
    initCTAForm() {
        const ctaForm = document.querySelector('.cta-form');
        if (!ctaForm) return;

        // Configurar validación del formulario
        ctaForm.dataset.form = 'true';
        ctaForm.dataset.formValidation = 'true';
        ctaForm.dataset.formAjax = 'true';
        ctaForm.dataset.formSuccessMessage = 'Gracias por tu interés. Te contactaremos pronto.';

        // Configurar campos específicos
        const emailField = ctaForm.querySelector('input[type="email"]');
        if (emailField) {
            emailField.dataset.validate = 'email,required';
            emailField.dataset.validateMessage = 'Por favor, ingresa un email válido';
        }

        const nameField = ctaForm.querySelector('input[name="name"]');
        if (nameField) {
            nameField.dataset.validate = 'required,minLength:2';
            nameField.dataset.validateMessage = 'El nombre debe tener al menos 2 caracteres';
        }

        const phoneField = ctaForm.querySelector('input[type="tel"]');
        if (phoneField) {
            phoneField.dataset.validate = 'phone';
            phoneField.dataset.validateMessage = 'Por favor, ingresa un teléfono válido';
        }

        // Agregar evento personalizado para éxito
        VelziaCore.Events.on(ctaForm, VelziaConstants.events.formSuccess, (e) => {
            // Mostrar notificación de éxito
            if (window.VelziaNotifications) {
                const notifications = new VelziaNotifications();
                notifications.success('¡Gracias por contactarnos! Te responderemos pronto.', {
                    duration: 8000
                });
            }

            // Opcional: redirigir o mostrar contenido adicional
            this.showCTASuccess();
        });

        this.ctaForm = ctaForm;
        console.log('📝 Formulario CTA configurado');
    }

    /**
     * Mostrar éxito del CTA
     */
    showCTASuccess() {
        const ctaSection = document.querySelector('.cta-section');
        if (!ctaSection) return;

        // Agregar clase de éxito
        ctaSection.classList.add('cta-section--success');

        // Opcional: cambiar contenido temporalmente
        const ctaTitle = ctaSection.querySelector('.cta-title');
        const ctaDescription = ctaSection.querySelector('.cta-description');
        
        if (ctaTitle && ctaDescription) {
            const originalTitle = ctaTitle.textContent;
            const originalDescription = ctaDescription.textContent;

            ctaTitle.textContent = '¡Gracias por tu interés!';
            ctaDescription.textContent = 'Hemos recibido tu información y te contactaremos pronto.';

            // Restaurar contenido original después de unos segundos
            setTimeout(() => {
                ctaTitle.textContent = originalTitle;
                ctaDescription.textContent = originalDescription;
                ctaSection.classList.remove('cta-section--success');
            }, 5000);
        }
    }

    /**
     * Inicializar animaciones de scroll
     */
    initScrollAnimations() {
        // Configurar AOS para elementos específicos de la página principal
        const animatedElements = [
            { selector: '.hero-content', animation: 'fade-up', delay: 200 },
            { selector: '.features-grid .feature-card', animation: 'fade-up', delay: 100 },
            { selector: '.stats-card', animation: 'zoom-in', delay: 150 },
            { selector: '.testimonial-card', animation: 'fade-left', delay: 200 },
            { selector: '.cta-content', animation: 'fade-up', delay: 100 }
        ];

        animatedElements.forEach(({ selector, animation, delay }) => {
            const elements = document.querySelectorAll(selector);
            elements.forEach((element, index) => {
                element.setAttribute('data-aos', animation);
                element.setAttribute('data-aos-delay', delay * (index + 1));
                element.setAttribute('data-aos-duration', '800');
            });
        });

        console.log('✨ Animaciones de scroll configuradas');
    }

    /**
     * Inicializar elementos flotantes decorativos
     */
    initFloatingElements() {
        const floatingElements = document.querySelectorAll('.floating-element');
        if (floatingElements.length === 0) return;

        floatingElements.forEach((element, index) => {
            // Configurar animación flotante
            const duration = 3000 + (index * 500); // Duración variable
            const delay = index * 200; // Delay escalonado
            
            element.style.animationDuration = `${duration}ms`;
            element.style.animationDelay = `${delay}ms`;
            element.classList.add('floating-animation');
        });

        // Pausar animaciones cuando no están visibles (performance)
        this.setupFloatingObserver(floatingElements);

        console.log(`🎈 ${floatingElements.length} elementos flotantes configurados`);
    }

    /**
     * Configurar observer para elementos flotantes
     */
    setupFloatingObserver(elements) {
        if (!window.IntersectionObserver) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const element = entry.target;
                if (entry.isIntersecting) {
                    element.style.animationPlayState = 'running';
                } else {
                    element.style.animationPlayState = 'paused';
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '100px 0px'
        });

        elements.forEach(element => {
            observer.observe(element);
        });
    }

    /**
     * Inicializar preview de contacto
     */
    initContactPreview() {
        const contactPreview = document.querySelector('.contact-preview');
        if (!contactPreview) return;

        // Configurar botones de acción rápida
        const quickActions = contactPreview.querySelectorAll('.quick-action');
        
        quickActions.forEach(action => {
            VelziaCore.Events.on(action, 'click', (e) => {
                e.preventDefault();
                
                const actionType = action.dataset.action;
                this.handleQuickAction(actionType, action);
            });
        });

        // Configurar tooltips para información adicional
        const infoItems = contactPreview.querySelectorAll('[data-tooltip]');
        infoItems.forEach(item => {
            if (!item.dataset.tooltip) {
                // Agregar tooltips informativos
                if (item.classList.contains('contact-phone')) {
                    item.dataset.tooltip = 'Haz clic para llamar directamente';
                } else if (item.classList.contains('contact-email')) {
                    item.dataset.tooltip = 'Haz clic para enviar un email';
                } else if (item.classList.contains('contact-address')) {
                    item.dataset.tooltip = 'Haz clic para ver en el mapa';
                }
            }
        });

        console.log('📞 Preview de contacto configurado');
    }

    /**
     * Manejar acciones rápidas de contacto
     */
    handleQuickAction(actionType, element) {
        switch (actionType) {
            case 'call':
                const phone = element.dataset.phone || element.textContent.trim();
                if (phone) {
                    window.location.href = `tel:${phone.replace(/\s+/g, '')}`;
                }
                break;

            case 'email':
                const email = element.dataset.email || element.textContent.trim();
                if (email) {
                    window.location.href = `mailto:${email}`;
                }
                break;

            case 'map':
                const address = element.dataset.address || element.textContent.trim();
                if (address) {
                    const encodedAddress = encodeURIComponent(address);
                    window.open(`https://maps.google.com/maps?q=${encodedAddress}`, '_blank');
                }
                break;

            case 'whatsapp':
                const whatsappNumber = element.dataset.whatsapp;
                const message = element.dataset.message || 'Hola, me interesa obtener más información.';
                if (whatsappNumber) {
                    const encodedMessage = encodeURIComponent(message);
                    window.open(`https://wa.me/${whatsappNumber}?text=${encodedMessage}`, '_blank');
                }
                break;

            default:
                console.warn('Acción no reconocida:', actionType);
        }
    }

    /**
     * Actualizar contadores (método público)
     */
    updateCounter(element, newTarget) {
        const counterData = this.statsCounters.get(element);
        if (!counterData) return;

        counterData.target = newTarget;
        counterData.isAnimated = false;
        
        // Re-animar si está visible
        if (VelziaCore.DOM.isInViewport(element)) {
            this.animateCounter(element, counterData);
            counterData.isAnimated = true;
        }
    }

    /**
     * Pausar/reanudar carruseles
     */
    pauseCarousels() {
        if (this.heroCarousel) {
            // Pausar carrusel del hero
            const heroElement = document.querySelector('.hero-carousel');
            if (heroElement && heroElement.dataset.carouselId) {
                this.heroCarousel.pauseAutoplay(heroElement.dataset.carouselId);
            }
        }

        if (this.testimonialsCarousel) {
            // Pausar carrusel de testimonios
            const testimonialsElement = document.querySelector('.testimonials-carousel');
            if (testimonialsElement && testimonialsElement.dataset.carouselId) {
                this.testimonialsCarousel.pauseAutoplay(testimonialsElement.dataset.carouselId);
            }
        }
    }

    resumeCarousels() {
        if (this.heroCarousel) {
            // Reanudar carrusel del hero
            const heroElement = document.querySelector('.hero-carousel');
            if (heroElement && heroElement.dataset.carouselId) {
                this.heroCarousel.resumeAutoplay(heroElement.dataset.carouselId);
            }
        }

        if (this.testimonialsCarousel) {
            // Reanudar carrusel de testimonios
            const testimonialsElement = document.querySelector('.testimonials-carousel');
            if (testimonialsElement && testimonialsElement.dataset.carouselId) {
                this.testimonialsCarousel.resumeAutoplay(testimonialsElement.dataset.carouselId);
            }
        }
    }

    /**
     * Destruir página
     */
    destroy() {
        // Destruir carruseles
        if (this.heroCarousel) {
            this.heroCarousel.destroy();
            this.heroCarousel = null;
        }

        if (this.testimonialsCarousel) {
            this.testimonialsCarousel.destroy();
            this.testimonialsCarousel = null;
        }

        // Limpiar datos
        this.statsCounters.clear();
        this.ctaForm = null;
        this.isInitialized = false;

        console.log('🏠 Página principal destruida');
    }
}

// Exponer globalmente
window.VelziaIndexPage = VelziaIndexPage;

// Auto-registro en el sistema Velzia
document.addEventListener('DOMContentLoaded', function() {
    // Verificar si estamos en la página index
    if (document.body.classList.contains('page-index') || 
        window.location.pathname === '/' || 
        window.location.pathname.includes('/velzia')) {
        
        console.log('🏠 VelziaIndexPage: Auto-registrando página index...');
        
        // Intentar registro con múltiples métodos
        const registerPage = () => {
            try {
                // Crear instancia una sola vez
                console.log('🔧 VelziaIndexPage: Creando nueva instancia...');
                const instance = new VelziaIndexPage();
                
                // Verificación ultra-detallada de la instancia
                const instanceInfo = {
                    type: typeof instance,
                    constructor: instance.constructor ? instance.constructor.name : 'No constructor',
                    hasInit: typeof instance.init === 'function',
                    initType: typeof instance.init,
                    prototypeInit: instance.constructor && instance.constructor.prototype ? typeof instance.constructor.prototype.init : 'No prototype',
                    getPrototypeOfInit: (() => {
                        try {
                            const proto = Object.getPrototypeOf(instance);
                            return proto ? typeof proto.init : 'No proto';
                        } catch (e) {
                            return 'Error: ' + e.message;
                        }
                    })(),
                    inOperator: 'init' in instance,
                    methods: (() => {
                        try {
                            const proto = Object.getPrototypeOf(instance);
                            return proto ? Object.getOwnPropertyNames(proto).filter(name => {
                                try {
                                    return typeof instance[name] === 'function';
                                } catch (e) {
                                    return false;
                                }
                            }) : [];
                        } catch (e) {
                            return ['Error getting methods: ' + e.message];
                        }
                    })()
                };
                
                console.log('🔍 VelziaIndexPage: Análisis detallado de instancia:', instanceInfo);
                
                // Verificar que la instancia tiene el método init
                if (typeof instance.init !== 'function') {
                    console.error('🔴 VelziaIndexPage: La instancia no tiene método init', instanceInfo);
                    return false;
                }
                
                console.log('✅ VelziaIndexPage: Instancia creada correctamente con método init');
                
                // Método 1: window.Velzia.page.register
                if (window.Velzia && window.Velzia.page && typeof window.Velzia.page.register === 'function') {
                    window.Velzia.page.register('index', instance);
                    console.log('🟢 VelziaIndexPage: Registrada con window.Velzia.page.register');
                    return true;
                }
                
                // Método 2: window.Velzia.registerPage
                if (window.Velzia && typeof window.Velzia.registerPage === 'function') {
                    window.Velzia.registerPage('index', instance);
                    console.log('🟢 VelziaIndexPage: Registrada con window.Velzia.registerPage');
                    return true;
                }
                
                // Método 3: Crear estructura si no existe
                if (window.Velzia) {
                    if (!window.Velzia.pages) {
                        window.Velzia.pages = {};
                    }
                    window.Velzia.pages.index = instance;
                    console.log('🟢 VelziaIndexPage: Registrada manualmente en window.Velzia.pages');
                    return true;
                }
                
                return false;
            } catch (error) {
                console.error('🔴 VelziaIndexPage: Error en auto-registro:', error);
                console.error('🔴 Stack trace:', error.stack);
                return false;
            }
        };
        
        // Intentar registro inmediato
        if (!registerPage()) {
            // Si falla, esperar a que Velzia esté disponible
            let retries = 0;
            const maxRetries = 10;
            const retryInterval = 200;
            
            const retryRegistration = () => {
                if (retries >= maxRetries) {
                    console.warn('🟡 VelziaIndexPage: Máximo de reintentos alcanzado');
                    return;
                }
                
                if (registerPage()) {
                    return; // Éxito
                }
                
                retries++;
                setTimeout(retryRegistration, retryInterval);
            };
            
            setTimeout(retryRegistration, retryInterval);
        }
    }
});

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VelziaIndexPage;
}