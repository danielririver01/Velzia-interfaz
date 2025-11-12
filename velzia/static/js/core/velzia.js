
/**
 * Velzia Core - Sistema principal de la aplicación
 * Proporciona la funcionalidad base y gestión de módulos
 */

// Namespace principal de Velzia
window.Velzia = window.Velzia || {};

// Referencia local para simplificar el código
var Velzia = window.Velzia;

// Configuración global
Velzia.config = {
    debug: false,
    version: '1.0.0',
    modules: {},
    components: {},
    pages: {},
    initialized: false
};

// Sistema de logging
Velzia.log = {
    info: function(message, data) {
        if (Velzia.config.debug) {
            console.log('[Velzia Info]', message, data || '');
        }
    },
    
    warn: function(message, data) {
        if (Velzia.config.debug) {
            console.warn('[Velzia Warning]', message, data || '');
        }
    },
    
    error: function(message, error) {
        console.error('[Velzia Error]', message, error || '');
    }
};

// Gestión de módulos
Velzia.module = {
    register: function(name, module) {
        if (typeof module === 'function') {
            Velzia.config.modules[name] = module;
            Velzia.log.info(`Módulo registrado: ${name}`);
        } else {
            Velzia.log.error(`Error al registrar módulo: ${name}`, 'El módulo debe ser una función');
        }
    },
    
    get: function(name) {
        return Velzia.config.modules[name] || null;
    },
    
    init: function(name, options) {
        const module = this.get(name);
        if (module) {
            try {
                return module(options || {});
            } catch (error) {
                Velzia.log.error(`Error al inicializar módulo: ${name}`, error);
                return null;
            }
        } else {
            Velzia.log.warn(`Módulo no encontrado: ${name}`);
            return null;
        }
    }
};

// Gestión de componentes
Velzia.component = {
    register: function(name, component) {
        if (typeof component === 'object' && component.init) {
            Velzia.config.components[name] = component;
            Velzia.log.info(`Componente registrado: ${name}`);
        } else {
            Velzia.log.error(`Error al registrar componente: ${name}`, 'El componente debe tener un método init');
        }
    },
    
    get: function(name) {
        return Velzia.config.components[name] || null;
    },
    
    init: function(name, options) {
        const component = this.get(name);
        if (component && component.init) {
            try {
                return component.init(options || {});
            } catch (error) {
                Velzia.log.error(`Error al inicializar componente: ${name}`, error);
                return null;
            }
        } else {
            Velzia.log.warn(`Componente no encontrado: ${name}`);
            return null;
        }
    },
    
    initAll: function(options) {
        const results = {};
        Object.keys(Velzia.config.components).forEach(name => {
            results[name] = this.init(name, options);
        });
        return results;
    }
};

// Gestión de páginas
Velzia.page = {
    register: function(name, page) {
        // Validación ultra-robusta para detectar método init
        let hasInitMethod = false;
        let debugInfo = {
            pageType: typeof page,
            isObject: page && typeof page === 'object',
            hasInit: false,
            initType: 'undefined',
            constructorName: 'Unknown',
            prototypeInit: false,
            methods: []
        };
        
        if (page && typeof page === 'object') {
            debugInfo.constructorName = page.constructor ? page.constructor.name : 'No constructor';
            
            // Método 1: Verificar directamente en la instancia
            if (typeof page.init === 'function') {
                hasInitMethod = true;
                debugInfo.hasInit = true;
                debugInfo.initType = 'direct';
            }
            
            // Método 2: Verificar en el prototipo
            if (!hasInitMethod && page.constructor && page.constructor.prototype) {
                if (typeof page.constructor.prototype.init === 'function') {
                    hasInitMethod = true;
                    debugInfo.prototypeInit = true;
                    debugInfo.initType = 'prototype';
                }
            }
            
            // Método 3: Verificar usando Object.getPrototypeOf
            if (!hasInitMethod) {
                try {
                    const proto = Object.getPrototypeOf(page);
                    if (proto && typeof proto.init === 'function') {
                        hasInitMethod = true;
                        debugInfo.initType = 'getPrototypeOf';
                    }
                } catch (e) {
                    // Ignorar errores de acceso al prototipo
                }
            }
            
            // Método 4: Verificar usando hasOwnProperty y in operator
            if (!hasInitMethod) {
                if ('init' in page && typeof page.init === 'function') {
                    hasInitMethod = true;
                    debugInfo.initType = 'in_operator';
                }
            }
            
            // Obtener lista de métodos para debug
            try {
                const proto = Object.getPrototypeOf(page);
                if (proto) {
                    debugInfo.methods = Object.getOwnPropertyNames(proto).filter(name => {
                        try {
                            return typeof page[name] === 'function';
                        } catch (e) {
                            return false;
                        }
                    });
                }
            } catch (e) {
                debugInfo.methods = ['Error getting methods'];
            }
        }
        
        if (hasInitMethod) {
            Velzia.config.pages[name] = page;
            Velzia.log.info(`Página registrada: ${name}`);
        } else {
            Velzia.log.error(`Error al registrar página: ${name}`, 'La página debe tener un método init', debugInfo);
        }
    },
    
    get: function(name) {
        return Velzia.config.pages[name] || null;
    },
    
    init: function(name, options) {
        const page = this.get(name);
        if (page && page.init) {
            try {
                return page.init(options || {});
            } catch (error) {
                Velzia.log.error(`Error al inicializar página: ${name}`, error);
                return null;
            }
        } else {
            Velzia.log.warn(`Página no encontrada: ${name}`);
            return null;
        }
    },
    
    getCurrentPage: function() {
        const body = document.body;
        return body ? body.getAttribute('data-page') : null;
    }
};

