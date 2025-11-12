/**
 * Velzia Tooltips - Sistema de tooltips y ayuda contextual
 */

class VelziaTooltips {
    constructor() {
        this.tooltips = new Map();
        this.activeTooltip = null;
        this.defaultConfig = {
            placement: 'top',
            trigger: 'hover',
            delay: 300,
            hideDelay: 100,
            animation: 'fade',
            arrow: true,
            interactive: false,
            maxWidth: 300,
            theme: 'dark',
            offset: 10,
            boundary: 'viewport'
        };
        
        // Bind methods
        this.init = this.init.bind(this);
        this.show = this.show.bind(this);
        this.hide = this.hide.bind(this);
        this.toggle = this.toggle.bind(this);
    }

    /**
     * Inicializar sistema de tooltips
     */
    init() {
        this.findTooltipElements();
        this.setupEventListeners();
        this.setupGlobalEvents();
    }

    /**
     * Encontrar elementos con tooltips
     */
    findTooltipElements() {
        const elements = document.querySelectorAll('[data-tooltip]');
        
        elements.forEach(element => {
            this.registerTooltip(element);
        });
    }

    /**
     * Registrar tooltip para un elemento
     */
    registerTooltip(element) {
        const tooltipId = this.generateId();
        const config = this.parseConfig(element);
        
        // Validar contenido
        if (!config.content && !config.title) {
            console.warn('Tooltip sin contenido:', element);
            return;
        }

        // Registrar tooltip
        this.tooltips.set(tooltipId, {
            element,
            config,
            tooltipElement: null,
            showTimer: null,
            hideTimer: null,
            isVisible: false
        });

        // Agregar ID al elemento
        element.dataset.tooltipId = tooltipId;

        // Configurar accesibilidad
        this.setupAccessibility(element, tooltipId);

        // Configurar eventos específicos del elemento
        this.setupElementEvents(element, tooltipId);
    }

    /**
     * Parsear configuración desde data attributes
     */
    parseConfig(element) {
        const config = { ...this.defaultConfig };
        
        // Contenido del tooltip
        config.content = element.dataset.tooltip || element.getAttribute('title');
        config.title = element.dataset.tooltipTitle;
        
        // Configuraciones
        if (element.dataset.tooltipPlacement) {
            config.placement = element.dataset.tooltipPlacement;
        }
        
        if (element.dataset.tooltipTrigger) {
            config.trigger = element.dataset.tooltipTrigger;
        }
        
        if (element.dataset.tooltipDelay) {
            config.delay = parseInt(element.dataset.tooltipDelay);
        }
        
        if (element.dataset.tooltipHideDelay) {
            config.hideDelay = parseInt(element.dataset.tooltipHideDelay);
        }
        
        if (element.dataset.tooltipAnimation) {
            config.animation = element.dataset.tooltipAnimation;
        }
        
        if (element.dataset.tooltipArrow !== undefined) {
            config.arrow = element.dataset.tooltipArrow !== 'false';
        }
        
        if (element.dataset.tooltipInteractive !== undefined) {
            config.interactive = element.dataset.tooltipInteractive === 'true';
        }
        
        if (element.dataset.tooltipMaxWidth) {
            config.maxWidth = parseInt(element.dataset.tooltipMaxWidth);
        }
        
        if (element.dataset.tooltipTheme) {
            config.theme = element.dataset.tooltipTheme;
        }
        
        if (element.dataset.tooltipOffset) {
            config.offset = parseInt(element.dataset.tooltipOffset);
        }

        // Limpiar atributo title para evitar tooltip nativo
        if (element.getAttribute('title')) {
            element.removeAttribute('title');
        }

        return config;
    }

    /**
     * Configurar accesibilidad
     */
    setupAccessibility(element, tooltipId) {
        // ARIA attributes
        element.setAttribute('aria-describedby', `tooltip-${tooltipId}`);
        
        // Hacer focusable si no lo es
        if (!element.hasAttribute('tabindex') && !this.isFocusable(element)) {
            element.setAttribute('tabindex', '0');
        }
    }

