/**
 * Velzia Navigation - Manejo de navegación y menús
 */



class VelziaNavigation {
    constructor() {
        // Implementar patrón Singleton
        if (VelziaNavigation.instance) {
            return VelziaNavigation.instance;
        }
        
        this.navbar = null;
        this.mobileMenu = null;
        this.mobileToggle = null;
        this.isScrolled = false;
        this.isMobileMenuOpen = false;
        this.lastScrollY = 0;
        this.scrollDirection = 'up';
        this.isInitialized = false;
        
        // Guardar la instancia
        VelziaNavigation.instance = this;
        
        // Bind methods
        this.init = this.init.bind(this);
        this.handleScroll = this.handleScroll.bind(this);
        this.toggleMobileMenu = this.toggleMobileMenu.bind(this);
        this.closeMobileMenu = this.closeMobileMenu.bind(this);
        this.handleResize = this.handleResize.bind(this);
        this.handleKeydown = this.handleKeydown.bind(this);
    }

    /**
     * Inicializar navegación
     */
    init() {
        // Prevenir inicialización múltiple
        if (this.isInitialized) {
            return this;
        }
        
        this.findElements();
        this.setupEventListeners();
        this.setupAccessibility();
        this.updateScrollState();
        
        this.isInitialized = true;
        return this;
    }

    /**
     * Encontrar elementos del DOM
     */
    findElements() {
        // Usar selectores directos para evitar dependencias del sistema antiguo
        this.navbar = document.querySelector('.navbar');
        this.mobileMenu = document.getElementById('mobile-menu');
        this.mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
        this.mobileToggle = document.getElementById('mobile-menu-button');
        
        if (!this.mobileMenu) {
            console.error('❌ [NAVIGATION] Mobile menu no encontrado - ID: mobile-menu');
            // Buscar elementos alternativos
            const alternativeMenus = document.querySelectorAll('[class*="mobile-menu"], [id*="mobile"]');
        } else {
            // Sincronizar estado inicial con las clases CSS
            const hasTranslateXFull = this.mobileMenu.classList.contains('translate-x-full');
            this.isMobileMenuOpen = !hasTranslateXFull;
        }
        
        if (!this.mobileToggle) {
            console.error('❌ [NAVIGATION] Mobile toggle button no encontrado - ID: mobile-menu-button');
            // Buscar elementos alternativos
            const alternativeButtons = document.querySelectorAll('[class*="mobile-menu-toggle"], [class*="hamburger"], button[aria-controls="mobile-menu"]');
        }
    }

    /**
     * Remover event listeners existentes
     */
    removeEventListeners() {
        if (this.mobileToggle) {
            this.mobileToggle.removeEventListener('click', this.toggleMobileMenu);
        }
        
        // Remover listeners de scroll y resize si existen
        window.removeEventListener('scroll', this.handleScroll);
        window.removeEventListener('resize', this.handleResize);
    }

    /**
     * Verificar si VelziaCore.Events.dispatch está disponible
     */
    isVelziaCoreDispatchAvailable() {
        try {
            return typeof VelziaCore !== 'undefined' && 
                   VelziaCore !== null &&
                   typeof VelziaCore.Events === 'object' && 
                   VelziaCore.Events !== null &&
                   typeof VelziaCore.Events.dispatch === 'function';
        } catch (error) {
            console.warn('⚠️ [NAVIGATION] Error verificando VelziaCore:', error);
            return false;
        }
    }

    /**
     * Enviar evento de manera segura
     */
    safeDispatchEvent(eventName, data) {
        if (this.isVelziaCoreDispatchAvailable()) {
            try {
                VelziaCore.Events.dispatch(eventName, data);
                return true;
            } catch (error) {
                console.warn(`⚠️ [NAVIGATION] Error enviando evento ${eventName}:`, error);
                return false;
            }
        } else {
            return false;
        }
    }

