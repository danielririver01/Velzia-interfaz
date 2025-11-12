/**
 * Velzia Notifications - Sistema de notificaciones y mensajes
 */

class VelziaNotifications {
    constructor() {
        this.notifications = new Map();
        this.container = null;
        this.defaultConfig = {
            type: 'info',
            duration: 5000,
            position: 'top-right',
            closable: true,
            persistent: false,
            showProgress: true,
            animation: 'slide'
        };
        
        // Bind methods
        this.init = this.init.bind(this);
        this.show = this.show.bind(this);
        this.hide = this.hide.bind(this);
        this.clear = this.clear.bind(this);
    }

    /**
     * Inicializar sistema de notificaciones
     */
    init() {
        this.createContainer();
        this.setupEventListeners();
    }

    /**
     * Crear contenedor de notificaciones
     */
    createContainer() {
        // Verificar si ya existe
        this.container = document.getElementById('velzia-notifications');
        
        if (!this.container) {
            this.container = VelziaCore.DOM.createElement('div', {
                id: 'velzia-notifications',
                className: 'notifications-container',
                'aria-live': 'polite',
                'aria-label': 'Notificaciones del sistema'
            });
            
            document.body.appendChild(this.container);
        }
    }

    /**
     * Configurar event listeners
     */
    setupEventListeners() {
        // Delegación de eventos para botones de cierre
        VelziaCore.Events.delegate(this.container, '.notification-close', 'click', (e) => {
            e.preventDefault();
            const notification = e.target.closest('.notification');
            if (notification) {
                const notificationId = notification.dataset.notificationId;
                this.hide(notificationId);
            }
        });

        // Pausar auto-hide en hover
        VelziaCore.Events.delegate(this.container, '.notification', 'mouseenter', (e) => {
            const notification = e.target;
            const notificationId = notification.dataset.notificationId;
            const notificationData = this.notifications.get(notificationId);
            
            if (notificationData && notificationData.autoHideTimer) {
                clearTimeout(notificationData.autoHideTimer);
                notificationData.autoHideTimer = null;
                
                // Pausar barra de progreso
                const progressBar = notification.querySelector('.notification-progress');
                if (progressBar) {
                    progressBar.style.animationPlayState = 'paused';
                }
            }
        });

        // Reanudar auto-hide en mouse leave
        VelziaCore.Events.delegate(this.container, '.notification', 'mouseleave', (e) => {
            const notification = e.target;
            const notificationId = notification.dataset.notificationId;
            const notificationData = this.notifications.get(notificationId);
            
            if (notificationData && !notificationData.config.persistent) {
                // Reanudar barra de progreso
                const progressBar = notification.querySelector('.notification-progress');
                if (progressBar) {
                    progressBar.style.animationPlayState = 'running';
                }
                
                // Programar auto-hide con tiempo restante
                const remainingTime = this.getRemainingTime(notificationId);
                if (remainingTime > 0) {
                    notificationData.autoHideTimer = setTimeout(() => {
                        this.hide(notificationId);
                    }, remainingTime);
                }
            }
        });
    }

    /**
     * Mostrar notificación
     */
    show(options = {}) {
        const config = { ...this.defaultConfig, ...options };
        const notificationId = this.generateId();
        
        // Validar configuración
        if (!config.message && !config.title) {
            console.warn('Notificación sin mensaje o título');
            return null;
        }

        // Crear elemento de notificación
        const notification = this.createNotificationElement(notificationId, config);
        
        // Registrar notificación
        this.notifications.set(notificationId, {
            element: notification,
            config,
            createdAt: Date.now(),
            autoHideTimer: null
        });

        // Agregar al contenedor
        this.addToContainer(notification, config.position);

        // Animar entrada
        this.animateIn(notification, config.animation);

        // Configurar auto-hide si no es persistente
        if (!config.persistent && config.duration > 0) {
            this.scheduleAutoHide(notificationId, config.duration);
        }

        // Disparar evento
        VelziaCore.Events.trigger(notification, VelziaConstants.events.notificationShow, {
            notificationId,
            config
        });

        return notificationId;
    }