    /**
     * Verificar si un elemento es focusable
     */
    isFocusable(element) {
        const focusableElements = [
            'a[href]',
            'button',
            'input',
            'textarea',
            'select',
            '[tabindex]:not([tabindex="-1"])'
        ];
        
        return focusableElements.some(selector => element.matches(selector));
    }

    /**
     * Configurar eventos del elemento
     */
    setupElementEvents(element, tooltipId) {
        const tooltipData = this.tooltips.get(tooltipId);
        const { config } = tooltipData;

        if (config.trigger === 'hover' || config.trigger === 'hover focus') {
            // Mouse events
            VelziaCore.Events.on(element, 'mouseenter', () => {
                this.scheduleShow(tooltipId);
            });

            VelziaCore.Events.on(element, 'mouseleave', () => {
                this.scheduleHide(tooltipId);
            });
        }

        if (config.trigger === 'focus' || config.trigger === 'hover focus') {
            // Focus events
            VelziaCore.Events.on(element, 'focus', () => {
                this.scheduleShow(tooltipId);
            });

            VelziaCore.Events.on(element, 'blur', () => {
                this.scheduleHide(tooltipId);
            });
        }

        if (config.trigger === 'click') {
            // Click events
            VelziaCore.Events.on(element, 'click', (e) => {
                e.preventDefault();
                this.toggle(tooltipId);
            });
        }

        if (config.trigger === 'manual') {
            // No eventos automáticos para trigger manual
            return;
        }
    }

    /**
     * Configurar eventos globales
     */
    setupGlobalEvents() {
        // Cerrar tooltips al hacer scroll
        VelziaCore.Events.on(window, 'scroll', VelziaCore.Events.throttle(() => {
            this.hideAll();
        }, 100));

        // Cerrar tooltips al redimensionar
        VelziaCore.Events.on(window, 'resize', VelziaCore.Events.debounce(() => {
            this.hideAll();
        }, 250));

        // Cerrar tooltips con Escape
        VelziaCore.Events.on(document, 'keydown', (e) => {
            if (e.key === 'Escape' && this.activeTooltip) {
                this.hide(this.activeTooltip);
            }
        });

        // Cerrar tooltips al hacer click fuera
        VelziaCore.Events.on(document, 'click', (e) => {
            if (this.activeTooltip) {
                const tooltipData = this.tooltips.get(this.activeTooltip);
                if (tooltipData && tooltipData.config.trigger === 'click') {
                    const { element, tooltipElement } = tooltipData;
                    
                    if (!element.contains(e.target) && 
                        (!tooltipElement || !tooltipElement.contains(e.target))) {
                        this.hide(this.activeTooltip);
                    }
                }
            }
        });
    }

    /**
     * Programar mostrar tooltip
     */
    scheduleShow(tooltipId) {
        const tooltipData = this.tooltips.get(tooltipId);
        if (!tooltipData) return;

        // Cancelar hide timer si existe
        if (tooltipData.hideTimer) {
            clearTimeout(tooltipData.hideTimer);
            tooltipData.hideTimer = null;
        }

        // Si ya está visible, no hacer nada
        if (tooltipData.isVisible) return;

        // Programar show
        tooltipData.showTimer = setTimeout(() => {
            this.show(tooltipId);
        }, tooltipData.config.delay);
    }

    /**
     * Programar ocultar tooltip
     */
    scheduleHide(tooltipId) {
        const tooltipData = this.tooltips.get(tooltipId);
        if (!tooltipData) return;

        // Cancelar show timer si existe
        if (tooltipData.showTimer) {
            clearTimeout(tooltipData.showTimer);
            tooltipData.showTimer = null;
        }

        // Si no está visible, no hacer nada
        if (!tooltipData.isVisible) return;

        // Programar hide
        tooltipData.hideTimer = setTimeout(() => {
            this.hide(tooltipId);
        }, tooltipData.config.hideDelay);
    }

