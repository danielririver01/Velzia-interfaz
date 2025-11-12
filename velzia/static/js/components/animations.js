/**
 * Velzia Animations Component
 * Maneja animaciones y efectos visuales para la aplicación Velzia
 */

class VelziaAnimations {
    constructor() {
        this.animationQueue = [];
        this.isInitialized = false;
        this.observers = new Map();
        
        // Configuración por defecto
        this.config = {
            duration: 300,
            easing: 'ease-in-out',
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
    }

    /**
     * Inicializa el sistema de animaciones
     */
    init() {
        if (this.isInitialized) return;
        
        try {
            this.setupIntersectionObserver();
            this.initializeAOS();
            this.setupScrollAnimations();
            this.setupHoverEffects();
            
            this.isInitialized = true;
        } catch (error) {
            console.error('❌ Error inicializando VelziaAnimations:', error);
        }
    }

    /**
     * Configura AOS (Animate On Scroll) si está disponible
     */
    initializeAOS() {
        if (typeof AOS !== 'undefined') {
            AOS.init({
                duration: 1000,
                easing: 'ease-in-out',
                once: true,
                mirror: false,
                offset: 100,
                delay: 0,
                anchorPlacement: 'top-bottom'
            });
            
            // Refrescar AOS cuando se carga contenido dinámico
            document.addEventListener('contentLoaded', () => {
                AOS.refresh();
            });
        }
    }

    /**
     * Configura Intersection Observer para animaciones personalizadas
     */
    setupIntersectionObserver() {
        if (!window.IntersectionObserver) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.triggerAnimation(entry.target);
                }
            });
        }, {
            threshold: this.config.threshold,
            rootMargin: this.config.rootMargin
        });

        // Observar elementos con clase de animación
        const animatedElements = document.querySelectorAll('[data-animate]');
        animatedElements.forEach(el => observer.observe(el));
        
        this.observers.set('main', observer);
    }

    /**
     * Configura animaciones de scroll personalizadas
     */
    setupScrollAnimations() {
        let ticking = false;

        const updateScrollAnimations = () => {
            const scrollY = window.pageYOffset;
            const windowHeight = window.innerHeight;

            // Parallax para elementos hero
            const heroElements = document.querySelectorAll('.hero-parallax');
            heroElements.forEach(el => {
                const speed = el.dataset.speed || 0.5;
                const yPos = -(scrollY * speed);
                el.style.transform = `translateY(${yPos}px)`;
            });

            // Fade elements basado en scroll
            const fadeElements = document.querySelectorAll('.scroll-fade');
            fadeElements.forEach(el => {
                const rect = el.getBoundingClientRect();
                const elementTop = rect.top;
                const elementHeight = rect.height;
                
                if (elementTop < windowHeight && elementTop + elementHeight > 0) {
                    const opacity = Math.max(0, Math.min(1, 
                        (windowHeight - elementTop) / (windowHeight * 0.5)
                    ));
                    el.style.opacity = opacity;
                }
            });

            ticking = false;
        };

        const requestScrollUpdate = () => {
            if (!ticking) {
                requestAnimationFrame(updateScrollAnimations);
                ticking = true;
            }
        };

        window.addEventListener('scroll', requestScrollUpdate, { passive: true });
    }

    /**
     * Configura efectos hover mejorados
     */
    setupHoverEffects() {
        // Efecto de elevación para tarjetas
        const cards = document.querySelectorAll('.hover-lift');
        cards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                this.animateElement(card, {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
                });
            });

            card.addEventListener('mouseleave', () => {
                this.animateElement(card, {
                    transform: 'translateY(0)',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                });
            });
        });

        // Efecto de escala para botones
        const buttons = document.querySelectorAll('.hover-scale');
        buttons.forEach(button => {
            button.addEventListener('mouseenter', () => {
                this.animateElement(button, {
                    transform: 'scale(1.05)'
                });
            });

            button.addEventListener('mouseleave', () => {
                this.animateElement(button, {
                    transform: 'scale(1)'
                });
            });
        });
    }

    /**
     * Dispara una animación específica en un elemento
     */
    triggerAnimation(element) {
        const animationType = element.dataset.animate;
        
        switch (animationType) {
            case 'fadeIn':
                this.fadeIn(element);
                break;
            case 'slideUp':
                this.slideUp(element);
                break;
            case 'slideDown':
                this.slideDown(element);
                break;
            case 'slideLeft':
                this.slideLeft(element);
                break;
            case 'slideRight':
                this.slideRight(element);
                break;
            case 'zoomIn':
                this.zoomIn(element);
                break;
            case 'bounce':
                this.bounce(element);
                break;
            default:
                this.fadeIn(element);
        }
    }

    /**
     * Animaciones específicas
     */
    fadeIn(element, duration = this.config.duration) {
        element.style.opacity = '0';
        element.style.transition = `opacity ${duration}ms ${this.config.easing}`;
        
        requestAnimationFrame(() => {
            element.style.opacity = '1';
        });
    }

    slideUp(element, duration = this.config.duration) {
        element.style.transform = 'translateY(30px)';
        element.style.opacity = '0';
        element.style.transition = `all ${duration}ms ${this.config.easing}`;
        
        requestAnimationFrame(() => {
            element.style.transform = 'translateY(0)';
            element.style.opacity = '1';
        });
    }

    slideDown(element, duration = this.config.duration) {
        element.style.transform = 'translateY(-30px)';
        element.style.opacity = '0';
        element.style.transition = `all ${duration}ms ${this.config.easing}`;
        
        requestAnimationFrame(() => {
            element.style.transform = 'translateY(0)';
            element.style.opacity = '1';
        });
    }

    slideLeft(element, duration = this.config.duration) {
        element.style.transform = 'translateX(30px)';
        element.style.opacity = '0';
        element.style.transition = `all ${duration}ms ${this.config.easing}`;
        
        requestAnimationFrame(() => {
            element.style.transform = 'translateX(0)';
            element.style.opacity = '1';
        });
    }

    slideRight(element, duration = this.config.duration) {
        element.style.transform = 'translateX(-30px)';
        element.style.opacity = '0';
        element.style.transition = `all ${duration}ms ${this.config.easing}`;
        
        requestAnimationFrame(() => {
            element.style.transform = 'translateX(0)';
            element.style.opacity = '1';
        });
    }

    zoomIn(element, duration = this.config.duration) {
        element.style.transform = 'scale(0.8)';
        element.style.opacity = '0';
        element.style.transition = `all ${duration}ms ${this.config.easing}`;
        
        requestAnimationFrame(() => {
            element.style.transform = 'scale(1)';
            element.style.opacity = '1';
        });
    }

    bounce(element, duration = this.config.duration) {
        element.style.transform = 'translateY(0)';
        element.style.transition = `transform ${duration}ms cubic-bezier(0.68, -0.55, 0.265, 1.55)`;
        
        element.style.transform = 'translateY(-10px)';
        
        setTimeout(() => {
            element.style.transform = 'translateY(0)';
        }, duration / 2);
    }

    /**
     * Anima un elemento con propiedades CSS específicas
     */
    animateElement(element, properties, duration = this.config.duration) {
        const transition = `all ${duration}ms ${this.config.easing}`;
        element.style.transition = transition;
        
        Object.assign(element.style, properties);
    }

    /**
     * Crea una animación de pulso
     */
    pulse(element, intensity = 1.1, duration = 1000) {
        const originalTransform = element.style.transform;
        
        element.style.transition = `transform ${duration / 2}ms ease-in-out`;
        element.style.transform = `scale(${intensity})`;
        
        setTimeout(() => {
            element.style.transform = originalTransform;
        }, duration / 2);
    }

    /**
     * Animación de shake/temblor
     */
    shake(element, intensity = 10, duration = 500) {
        const originalTransform = element.style.transform;
        let start = null;
        
        const animate = (timestamp) => {
            if (!start) start = timestamp;
            const progress = timestamp - start;
            
            if (progress < duration) {
                const offset = Math.sin(progress / 50) * intensity * (1 - progress / duration);
                element.style.transform = `translateX(${offset}px)`;
                requestAnimationFrame(animate);
            } else {
                element.style.transform = originalTransform;
            }
        };
        
        requestAnimationFrame(animate);
    }

    /**
     * Animación de loading/spinner
     */
    showLoading(element, text = 'Cargando...') {
        const spinner = document.createElement('div');
        spinner.className = 'velzia-spinner';
        spinner.innerHTML = `
            <div class="spinner-icon"></div>
            <span class="spinner-text">${text}</span>
        `;
        
        element.appendChild(spinner);
        this.fadeIn(spinner);
        
        return spinner;
    }

    hideLoading(element) {
        const spinner = element.querySelector('.velzia-spinner');
        if (spinner) {
            this.fadeOut(spinner, () => {
                spinner.remove();
            });
        }
    }

    /**
     * Fade out con callback
     */
    fadeOut(element, callback, duration = this.config.duration) {
        element.style.transition = `opacity ${duration}ms ${this.config.easing}`;
        element.style.opacity = '0';
        
        setTimeout(() => {
            if (callback) callback();
        }, duration);
    }

    /**
     * Reinicia todas las animaciones
     */
    refresh() {
        if (typeof AOS !== 'undefined') {
            AOS.refresh();
        }
        
        // Reinicializar observers
        this.observers.forEach(observer => {
            observer.disconnect();
        });
        this.setupIntersectionObserver();
    }

    /**
     * Destruye el componente y limpia event listeners
     */
    destroy() {
        this.observers.forEach(observer => {
            observer.disconnect();
        });
        this.observers.clear();
        this.animationQueue = [];
        this.isInitialized = false;
    }
}

// Solo exportar la clase, sin inicialización automática
// La inicialización será manejada por el nuevo sistema Velzia v2.0

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VelziaAnimations;
}