    /**
     * Crear elemento de notificación
     */
    createNotificationElement(notificationId, config) {
        const notification = VelziaCore.DOM.createElement('div', {
            className: `notification notification--${config.type}`,
            'data-notification-id': notificationId,
            role: 'alert',
            'aria-live': config.type === 'error' ? 'assertive' : 'polite'
        });

        // Icono según el tipo
        const icon = this.getIconForType(config.type);
        
        // Construir contenido
        let content = `
            <div class="notification-content">
                <div class="notification-icon">
                    ${icon}
                </div>
                <div class="notification-text">
        `;

        if (config.title) {
            content += `<div class="notification-title">${config.title}</div>`;
        }

        if (config.message) {
            content += `<div class="notification-message">${config.message}</div>`;
        }

        content += `
                </div>
            </div>
        `;

        // Botón de cierre si es closable
        if (config.closable) {
            content += `
                <button type="button" class="notification-close" aria-label="Cerrar notificación">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            `;
        }

        // Barra de progreso si está habilitada
        if (config.showProgress && !config.persistent && config.duration > 0) {
            content += `
                <div class="notification-progress" style="animation-duration: ${config.duration}ms"></div>
            `;
        }

        notification.innerHTML = content;
        return notification;
    }

    /**
     * Obtener icono para el tipo de notificación
     */
    getIconForType(type) {
        const icons = {
            success: `
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="20,6 9,17 4,12"></polyline>
                </svg>
            `,
            error: `
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="15" y1="9" x2="9" y2="15"></line>
                    <line x1="9" y1="9" x2="15" y2="15"></line>
                </svg>
            `,
            warning: `
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path>
                    <line x1="12" y1="9" x2="12" y2="13"></line>
                    <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
            `,
            info: `
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="16" x2="12" y2="12"></line>
                    <line x1="12" y1="8" x2="12.01" y2="8"></line>
                </svg>
            `
        };

        return icons[type] || icons.info;
    }

    /**
     * Agregar notificación al contenedor
     */
    addToContainer(notification, position) {
        // Configurar posición del contenedor
        this.container.className = `notifications-container notifications-container--${position}`;
        
        // Agregar notificación
        if (position.includes('top')) {
            this.container.appendChild(notification);
        } else {
            this.container.insertBefore(notification, this.container.firstChild);
        }
    }

    /**
     * Animar entrada de notificación
     */
    animateIn(notification, animation) {
        notification.classList.add('notification-entering');
        
        if (animation && animation !== 'fade') {
            notification.classList.add(`notification-${animation}-in`);
        }

        // Forzar reflow para activar la animación
        notification.offsetHeight;
        
        notification.classList.add('notification-visible');

        // Limpiar clases después de la animación
        setTimeout(() => {
            notification.classList.remove('notification-entering');
            if (animation && animation !== 'fade') {
                notification.classList.remove(`notification-${animation}-in`);
            }
        }, VelziaConfig.notifications.animationDuration);
    }

    /**
     * Animar salida de notificación
     */
    animateOut(notification, animation, callback) {
        notification.classList.add('notification-leaving');
        notification.classList.remove('notification-visible');
        
        if (animation && animation !== 'fade') {
            notification.classList.add(`notification-${animation}-out`);
        }

        setTimeout(() => {
            callback();
        }, VelziaConfig.notifications.animationDuration);
    }

    /**
     * Programar auto-hide
     */
    scheduleAutoHide(notificationId, duration) {
        const notificationData = this.notifications.get(notificationId);
        if (!notificationData) return;

        notificationData.autoHideTimer = setTimeout(() => {
            this.hide(notificationId);
        }, duration);
    }

    /**
     * Obtener tiempo restante para auto-hide
     */
    getRemainingTime(notificationId) {
        const notificationData = this.notifications.get(notificationId);
        if (!notificationData || notificationData.config.persistent) return 0;

        const elapsed = Date.now() - notificationData.createdAt;
        const remaining = notificationData.config.duration - elapsed;
        
        return Math.max(0, remaining);
    }

    /**
     * Ocultar notificación
     */
    hide(notificationId) {
        const notificationData = this.notifications.get(notificationId);
        if (!notificationData) return;

        const { element: notification, config } = notificationData;

        // Cancelar auto-hide timer
        if (notificationData.autoHideTimer) {
            clearTimeout(notificationData.autoHideTimer);
        }

        // Animar salida
        this.animateOut(notification, config.animation, () => {
            // Remover del DOM
            notification.remove();
            
            // Remover del registro
            this.notifications.delete(notificationId);

            // Disparar evento
            VelziaCore.Events.trigger(document, VelziaConstants.events.notificationHide, {
                notificationId
            });
        });
    }

