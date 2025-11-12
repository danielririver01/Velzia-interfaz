/**
 * Velzia - Utilidades Core
 * Funciones auxiliares y utilidades comunes
 */

// Namespace para utilidades
window.VelziaCore = window.VelziaCore || {};

/**
 * Utilidades DOM
 */
VelziaCore.DOM = {
    /**
     * Selector mejorado con soporte para múltiples elementos
     */
    $(selector, context = document) {
        if (typeof selector === 'string') {
            const elements = context.querySelectorAll(selector);
            return elements.length === 1 ? elements[0] : Array.from(elements);
        }
        return selector;
    },

    /**
     * Crear elemento con atributos y contenido
     */
    createElement(tag, attributes = {}, content = '') {
        const element = document.createElement(tag);
        
        Object.entries(attributes).forEach(([key, value]) => {
            if (key === 'className') {
                element.className = value;
            } else if (key === 'dataset') {
                Object.entries(value).forEach(([dataKey, dataValue]) => {
                    element.dataset[dataKey] = dataValue;
                });
            } else {
                element.setAttribute(key, value);
            }
        });
        
        if (content) {
            if (typeof content === 'string') {
                element.innerHTML = content;
            } else {
                element.appendChild(content);
            }
        }
        
        return element;
    },

    /**
     * Verificar si un elemento está visible en el viewport
     */
    isInViewport(element, threshold = 0) {
        const rect = element.getBoundingClientRect();
        const windowHeight = window.innerHeight || document.documentElement.clientHeight;
        const windowWidth = window.innerWidth || document.documentElement.clientWidth;
        
        return (
            rect.top >= -threshold &&
            rect.left >= -threshold &&
            rect.bottom <= windowHeight + threshold &&
            rect.right <= windowWidth + threshold
        );
    },

    /**
     * Obtener la posición de un elemento relativa al documento
     */
    getOffset(element) {
        const rect = element.getBoundingClientRect();
        return {
            top: rect.top + window.pageYOffset,
            left: rect.left + window.pageXOffset,
            width: rect.width,
            height: rect.height
        };
    },

    /**
     * Scroll suave a un elemento
     */
    scrollTo(target, offset = 0, duration = 500) {
        const targetElement = typeof target === 'string' ? document.querySelector(target) : target;
        if (!targetElement) return;

        const targetPosition = this.getOffset(targetElement).top - offset;
        const startPosition = window.pageYOffset;
        const distance = targetPosition - startPosition;
        let startTime = null;

        function animation(currentTime) {
            if (startTime === null) startTime = currentTime;
            const timeElapsed = currentTime - startTime;
            const run = VelziaCore.Math.easeInOutQuad(timeElapsed, startPosition, distance, duration);
            window.scrollTo(0, run);
            if (timeElapsed < duration) requestAnimationFrame(animation);
        }

        requestAnimationFrame(animation);
    },

    /**
     * Agregar/remover clases con animación
     */
    toggleClass(element, className, force) {
        if (force !== undefined) {
            element.classList.toggle(className, force);
        } else {
            element.classList.toggle(className);
        }
        return element.classList.contains(className);
    },

    /**
     * Obtener datos de un elemento
     */
    getData(element, key) {
        return element.dataset[key];
    },

    /**
     * Establecer datos en un elemento
     */
    setData(element, key, value) {
        element.dataset[key] = value;
    }
};

/**
 * Utilidades de eventos
 */
VelziaCore.Events = {
    /**
     * Agregar event listener con opciones avanzadas
     */
    on(element, event, handler, options = {}) {
        if (typeof element === 'string') {
            element = document.querySelector(element);
        }
        
        if (!element) return;

        const wrappedHandler = options.once ? function(e) {
            handler.call(this, e);
            element.removeEventListener(event, wrappedHandler);
        } : handler;

        element.addEventListener(event, wrappedHandler, options);
        return wrappedHandler;
    },

    /**
     * Remover event listener
     */
    off(element, event, handler) {
        if (typeof element === 'string') {
            element = document.querySelector(element);
        }
        
        if (element) {
            element.removeEventListener(event, handler);
        }
    },

    /**
     * Disparar evento personalizado
     */
    trigger(element, eventName, detail = {}) {
        if (typeof element === 'string') {
            element = document.querySelector(element);
        }
        
        if (element) {
            const event = new CustomEvent(eventName, {
                detail,
                bubbles: true,
                cancelable: true
            });
            element.dispatchEvent(event);
        }
    },

    /**
     * Delegación de eventos
     */
    delegate(parent, selector, event, handler) {
        this.on(parent, event, function(e) {
            // Validar que el selector no esté vacío
            if (selector && selector.trim()) {
                const target = e.target.closest(selector);
                if (target && parent.contains(target)) {
                    handler.call(target, e);
                }
            }
        });
    },

    /**
     * Debounce para eventos
     */
    debounce(func, wait, immediate = false) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                timeout = null;
                if (!immediate) func.apply(this, args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func.apply(this, args);
        };
    },

    /**
     * Throttle para eventos
     */
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
};