    /**
     * Mostrar tooltip
     */
    show(tooltipId) {
        const tooltipData = this.tooltips.get(tooltipId);
        if (!tooltipData || tooltipData.isVisible) return;

        // Ocultar tooltip activo si existe
        if (this.activeTooltip && this.activeTooltip !== tooltipId) {
            this.hide(this.activeTooltip);
        }

        const { element, config } = tooltipData;

        // Crear elemento tooltip
        const tooltipElement = this.createTooltipElement(tooltipId, config);
        tooltipData.tooltipElement = tooltipElement;

        // Agregar al DOM
        document.body.appendChild(tooltipElement);

        // Posicionar tooltip
        this.positionTooltip(element, tooltipElement, config);

        // Animar entrada
        this.animateIn(tooltipElement, config.animation);

        // Configurar eventos del tooltip si es interactivo
        if (config.interactive) {
            this.setupTooltipEvents(tooltipId);
        }

        // Actualizar estado
        tooltipData.isVisible = true;
        this.activeTooltip = tooltipId;

        // Disparar evento
        VelziaCore.Events.trigger(element, VelziaConstants.events.tooltipShow, {
            tooltipId,
            config
        });
    }

    /**
     * Crear elemento tooltip
     */
    createTooltipElement(tooltipId, config) {
        const tooltip = VelziaCore.DOM.createElement('div', {
            id: `tooltip-${tooltipId}`,
            className: `tooltip tooltip--${config.theme}`,
            role: 'tooltip',
            style: `max-width: ${config.maxWidth}px`
        });

        let content = '<div class="tooltip-content">';

        if (config.title) {
            content += `<div class="tooltip-title">${config.title}</div>`;
        }

        if (config.content) {
            content += `<div class="tooltip-body">${config.content}</div>`;
        }

        content += '</div>';

        if (config.arrow) {
            content += '<div class="tooltip-arrow"></div>';
        }

        tooltip.innerHTML = content;
        return tooltip;
    }

    /**
     * Posicionar tooltip
     */
    positionTooltip(element, tooltip, config) {
        const elementRect = element.getBoundingClientRect();
        const tooltipRect = tooltip.getBoundingClientRect();
        const viewport = {
            width: window.innerWidth,
            height: window.innerHeight
        };

        let placement = config.placement;
        let position = this.calculatePosition(elementRect, tooltipRect, placement, config.offset);

        // Verificar si el tooltip se sale del viewport
        const adjustedPlacement = this.adjustPlacement(position, tooltipRect, viewport, placement);
        
        if (adjustedPlacement !== placement) {
            placement = adjustedPlacement;
            position = this.calculatePosition(elementRect, tooltipRect, placement, config.offset);
        }

        // Aplicar posición
        tooltip.style.left = `${position.x}px`;
        tooltip.style.top = `${position.y}px`;

        // Actualizar clase de placement
        tooltip.className = tooltip.className.replace(/tooltip--\w+/g, '');
        tooltip.classList.add(`tooltip--${config.theme}`, `tooltip--${placement}`);

        // Posicionar flecha si existe
        if (config.arrow) {
            this.positionArrow(tooltip, elementRect, placement);
        }
    }

    /**
     * Calcular posición del tooltip
     */
    calculatePosition(elementRect, tooltipRect, placement, offset) {
        const positions = {
            top: {
                x: elementRect.left + (elementRect.width - tooltipRect.width) / 2,
                y: elementRect.top - tooltipRect.height - offset
            },
            bottom: {
                x: elementRect.left + (elementRect.width - tooltipRect.width) / 2,
                y: elementRect.bottom + offset
            },
            left: {
                x: elementRect.left - tooltipRect.width - offset,
                y: elementRect.top + (elementRect.height - tooltipRect.height) / 2
            },
            right: {
                x: elementRect.right + offset,
                y: elementRect.top + (elementRect.height - tooltipRect.height) / 2
            },
            'top-start': {
                x: elementRect.left,
                y: elementRect.top - tooltipRect.height - offset
            },
            'top-end': {
                x: elementRect.right - tooltipRect.width,
                y: elementRect.top - tooltipRect.height - offset
            },
            'bottom-start': {
                x: elementRect.left,
                y: elementRect.bottom + offset
            },
            'bottom-end': {
                x: elementRect.right - tooltipRect.width,
                y: elementRect.bottom + offset
            }
        };

        return positions[placement] || positions.top;
    }