// Aliases para compatibilidad y API más intuitiva
// Páginas
Velzia.registerPage = function(name, page) {
    return Velzia.page.register(name, page);
};
Velzia.getPage = function(name) {
    return Velzia.page.get(name);
};
Velzia.initPage = function(name, options) {
    return Velzia.page.init(name, options);
};

// Módulos
Velzia.registerModule = function(name, module) {
    return Velzia.module.register(name, module);
};
Velzia.getModule = function(name) {
    return Velzia.module.get(name);
};
Velzia.initModule = function(name, options) {
    return Velzia.module.init(name, options);
};

// Componentes
Velzia.registerComponent = function(name, component) {
    return Velzia.component.register(name, component);
};
Velzia.getComponent = function(name) {
    return Velzia.component.get(name);
};
Velzia.initComponent = function(name, options) {
    return Velzia.component.init(name, options);
};

// Utilidades DOM
Velzia.dom = {
    ready: function(callback) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', callback);
        } else {
            callback();
        }
    },
    
    find: function(selector, context) {
        context = context || document;
        return context.querySelector(selector);
    },
    
    findAll: function(selector, context) {
        context = context || document;
        return Array.from(context.querySelectorAll(selector));
    },
    
    addClass: function(element, className) {
        if (element && className) {
            element.classList.add(className);
        }
    },
    
    removeClass: function(element, className) {
        if (element && className) {
            element.classList.remove(className);
        }
    },
    
    toggleClass: function(element, className) {
        if (element && className) {
            element.classList.toggle(className);
        }
    },
    
    hasClass: function(element, className) {
        return element && className ? element.classList.contains(className) : false;
    }
};

// Sistema de eventos
Velzia.events = {
    listeners: {},
    
    on: function(event, callback) {
        if (!this.listeners[event]) {
            this.listeners[event] = [];
        }
        this.listeners[event].push(callback);
    },
    
    off: function(event, callback) {
        if (this.listeners[event]) {
            const index = this.listeners[event].indexOf(callback);
            if (index > -1) {
                this.listeners[event].splice(index, 1);
            }
        }
    },
    
    emit: function(event, data) {
        if (this.listeners[event]) {
            this.listeners[event].forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    Velzia.log.error(`Error en evento ${event}:`, error);
                }
            });
        }
    }
};

// Gestión de almacenamiento
Velzia.storage = {
    /**
     * Guardar en localStorage con expiración opcional
     */
    set: function(key, value, expireMinutes) {
        try {
            const data = {
                value: value,
                timestamp: Date.now(),
                expire: expireMinutes ? Date.now() + (expireMinutes * 60 * 1000) : null
            };
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (e) {
            Velzia.log.error('Error saving to localStorage:', e);
            return false;
        }
    },

    /**
     * Obtener de localStorage
     */
    get: function(key) {
        try {
            const item = localStorage.getItem(key);
            if (!item) return null;

            const data = JSON.parse(item);
            
            // Verificar expiración
            if (data.expire && Date.now() > data.expire) {
                localStorage.removeItem(key);
                return null;
            }

            return data.value;
        } catch (e) {
            Velzia.log.error('Error reading from localStorage:', e);
            return null;
        }
    },

    /**
     * Remover de localStorage
     */
    remove: function(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (e) {
            Velzia.log.error('Error removing from localStorage:', e);
            return false;
        }
    },

    /**
     * Limpiar localStorage expirado
     */
    cleanup: function() {
        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                this.get(key); // Esto removerá automáticamente los expirados
            });
        } catch (e) {
            Velzia.log.error('Error cleaning localStorage:', e);
        }
    }
};