    /**
     * Limpiar todas las notificaciones
     */
    clear(type = null) {
        const notificationsToHide = [];

        this.notifications.forEach((notificationData, notificationId) => {
            if (!type || notificationData.config.type === type) {
                notificationsToHide.push(notificationId);
            }
        });

        notificationsToHide.forEach(notificationId => {
            this.hide(notificationId);
        });
    }

    /**
     * Métodos de conveniencia para tipos específicos
     */
    success(message, options = {}) {
        return this.show({
            type: 'success',
            message,
            ...options
        });
    }

    error(message, options = {}) {
        return this.show({
            type: 'error',
            message,
            persistent: true, // Los errores son persistentes por defecto
            ...options
        });
    }

    warning(message, options = {}) {
        return this.show({
            type: 'warning',
            message,
            duration: 7000, // Más tiempo para warnings
            ...options
        });
    }

    info(message, options = {}) {
        return this.show({
            type: 'info',
            message,
            ...options
        });
    }

    /**
     * Mostrar notificación de carga
     */
    loading(message, options = {}) {
        return this.show({
            type: 'info',
            message,
            persistent: true,
            closable: false,
            showProgress: false,
            ...options
        });
    }

    /**
     * Actualizar notificación existente
     */
    update(notificationId, options = {}) {
        const notificationData = this.notifications.get(notificationId);
        if (!notificationData) return;

        const notification = notificationData.element;
        const newConfig = { ...notificationData.config, ...options };

        // Actualizar contenido si se proporciona
        if (options.message || options.title) {
            const textContainer = notification.querySelector('.notification-text');
            if (textContainer) {
                let content = '';
                
                if (newConfig.title) {
                    content += `<div class="notification-title">${newConfig.title}</div>`;
                }
                
                if (newConfig.message) {
                    content += `<div class="notification-message">${newConfig.message}</div>`;
                }
                
                textContainer.innerHTML = content;
            }
        }

        // Actualizar tipo si se proporciona
        if (options.type && options.type !== notificationData.config.type) {
            notification.className = notification.className.replace(
                `notification--${notificationData.config.type}`,
                `notification--${newConfig.type}`
            );
            
            // Actualizar icono
            const iconContainer = notification.querySelector('.notification-icon');
            if (iconContainer) {
                iconContainer.innerHTML = this.getIconForType(newConfig.type);
            }
        }

        // Actualizar configuración
        notificationData.config = newConfig;

        // Reprogramar auto-hide si es necesario
        if (options.duration !== undefined) {
            if (notificationData.autoHideTimer) {
                clearTimeout(notificationData.autoHideTimer);
            }
            
            if (!newConfig.persistent && newConfig.duration > 0) {
                this.scheduleAutoHide(notificationId, newConfig.duration);
            }
        }
    }

    /**
     * Generar ID único para notificación
     */
    generateId() {
        return `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Obtener todas las notificaciones activas
     */
    getActive() {
        return Array.from(this.notifications.keys());
    }

    /**
     * Verificar si hay notificaciones activas
     */
    hasActive() {
        return this.notifications.size > 0;
    }

    /**
     * Obtener notificaciones por tipo
     */
    getByType(type) {
        const result = [];
        this.notifications.forEach((notificationData, notificationId) => {
            if (notificationData.config.type === type) {
                result.push(notificationId);
            }
        });
        return result;
    }

    /**
     * Configurar posición global
     */
    setPosition(position) {
        this.defaultConfig.position = position;
        this.container.className = `notifications-container notifications-container--${position}`;
    }

    /**
     * Destruir sistema de notificaciones
     */
    destroy() {
        // Limpiar todas las notificaciones
        this.clear();

        // Remover contenedor
        if (this.container) {
            this.container.remove();
            this.container = null;
        }

        // Limpiar datos
        this.notifications.clear();
    }
}

// Exponer globalmente
window.VelziaNotifications = VelziaNotifications;

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VelziaNotifications;
}