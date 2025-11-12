/**
 * Configuración global de Velzia
 * Define todas las configuraciones, constantes y utilidades del framework
 * 
 * @version 2.0.0
 * @author Velzia Team
 */
window.VelziaConfig = {
    // Configuración de animaciones
    animations: {
        duration: {
            fast: 200,
            normal: 300,
            slow: 500
        },
        easing: 'ease-in-out',
        reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches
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
    
    // Configuración de formularios
    forms: {
        validation: {
            showErrors: true,
            realTimeValidation: true,
            errorClass: 'is-invalid',
            successClass: 'is-valid'
        },
        submission: {
            timeout: 30000,
            retries: 3,
            showLoading: true
        }
    },
    
    // Configuración de búsqueda
    search: {
        minLength: 2,
        debounceDelay: 300,
        maxResults: 10,
        highlightMatches: true
    },
    
    // Configuración de modales
    modals: {
        backdrop: true,
        keyboard: true,
        focus: true,
        animation: true
    },
    
    // Configuración de tooltips
    tooltips: {
        delay: { show: 500, hide: 100 },
        placement: 'top',
        trigger: 'hover focus',
        animation: true
    },
    
    // Configuración de navegación
    navigation: {
        smoothScroll: true,
        scrollOffset: 70,
        mobileBreakpoint: 768,
        stickyOffset: 0
    },
    
    // Configuración de chat
    chat: {
        position: 'bottom-right',
        autoOpen: false,
        showTyping: true,
        maxMessages: 100,
        persistHistory: true
    },
    
    // Configuración de notificaciones
    notifications: {
        position: 'top-right',
        duration: 5000,
        maxVisible: 5,
        animation: true
    },
    
    // Configuración de API
    api: {
        baseUrl: '/api/v1',
        timeout: 10000,
        retries: 3,
        headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
        }
    },
    
    // Configuración de debug
    debug: {
        enabled: false,
        logLevel: 'info', // 'debug', 'info', 'warn', 'error'
        showPerformance: false
    },
    
    // Configuración de accesibilidad
    accessibility: {
        announceChanges: true,
        focusManagement: true,
        keyboardNavigation: true,
        screenReaderSupport: true
    },
    
    // Configuración de rendimiento
    performance: {
        lazyLoading: true,
        imageOptimization: true,
        prefetchLinks: false,
        cacheStrategy: 'stale-while-revalidate'
    }
};