// Alias para compatibilidad con código existente
window.VelziaCore = {
    // Referencia a las utilidades de DOM
    DOM: null, // Se inicializará desde utils.js
    
    // Referencia a las utilidades de eventos
    Events: null, // Se inicializará desde utils.js
    
    // Referencia a las utilidades matemáticas
    Math: null, // Se inicializará desde utils.js
    
    // Referencia a las utilidades de string
    String: null, // Se inicializará desde utils.js
    
    // Referencia a las utilidades de validación
    Validation: null, // Se inicializará desde utils.js
    
    // Referencia a las utilidades HTTP
    Http: null, // Se inicializará desde utils.js
    
    // Referencia a las utilidades de formato
    Format: null, // Se inicializará desde utils.js
    
    // Referencia a las utilidades de performance
    Performance: null, // Se inicializará desde utils.js
    
    // Referencia a las utilidades HTTP (alias)
    HTTP: null // Se inicializará desde utils.js
};

// Configuración principal
Velzia.configure = window.Velzia.configure = function(options) {
    if (!options || typeof options !== 'object') {
        Velzia.log.error('Configuración inválida: se esperaba un objeto');
        return false;
    }
    
    Velzia.log.info('Configurando Velzia', options);
    
    // Configurar debug
    if (typeof options.debug === 'boolean') {
        Velzia.config.debug = options.debug;
    }
    
    // Configurar versión si se proporciona
    if (options.version) {
        Velzia.config.version = options.version;
    }
    
    // Registrar componentes si se proporcionan
    if (options.components && typeof options.components === 'object') {
        Object.keys(options.components).forEach(name => {
            const componentConfig = options.components[name];
            if (componentConfig && typeof componentConfig === 'object') {
                // Almacenar configuración del componente
                Velzia.config.components[name] = Velzia.config.components[name] || {};
                Object.assign(Velzia.config.components[name], componentConfig);
            }
        });
    }
    
    // Registrar páginas si se proporcionan
    if (options.pages && typeof options.pages === 'object') {
        Object.keys(options.pages).forEach(name => {
            const pageConfig = options.pages[name];
            if (pageConfig && typeof pageConfig === 'object') {
                // Almacenar configuración de la página
                Velzia.config.pages[name] = Velzia.config.pages[name] || {};
                Object.assign(Velzia.config.pages[name], pageConfig);
            }
        });
    }
    
    // Configurar AOS si se proporciona
    if (options.aos && typeof options.aos === 'object') {
        Velzia.config.aos = options.aos;
    }
    
    // Emitir evento de configuración
    Velzia.events.emit('velzia:configure', options);
    
    return true;
};

// Inicialización principal
Velzia.init = window.Velzia.init = function(options) {
    if (Velzia.config.initialized) {
        Velzia.log.warn('Velzia ya está inicializado');
        return;
    }
    
    // Configurar opciones
    options = options || {};
    Velzia.config.debug = options.debug || false;
    
    Velzia.log.info('Inicializando Velzia Core', `v${Velzia.config.version}`);
    
    // Marcar como inicializado
    Velzia.config.initialized = true;
    
    // Emitir evento de inicialización
    Velzia.events.emit('velzia:init', Velzia.config);
    
    Velzia.log.info('Velzia Core inicializado correctamente');
};

// Reinicialización para contenido dinámico
Velzia.reinit = window.Velzia.reinit = function(options) {
    Velzia.log.info('Reinicializando Velzia');
    
    // Reinicializar componentes
    Velzia.component.initAll(options);
    
    // Reinicializar página actual si existe
    const currentPage = Velzia.page.getCurrentPage();
    if (currentPage) {
        Velzia.page.init(currentPage, options);
    }
    
    // Emitir evento de reinicialización
    Velzia.events.emit('velzia:reinit', options);
};

// Exportar para compatibilidad
window.VelziaCore = Velzia;

Velzia.log.info('Velzia Core cargado');