    /**
     * Ajustar placement si se sale del viewport
     */
    adjustPlacement(position, tooltipRect, viewport, currentPlacement) {
        const margin = 10;
        
        // Verificar si se sale por los lados
        if (position.x < margin) {
            if (currentPlacement.includes('left')) return 'right';
            if (currentPlacement.includes('top')) return 'top-start';
            if (currentPlacement.includes('bottom')) return 'bottom-start';
        }
        
        if (position.x + tooltipRect.width > viewport.width - margin) {
            if (currentPlacement.includes('right')) return 'left';
            if (currentPlacement.includes('top')) return 'top-end';
            if (currentPlacement.includes('bottom')) return 'bottom-end';
        }
        
        // Verificar si se sale por arriba o abajo
        if (position.y < margin) {
            if (currentPlacement.includes('top')) return currentPlacement.replace('top', 'bottom');
        }
        
        if (position.y + tooltipRect.height > viewport.height - margin) {
            if (currentPlacement.includes('bottom')) return currentPlacement.replace('bottom', 'top');
        }

        return currentPlacement;
    }

    /**
     * Posicionar flecha del tooltip
     */
    positionArrow(tooltip, elementRect, placement) {
        const arrow = tooltip.querySelector('.tooltip-arrow');
        if (!arrow) return;

        const tooltipRect = tooltip.getBoundingClientRect();
        
        if (placement.includes('top') || placement.includes('bottom')) {
            const elementCenter = elementRect.left + elementRect.width / 2;
            const tooltipLeft = tooltipRect.left;
            const arrowLeft = elementCenter - tooltipLeft;
            
            arrow.style.left = `${Math.max(10, Math.min(arrowLeft, tooltipRect.width - 10))}px`;
            arrow.style.top = '';
        } else {
            const elementCenter = elementRect.top + elementRect.height / 2;
            const tooltipTop = tooltipRect.top;
            const arrowTop = elementCenter - tooltipTop;
            
            arrow.style.top = `${Math.max(10, Math.min(arrowTop, tooltipRect.height - 10))}px`;
            arrow.style.left = '';
        }
    }

    /**
     * Configurar eventos del tooltip interactivo
     */
    setupTooltipEvents(tooltipId) {
        const tooltipData = this.tooltips.get(tooltipId);
        if (!tooltipData) return;

        const { tooltipElement } = tooltipData;

        // Prevenir hide al hacer hover sobre el tooltip
        VelziaCore.Events.on(tooltipElement, 'mouseenter', () => {
            if (tooltipData.hideTimer) {
                clearTimeout(tooltipData.hideTimer);
                tooltipData.hideTimer = null;
            }
        });

        VelziaCore.Events.on(tooltipElement, 'mouseleave', () => {
            this.scheduleHide(tooltipId);
        });
    }

    /**
     * Animar entrada del tooltip
     */
    animateIn(tooltip, animation) {
        tooltip.classList.add('tooltip-entering');
        
        if (animation && animation !== 'fade') {
            tooltip.classList.add(`tooltip-${animation}-in`);
        }

        // Forzar reflow
        tooltip.offsetHeight;
        
        tooltip.classList.add('tooltip-visible');

        // Limpiar clases después de la animación
        setTimeout(() => {
            tooltip.classList.remove('tooltip-entering');
            if (animation && animation !== 'fade') {
                tooltip.classList.remove(`tooltip-${animation}-in`);
            }
        }, VelziaConfig.tooltips.animationDuration);
    }

    /**
     * Animar salida del tooltip
     */
    animateOut(tooltip, animation, callback) {
        tooltip.classList.add('tooltip-leaving');
        tooltip.classList.remove('tooltip-visible');
        
        if (animation && animation !== 'fade') {
            tooltip.classList.add(`tooltip-${animation}-out`);
        }

        setTimeout(() => {
            callback();
        }, VelziaConfig.tooltips.animationDuration);
    }

