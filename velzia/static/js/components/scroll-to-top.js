/**
 * Velzia Scroll To Top - Componente para botón de scroll al inicio
 */

class VelziaScrollToTop {
    constructor(options = {}) {
        // Configuración por defecto
        this.config = {
            selector: '#scrollToTop',
            showOffset: 300,
            scrollDuration: 800,
            buttonClasses: 'fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full shadow-lg transition-all duration-300 opacity-0 invisible z-50',
            iconClasses: 'fas fa-arrow-up text-lg',
            ...options
        };
        
        this.button = null;
        this.isVisible = false;
        this.isScrolling = false;
        
        // Bind methods
        this.init = this.init.bind(this);
        this.handleScroll = this.handleScroll.bind(this);
        this.scrollToTop = this.scrollToTop.bind(this);
        this.show = this.show.bind(this);
        this.hide = this.hide.bind(this);
    }

    /**
     * Inicializar componente
     */
    init() {
        this.createButton();
        this.setupEventListeners();
        this.updateVisibility();
    }

    /**
     * Crear botón si no existe
     */
    createButton() {
        this.button = document.querySelector(this.config.selector);
        
        if (!this.button) {
            this.button = document.createElement('button');
            this.button.id = this.config.selector.replace('#', '');
            this.button.className = this.config.buttonClasses;
            this.button.innerHTML = `<i class="${this.config.iconClasses}"></i>`;
            this.button.setAttribute('aria-label', 'Volver al inicio');
            this.button.setAttribute('title', 'Volver al inicio');
            
            document.body.appendChild(this.button);
        }
    }

    /**
     * Configurar event listeners
     */
    setupEventListeners() {
        if (!this.button) return;
        
        // Scroll del window
        window.addEventListener('scroll', this.throttle(this.handleScroll, 16));
        
        // Click del botón
        this.button.addEventListener('click', this.scrollToTop);
        
        // Teclado
        this.button.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.scrollToTop();
            }
        });
    }

    /**
     * Manejar scroll del window
     */
    handleScroll() {
        if (this.isScrolling) return;
        
        const scrollY = window.pageYOffset || document.documentElement.scrollTop;
        const shouldShow = scrollY > this.config.showOffset;
        
        if (shouldShow && !this.isVisible) {
            this.show();
        } else if (!shouldShow && this.isVisible) {
            this.hide();
        }
    }

    /**
     * Mostrar botón
     */
    show() {
        if (!this.button || this.isVisible) return;
        
        this.isVisible = true;
        this.button.classList.remove('opacity-0', 'invisible');
        this.button.classList.add('opacity-100', 'visible');
        
        // Disparar evento
        const event = new CustomEvent('velzia:scrollToTopShown', {
            detail: { component: this }
        });
        document.dispatchEvent(event);
    }

    /**
     * Ocultar botón
     */
    hide() {
        if (!this.button || !this.isVisible) return;
        
        this.isVisible = false;
        this.button.classList.add('opacity-0', 'invisible');
        this.button.classList.remove('opacity-100', 'visible');
        
        // Disparar evento
        const event = new CustomEvent('velzia:scrollToTopHidden', {
            detail: { component: this }
        });
        document.dispatchEvent(event);
    }

    /**
     * Scroll suave al inicio
     */
    scrollToTop() {
        if (this.isScrolling) return;
        
        this.isScrolling = true;
        
        // Usar scroll nativo si está disponible
        if ('scrollBehavior' in document.documentElement.style) {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
            
            // Resetear flag después de un tiempo estimado
            setTimeout(() => {
                this.isScrolling = false;
            }, this.config.scrollDuration);
        } else {
            // Fallback para navegadores antiguos
            this.smoothScrollPolyfill();
        }
        
        // Disparar evento
        const event = new CustomEvent('velzia:scrollToTopTriggered', {
            detail: { component: this }
        });
        document.dispatchEvent(event);
    }

    /**
     * Polyfill para smooth scroll
     */
    smoothScrollPolyfill() {
        const startPosition = window.pageYOffset;
        const startTime = performance.now();
        
        const animateScroll = (currentTime) => {
            const timeElapsed = currentTime - startTime;
            const progress = Math.min(timeElapsed / this.config.scrollDuration, 1);
            
            // Easing function (ease-out)
            const easeOut = 1 - Math.pow(1 - progress, 3);
            
            window.scrollTo(0, startPosition * (1 - easeOut));
            
            if (progress < 1) {
                requestAnimationFrame(animateScroll);
            } else {
                this.isScrolling = false;
            }
        };
        
        requestAnimationFrame(animateScroll);
    }

    /**
     * Actualizar visibilidad basada en scroll actual
     */
    updateVisibility() {
        const scrollY = window.pageYOffset || document.documentElement.scrollTop;
        const shouldShow = scrollY > this.config.showOffset;
        
        if (shouldShow) {
            this.show();
        } else {
            this.hide();
        }
    }

    /**
     * Throttle function para optimizar performance
     */
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    /**
     * Obtener estado actual
     */
    getState() {
        return {
            isVisible: this.isVisible,
            isScrolling: this.isScrolling,
            currentScroll: window.pageYOffset || document.documentElement.scrollTop,
            showOffset: this.config.showOffset
        };
    }

    /**
     * Actualizar configuración
     */
    updateConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
        this.updateVisibility();
    }

    /**
     * Destruir componente y limpiar recursos
     */
    destroy() {
        if (this.button) {
            // Remover event listeners
            window.removeEventListener('scroll', this.handleScroll);
            this.button.removeEventListener('click', this.scrollToTop);
            
            // Remover del DOM si fue creado dinámicamente
            if (!document.querySelector(this.config.selector)) {
                this.button.remove();
            }
        }
        
        this.button = null;
        this.isVisible = false;
        this.isScrolling = false;
    }
}

// Exportar para uso global
window.VelziaScrollToTop = VelziaScrollToTop;

// Exportar para módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VelziaScrollToTop;
}