/**
 * Velzia - Aplicación Principal
 * Inicialización y coordinación de todos los módulos
 */

// Preservar métodos existentes de Velzia Core
const existingVelzia = window.Velzia || {};

// Namespace principal de la aplicación (preservando métodos existentes)
window.Velzia = window.Velzia || {};

/**
 * Clase principal de la aplicación Velzia
 */
class VelziaApp {
    constructor() {
        this.modules = new Map();
        this.initialized = false;
        this.readyCallbacks = [];
        this.version = '1.0.0';
        
        // Bind methods
        this.init = this.init.bind(this);
        this.ready = this.ready.bind(this);
        this.registerModule = this.registerModule.bind(this);
        
        // Auto-inicializar cuando el DOM esté listo
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', this.init);
        } else {
            // DOM ya está listo
            setTimeout(this.init, 0);
        }
    }

    /**
     * Inicializar la aplicación
     */
    async init() {
        if (this.initialized) return;

        try {
            // Verificar dependencias críticas
            this.checkDependencies();
            
            // Inicializar módulos core
            await this.initCoreModules();
            
            // Inicializar módulos de componentes
            await this.initComponentModules();
            
            // Inicializar módulos de páginas
            await this.initPageModules();
            
            // Configurar event listeners globales
            this.setupGlobalEvents();
            
            // Inicializar AOS si está disponible
            this.initAOS();
            
            // Restaurar métodos de Velzia Core si fueron sobrescritos
            this.restoreVelziaCoreAPI();
            
            // Marcar como inicializado
            this.initialized = true;
            
            // Ejecutar callbacks de ready
            this.executeReadyCallbacks();
            
            // Disparar evento de aplicación lista
            if (window.VelziaCore && window.VelziaCore.Events && typeof window.VelziaCore.Events.safeTrigger === 'function') {
                VelziaCore.Events.safeTrigger(document, VelziaConstants.events.ready);
            } else {
                console.warn('⚠️ VelziaCore.Events.safeTrigger no disponible, saltando evento ready');
            }
            
        } catch (error) {
            console.error('❌ Error inicializando Velzia:', error);
            this.handleInitError(error);
        }
    }

    /**
     * Verificar dependencias críticas
     */
    checkDependencies() {
        const required = ['VelziaConfig', 'VelziaConstants', 'VelziaCore'];
        const missing = required.filter(dep => !window[dep]);
        
        if (missing.length > 0) {
            throw new Error(`Dependencias faltantes: ${missing.join(', ')}`);
        }
    }

    /**
     * Inicializar módulos core
     */
    async initCoreModules() {
        const coreModules = [
            'Navigation',
            'Forms',
            'Modals',
            'Notifications'
        ];

        for (const moduleName of coreModules) {
            try {
                if (window[`Velzia${moduleName}`]) {
                    // Registrar la clase como función factory en Velzia Core
                    const moduleClass = window[`Velzia${moduleName}`];
                    const moduleFactory = (options) => {
                        const instance = new moduleClass();
                        if (instance.init) {
                            instance.init(options);
                        }
                        return instance;
                    };
                    
                    // Registrar en el sistema de Velzia Core
                    window.Velzia.registerModule(moduleName.toLowerCase(), moduleFactory);
                    
                    // También mantener en el sistema local para compatibilidad
                    const moduleInstance = new moduleClass();
                    this.registerModule(moduleName.toLowerCase(), moduleInstance);
                    await moduleInstance.init?.();
                }
            } catch (error) {
                console.warn(`⚠️ Error inicializando módulo ${moduleName}:`, error);
            }
        }
    }

    /**
     * Inicializar módulos de componentes
     */
    async initComponentModules() {
        const componentModules = [
            'Accordion',
            'Tabs',
            'Tooltip',
            // 'Carousel', // Desactivado - no se utiliza en el proyecto actual
            'Search',
            'Chat'
        ];

        for (const moduleName of componentModules) {
            try {
                if (window[`Velzia${moduleName}`]) {
                    // Registrar la clase como función factory en Velzia Core
                    const moduleClass = window[`Velzia${moduleName}`];
                    const moduleFactory = (options) => {
                        const instance = new moduleClass();
                        if (instance.init) {
                            instance.init(options);
                        }
                        return instance;
                    };
                    
                    // Registrar en el sistema de Velzia Core
                    window.Velzia.registerModule(moduleName.toLowerCase(), moduleFactory);
                    
                    // También mantener en el sistema local para compatibilidad
                    const moduleInstance = new moduleClass();
                    this.registerModule(moduleName.toLowerCase(), moduleInstance);
                    await moduleInstance.init?.();
                }
            } catch (error) {
                console.warn(`⚠️ Error inicializando componente ${moduleName}:`, error);
            }
        }
    }

    /**
     * Inicializar módulos de páginas
     */
    async initPageModules() {
        const currentPage = this.getCurrentPage();
        const pageModuleName = `VelziaPage${currentPage}`;
        
        if (window[pageModuleName]) {
            try {
                const pageModule = new window[pageModuleName]();
                this.registerModule(`page-${currentPage.toLowerCase()}`, pageModule);
                await pageModule.init?.();
            } catch (error) {
                console.warn(`⚠️ Error inicializando página ${currentPage}:`, error);
            }
        }
    }

    /**
     * Obtener la página actual basada en la URL o atributos del body
     */
    getCurrentPage() {
        // Intentar obtener de data-page en body
        const bodyPage = document.body.dataset.page;
        if (bodyPage) return this.capitalize(bodyPage);
        
        // Obtener de la URL
        const path = window.location.pathname;
        const segments = path.split('/').filter(Boolean);
        
        if (segments.length === 0 || segments[segments.length - 1] === 'index') {
            return 'Index';
        }
        
        const lastSegment = segments[segments.length - 1];
        return this.capitalize(lastSegment.replace(/\.[^/.]+$/, '')); // Remover extensión
    }

    /**
     * Capitalizar primera letra
     */
    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    /**
     * Configurar event listeners globales
     */
    setupGlobalEvents() {
        // Smooth scroll para enlaces internos
        VelziaCore.Events.delegate(document, 'a[href^="#"]', 'click', (e) => {
            e.preventDefault();
            const href = e.target.getAttribute('href');
            // Validar que el href no sea solo '#' (selector vacío)
            if (href && href.length > 1) {
                const target = document.querySelector(href);
                if (target) {
                    VelziaCore.DOM.scrollTo(target, VelziaConfig.navigation.scrollOffset);
                }
            }
        });

        // Manejo de formularios con data-velzia-form
        VelziaCore.Events.delegate(document, '[data-velzia-form]', 'submit', (e) => {
            const formModule = this.getModule('forms');
            if (formModule) {
                formModule.handleSubmit(e);
            }
        });

        // Manejo de modales
        VelziaCore.Events.delegate(document, '[data-modal]', 'click', (e) => {
            e.preventDefault();
            const modalModule = this.getModule('modals');
            if (modalModule) {
                const target = e.target.getAttribute('data-modal');
                modalModule.open(target);
            }
        });

        // Manejo de tooltips
        if (VelziaUtils.support.touch) {
            VelziaCore.Events.delegate(document, '[data-tooltip]', 'click', (e) => {
                const tooltipModule = this.getModule('tooltip');
                if (tooltipModule) {
                    tooltipModule.toggle(e.target);
                }
            });
        }

        // Actualizar viewport info en resize
        window.addEventListener('resize', VelziaCore.Events.debounce(() => {
            VelziaUtils.viewport.width = window.innerWidth;
            VelziaUtils.viewport.height = window.innerHeight;
            
            // Notificar a módulos sobre cambio de viewport
            this.modules.forEach(module => {
                if (module.onResize) {
                    module.onResize(VelziaUtils.viewport);
                }
            });
        }, 250));

        // Actualizar scroll info
        window.addEventListener('scroll', VelziaCore.Events.throttle(() => {
            VelziaUtils.viewport.scrollY = window.pageYOffset;
            VelziaUtils.viewport.scrollX = window.pageXOffset;
            
            // Notificar a módulos sobre scroll
            this.modules.forEach(module => {
                if (module.onScroll) {
                    module.onScroll(VelziaUtils.viewport);
                }
            });
        }, 16)); // ~60fps

        // Manejo de errores globales
        window.addEventListener('error', (e) => {
            this.handleGlobalError(e.error, e.filename, e.lineno);
        });

        // Manejo de promesas rechazadas
        window.addEventListener('unhandledrejection', (e) => {
            this.handleGlobalError(e.reason, 'Promise', 0);
        });
    }

    /**
     * Inicializar AOS (Animate On Scroll)
     */
    initAOS() {
        if (typeof AOS !== 'undefined') {
            AOS.init(VelziaConfig.aos);
        }
    }

    /**
     * Registrar un módulo
     */
    registerModule(name, module) {
        this.modules.set(name, module);
    }

    /**
     * Obtener un módulo registrado
     */
    getModule(name) {
        return this.modules.get(name);
    }

    /**
     * Verificar si un módulo está registrado
     */
    hasModule(name) {
        return this.modules.has(name);
    }

    /**
     * Ejecutar función cuando la aplicación esté lista
     */
    ready(callback) {
        if (this.initialized) {
            callback();
        } else {
            this.readyCallbacks.push(callback);
        }
    }

    /**
     * Ejecutar callbacks de ready
     */
    executeReadyCallbacks() {
        this.readyCallbacks.forEach(callback => {
            try {
                callback();
            } catch (error) {
                console.error('Error ejecutando callback ready:', error);
            }
        });
        this.readyCallbacks = [];
    }

    /**
     * Manejar errores de inicialización
     */
    handleInitError(error) {
        // Mostrar notificación de error si el módulo está disponible
        const notificationModule = this.getModule('notifications');
        if (notificationModule) {
            notificationModule.show({
                type: 'error',
                title: 'Error de Inicialización',
                message: 'Hubo un problema inicializando la aplicación. Recarga la página.',
                persistent: true
            });
        }

        // Enviar error a servicio de logging si está configurado
        if (VelziaConfig.api.errorReporting) {
            this.reportError(error, 'initialization');
        }
    }

    /**
     * Manejar errores globales
     */
    handleGlobalError(error, source, line) {
        if (VelziaConfig.debug.enabled) {
            console.error('🚨 Error global:', error, 'en', source, 'línea', line);
        }

        // Enviar error a servicio de logging
        if (VelziaConfig.api.errorReporting) {
            this.reportError(error, 'global', { source, line });
        }
    }

    /**
     * Reportar error a servicio externo
     */
    async reportError(error, type, context = {}) {
        try {
            await VelziaCore.Http.post('/api/errors', {
                error: error.toString(),
                stack: error.stack,
                type,
                context,
                userAgent: navigator.userAgent,
                url: window.location.href,
                timestamp: new Date().toISOString()
            });
        } catch (reportError) {
            console.warn('No se pudo reportar el error:', reportError);
        }
    }

    /**
     * Destruir la aplicación (para testing o cleanup)
     */
    destroy() {
        // Destruir módulos
        this.modules.forEach(module => {
            if (module.destroy) {
                module.destroy();
            }
        });
        
        this.modules.clear();
        this.initialized = false;
        this.readyCallbacks = [];
        
        // Limpiar AOS
        if (typeof AOS !== 'undefined') {
            AOS.refresh();
        }
    }

    /**
     * Recargar la aplicación
     */
    async reload() {
        this.destroy();
        await this.init();
    }

    /**
     * Obtener información de la aplicación
     */
    getInfo() {
        return {
            version: this.version,
            initialized: this.initialized,
            modules: Array.from(this.modules.keys()),
            config: VelziaConfig,
            utils: VelziaUtils
        };
    }

    /**
     * Restaurar métodos de Velzia Core API
     */
    restoreVelziaCoreAPI() {
        const coreAPIMethods = ['configure', 'init', 'reinit', 'config', 'log', 'module', 'component', 'events'];
        
        if (existingVelzia) {
            coreAPIMethods.forEach(method => {
                if (existingVelzia[method]) {
                    window.Velzia[method] = existingVelzia[method];
                }
            });
        }
    }
}

// Crear instancia global de la aplicación
const velziaApp = new VelziaApp();

// Preservar métodos de Velzia Core antes de asignar la nueva instancia
const coreAPIMethods = ['configure', 'init', 'reinit', 'config', 'log', 'module', 'component', 'events'];
coreAPIMethods.forEach(method => {
    if (existingVelzia[method]) {
        velziaApp[method] = existingVelzia[method];
    }
});

// Asignar la instancia a window.Velzia
window.Velzia = velziaApp;

// Exponer métodos útiles globalmente
window.VelziaReady = (callback) => window.Velzia.ready(callback);

// Configurar modo debug si está habilitado
if (VelziaConfig.debug) {
    window.VelziaDebug = {
        app: velziaApp,
        config: VelziaConfig,
        version: velziaApp.version
    };
}

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VelziaApp;
}