    /**
     * Configurar event listeners
     */
    setupEventListeners() {
        // Remover listeners existentes para evitar duplicados
        this.removeEventListeners();
        
        // Verificar disponibilidad de VelziaCore.Events
        const hasVelziaEvents = window.VelziaCore && window.VelziaCore.Events;
        
        // Scroll del navbar con fallback seguro
        const scrollHandler = hasVelziaEvents 
            ? VelziaCore.Events.throttle(this.handleScroll, 16)
            : this.handleScroll;
        window.addEventListener('scroll', scrollHandler);
        
        // Toggle del menú móvil
        if (this.mobileToggle) {
            this.mobileToggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleMobileMenu();
            });
        }
        
        // Cerrar menú móvil al hacer clic fuera
        document.addEventListener('click', (e) => {
            if (this.isMobileMenuOpen && 
                !this.mobileMenu?.contains(e.target) && 
                !this.mobileToggle?.contains(e.target)) {
                this.closeMobileMenu();
            }
        });
        
        // Cerrar menú móvil al cambiar tamaño de ventana con fallback seguro
        const resizeHandler = hasVelziaEvents 
            ? VelziaCore.Events.debounce(this.handleResize, 250)
            : this.handleResize;
        window.addEventListener('resize', resizeHandler);
        
        // Navegación por teclado
        document.addEventListener('keydown', this.handleKeydown);
        
        // Enlaces del menú móvil
        if (this.mobileMenu) {
            const links = this.mobileMenu.querySelectorAll('a');
            links.forEach(link => {
                link.addEventListener('click', () => {
                    // Cerrar menú después de un pequeño delay para permitir la animación
                    setTimeout(this.closeMobileMenu, 150);
                });
            });
        }
        
        // Cerrar menú al hacer clic en el overlay
        if (this.mobileMenuOverlay) {
            this.mobileMenuOverlay.addEventListener('click', () => {
                this.closeMobileMenu();
            });
        }
        
        // Smooth scroll para enlaces internos
        this.setupSmoothScroll();
        
        // Destacar enlace activo
        this.setupActiveLinks();
    }

    /**
     * Configurar accesibilidad
     */
    setupAccessibility() {
        if (this.mobileToggle) {
            // Asegurar que el botón tenga los atributos ARIA correctos
            this.mobileToggle.setAttribute('aria-expanded', 'false');
            this.mobileToggle.setAttribute('aria-controls', 'mobile-menu');
            
            if (!this.mobileToggle.getAttribute('aria-label')) {
                this.mobileToggle.setAttribute('aria-label', 'Abrir menú de navegación');
            }
        }
        
        if (this.mobileMenu) {
            this.mobileMenu.setAttribute('aria-hidden', 'true');
        }
    }

    /**
     * Manejar scroll del navbar
     */
    handleScroll() {
        const currentScrollY = window.pageYOffset;
        const scrollThreshold = VelziaConfig.navigation.scrollThreshold;
        
        // Determinar dirección del scroll
        this.scrollDirection = currentScrollY > this.lastScrollY ? 'down' : 'up';
        this.lastScrollY = currentScrollY;
        
        // Actualizar estado de scroll
        const wasScrolled = this.isScrolled;
        this.isScrolled = currentScrollY > scrollThreshold;
        
        if (wasScrolled !== this.isScrolled) {
            this.updateScrollState();
        }
        
        // Auto-hide navbar en scroll down (opcional)
        if (VelziaConfig.navigation.autoHide) {
            this.updateNavbarVisibility();
        }
    }

    /**
     * Actualizar estado visual del navbar basado en scroll
     */
    updateScrollState() {
        if (!this.navbar) return;
        
        if (this.isScrolled) {
            this.navbar.classList.add('scrolled');
        } else {
            this.navbar.classList.remove('scrolled');
        }
    }

    /**
     * Actualizar visibilidad del navbar
     */
    updateNavbarVisibility() {
        if (!this.navbar) return;
        
        const hideThreshold = 100; // Valor directo en lugar de VelziaConfig
        
        if (this.scrollDirection === 'down' && this.lastScrollY > hideThreshold) {
            this.navbar.classList.add('hidden');
        } else if (this.scrollDirection === 'up') {
            this.navbar.classList.remove('hidden');
        }
    }

    /**
     * Toggle del menú móvil
     */
    toggleMobileMenu() {
        if (!this.mobileMenu) {
            console.error('❌ Mobile menu no encontrado');
            return;
        }
        
        // Usar el estado interno en lugar de depender de las clases CSS
        if (this.isMobileMenuOpen) {
            this.closeMobileMenu();
        } else {
            this.openMobileMenu();
        }
    }

    /**
     * Abrir menú móvil
     */
    openMobileMenu() {
        if (!this.mobileMenu) {
            console.error('❌ [NAVIGATION] No se puede abrir menú - elemento faltante');
            return;
        }
        
        // Mostrar overlay
        if (this.mobileMenuOverlay) {
            this.mobileMenuOverlay.classList.remove('opacity-0', 'pointer-events-none');
            this.mobileMenuOverlay.classList.add('opacity-100', 'pointer-events-auto');
        }
        
        // Usar clases de Tailwind para animación de deslizamiento
        this.mobileMenu.classList.remove('translate-x-full');
        this.mobileMenu.classList.add('translate-x-0');
        
        // Prevenir scroll del body
        document.body.style.overflow = 'hidden';
        
        // Actualizar estado
        this.isMobileMenuOpen = true;
        
        // Actualizar ARIA
        if (this.mobileToggle) {
            this.mobileToggle.setAttribute('aria-expanded', 'true');
        }
        
        // Dispatch evento personalizado
        this.safeDispatchEvent('mobileMenuOpened', {
            menu: this.mobileMenu
        });
    }

    /**
     * Cerrar menú móvil
     */
    closeMobileMenu() {
        if (!this.mobileMenu) {
            console.error('❌ [NAVIGATION] No se puede cerrar menú - elemento faltante');
            return;
        }
        
        // Ocultar overlay
        if (this.mobileMenuOverlay) {
            this.mobileMenuOverlay.classList.remove('opacity-100', 'pointer-events-auto');
            this.mobileMenuOverlay.classList.add('opacity-0', 'pointer-events-none');
        }
        
        // Usar clases de Tailwind para animación de deslizamiento
        this.mobileMenu.classList.remove('translate-x-0');
        this.mobileMenu.classList.add('translate-x-full');
        
        // Actualizar estado
        this.isMobileMenuOpen = false;
        
        // Actualizar ARIA
        if (this.mobileToggle) {
            this.mobileToggle.setAttribute('aria-expanded', 'false');
        }
        
        // Restaurar scroll del body
        document.body.style.overflow = '';
        
        // Dispatch evento personalizado
        this.safeDispatchEvent('mobileMenuClosed', {
            menu: this.mobileMenu
        });
    }

    /**
     * Manejar cambio de tamaño de ventana
     */
    handleResize() {
        // Cerrar menú móvil si la ventana se hace más grande
        if (window.innerWidth >= 992 && this.isMobileMenuOpen) { // 992px = breakpoint lg
            this.closeMobileMenu();
        }
    }

    /**
     * Manejar navegación por teclado
     */
    handleKeydown(e) {
        // Cerrar menú móvil con Escape
        if (e.key === 'Escape' && this.isMobileMenuOpen) {
            this.closeMobileMenu();
            this.mobileToggle?.focus();
        }
        
        // Navegación por teclado en el menú móvil
        if (this.isMobileMenuOpen && this.mobileMenu) {
            this.handleMenuKeyNavigation(e);
        }
    }

    /**
     * Manejar navegación por teclado en el menú
     */
    handleMenuKeyNavigation(e) {
        const focusableElements = this.mobileMenu.querySelectorAll(
            'a, button, [tabindex]:not([tabindex="-1"])'
        );
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        
        if (e.key === 'Tab') {
            // Trap focus dentro del menú
            if (e.shiftKey) {
                if (document.activeElement === firstElement) {
                    e.preventDefault();
                    lastElement.focus();
                }
            } else {
                if (document.activeElement === lastElement) {
                    e.preventDefault();
                    firstElement.focus();
                }
            }
        }
    }

    /**
     * Configurar smooth scroll para enlaces internos
     */
    setupSmoothScroll() {
        const internalLinks = document.querySelectorAll('a[href^="#"]:not([href="#"])');
        
        internalLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                const targetId = link.getAttribute('href').substring(1);
                const target = document.getElementById(targetId);
                
                if (target) {
                    VelziaCore.DOM.scrollTo(target, VelziaConfig.navigation.scrollOffset);
                    
                    // Cerrar menú móvil si está abierto
                    if (this.isMobileMenuOpen) {
                        setTimeout(this.closeMobileMenu, 150);
                    }
                }
            });
        });
    }

    /**
     * Configurar enlaces activos
     */
    setupActiveLinks() {
        const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');
        
        // Destacar enlace activo basado en la URL actual
        this.updateActiveLinks(navLinks);
        
        // Actualizar enlaces activos en scroll (para single page)
        if (VelziaConfig.navigation.highlightOnScroll) {
            const hasVelziaEvents = window.VelziaCore && window.VelziaCore.Events;
            const scrollHandler = hasVelziaEvents 
                ? VelziaCore.Events.throttle(() => this.updateActiveLinksOnScroll(navLinks), 100)
                : () => this.updateActiveLinksOnScroll(navLinks);
            window.addEventListener('scroll', scrollHandler);
        }
    }

    /**
     * Actualizar enlaces activos basado en URL
     */
    updateActiveLinks(links) {
        const currentPath = window.location.pathname;
        
        links.forEach(link => {
            const linkPath = new URL(link.href, window.location.origin).pathname;
            
            if (linkPath === currentPath) {
                link.classList.add(VelziaConstants.classes.active);
                link.setAttribute('aria-current', 'page');
            } else {
                link.classList.remove(VelziaConstants.classes.active);
                link.removeAttribute('aria-current');
            }
        });
    }

    /**
     * Actualizar enlaces activos basado en scroll (para secciones)
     */
    updateActiveLinksOnScroll(links) {
        const sections = document.querySelectorAll('section[id]');
        let currentSection = '';
        
        sections.forEach(section => {
            const rect = section.getBoundingClientRect();
            const offset = VelziaConfig.navigation.scrollOffset + 50;
            
            if (rect.top <= offset && rect.bottom >= offset) {
                currentSection = section.id;
            }
        });
        
        links.forEach(link => {
            const href = link.getAttribute('href');
            if (href && href.startsWith('#')) {
                const targetId = href.substring(1);
                
                if (targetId === currentSection) {
                    link.classList.add(VelziaConstants.classes.active);
                } else {
                    link.classList.remove(VelziaConstants.classes.active);
                }
            }
        });
    }

    /**
     * Ir a una sección específica
     */
    goToSection(sectionId, offset = null) {
        const target = document.getElementById(sectionId);
        if (target) {
            const scrollOffset = offset !== null ? offset : VelziaConfig.navigation.scrollOffset;
            VelziaCore.DOM.scrollTo(target, scrollOffset);
            
            // Cerrar menú móvil si está abierto
            if (this.isMobileMenuOpen) {
                this.closeMobileMenu();
            }
        }
    }

    /**
     * Obtener estado actual de la navegación
     */
    getState() {
        return {
            isScrolled: this.isScrolled,
            isMobileMenuOpen: this.isMobileMenuOpen,
            scrollDirection: this.scrollDirection,
            lastScrollY: this.lastScrollY
        };
    }

    /**
     * Callback para cambios de viewport (llamado desde app.js)
     */
    onResize(viewport) {
        this.handleResize();
    }

    /**
     * Callback para scroll (llamado desde app.js)
     */
    onScroll(viewport) {
        // El scroll ya se maneja internamente
    }

    /**
     * Destruir navegación
     */
    destroy() {
        // Remover event listeners
        window.removeEventListener('scroll', this.handleScroll);
        window.removeEventListener('resize', this.handleResize);
        document.removeEventListener('keydown', this.handleKeydown);
        
        if (this.mobileToggle) {
            this.mobileToggle.removeEventListener('click', this.toggleMobileMenu);
        }
        
        // Cerrar menú móvil
        this.closeMobileMenu();
        
        // Limpiar referencias
        this.navbar = null;
        this.mobileMenu = null;
        this.mobileToggle = null;
    }

    /**
     * Método estático para obtener la instancia (Singleton)
     */
    static getInstance() {
        if (!VelziaNavigation.instance) {
            VelziaNavigation.instance = new VelziaNavigation();
        }
        return VelziaNavigation.instance;
    }

    /**
     * Método estático para resetear la instancia (útil para testing)
     */
    static resetInstance() {
        VelziaNavigation.instance = null;
    }
}

