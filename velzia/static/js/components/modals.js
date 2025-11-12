/**
 * Velzia Modals - Manejo de ventanas modales y overlays
 */

class VelziaModals {
    constructor() {
        this.modals = new Map();
        this.activeModal = null;
        this.modalStack = [];
        this.scrollPosition = 0;
        
        // Bind methods
        this.init = this.init.bind(this);
        this.open = this.open.bind(this);
        this.close = this.close.bind(this);
        this.handleKeydown = this.handleKeydown.bind(this);
        this.handleOverlayClick = this.handleOverlayClick.bind(this);
    }

    /**
     * Inicializar sistema de modales
     */
    init() {
        this.findAndRegisterModals();
        this.setupEventListeners();
        this.setupAccessibility();
    }

    /**
     * Encontrar y registrar todos los modales
     */
    findAndRegisterModals() {
        const modals = document.querySelectorAll('[data-modal-id]');
        
        modals.forEach(modal => {
            this.registerModal(modal);
        });
    }

    /**
     * Registrar un modal específico
     */
    registerModal(modalElement) {
        const modalId = modalElement.dataset.modalId;
        if (!modalId) {
            console.warn('Modal sin ID encontrado:', modalElement);
            return;
        }

        const config = this.parseModalConfig(modalElement);
        
        this.modals.set(modalId, {
            element: modalElement,
            config,
            isOpen: false,
            focusableElements: [],
            previousFocus: null
        });

        // Configurar modal
        this.setupModal(modalId);
    }

    /**
     * Parsear configuración del modal
     */
    parseModalConfig(modalElement) {
        return {
            closeOnOverlay: modalElement.dataset.closeOnOverlay !== 'false',
            closeOnEscape: modalElement.dataset.closeOnEscape !== 'false',
            preventBodyScroll: modalElement.dataset.preventBodyScroll !== 'false',
            autoFocus: modalElement.dataset.autoFocus !== 'false',
            persistent: modalElement.dataset.persistent === 'true',
            size: modalElement.dataset.size || 'medium',
            animation: modalElement.dataset.animation || 'fade'
        };
    }

    /**
     * Configurar un modal específico
     */
    setupModal(modalId) {
        const modalData = this.modals.get(modalId);
        if (!modalData) return;

        const modal = modalData.element;

        // Asegurar estructura correcta
        this.ensureModalStructure(modal);

        // Encontrar elementos enfocables
        this.updateFocusableElements(modalId);

        // Configurar botones de cierre
        this.setupCloseButtons(modalId);

        // Configurar ARIA
        this.setupModalAria(modalId);

        // Ocultar modal inicialmente
        modal.style.display = 'none';
        modal.setAttribute('aria-hidden', 'true');
    }

    /**
     * Asegurar que el modal tenga la estructura correcta
     */
    ensureModalStructure(modal) {
        // Verificar que tenga overlay
        if (!modal.classList.contains('modal-overlay')) {
            modal.classList.add('modal-overlay');
        }

        // Verificar que tenga contenido
        let content = modal.querySelector('.modal-content');
        if (!content) {
            content = VelziaCore.DOM.createElement('div', {
                className: 'modal-content'
            });
            
            // Mover todo el contenido actual al contenedor
            while (modal.firstChild) {
                content.appendChild(modal.firstChild);
            }
            
            modal.appendChild(content);
        }

        // Verificar que tenga header si no es un modal simple
        if (!modal.querySelector('.modal-header') && !modal.dataset.simple) {
            const header = VelziaCore.DOM.createElement('div', {
                className: 'modal-header'
            });
            
            const title = modal.dataset.title || 'Modal';
            header.innerHTML = `
                <h3 class="modal-title">${title}</h3>
                <button type="button" class="modal-close" aria-label="Cerrar modal">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            `;
            
            content.insertBefore(header, content.firstChild);
        }
    }

    /**
     * Actualizar elementos enfocables del modal
     */
    updateFocusableElements(modalId) {
        const modalData = this.modals.get(modalId);
        if (!modalData) return;

        const modal = modalData.element;
        const focusableSelectors = [
            'button:not([disabled])',
            'input:not([disabled])',
            'textarea:not([disabled])',
            'select:not([disabled])',
            'a[href]',
            '[tabindex]:not([tabindex="-1"])'
        ].join(', ');

        modalData.focusableElements = Array.from(modal.querySelectorAll(focusableSelectors));
    }