/**
 * Utilidades matemáticas y animaciones
 */
VelziaCore.Math = {
    /**
     * Función de easing para animaciones
     */
    easeInOutQuad(t, b, c, d) {
        t /= d / 2;
        if (t < 1) return c / 2 * t * t + b;
        t--;
        return -c / 2 * (t * (t - 2) - 1) + b;
    },

    /**
     * Interpolar entre dos valores
     */
    lerp(start, end, factor) {
        return start + (end - start) * factor;
    },

    /**
     * Limitar un valor entre min y max
     */
    clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    },

    /**
     * Mapear un valor de un rango a otro
     */
    map(value, inMin, inMax, outMin, outMax) {
        return (value - inMin) * (outMax - outMin) / (inMax - inMin) + outMin;
    },

    /**
     * Generar número aleatorio en rango
     */
    random(min = 0, max = 1) {
        return Math.random() * (max - min) + min;
    },

    /**
     * Redondear a decimales específicos
     */
    round(value, decimals = 0) {
        return Number(Math.round(value + 'e' + decimals) + 'e-' + decimals);
    }
};

/**
 * Utilidades de strings
 */
VelziaCore.String = {
    /**
     * Capitalizar primera letra
     */
    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    },

    /**
     * Convertir a camelCase
     */
    toCamelCase(str) {
        return str.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
    },

    /**
     * Convertir a kebab-case
     */
    toKebabCase(str) {
        return str.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
    },

    /**
     * Truncar string con ellipsis
     */
    truncate(str, length, suffix = '...') {
        if (str.length <= length) return str;
        return str.substring(0, length - suffix.length) + suffix;
    },

    /**
     * Escapar HTML
     */
    escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    },

    /**
     * Generar slug URL-friendly
     */
    slugify(str) {
        return str
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, '')
            .replace(/[\s_-]+/g, '-')
            .replace(/^-+|-+$/g, '');
    },

    /**
     * Formatear template con variables
     */
    template(str, vars) {
        return str.replace(/\{(\w+)\}/g, (match, key) => {
            return vars.hasOwnProperty(key) ? vars[key] : match;
        });
    }
};

/**
 * Utilidades de validación
 */
VelziaCore.Validation = {
    /**
     * Validar email
     */
    isEmail(email) {
        return VelziaConstants.regex.email.test(email);
    },

    /**
     * Validar teléfono
     */
    isPhone(phone) {
        return VelziaConstants.regex.phone.test(phone);
    },

    /**
     * Validar URL
     */
    isUrl(url) {
        return VelziaConstants.regex.url.test(url);
    },

    /**
     * Validar contraseña fuerte
     */
    isStrongPassword(password) {
        return VelziaConstants.regex.strongPassword.test(password);
    },

    /**
     * Validar longitud
     */
    hasLength(str, min, max) {
        const length = str.length;
        return length >= min && (max === undefined || length <= max);
    },

    /**
     * Validar que no esté vacío
     */
    isRequired(value) {
        return value !== null && value !== undefined && value.toString().trim() !== '';
    },

    /**
     * Validar número
     */
    isNumber(value) {
        return !isNaN(parseFloat(value)) && isFinite(value);
    },

    /**
     * Validar entero
     */
    isInteger(value) {
        return Number.isInteger(Number(value));
    }
};



/**
 * Utilidades de red y AJAX
 */