// Exponer globalmente
window.VelziaNavigation = VelziaNavigation;

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VelziaNavigation;
}

// Función para verificar dependencias
function checkDependencies() {
    return window.VelziaCore && 
           window.VelziaCore.Events && 
           typeof window.VelziaCore.Events.throttle === 'function' &&
           typeof window.VelziaCore.Events.debounce === 'function';
}

// Inicialización robusta con verificación de dependencias
function initializeNavigation() {
    if (checkDependencies()) {
        const navigation = VelziaNavigation.getInstance();
        navigation.init();
        return true;
    } else {
        return false;
    }
}

// Inicialización cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    // Intentar inicialización inmediata
    if (!initializeNavigation()) {
        // Si falla, reintentar con intervalos
        let attempts = 0;
        const maxAttempts = 10;
        const retryInterval = 100; // 100ms
        
        const retryTimer = setInterval(() => {
            attempts++;
            
            if (initializeNavigation()) {
                clearInterval(retryTimer);
            } else if (attempts >= maxAttempts) {
                clearInterval(retryTimer);
                console.error('❌ [NAVIGATION] Falló la inicialización después de', maxAttempts, 'intentos');
                // Inicializar sin dependencias como último recurso
                const navigation = VelziaNavigation.getInstance();
                navigation.init();
            }
        }, retryInterval);
    }
});