// Constantes globales de Velzia
window.VelziaConstants = {
    // Selectores CSS comunes
    selectors: {
        navbar: '.navbar',
        mobileMenu: '#mobile-menu',
        mobileToggle: '#mobile-menu-button',
        smoothScrollLinks: 'a[href^="#"]',
        forms: 'form[data-velzia-form]',
        modals: '[data-modal]',
        tooltips: '[data-tooltip]',
        accordions: '.accordion',
        tabs: '.tabs',
        carousel: '.carousel',
        chatWidget: '.chat-widget',
        searchInput: '[data-search]',
        loadingElements: '.loading'
    },
    
    // Clases CSS comunes
    classes: {
        active: 'active',
        open: 'open',
        closed: 'closed',
        loading: 'loading',
        disabled: 'disabled',
        hidden: 'hidden',
        visible: 'visible',
        error: 'error',
        success: 'success',
        warning: 'warning',
        info: 'info',
        fadeIn: 'fade-in',
        fadeOut: 'fade-out',
        slideDown: 'slide-down',
        slideUp: 'slide-up'
    },
    
    // Atributos de datos comunes
    dataAttributes: {
        modal: 'data-modal',
        tooltip: 'data-tooltip',
        toggle: 'data-toggle',
        target: 'data-target',
        action: 'data-action',
        validate: 'data-validate',
        search: 'data-search',
        filter: 'data-filter',
        sort: 'data-sort',
        ajax: 'data-ajax',
        confirm: 'data-confirm'
    },
    
    // Eventos personalizados
    events: {
        ready: 'velzia:ready',
        modalOpen: 'velzia:modal:open',
        modalClose: 'velzia:modal:close',
        formSubmit: 'velzia:form:submit',
        formSuccess: 'velzia:form:success',
        formError: 'velzia:form:error',
        searchStart: 'velzia:search:start',
        searchComplete: 'velzia:search:complete',
        navigationChange: 'velzia:navigation:change',
        chatMessage: 'velzia:chat:message',
        notificationShow: 'velzia:notification:show',
        notificationHide: 'velzia:notification:hide'
    },
    
    // Códigos de estado HTTP
    httpStatus: {
        OK: 200,
        CREATED: 201,
        NO_CONTENT: 204,
        BAD_REQUEST: 400,
        UNAUTHORIZED: 401,
        FORBIDDEN: 403,
        NOT_FOUND: 404,
        METHOD_NOT_ALLOWED: 405,
        CONFLICT: 409,
        UNPROCESSABLE_ENTITY: 422,
        INTERNAL_SERVER_ERROR: 500,
        BAD_GATEWAY: 502,
        SERVICE_UNAVAILABLE: 503
    },
    
    // Breakpoints responsivos
    breakpoints: {
        xs: 0,
        sm: 576,
        md: 768,
        lg: 992,
        xl: 1200,
        xxl: 1400
    },
    
    // Timeouts comunes
    timeouts: {
        debounce: 300,
        throttle: 100,
        tooltip: 500,
        notification: 5000,
        loading: 30000,
        retry: 1000
    },
    
    // Expresiones regulares comunes
    regex: {
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        phone: /^[\+]?[1-9][\d]{0,15}$/,
        url: /^https?:\/\/.+/,
        strongPassword: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        alphanumeric: /^[a-zA-Z0-9]+$/,
        numeric: /^\d+$/,
        decimal: /^\d+(\.\d{1,2})?$/
    },
    
    // Mensajes predefinidos
    messages: {
        errors: {
            required: 'Este campo es obligatorio',
            email: 'Ingrese un email válido',
            phone: 'Ingrese un teléfono válido',
            url: 'Ingrese una URL válida',
            minLength: 'Mínimo {min} caracteres',
            maxLength: 'Máximo {max} caracteres',
            pattern: 'Formato inválido',
            network: 'Error de conexión. Intente nuevamente.',
            server: 'Error del servidor. Intente más tarde.',
            timeout: 'La solicitud tardó demasiado. Intente nuevamente.',
            unauthorized: 'No tiene permisos para esta acción',
            notFound: 'Recurso no encontrado',
            validation: 'Por favor, corrija los errores en el formulario'
        },
        success: {
            saved: 'Guardado exitosamente',
            sent: 'Enviado exitosamente',
            updated: 'Actualizado exitosamente',
            deleted: 'Eliminado exitosamente',
            copied: 'Copiado al portapapeles'
        },
        loading: {
            default: 'Cargando...',
            saving: 'Guardando...',
            sending: 'Enviando...',
            processing: 'Procesando...',
            uploading: 'Subiendo...',
            downloading: 'Descargando...'
        }
    }
};

// Utilidades globales de Velzia
window.VelziaUtils = {
    // Detección de navegador y dispositivo
    browser: {
        isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
        isTablet: /iPad|Android(?!.*Mobile)/i.test(navigator.userAgent),
        isDesktop: !/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
        isSafari: /^((?!chrome|android).)*safari/i.test(navigator.userAgent),
        isChrome: /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor),
        isFirefox: /Firefox/.test(navigator.userAgent),
        isEdge: /Edge/.test(navigator.userAgent),
        isIE: /MSIE|Trident/.test(navigator.userAgent)
    },
    
    // Detección de soporte de características
    support: {
        touch: 'ontouchstart' in window,
        webp: false, // Se detectará dinámicamente
        localStorage: typeof Storage !== 'undefined',
        sessionStorage: typeof Storage !== 'undefined',
        geolocation: 'geolocation' in navigator,
        notifications: 'Notification' in window,
        serviceWorker: 'serviceWorker' in navigator,
        intersectionObserver: 'IntersectionObserver' in window,
        mutationObserver: 'MutationObserver' in window
    },
    
    // Información del viewport
    viewport: {
        width: window.innerWidth,
        height: window.innerHeight,
        scrollY: window.pageYOffset,
        scrollX: window.pageXOffset
    }
};

// Detectar soporte de WebP dinámicamente
(function detectWebPSupport() {
    const webP = new Image();
    webP.onload = webP.onerror = function () {
        VelziaUtils.support.webp = (webP.height === 2);
    };
    webP.src = 'data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA';
})();

// Actualizar información del viewport en resize
window.addEventListener('resize', function() {
    VelziaUtils.viewport.width = window.innerWidth;
    VelziaUtils.viewport.height = window.innerHeight;
});

// Actualizar información de scroll
window.addEventListener('scroll', function() {
    VelziaUtils.viewport.scrollY = window.pageYOffset;
    VelziaUtils.viewport.scrollX = window.pageXOffset;
});

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { VelziaConfig, VelziaConstants, VelziaUtils };
}