VelziaCore.Http = {
    /**
     * Realizar petición HTTP
     */
    async request(url, options = {}) {
        const defaults = {
            method: 'GET',
            headers: VelziaConfig.api.headers,
            timeout: VelziaConfig.api.timeout
        };

        const config = { ...defaults, ...options };

        // Crear AbortController para timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), config.timeout);

        try {
            const response = await fetch(url, {
                ...config,
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                return await response.json();
            }

            return await response.text();
        } catch (error) {
            clearTimeout(timeoutId);
            
            if (error.name === 'AbortError') {
                throw new Error('Request timeout');
            }
            
            throw error;
        }
    },

    /**
     * GET request
     */
    get(url, params = {}) {
        const urlObj = new URL(url, window.location.origin);
        Object.entries(params).forEach(([key, value]) => {
            urlObj.searchParams.append(key, value);
        });
        
        return this.request(urlObj.toString());
    },

    /**
     * POST request
     */
    post(url, data = {}) {
        return this.request(url, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    /**
     * PUT request
     */
    put(url, data = {}) {
        return this.request(url, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },

    /**
     * DELETE request
     */
    delete(url) {
        return this.request(url, {
            method: 'DELETE'
        });
    }
};

/**
 * Utilidades de formato
 */
VelziaCore.Format = {
    /**
     * Formatear fecha
     */
    date(date, format = 'DD/MM/YYYY') {
        const d = new Date(date);
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        
        return format
            .replace('DD', day)
            .replace('MM', month)
            .replace('YYYY', year);
    },

    /**
     * Formatear moneda
     */
    currency(amount, currency = 'USD', locale = 'es-ES') {
        return new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: currency
        }).format(amount);
    },

    /**
     * Formatear número
     */
    number(num, decimals = 0, locale = 'es-ES') {
        return new Intl.NumberFormat(locale, {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        }).format(num);
    },

    /**
     * Formatear tamaño de archivo
     */
    fileSize(bytes, decimals = 2) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(decimals)) + ' ' + sizes[i];
    }
};

/**
 * Utilidades de performance
 */
VelziaCore.Performance = {
    /**
     * Medir tiempo de ejecución
     */
    measure(name, fn) {
        const start = performance.now();
        const result = fn();
        const end = performance.now();
        // Eliminado console.log para producción
        return result;
    },

    /**
     * Lazy loading de imágenes
     */
    lazyLoadImages(selector = 'img[data-src]') {
        if (!VelziaUtils.support.intersectionObserver) return;

        const images = document.querySelectorAll(selector);
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });

        images.forEach(img => imageObserver.observe(img));
    },

    /**
     * Precargar recursos
     */
    preload(urls, type = 'fetch') {
        urls.forEach(url => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.href = url;
            link.as = type;
            document.head.appendChild(link);
        });
    }
};

// Asignar referencias a VelziaCore para compatibilidad
if (window.VelziaCore) {
    // Asignar los objetos reales definidos en este archivo
    window.VelziaCore.DOM = VelziaCore.DOM;
    window.VelziaCore.Events = VelziaCore.Events;
    window.VelziaCore.Math = VelziaCore.Math;
    window.VelziaCore.String = VelziaCore.String;
    window.VelziaCore.Validation = VelziaCore.Validation;
    window.VelziaCore.Http = VelziaCore.Http;
    window.VelziaCore.Format = VelziaCore.Format;
    window.VelziaCore.Performance = VelziaCore.Performance;
    window.VelziaCore.HTTP = VelziaCore.Http; // Alias para HTTP
}

/**
 * Función auxiliar para disparar eventos de manera segura
 */
VelziaCore.Events.safeTrigger = function(element, eventName, detail = {}) {
    if (window.VelziaCore && window.VelziaCore.Events && typeof window.VelziaCore.Events.trigger === 'function') {
        return VelziaCore.Events.trigger(element, eventName, detail);
    } else {
        console.warn(`⚠️ VelziaCore.Events no disponible, saltando evento: ${eventName}`);
        return false;
    }
};

// Inicializar utilidades cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (window.Velzia && Velzia.storage) {
            Velzia.storage.cleanup();
        }
        if (VelziaConfig.performance.lazyLoading) {
            VelziaCore.Performance.lazyLoadImages();
        }
    });
} else {
    if (window.Velzia && Velzia.storage) {
        Velzia.storage.cleanup();
    }
    if (VelziaConfig.performance.lazyLoading) {
        VelziaCore.Performance.lazyLoadImages();
    }
}