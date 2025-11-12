/**
 * Velzia Carousel - Sistema de carruseles de imágenes y contenido
 */

class VelziaCarousel {
    constructor() {
        this.carousels = new Map();
        this.defaultConfig = {
            autoplay: true,
            autoplayDelay: 5000,
            loop: true,
            showDots: true,
            showArrows: true,
            showCounter: false,
            slidesToShow: 1,
            slidesToScroll: 1,
            responsive: [],
            animation: 'slide',
            animationDuration: 300,
            pauseOnHover: true,
            pauseOnFocus: true,
            swipe: true,
            keyboard: true,
            accessibility: true,
            lazyLoad: true
        };
        
        // Bind methods
        this.init = this.init.bind(this);
        this.next = this.next.bind(this);
        this.prev = this.prev.bind(this);
        this.goTo = this.goTo.bind(this);
    }

    /**
     * Inicializar sistema de carruseles
     */
    init() {
        this.findCarouselElements();
        this.setupGlobalEvents();
    }

    /**
     * Encontrar elementos de carrusel
     */
    findCarouselElements() {
        const elements = document.querySelectorAll('[data-carousel]');
        
        elements.forEach(element => {
            this.registerCarousel(element);
        });
    }

    /**
     * Registrar carrusel
     */
    registerCarousel(element) {
        const carouselId = this.generateId();
        const config = this.parseConfig(element);
        
        // Validar estructura
        const slides = element.querySelectorAll('.carousel-slide');
        if (slides.length === 0) {
            console.warn('Carrusel sin slides:', element);
            return;
        }

        // Crear estructura del carrusel
        const carouselData = {
            element,
            config,
            slides: Array.from(slides),
            currentSlide: 0,
            isAnimating: false,
            autoplayTimer: null,
            touchStartX: 0,
            touchEndX: 0,
            resizeObserver: null
        };

        // Registrar carrusel
        this.carousels.set(carouselId, carouselData);
        element.dataset.carouselId = carouselId;

        // Configurar carrusel
        this.setupCarousel(carouselId);
    }

    /**
     * Parsear configuración desde data attributes
     */
    parseConfig(element) {
        const config = { ...this.defaultConfig };
        
        // Configuraciones básicas
        if (element.dataset.carouselAutoplay !== undefined) {
            config.autoplay = element.dataset.carouselAutoplay !== 'false';
        }
        
        if (element.dataset.carouselAutoplayDelay) {
            config.autoplayDelay = parseInt(element.dataset.carouselAutoplayDelay);
        }
        
        if (element.dataset.carouselLoop !== undefined) {
            config.loop = element.dataset.carouselLoop !== 'false';
        }
        
        if (element.dataset.carouselShowDots !== undefined) {
            config.showDots = element.dataset.carouselShowDots !== 'false';
        }
        
        if (element.dataset.carouselShowArrows !== undefined) {
            config.showArrows = element.dataset.carouselShowArrows !== 'false';
        }
        
        if (element.dataset.carouselShowCounter !== undefined) {
            config.showCounter = element.dataset.carouselShowCounter === 'true';
        }
        
        if (element.dataset.carouselSlidesToShow) {
            config.slidesToShow = parseInt(element.dataset.carouselSlidesToShow);
        }
        
        if (element.dataset.carouselSlidesToScroll) {
            config.slidesToScroll = parseInt(element.dataset.carouselSlidesToScroll);
        }
        
        if (element.dataset.carouselAnimation) {
            config.animation = element.dataset.carouselAnimation;
        }
        
        if (element.dataset.carouselAnimationDuration) {
            config.animationDuration = parseInt(element.dataset.carouselAnimationDuration);
        }
        
        if (element.dataset.carouselPauseOnHover !== undefined) {
            config.pauseOnHover = element.dataset.carouselPauseOnHover !== 'false';
        }
        
        if (element.dataset.carouselSwipe !== undefined) {
            config.swipe = element.dataset.carouselSwipe !== 'false';
        }
        
        if (element.dataset.carouselKeyboard !== undefined) {
            config.keyboard = element.dataset.carouselKeyboard !== 'false';
        }
        
        if (element.dataset.carouselLazyLoad !== undefined) {
            config.lazyLoad = element.dataset.carouselLazyLoad !== 'false';
        }

        // Configuración responsive
        if (element.dataset.carouselResponsive) {
            try {
                config.responsive = JSON.parse(element.dataset.carouselResponsive);
            } catch (e) {
                console.warn('Error parsing responsive config:', e);
            }
        }

        return config;
    }