    /**
     * Ocultar tooltip
     */
    hide(tooltipId) {
        const tooltipData = this.tooltips.get(tooltipId);
        if (!tooltipData || !tooltipData.isVisible) return;

        const { element, tooltipElement, config } = tooltipData;

        // Cancelar timers
        if (tooltipData.showTimer) {
            clearTimeout(tooltipData.showTimer);
            tooltipData.showTimer = null;
        }
        
        if (tooltipData.hideTimer) {
            clearTimeout(tooltipData.hideTimer);
            tooltipData.hideTimer = null;
        }

        // Animar salida
        this.animateOut(tooltipElement, config.animation, () => {
            // Remover del DOM
            tooltipElement.remove();
            
            // Actualizar estado
            tooltipData.tooltipElement = null;
            tooltipData.isVisible = false;
            
            if (this.activeTooltip === tooltipId) {
                this.activeTooltip = null;
            }

            // Disparar evento
            VelziaCore.Events.trigger(element, VelziaConstants.events.tooltipHide, {
                tooltipId
            });
        });
    }

    /**
     * Toggle tooltip
     */
    toggle(tooltipId) {
        const tooltipData = this.tooltips.get(tooltipId);
        if (!tooltipData) return;

        if (tooltipData.isVisible) {
            this.hide(tooltipId);
        } else {
            this.show(tooltipId);
        }
    }

    /**
     * Ocultar todos los tooltips
     */
    hideAll() {
        this.tooltips.forEach((tooltipData, tooltipId) => {
            if (tooltipData.isVisible) {
                this.hide(tooltipId);
            }
        });
    }

    /**
     * Actualizar contenido de tooltip
     */
    updateContent(tooltipId, content, title = null) {
        const tooltipData = this.tooltips.get(tooltipId);
        if (!tooltipData) return;

        // Actualizar configuración
        tooltipData.config.content = content;
        if (title !== null) {
            tooltipData.config.title = title;
        }

        // Si está visible, actualizar el DOM
        if (tooltipData.isVisible && tooltipData.tooltipElement) {
            const tooltipContent = tooltipData.tooltipElement.querySelector('.tooltip-content');
            if (tooltipContent) {
                let newContent = '';
                
                if (tooltipData.config.title) {
                    newContent += `<div class="tooltip-title">${tooltipData.config.title}</div>`;
                }
                
                if (tooltipData.config.content) {
                    newContent += `<div class="tooltip-body">${tooltipData.config.content}</div>`;
                }
                
                tooltipContent.innerHTML = newContent;
                
                // Reposicionar
                this.positionTooltip(
                    tooltipData.element,
                    tooltipData.tooltipElement,
                    tooltipData.config
                );
            }
        }
    }

    /**
     * Habilitar tooltip
     */
    enable(tooltipId) {
        const tooltipData = this.tooltips.get(tooltipId);
        if (!tooltipData) return;

        tooltipData.config.disabled = false;
        tooltipData.element.removeAttribute('data-tooltip-disabled');
    }

    /**
     * Deshabilitar tooltip
     */
    disable(tooltipId) {
        const tooltipData = this.tooltips.get(tooltipId);
        if (!tooltipData) return;

        // Ocultar si está visible
        if (tooltipData.isVisible) {
            this.hide(tooltipId);
        }

        tooltipData.config.disabled = true;
        tooltipData.element.setAttribute('data-tooltip-disabled', 'true');
    }

    /**
     * Generar ID único
     */
    generateId() {
        return `tooltip-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Obtener tooltip por elemento
     */
    getByElement(element) {
        const tooltipId = element.dataset.tooltipId;
        return tooltipId ? this.tooltips.get(tooltipId) : null;
    }

    /**
     * Destruir sistema de tooltips
     */
    destroy() {
        // Ocultar todos los tooltips
        this.hideAll();

        // Limpiar datos
        this.tooltips.clear();
        this.activeTooltip = null;
    }
}

// Exponer globalmente
window.VelziaTooltips = VelziaTooltips;

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VelziaTooltips;
}