    /**
     * Configurar botones de cierre
     */
    setupCloseButtons(modalId) {
        const modalData = this.modals.get(modalId);
        if (!modalData) return;

        const modal = modalData.element;
        const closeButtons = modal.querySelectorAll('.modal-close, [data-modal-close]');

        closeButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.close(modalId);
            });
        });
    }

    /**
     * Configurar ARIA para el modal
     */
    setupModalAria(modalId) {
        const modalData = this.modals.get(modalId);
        if (!modalData) return;

        const modal = modalData.element;
        
        // Configurar role y ARIA
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        
        // Buscar título para aria-labelledby
        const title = modal.querySelector('.modal-title');
        if (title) {
            const titleId = title.id || `modal-title-${modalId}`;
            title.id = titleId;
            modal.setAttribute('aria-labelledby', titleId);
        }

        // Buscar descripción para aria-describedby
        const description = modal.querySelector('.modal-description');
        if (description) {
            const descId = description.id || `modal-desc-${modalId}`;
            description.id = descId;
            modal.setAttribute('aria-describedby', descId);
        }
    }

    /**
     * Configurar event listeners globales
     */
    setupEventListeners() {
        // Botones que abren modales
        VelziaCore.Events.delegate(document, '[data-modal]', 'click', (e) => {
            e.preventDefault();
            const modalId = e.target.getAttribute('data-modal');
            this.open(modalId);
        });

        // Teclado global
        document.addEventListener('keydown', this.handleKeydown);

        // Clicks en overlay
        document.addEventListener('click', this.handleOverlayClick);
    }

    /**
     * Configurar accesibilidad
     */
    setupAccessibility() {
        // Los modales ya tienen configuración ARIA en setupModalAria
    }

    /**
     * Abrir modal
     */
    open(modalId, options = {}) {
        const modalData = this.modals.get(modalId);
        if (!modalData) {
            console.warn(`Modal no encontrado: ${modalId}`);
            return;
        }

        if (modalData.isOpen) {
            console.warn(`Modal ya está abierto: ${modalId}`);
            return;
        }

        const modal = modalData.element;
        const config = { ...modalData.config, ...options };

        // Guardar foco anterior
        modalData.previousFocus = document.activeElement;

        // Prevenir scroll del body si está configurado
        if (config.preventBodyScroll) {
            this.preventBodyScroll();
        }

        // Agregar al stack de modales
        this.modalStack.push(modalId);
        this.activeModal = modalId;

        // Mostrar modal
        modal.style.display = 'flex';
        modal.setAttribute('aria-hidden', 'false');
        
        // Aplicar animación
        this.animateModalIn(modal, config.animation);

        // Actualizar estado
        modalData.isOpen = true;

        // Enfocar primer elemento si está configurado
        if (config.autoFocus) {
            this.focusFirstElement(modalId);
        }

        // Disparar evento
        VelziaCore.Events.trigger(modal, VelziaConstants.events.modalOpen, {
            modalId,
            config
        });
    }

    /**
     * Cerrar modal
     */
    close(modalId = null, force = false) {
        // Si no se especifica modalId, cerrar el modal activo
        if (!modalId) {
            modalId = this.activeModal;
        }

        if (!modalId) return;

        const modalData = this.modals.get(modalId);
        if (!modalData || !modalData.isOpen) return;

        const modal = modalData.element;
        const config = modalData.config;

        // Verificar si es persistente y no es forzado
        if (config.persistent && !force) {
            this.shakeModal(modal);
            return;
        }

        // Animar salida
        this.animateModalOut(modal, config.animation, () => {
            // Ocultar modal
            modal.style.display = 'none';
            modal.setAttribute('aria-hidden', 'true');

            // Actualizar estado
            modalData.isOpen = false;

            // Remover del stack
            const stackIndex = this.modalStack.indexOf(modalId);
            if (stackIndex > -1) {
                this.modalStack.splice(stackIndex, 1);
            }

            // Actualizar modal activo
            this.activeModal = this.modalStack.length > 0 
                ? this.modalStack[this.modalStack.length - 1] 
                : null;

            // Restaurar scroll del body si no hay más modales
            if (this.modalStack.length === 0 && config.preventBodyScroll) {
                this.restoreBodyScroll();
            }

            // Restaurar foco
            if (modalData.previousFocus && this.modalStack.length === 0) {
                modalData.previousFocus.focus();
                modalData.previousFocus = null;
            }

            // Disparar evento
            VelziaCore.Events.trigger(modal, VelziaConstants.events.modalClose, {
                modalId
            });
        });
    }

    /**
     * Cerrar todos los modales
     */
    closeAll() {
        const modalsToClose = [...this.modalStack];
        modalsToClose.forEach(modalId => {
            this.close(modalId, true);
        });
    }

    /**
     * Animar entrada del modal
     */
    animateModalIn(modal, animation) {
        modal.classList.remove('modal-out');
        modal.classList.add('modal-in');

        // Aplicar animación específica
        if (animation && animation !== 'fade') {
            modal.classList.add(`modal-${animation}-in`);
        }

        // Limpiar clases después de la animación
        setTimeout(() => {
            modal.classList.remove('modal-in');
            if (animation && animation !== 'fade') {
                modal.classList.remove(`modal-${animation}-in`);
            }
        }, VelziaConfig.modals.animationDuration);
    }

    /**
     * Animar salida del modal
     */
    animateModalOut(modal, animation, callback) {
        modal.classList.add('modal-out');

        // Aplicar animación específica
        if (animation && animation !== 'fade') {
            modal.classList.add(`modal-${animation}-out`);
        }

        // Ejecutar callback después de la animación
        setTimeout(() => {
            modal.classList.remove('modal-out');
            if (animation && animation !== 'fade') {
                modal.classList.remove(`modal-${animation}-out`);
            }
            callback();
        }, VelziaConfig.modals.animationDuration);
    }

    /**
     * Efecto de shake para modales persistentes
     */
    shakeModal(modal) {
        modal.classList.add('modal-shake');
        setTimeout(() => {
            modal.classList.remove('modal-shake');
        }, 500);
    }

    /**
     * Prevenir scroll del body
     */
    preventBodyScroll() {
        this.scrollPosition = window.pageYOffset;
        document.body.style.position = 'fixed';
        document.body.style.top = `-${this.scrollPosition}px`;
        document.body.style.width = '100%';
        document.body.classList.add('modal-open');
    }

    /**
     * Restaurar scroll del body
     */
    restoreBodyScroll() {
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.width = '';
        document.body.classList.remove('modal-open');
        window.scrollTo(0, this.scrollPosition);
    }

    /**
     * Enfocar primer elemento del modal
     */
    focusFirstElement(modalId) {
        const modalData = this.modals.get(modalId);
        if (!modalData) return;

        // Actualizar elementos enfocables
        this.updateFocusableElements(modalId);

        // Enfocar primer elemento
        if (modalData.focusableElements.length > 0) {
            setTimeout(() => {
                modalData.focusableElements[0].focus();
            }, 100);
        }
    }

    /**
     * Manejar navegación por teclado
     */
    handleKeydown(e) {
        if (!this.activeModal) return;

        const modalData = this.modals.get(this.activeModal);
        if (!modalData || !modalData.isOpen) return;

        // Cerrar con Escape
        if (e.key === 'Escape' && modalData.config.closeOnEscape) {
            e.preventDefault();
            this.close(this.activeModal);
            return;
        }

        // Trap focus con Tab
        if (e.key === 'Tab') {
            this.trapFocus(e, this.activeModal);
        }
    }

    /**
     * Trap focus dentro del modal
     */
    trapFocus(e, modalId) {
        const modalData = this.modals.get(modalId);
        if (!modalData) return;

        const focusableElements = modalData.focusableElements;
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
            // Shift + Tab
            if (document.activeElement === firstElement) {
                e.preventDefault();
                lastElement.focus();
            }
        } else {
            // Tab
            if (document.activeElement === lastElement) {
                e.preventDefault();
                firstElement.focus();
            }
        }
    }

    /**
     * Manejar clicks en overlay
     */
    handleOverlayClick(e) {
        if (!this.activeModal) return;

        const modalData = this.modals.get(this.activeModal);
        if (!modalData || !modalData.isOpen) return;

        const modal = modalData.element;
        
        // Verificar si el click fue en el overlay (no en el contenido)
        if (e.target === modal && modalData.config.closeOnOverlay) {
            this.close(this.activeModal);
        }
    }

    /**
     * Crear modal dinámicamente
     */
    createModal(modalId, content, options = {}) {
        const config = {
            title: 'Modal',
            size: 'medium',
            closeOnOverlay: true,
            closeOnEscape: true,
            ...options
        };

        // Crear elemento del modal
        const modal = VelziaCore.DOM.createElement('div', {
            className: `modal-overlay modal-${config.size}`,
            'data-modal-id': modalId,
            'data-close-on-overlay': config.closeOnOverlay,
            'data-close-on-escape': config.closeOnEscape
        });

        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">${config.title}</h3>
                    <button type="button" class="modal-close" aria-label="Cerrar modal">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
            </div>
        `;

        // Agregar al DOM
        document.body.appendChild(modal);

        // Registrar modal
        this.registerModal(modal);

        return modalId;
    }

    /**
     * Mostrar modal de confirmación
     */
    confirm(message, options = {}) {
        return new Promise((resolve) => {
            const modalId = `confirm-${Date.now()}`;
            const config = {
                title: 'Confirmar',
                confirmText: 'Confirmar',
                cancelText: 'Cancelar',
                ...options
            };

            const content = `
                <p class="modal-description">${message}</p>
                <div class="modal-actions">
                    <button type="button" class="btn btn-secondary" data-modal-close>
                        ${config.cancelText}
                    </button>
                    <button type="button" class="btn btn-primary" data-confirm>
                        ${config.confirmText}
                    </button>
                </div>
            `;

            this.createModal(modalId, content, config);

            // Event listeners para los botones
            const modal = this.modals.get(modalId).element;
            
            const confirmBtn = modal.querySelector('[data-confirm]');
            const cancelBtn = modal.querySelector('[data-modal-close]');

            const cleanup = () => {
                this.close(modalId);
                setTimeout(() => {
                    modal.remove();
                    this.modals.delete(modalId);
                }, VelziaConfig.modals.animationDuration);
            };

            confirmBtn.addEventListener('click', () => {
                resolve(true);
                cleanup();
            });

            cancelBtn.addEventListener('click', () => {
                resolve(false);
                cleanup();
            });

            // Abrir modal
            this.open(modalId);
        });
    }

    /**
     * Mostrar modal de alerta
     */
    alert(message, options = {}) {
        return new Promise((resolve) => {
            const modalId = `alert-${Date.now()}`;
            const config = {
                title: 'Información',
                buttonText: 'Entendido',
                ...options
            };

            const content = `
                <p class="modal-description">${message}</p>
                <div class="modal-actions">
                    <button type="button" class="btn btn-primary" data-modal-close>
                        ${config.buttonText}
                    </button>
                </div>
            `;

            this.createModal(modalId, content, config);

            // Event listener para el botón
            const modal = this.modals.get(modalId).element;
            const button = modal.querySelector('[data-modal-close]');

            const cleanup = () => {
                this.close(modalId);
                setTimeout(() => {
                    modal.remove();
                    this.modals.delete(modalId);
                }, VelziaConfig.modals.animationDuration);
            };

            button.addEventListener('click', () => {
                resolve();
                cleanup();
            });

            // Abrir modal
            this.open(modalId);
        });
    }

    /**
     * Verificar si hay modales abiertos
     */
    hasOpenModals() {
        return this.modalStack.length > 0;
    }

    /**
     * Obtener modal activo
     */
    getActiveModal() {
        return this.activeModal;
    }

    /**
     * Destruir sistema de modales
     */
    destroy() {
        // Cerrar todos los modales
        this.closeAll();

        // Remover event listeners
        document.removeEventListener('keydown', this.handleKeydown);
        document.removeEventListener('click', this.handleOverlayClick);

        // Limpiar datos
        this.modals.clear();
        this.modalStack = [];
        this.activeModal = null;
    }
}

// Exponer globalmente
window.VelziaModals = VelziaModals;

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VelziaModals;
}