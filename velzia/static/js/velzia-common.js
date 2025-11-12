/**
 * Velzia - Punto de entrada principal
 * Inicializa la aplicación Velzia con todos sus módulos y componentes
 * 
 * @version 2.0.0
 * @author Velzia Team
 */

// Importar configuración y utilidades core
document.addEventListener('DOMContentLoaded', function() {
    // Verificar que todos los módulos estén disponibles
    if (typeof window.Velzia === 'undefined') {
        console.error('Velzia: Módulo principal no encontrado. Asegúrate de cargar app.js');
        return;
    }

    // Configuración específica para el template
    const velziaConfig = {
        debug: true, // Habilitado para debugging del registro de páginas
        
        // Configuración de componentes
        components: {
            navigation: {
                enabled: true,
                smoothScroll: true,
                highlightActive: true
            },
            forms: {
                enabled: true,
                realTimeValidation: true,
                ajaxSubmission: true
            },
            modals: {
                enabled: true,
                closeOnOverlay: true,
                closeOnEscape: true,
                preventBodyScroll: true
            },
            notifications: {
                enabled: true,
                position: 'top-right',
                duration: 5000,
                showProgress: true
            },
            tooltips: {
                enabled: true,
                trigger: 'hover',
                placement: 'top',
                delay: { show: 500, hide: 100 }
            },
            animations: {
                enabled: true,
                duration: 300,
                easing: 'ease-in-out'
            }
        },
        
        // Configuración de AOS (Animate On Scroll)
        aos: {
            duration: 800,
            easing: 'ease-in-out',
            once: true,
            offset: 100,
            delay: 0,
            disable: function() {
                return window.innerWidth < 768;
            }
        },
        
        // Configuración específica por página
        pages: {
            index: {
                hero: true,
                features: true,
                testimonials: true,
                pricing: true,
                cta: true
            },
            about: {
                team: true,
                timeline: true,
                values: true
            },
            services: {
                serviceCards: true,
                processSteps: true,
                testimonials: true
            },
            portfolio: {
                gallery: true,
                filters: true,
                lightbox: true
            },
            contact: {
                form: true,
                map: true,
                info: true
            },
            pricing: {
                tables: true,
                calculator: true,
                comparison: true
            },
            blog: {
                searchFunction: true,
                categoryFilter: true,
                relatedPosts: true
            },
            products: {
                searchFunction: true,
                comparisonTable: true
            },
            faq: {
                searchFunction: true,
                categoryFilter: true,
                feedbackSystem: true
            },
            contact: {
                formValidation: true,
                mapIntegration: true,
                quickActions: true,
                officeHours: true
            }
        }
    };

    /**
     * Verifica si Velzia está completamente cargado y listo
     */
    function checkVelziaReadiness() {
        // Verificar que el objeto principal exista
        if (typeof window.Velzia === 'undefined') {
            console.warn('🔍 window.Velzia no está definido');
            return { ready: false, missing: ['window.Velzia'] };
        }
        
        const requiredMethods = ['configure', 'init', 'reinit'];
        const missing = [];
        
        for (const method of requiredMethods) {
            const methodType = typeof window.Velzia[method];
            
            if (methodType !== 'function') {
                missing.push(`window.Velzia.${method} (${methodType})`);
            }
        }
        
        // Verificar también propiedades críticas
        const requiredProperties = ['config', 'log', 'module', 'component'];
        for (const prop of requiredProperties) {
            const propType = typeof window.Velzia[prop];
            
            if (propType === 'undefined') {
                missing.push(`window.Velzia.${prop} (undefined)`);
            }
        }
        
        return {
            ready: missing.length === 0,
            missing: missing
        };
    }

    /**
     * Espera hasta que Velzia esté completamente cargado
     */
    function waitForVelzia(callback, maxAttempts = 50, interval = 100) {
        let attempts = 0;
        
        const checkAndRetry = () => {
            attempts++;
            const readiness = checkVelziaReadiness();
            
            if (!readiness.ready) {
                console.warn('Métodos/propiedades faltantes:', readiness.missing);
            }
            
            if (readiness.ready) {
                callback();
            } else if (attempts < maxAttempts) {
                setTimeout(checkAndRetry, interval);
            } else {
                console.error('❌ Timeout esperando a Velzia. Métodos faltantes:', readiness.missing);
                console.error('window.Velzia actual:', window.Velzia);
                
                // Intentar inicialización de emergencia
                callback(new Error(`Timeout esperando a Velzia. Faltantes: ${readiness.missing.join(', ')}`));
            }
        };
        
        checkAndRetry();
    }

    // Función para inicializar Velzia
    function initializeVelzia() {
        waitForVelzia(function(error) {
            if (error) {
                console.error('Velzia: Error durante la espera', error);
                initializeFallbackFunctionality();
                return;
            }
            
            try {
                // Configurar Velzia con la configuración global
                window.Velzia.configure(velziaConfig);
                
                // Inicializar si no está ya inicializado
                if (!window.Velzia.config.initialized) {
                    window.Velzia.init();
                }
                
                // Detectar página actual y cargar módulo específico
                const currentPage = detectCurrentPage();
                if (currentPage && velziaConfig.pages[currentPage]) {
                    // Diferir la carga del módulo para permitir que los scripts de página se ejecuten primero
                    setTimeout(() => {
                        loadPageModule(currentPage);
                    }, 100); // 100ms es suficiente para que index.js se ejecute
                }

                // Configurar AOS si está disponible
                if (typeof AOS !== 'undefined') {
                    AOS.init(velziaConfig.aos);
                }
                
            } catch (error) {
                console.error('Velzia: Error durante la inicialización', error);
                
                // Intentar mostrar información de debug
                if (window.Velzia && window.Velzia.log) {
                    window.Velzia.log.error('Error en inicialización', error);
                }
                
                // Fallback a funcionalidad básica
                initializeFallbackFunctionality();
            }
        });
    }

    // Inicializar Velzia cuando el DOM esté listo
    initializeVelzia();
});