    /**
     * Configurar carrusel
     */
    setupCarousel(carouselId) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData) return;

        const { element, config } = carouselData;

        // Aplicar configuración responsive
        this.applyResponsiveConfig(carouselId);

        // Crear controles
        this.createControls(carouselId);

        // Configurar slides
        this.setupSlides(carouselId);

        // Configurar eventos
        this.setupCarouselEvents(carouselId);

        // Configurar accesibilidad
        this.setupAccessibility(carouselId);

        // Iniciar autoplay si está habilitado
        if (config.autoplay) {
            this.startAutoplay(carouselId);
        }

        // Configurar lazy loading
        if (config.lazyLoad) {
            this.setupLazyLoading(carouselId);
        }

        // Configurar resize observer
        this.setupResizeObserver(carouselId);

        // Mostrar slide inicial
        this.updateSlidePosition(carouselId, false);
    }

    /**
     * Aplicar configuración responsive
     */
    applyResponsiveConfig(carouselId) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData) return;

        const { config } = carouselData;
        const viewport = window.innerWidth;

        // Aplicar configuración responsive
        config.responsive.forEach(breakpoint => {
            if (viewport <= breakpoint.breakpoint) {
                Object.assign(config, breakpoint.settings);
            }
        });
    }

    /**
     * Crear controles del carrusel
     */
    createControls(carouselId) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData) return;

        const { element, config, slides } = carouselData;

        // Crear contenedor de controles si no existe
        let controlsContainer = element.querySelector('.carousel-controls');
        if (!controlsContainer) {
            controlsContainer = VelziaCore.DOM.createElement('div', {
                className: 'carousel-controls'
            });
            element.appendChild(controlsContainer);
        }

        // Crear flechas de navegación
        if (config.showArrows) {
            this.createArrows(carouselId, controlsContainer);
        }

        // Crear dots de navegación
        if (config.showDots) {
            this.createDots(carouselId, controlsContainer);
        }

        // Crear contador
        if (config.showCounter) {
            this.createCounter(carouselId, controlsContainer);
        }
    }

    /**
     * Crear flechas de navegación
     */
    createArrows(carouselId, container) {
        const prevArrow = VelziaCore.DOM.createElement('button', {
            className: 'carousel-arrow carousel-arrow--prev',
            type: 'button',
            'aria-label': 'Slide anterior',
            innerHTML: `
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="15,18 9,12 15,6"></polyline>
                </svg>
            `
        });

        const nextArrow = VelziaCore.DOM.createElement('button', {
            className: 'carousel-arrow carousel-arrow--next',
            type: 'button',
            'aria-label': 'Siguiente slide',
            innerHTML: `
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="9,18 15,12 9,6"></polyline>
                </svg>
            `
        });

        // Event listeners
        VelziaCore.Events.on(prevArrow, 'click', () => this.prev(carouselId));
        VelziaCore.Events.on(nextArrow, 'click', () => this.next(carouselId));

        container.appendChild(prevArrow);
        container.appendChild(nextArrow);
    }

    /**
     * Crear dots de navegación
     */
    createDots(carouselId, container) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData) return;

        const { slides, config } = carouselData;
        const totalDots = Math.ceil(slides.length / config.slidesToScroll);

        const dotsContainer = VelziaCore.DOM.createElement('div', {
            className: 'carousel-dots',
            role: 'tablist',
            'aria-label': 'Navegación de slides'
        });

        for (let i = 0; i < totalDots; i++) {
            const dot = VelziaCore.DOM.createElement('button', {
                className: 'carousel-dot',
                type: 'button',
                role: 'tab',
                'aria-label': `Ir al slide ${i + 1}`,
                'aria-selected': i === 0 ? 'true' : 'false'
            });

            VelziaCore.Events.on(dot, 'click', () => this.goTo(carouselId, i * config.slidesToScroll));

            dotsContainer.appendChild(dot);
        }

        container.appendChild(dotsContainer);
    }

    /**
     * Crear contador de slides
     */
    createCounter(carouselId, container) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData) return;

        const { slides } = carouselData;

        const counter = VelziaCore.DOM.createElement('div', {
            className: 'carousel-counter',
            'aria-live': 'polite',
            innerHTML: `<span class="carousel-counter-current">1</span> / <span class="carousel-counter-total">${slides.length}</span>`
        });

        container.appendChild(counter);
    }

    /**
     * Configurar slides
     */
    setupSlides(carouselId) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData) return;

        const { element, slides, config } = carouselData;

        // Crear contenedor de slides si no existe
        let slidesContainer = element.querySelector('.carousel-slides');
        if (!slidesContainer) {
            slidesContainer = VelziaCore.DOM.createElement('div', {
                className: 'carousel-slides'
            });
            
            // Mover slides al contenedor
            slides.forEach(slide => {
                slidesContainer.appendChild(slide);
            });
            
            element.insertBefore(slidesContainer, element.firstChild);
        }

        // Configurar slides
        slides.forEach((slide, index) => {
            slide.classList.add('carousel-slide');
            slide.setAttribute('aria-hidden', index === 0 ? 'false' : 'true');
            slide.style.width = `${100 / config.slidesToShow}%`;
            
            if (index === 0) {
                slide.classList.add('carousel-slide--active');
            }
        });

        // Configurar contenedor
        slidesContainer.style.width = `${(slides.length / config.slidesToShow) * 100}%`;
        slidesContainer.style.transform = 'translateX(0%)';
    }

    /**
     * Configurar eventos del carrusel
     */
    setupCarouselEvents(carouselId) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData) return;

        const { element, config } = carouselData;

        // Pausar autoplay en hover
        if (config.pauseOnHover && config.autoplay) {
            VelziaCore.Events.on(element, 'mouseenter', () => {
                this.pauseAutoplay(carouselId);
            });

            VelziaCore.Events.on(element, 'mouseleave', () => {
                this.resumeAutoplay(carouselId);
            });
        }

        // Pausar autoplay en focus
        if (config.pauseOnFocus && config.autoplay) {
            VelziaCore.Events.on(element, 'focusin', () => {
                this.pauseAutoplay(carouselId);
            });

            VelziaCore.Events.on(element, 'focusout', () => {
                this.resumeAutoplay(carouselId);
            });
        }

        // Navegación por teclado
        if (config.keyboard) {
            VelziaCore.Events.on(element, 'keydown', (e) => {
                switch (e.key) {
                    case 'ArrowLeft':
                        e.preventDefault();
                        this.prev(carouselId);
                        break;
                    case 'ArrowRight':
                        e.preventDefault();
                        this.next(carouselId);
                        break;
                    case 'Home':
                        e.preventDefault();
                        this.goTo(carouselId, 0);
                        break;
                    case 'End':
                        e.preventDefault();
                        this.goTo(carouselId, carouselData.slides.length - 1);
                        break;
                }
            });
        }

        // Eventos de touch/swipe
        if (config.swipe) {
            this.setupSwipeEvents(carouselId);
        }
    }

    /**
     * Configurar eventos de swipe
     */
    setupSwipeEvents(carouselId) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData) return;

        const { element } = carouselData;

        // Touch events
        VelziaCore.Events.on(element, 'touchstart', (e) => {
            carouselData.touchStartX = e.touches[0].clientX;
        }, { passive: true });

        VelziaCore.Events.on(element, 'touchend', (e) => {
            carouselData.touchEndX = e.changedTouches[0].clientX;
            this.handleSwipe(carouselId);
        }, { passive: true });

        // Mouse events para desktop
        let isMouseDown = false;

        VelziaCore.Events.on(element, 'mousedown', (e) => {
            isMouseDown = true;
            carouselData.touchStartX = e.clientX;
            element.style.cursor = 'grabbing';
        });

        VelziaCore.Events.on(document, 'mousemove', (e) => {
            if (!isMouseDown) return;
            e.preventDefault();
        });

        VelziaCore.Events.on(document, 'mouseup', (e) => {
            if (!isMouseDown) return;
            isMouseDown = false;
            carouselData.touchEndX = e.clientX;
            element.style.cursor = '';
            this.handleSwipe(carouselId);
        });
    }

    /**
     * Manejar swipe
     */
    handleSwipe(carouselId) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData) return;

        const { touchStartX, touchEndX } = carouselData;
        const threshold = 50;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > threshold) {
            if (diff > 0) {
                this.next(carouselId);
            } else {
                this.prev(carouselId);
            }
        }
    }

    /**
     * Configurar accesibilidad
     */
    setupAccessibility(carouselId) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData) return;

        const { element, config } = carouselData;

        // ARIA attributes
        element.setAttribute('role', 'region');
        element.setAttribute('aria-label', 'Carrusel de imágenes');
        element.setAttribute('aria-live', config.autoplay ? 'off' : 'polite');

        // Hacer focusable
        if (!element.hasAttribute('tabindex')) {
            element.setAttribute('tabindex', '0');
        }
    }

    /**
     * Configurar lazy loading
     */
    setupLazyLoading(carouselId) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData) return;

        const { slides } = carouselData;

        slides.forEach((slide, index) => {
            const images = slide.querySelectorAll('img[data-src]');
            
            images.forEach(img => {
                // Cargar imagen del slide actual y adyacentes
                if (index <= 1) {
                    this.loadImage(img);
                }
            });
        });
    }

    /**
     * Cargar imagen lazy
     */
    loadImage(img) {
        if (img.dataset.src && !img.src) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
            
            img.onload = () => {
                img.classList.add('loaded');
            };
        }
    }

    /**
     * Configurar resize observer
     */
    setupResizeObserver(carouselId) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData) return;

        const { element } = carouselData;

        if (window.ResizeObserver) {
            carouselData.resizeObserver = new ResizeObserver(() => {
                this.applyResponsiveConfig(carouselId);
                this.updateSlidePosition(carouselId, false);
            });

            carouselData.resizeObserver.observe(element);
        }
    }

    /**
     * Ir al siguiente slide
     */
    next(carouselId) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData || carouselData.isAnimating) return;

        const { slides, config, currentSlide } = carouselData;
        let nextSlide = currentSlide + config.slidesToScroll;

        if (nextSlide >= slides.length) {
            if (config.loop) {
                nextSlide = 0;
            } else {
                return;
            }
        }

        this.goTo(carouselId, nextSlide);
    }

    /**
     * Ir al slide anterior
     */
    prev(carouselId) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData || carouselData.isAnimating) return;

        const { slides, config, currentSlide } = carouselData;
        let prevSlide = currentSlide - config.slidesToScroll;

        if (prevSlide < 0) {
            if (config.loop) {
                prevSlide = slides.length - config.slidesToScroll;
                if (prevSlide < 0) prevSlide = 0;
            } else {
                return;
            }
        }

        this.goTo(carouselId, prevSlide);
    }

    /**
     * Ir a un slide específico
     */
    goTo(carouselId, slideIndex) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData || carouselData.isAnimating) return;

        const { slides, currentSlide } = carouselData;

        // Validar índice
        slideIndex = Math.max(0, Math.min(slideIndex, slides.length - 1));

        if (slideIndex === currentSlide) return;

        // Actualizar slide actual
        carouselData.currentSlide = slideIndex;

        // Actualizar posición
        this.updateSlidePosition(carouselId, true);

        // Cargar imágenes lazy de slides adyacentes
        this.loadAdjacentImages(carouselId);

        // Disparar evento
        VelziaCore.Events.trigger(carouselData.element, VelziaConstants.events.carouselChange, {
            carouselId,
            currentSlide: slideIndex,
            previousSlide: currentSlide
        });
    }

    /**
     * Actualizar posición de slides
     */
    updateSlidePosition(carouselId, animate = true) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData) return;

        const { element, slides, config, currentSlide } = carouselData;
        const slidesContainer = element.querySelector('.carousel-slides');

        if (!slidesContainer) return;

        // Calcular posición
        const slideWidth = 100 / config.slidesToShow;
        const translateX = -(currentSlide * slideWidth);

        // Aplicar animación
        if (animate) {
            carouselData.isAnimating = true;
            slidesContainer.style.transition = `transform ${config.animationDuration}ms ease-in-out`;
            
            setTimeout(() => {
                carouselData.isAnimating = false;
            }, config.animationDuration);
        } else {
            slidesContainer.style.transition = 'none';
        }

        // Aplicar transformación
        slidesContainer.style.transform = `translateX(${translateX}%)`;

        // Actualizar clases de slides
        this.updateSlideClasses(carouselId);

        // Actualizar controles
        this.updateControls(carouselId);

        // Forzar reflow si no hay animación
        if (!animate) {
            slidesContainer.offsetHeight;
            slidesContainer.style.transition = '';
        }
    }

    /**
     * Actualizar clases de slides
     */
    updateSlideClasses(carouselId) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData) return;

        const { slides, config, currentSlide } = carouselData;

        slides.forEach((slide, index) => {
            const isActive = index >= currentSlide && index < currentSlide + config.slidesToShow;
            
            slide.classList.toggle('carousel-slide--active', isActive);
            slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');
        });
    }

    /**
     * Actualizar controles
     */
    updateControls(carouselId) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData) return;

        const { element, slides, config, currentSlide } = carouselData;

        // Actualizar flechas
        const prevArrow = element.querySelector('.carousel-arrow--prev');
        const nextArrow = element.querySelector('.carousel-arrow--next');

        if (prevArrow && nextArrow) {
            if (config.loop) {
                prevArrow.disabled = false;
                nextArrow.disabled = false;
            } else {
                prevArrow.disabled = currentSlide === 0;
                nextArrow.disabled = currentSlide >= slides.length - config.slidesToShow;
            }
        }

        // Actualizar dots
        const dots = element.querySelectorAll('.carousel-dot');
        const activeDotIndex = Math.floor(currentSlide / config.slidesToScroll);

        dots.forEach((dot, index) => {
            const isActive = index === activeDotIndex;
            dot.classList.toggle('carousel-dot--active', isActive);
            dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });

        // Actualizar contador
        const counter = element.querySelector('.carousel-counter-current');
        if (counter) {
            counter.textContent = currentSlide + 1;
        }
    }

    /**
     * Cargar imágenes de slides adyacentes
     */
    loadAdjacentImages(carouselId) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData || !carouselData.config.lazyLoad) return;

        const { slides, config, currentSlide } = carouselData;

        // Cargar imágenes del slide actual y adyacentes
        for (let i = currentSlide - 1; i <= currentSlide + config.slidesToShow; i++) {
            if (i >= 0 && i < slides.length) {
                const images = slides[i].querySelectorAll('img[data-src]');
                images.forEach(img => this.loadImage(img));
            }
        }
    }

    /**
     * Iniciar autoplay
     */
    startAutoplay(carouselId) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData || !carouselData.config.autoplay) return;

        this.stopAutoplay(carouselId);

        carouselData.autoplayTimer = setInterval(() => {
            this.next(carouselId);
        }, carouselData.config.autoplayDelay);
    }

    /**
     * Detener autoplay
     */
    stopAutoplay(carouselId) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData) return;

        if (carouselData.autoplayTimer) {
            clearInterval(carouselData.autoplayTimer);
            carouselData.autoplayTimer = null;
        }
    }

    /**
     * Pausar autoplay
     */
    pauseAutoplay(carouselId) {
        this.stopAutoplay(carouselId);
    }

    /**
     * Reanudar autoplay
     */
    resumeAutoplay(carouselId) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData || !carouselData.config.autoplay) return;

        this.startAutoplay(carouselId);
    }

    /**
     * Configurar eventos globales
     */
    setupGlobalEvents() {
        // Pausar todos los autoplay cuando la página no está visible
        VelziaCore.Events.on(document, 'visibilitychange', () => {
            this.carousels.forEach((carouselData, carouselId) => {
                if (document.hidden) {
                    this.pauseAutoplay(carouselId);
                } else {
                    this.resumeAutoplay(carouselId);
                }
            });
        });
    }

    /**
     * Generar ID único
     */
    generateId() {
        return `carousel-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Obtener carrusel por elemento
     */
    getByElement(element) {
        const carouselId = element.dataset.carouselId;
        return carouselId ? this.carousels.get(carouselId) : null;
    }

    /**
     * Destruir carrusel
     */
    destroyCarousel(carouselId) {
        const carouselData = this.carousels.get(carouselId);
        if (!carouselData) return;

        // Detener autoplay
        this.stopAutoplay(carouselId);

        // Desconectar resize observer
        if (carouselData.resizeObserver) {
            carouselData.resizeObserver.disconnect();
        }

        // Remover del registro
        this.carousels.delete(carouselId);
    }

    /**
     * Destruir todos los carruseles
     */
    destroy() {
        this.carousels.forEach((carouselData, carouselId) => {
            this.destroyCarousel(carouselId);
        });
    }
}

// Exponer globalmente
window.VelziaCarousel = VelziaCarousel;

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VelziaCarousel;
}