/**
 * Detecta la página actual basándose en la URL o atributos del body
 */
function detectCurrentPage() {
    // Verificar atributo data-page en el body
    const bodyPage = document.body.getAttribute('data-page');
    if (bodyPage) {
        return bodyPage;
    }
    
    // Detectar basándose en la URL
    const path = window.location.pathname;
    const segments = path.split('/').filter(segment => segment.length > 0);
    
    // Página principal
    if (segments.length === 0 || path === '/') {
        return 'index';
    }
    
    // Otras páginas
    const pageMap = {
        'about': 'about',
        'services': 'services', 
        'portfolio': 'portfolio',
        'contact': 'contact',
        'pricing': 'pricing',
        'blog': 'blog',
        'products': 'products',
        'faq': 'faq'
    };
    
    return pageMap[segments[0]] || null;
}

/**
 * Carga el módulo específico de la página actual
 */
function loadPageModule(pageName) {
    const moduleClass = `Velzia${pageName.charAt(0).toUpperCase() + pageName.slice(1)}Page`;
    
    // Verificar si el módulo ya está cargado
    if (typeof window[moduleClass] === 'undefined') {
        console.warn(`⚠️ [Velzia Warning] ${moduleClass} no está definido aún, omitiendo registro automático`);
        return;
    }
    
    try {
        // Verificar si Velzia.module está disponible
        if (window.Velzia && typeof window.Velzia.module === 'function') {
            // Registrar el módulo con Velzia
            window.Velzia.module(pageName, window[moduleClass]);
        } else {
            console.warn('Velzia.module no está disponible, inicializando módulo directamente');
            
            // Inicializar directamente si es posible
            if (typeof window[moduleClass] === 'function') {
                const instance = new window[moduleClass]();
                if (typeof instance.init === 'function') {
                    instance.init();
                }
            }
        }
    } catch (error) {
        console.error(`Error cargando módulo ${moduleClass}:`, error);
        
        // Intentar inicialización directa como fallback
        try {
            if (typeof window[moduleClass] === 'function') {
                const instance = new window[moduleClass]();
                if (typeof instance.init === 'function') {
                    instance.init();
                }
            }
        } catch (fallbackError) {
            console.error(`Error en fallback para ${moduleClass}:`, fallbackError);
        }
    }
}

/**
 * Inicializa funcionalidad básica cuando Velzia no está disponible
 */
function initializeFallbackFunctionality() {
    try {
        // Inicializar AOS si está disponible
        if (typeof AOS !== 'undefined') {
            AOS.init({
                duration: 800,
                easing: 'ease-in-out',
                once: true,
                offset: 100
            });
        }
        
        // Inicializar interacciones básicas
        initializeBasicInteractions();
        
    } catch (error) {
        console.error('Error en funcionalidad de fallback:', error);
    }
}

/**
 * Inicializa interacciones básicas sin dependencias de Velzia
 */
function initializeBasicInteractions() {
    // Menú móvil básico
    const mobileToggle = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (mobileToggle && mobileMenu) {
        mobileToggle.addEventListener('click', function() {
            const isOpen = mobileMenu.classList.contains('open');
            
            if (isOpen) {
                mobileMenu.classList.remove('open');
                mobileToggle.setAttribute('aria-expanded', 'false');
            } else {
                mobileMenu.classList.add('open');
                mobileToggle.setAttribute('aria-expanded', 'true');
            }
        });
    }
    
    // Scroll suave para enlaces internos
    const smoothScrollLinks = document.querySelectorAll('a[href^="#"]');
    smoothScrollLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Cerrar menú móvil al hacer clic en enlaces
    const mobileMenuLinks = mobileMenu ? mobileMenu.querySelectorAll('a') : [];
    mobileMenuLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (mobileMenu.classList.contains('open')) {
                mobileMenu.classList.remove('open');
                if (mobileToggle) {
                    mobileToggle.setAttribute('aria-expanded', 'false');
                }
            }
        });
    });
}

// Función global para reinicializar Velzia
window.VelziaReinit = function() {
    if (window.Velzia && typeof window.Velzia.reinit === 'function') {
        window.Velzia.reinit();
    }
};

// Exportar funciones útiles
window.VelziaCommon = {
    detectCurrentPage,
    loadPageModule,
    initializeFallbackFunctionality,
    reinit: window.VelziaReinit
};