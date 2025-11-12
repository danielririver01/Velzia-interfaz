/**
 * Velzia Features Page - Funcionalidad específica de la página de características
 */

class VelziaFeaturesPage {
    constructor() {
        this.activeCategory = 'all';
        this.featuresGrid = null;
        this.filterButtons = [];
        this.searchInput = null;
        this.searchTimeout = null;
        this.comparisonTable = null;
        this.isInitialized = false;
        
        // Bind methods
        this.init = this.init.bind(this);
        this.initCategoryFilter = this.initCategoryFilter.bind(this);
        this.initFeaturesGrid = this.initFeaturesGrid.bind(this);
        this.initSearch = this.initSearch.bind(this);
        this.initComparisonTable = this.initComparisonTable.bind(this);
        this.filterFeatures = this.filterFeatures.bind(this);
        this.searchFeatures = this.searchFeatures.bind(this);
    }

    /**
     * Inicializar página de características
     */
    init() {
        if (this.isInitialized) return;

        // Verificar que estamos en la página correcta
        if (!document.body.classList.contains('page-features')) {
            return;
        }

        this.initCategoryFilter();
        this.initFeaturesGrid();
        this.initSearch();
        this.initComparisonTable();
        this.initFeatureCards();
        this.initScrollToSection();
        this.initFeatureModals();
        
        this.isInitialized = true;
        console.log('⚡ Página de características inicializada');
    }

    /**
     * Inicializar filtro de categorías
     */
    initCategoryFilter() {
        const filterContainer = document.querySelector('.category-filter');
        if (!filterContainer) return;

        this.filterButtons = Array.from(filterContainer.querySelectorAll('.filter-btn'));
        
        this.filterButtons.forEach(button => {
            VelziaCore.Events.on(button, 'click', (e) => {
                e.preventDefault();
                
                const category = button.dataset.category || 'all';
                this.setActiveCategory(category);
                this.filterFeatures(category);
            });
        });

        // Configurar categoría inicial desde URL
        const urlParams = new URLSearchParams(window.location.search);
        const initialCategory = urlParams.get('category') || 'all';
        this.setActiveCategory(initialCategory);

        console.log('🏷️ Filtro de categorías configurado');
    }

    /**
     * Establecer categoría activa
     */
    setActiveCategory(category) {
        this.activeCategory = category;
        
        // Actualizar botones
        this.filterButtons.forEach(button => {
            const buttonCategory = button.dataset.category || 'all';
            button.classList.toggle('active', buttonCategory === category);
            button.setAttribute('aria-pressed', buttonCategory === category);
        });

        // Actualizar URL sin recargar página
        const url = new URL(window.location);
        if (category === 'all') {
            url.searchParams.delete('category');
        } else {
            url.searchParams.set('category', category);
        }
        window.history.replaceState({}, '', url);
    }

    /**
     * Inicializar grid de características
     */
    initFeaturesGrid() {
        this.featuresGrid = document.querySelector('.features-grid');
        if (!this.featuresGrid) return;

        // Configurar animaciones de entrada
        const featureCards = this.featuresGrid.querySelectorAll('.feature-card');
        featureCards.forEach((card, index) => {
            card.setAttribute('data-aos', 'fade-up');
            card.setAttribute('data-aos-delay', (index % 3) * 100);
            card.setAttribute('data-aos-duration', '600');
        });

        // Configurar lazy loading para imágenes
        this.setupLazyLoading();

        console.log('🎯 Grid de características configurado');
    }

    /**
     * Inicializar grid de features
     */
    initGrid() {
        this.grid = document.querySelector('.features-grid');
        if (!this.grid) {
            console.warn('Grid de features no encontrado');
            return;
        }

        this.features = Array.from(this.grid.querySelectorAll('.feature-card'));
        
        // Configurar lazy loading para imágenes
        this.setupLazyLoading();
        
        // Configurar animaciones
        this.setupAnimations();
    }

    /**
     * Configurar animaciones
     */
    setupAnimations() {
        if (!this.features) return;
        
        this.features.forEach((card, index) => {
            card.setAttribute('data-aos', 'fade-up');
            card.setAttribute('data-aos-delay', (index % 3) * 100);
            card.setAttribute('data-aos-duration', '600');
        });
    }

    /**
     * Configurar lazy loading para imágenes
     */
    setupLazyLoading() {
        const images = this.featuresGrid.querySelectorAll('img[data-src]');
        
        if (!window.IntersectionObserver) {
            // Fallback para navegadores sin soporte
            images.forEach(img => {
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
            });
            return;
        }

        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    img.classList.add('loaded');
                    imageObserver.unobserve(img);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '50px 0px'
        });

        images.forEach(img => {
            imageObserver.observe(img);
        });
    }

    /**
     * Inicializar búsqueda
     */
    initSearch() {
        this.searchInput = document.querySelector('.features-search');
        if (!this.searchInput) return;

        // Configurar eventos de búsqueda
        VelziaCore.Events.on(this.searchInput, 'input', (e) => {
            const query = e.target.value.trim();
            
            // Debounce para evitar búsquedas excesivas
            clearTimeout(this.searchTimeout);
            this.searchTimeout = setTimeout(() => {
                this.searchFeatures(query);
            }, 300);
        });

        // Limpiar búsqueda con Escape
        VelziaCore.Events.on(this.searchInput, 'keydown', (e) => {
            if (e.key === 'Escape') {
                this.searchInput.value = '';
                this.searchFeatures('');
                this.searchInput.blur();
            }
        });

        // Configurar botón de limpiar
        const clearButton = document.querySelector('.search-clear');
        if (clearButton) {
            VelziaCore.Events.on(clearButton, 'click', () => {
                this.searchInput.value = '';
                this.searchFeatures('');
                this.searchInput.focus();
            });
        }

        console.log('🔍 Búsqueda de características configurada');
    }

    /**
     * Configurar búsqueda
     */
    setupSearch() {
        this.searchInput = document.querySelector('[data-search="features"]');
        
        if (!this.searchInput) {
            return;
        }
        
        // Configurar búsqueda con debounce
        let searchTimeout;
        this.searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                const query = e.target.value.trim();
                this.searchFeatures(query);
            }, 300);
        });
        
        // Configurar tecla Enter
        this.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const query = e.target.value.trim();
                this.searchFeatures(query);
            }
        });
        
        // Limpiar búsqueda con Escape
        this.searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.searchInput.value = '';
                this.searchFeatures('');
            }
        });
    }

    /**
     * Filtrar características por categoría
     */
    filterFeatures(category) {
        if (!this.featuresGrid) return;

        const featureCards = this.featuresGrid.querySelectorAll('.feature-card');
        let visibleCount = 0;

        featureCards.forEach((card, index) => {
            const cardCategories = (card.dataset.categories || '').split(',').map(c => c.trim());
            const shouldShow = category === 'all' || cardCategories.includes(category);
            
            if (shouldShow) {
                card.style.display = '';
                card.classList.remove('hidden');
                
                // Re-animar elementos visibles
                setTimeout(() => {
                    card.setAttribute('data-aos-delay', (visibleCount % 3) * 100);
                    if (window.AOS) {
                        AOS.refresh();
                    }
                }, 50);
                
                visibleCount++;
            } else {
                card.style.display = 'none';
                card.classList.add('hidden');
            }
        });

        // Mostrar mensaje si no hay resultados
        this.toggleNoResults(visibleCount === 0, 'categoría');

        // Actualizar contador
        this.updateResultsCounter(visibleCount);

        console.log(`🏷️ Filtrado por categoría: ${category} (${visibleCount} resultados)`);
    }

    /**
     * Buscar características por texto
     */
    searchFeatures(query) {
        if (!this.featuresGrid) return;

        const featureCards = this.featuresGrid.querySelectorAll('.feature-card');
        let visibleCount = 0;

        if (!query) {
            // Mostrar todas las características de la categoría activa
            this.filterFeatures(this.activeCategory);
            return;
        }

        const searchTerms = query.toLowerCase().split(' ').filter(term => term.length > 0);

        featureCards.forEach((card, index) => {
            const cardCategories = (card.dataset.categories || '').split(',').map(c => c.trim());
            const categoryMatch = this.activeCategory === 'all' || cardCategories.includes(this.activeCategory);
            
            if (!categoryMatch) {
                card.style.display = 'none';
                card.classList.add('hidden');
                return;
            }

            // Buscar en título, descripción y tags
            const title = (card.querySelector('.feature-title')?.textContent || '').toLowerCase();
            const description = (card.querySelector('.feature-description')?.textContent || '').toLowerCase();
            const tags = (card.dataset.tags || '').toLowerCase();
            const searchContent = `${title} ${description} ${tags}`;

            const matches = searchTerms.every(term => searchContent.includes(term));

            if (matches) {
                card.style.display = '';
                card.classList.remove('hidden');
                
                // Resaltar términos de búsqueda
                this.highlightSearchTerms(card, searchTerms);
                
                visibleCount++;
            } else {
                card.style.display = 'none';
                card.classList.add('hidden');
                
                // Limpiar resaltado
                this.clearHighlight(card);
            }
        });

        // Mostrar mensaje si no hay resultados
        this.toggleNoResults(visibleCount === 0, 'búsqueda');

        // Actualizar contador
        this.updateResultsCounter(visibleCount);

        console.log(`🔍 Búsqueda: "${query}" (${visibleCount} resultados)`);
    }

    /**
     * Resaltar términos de búsqueda
     */
    highlightSearchTerms(card, terms) {
        const textElements = card.querySelectorAll('.feature-title, .feature-description');
        
        textElements.forEach(element => {
            let html = element.innerHTML;
            
            // Limpiar resaltado previo
            html = html.replace(/<mark class="search-highlight">(.*?)<\/mark>/gi, '$1');
            
            // Aplicar nuevo resaltado
            terms.forEach(term => {
                if (term.length > 1) {
                    const regex = new RegExp(`(${VelziaCore.String.escapeHtml(term)})`, 'gi');
                    html = html.replace(regex, '<mark class="search-highlight">$1</mark>');
                }
            });
            
            element.innerHTML = html;
        });
    }

    /**
     * Limpiar resaltado de búsqueda
     */
    clearHighlight(card) {
        const highlightedElements = card.querySelectorAll('.search-highlight');
        highlightedElements.forEach(element => {
            element.outerHTML = element.innerHTML;
        });
    }

    /**
     * Mostrar/ocultar mensaje de no resultados
     */
    toggleNoResults(show, type = 'búsqueda') {
        let noResultsElement = document.querySelector('.no-results');
        
        if (show && !noResultsElement) {
            // Crear elemento de no resultados
            noResultsElement = document.createElement('div');
            noResultsElement.className = 'no-results';
            noResultsElement.innerHTML = `
                <div class="no-results-content">
                    <div class="no-results-icon">🔍</div>
                    <h3 class="no-results-title">No se encontraron características</h3>
                    <p class="no-results-description">
                        No hay características que coincidan con tu ${type}.
                        Intenta con otros términos o selecciona una categoría diferente.
                    </p>
                    <button class="btn btn-primary clear-filters">
                        Limpiar filtros
                    </button>
                </div>
            `;
            
            // Agregar evento para limpiar filtros
            const clearButton = noResultsElement.querySelector('.clear-filters');
            VelziaCore.Events.on(clearButton, 'click', () => {
                this.clearAllFilters();
            });
            
            this.featuresGrid.appendChild(noResultsElement);
        } else if (!show && noResultsElement) {
            noResultsElement.remove();
        }
    }

    /**
     * Actualizar contador de resultados
     */
    updateResultsCounter(count) {
        const counter = document.querySelector('.results-counter');
        if (!counter) return;

        const total = this.featuresGrid.querySelectorAll('.feature-card').length;
        counter.textContent = `Mostrando ${count} de ${total} características`;
    }

    /**
     * Limpiar todos los filtros
     */
    clearAllFilters() {
        // Limpiar búsqueda
        if (this.searchInput) {
            this.searchInput.value = '';
        }

        // Resetear categoría
        this.setActiveCategory('all');

        // Mostrar todas las características
        this.filterFeatures('all');

        // Limpiar resaltado
        const highlightedElements = document.querySelectorAll('.search-highlight');
        highlightedElements.forEach(element => {
            element.outerHTML = element.innerHTML;
        });
    }

    /**
     * Inicializar tabla de comparación
     */
    initComparisonTable() {
        this.comparisonTable = document.querySelector('.comparison-table');
        if (!this.comparisonTable) return;

        // Hacer la tabla responsive
        this.makeTableResponsive();

        // Configurar tooltips para características
        this.setupComparisonTooltips();

        // Configurar botones de acción
        this.setupComparisonActions();

        console.log('📊 Tabla de comparación configurada');
    }

    /**
     * Hacer tabla responsive
     */
    makeTableResponsive() {
        const table = this.comparisonTable.querySelector('table');
        if (!table) return;

        // Envolver tabla en contenedor scrollable
        if (!table.parentElement.classList.contains('table-responsive')) {
            const wrapper = document.createElement('div');
            wrapper.className = 'table-responsive';
            table.parentElement.insertBefore(wrapper, table);
            wrapper.appendChild(table);
        }

        // Agregar indicadores de scroll
        this.addScrollIndicators();
    }

    /**
     * Agregar indicadores de scroll
     */
    addScrollIndicators() {
        const wrapper = this.comparisonTable.querySelector('.table-responsive');
        if (!wrapper) return;

        const leftIndicator = document.createElement('div');
        leftIndicator.className = 'scroll-indicator scroll-indicator--left';
        leftIndicator.innerHTML = '←';

        const rightIndicator = document.createElement('div');
        rightIndicator.className = 'scroll-indicator scroll-indicator--right';
        rightIndicator.innerHTML = '→';

        wrapper.appendChild(leftIndicator);
        wrapper.appendChild(rightIndicator);

        // Configurar eventos de scroll
        VelziaCore.Events.on(wrapper, 'scroll', () => {
            const { scrollLeft, scrollWidth, clientWidth } = wrapper;
            
            leftIndicator.classList.toggle('visible', scrollLeft > 0);
            rightIndicator.classList.toggle('visible', scrollLeft < scrollWidth - clientWidth - 1);
        });

        // Trigger inicial
        wrapper.dispatchEvent(new Event('scroll'));
    }

    /**
     * Configurar tooltips para comparación
     */
    setupComparisonTooltips() {
        const tooltipElements = this.comparisonTable.querySelectorAll('[data-tooltip]');
        
        tooltipElements.forEach(element => {
            if (!element.dataset.tooltip) {
                // Agregar tooltips informativos basados en el contenido
                const content = element.textContent.trim();
                if (content === '✓') {
                    element.dataset.tooltip = 'Incluido';
                } else if (content === '✗' || content === '×') {
                    element.dataset.tooltip = 'No incluido';
                } else if (content.includes('$') || content.includes('€')) {
                    element.dataset.tooltip = 'Precio por mes';
                }
            }
        });
    }

    /**
     * Configurar acciones de comparación
     */
    setupComparisonActions() {
        const actionButtons = this.comparisonTable.querySelectorAll('.plan-action');
        
        actionButtons.forEach(button => {
            VelziaCore.Events.on(button, 'click', (e) => {
                e.preventDefault();
                
                const planName = button.dataset.plan;
                const action = button.dataset.action || 'select';
                
                this.handlePlanAction(planName, action, button);
            });
        });
    }

    /**
     * Manejar acción de plan
     */
    handlePlanAction(planName, action, button) {
        switch (action) {
            case 'select':
            case 'choose':
                this.selectPlan(planName, button);
                break;
                
            case 'demo':
                this.requestDemo(planName);
                break;
                
            case 'contact':
                this.contactSales(planName);
                break;
                
            default:
                console.warn('Acción no reconocida:', action);
        }
    }

    /**
     * Seleccionar plan
     */
    selectPlan(planName, button) {
        // Mostrar notificación
        if (window.VelziaNotifications) {
            const notifications = new VelziaNotifications();
            notifications.success(`Plan ${planName} seleccionado. Redirigiendo...`, {
                duration: 3000
            });
        }

        // Simular redirección (reemplazar con URL real)
        setTimeout(() => {
            const checkoutUrl = `/checkout?plan=${encodeURIComponent(planName)}`;
            window.location.href = checkoutUrl;
        }, 1500);

        // Actualizar estado del botón
        button.classList.add('loading');
        button.textContent = 'Procesando...';
    }

    /**
     * Solicitar demo
     */
    requestDemo(planName) {
        // Abrir modal de demo o redirigir
        if (window.VelziaModals) {
            const modals = new VelziaModals();
            
            // Crear modal dinámico
            const modalContent = `
                <div class="modal-header">
                    <h3>Solicitar Demo - ${planName}</h3>
                </div>
                <div class="modal-body">
                    <form class="demo-form" data-form="true" data-form-ajax="true">
                        <div class="form-group">
                            <label for="demo-name">Nombre completo</label>
                            <input type="text" id="demo-name" name="name" required 
                                   data-validate="required,minLength:2">
                        </div>
                        <div class="form-group">
                            <label for="demo-email">Email</label>
                            <input type="email" id="demo-email" name="email" required 
                                   data-validate="email,required">
                        </div>
                        <div class="form-group">
                            <label for="demo-company">Empresa</label>
                            <input type="text" id="demo-company" name="company">
                        </div>
                        <div class="form-group">
                            <label for="demo-message">Mensaje (opcional)</label>
                            <textarea id="demo-message" name="message" rows="3"></textarea>
                        </div>
                        <input type="hidden" name="plan" value="${planName}">
                        <div class="form-actions">
                            <button type="submit" class="btn btn-primary">
                                Solicitar Demo
                            </button>
                            <button type="button" class="btn btn-secondary" data-modal-close>
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            `;
            
            modals.createModal('demo-modal-' + Date.now(), modalContent, {
                title: `Solicitar Demo - ${planName}`,
                size: 'medium',
                closeOnOverlay: true,
                closeOnEscape: true
            });
        }
    }

    /**
     * Contactar ventas
     */
    contactSales(planName) {
        // Redirigir a página de contacto con información del plan
        const contactUrl = `/contact?plan=${encodeURIComponent(planName)}&type=sales`;
        window.location.href = contactUrl;
    }

    /**
     * Inicializar tarjetas de características
     */
    initFeatureCards() {
        const featureCards = document.querySelectorAll('.feature-card');
        
        featureCards.forEach(card => {
            // Configurar hover effects
            VelziaCore.Events.on(card, 'mouseenter', () => {
                card.classList.add('hovered');
            });
            
            VelziaCore.Events.on(card, 'mouseleave', () => {
                card.classList.remove('hovered');
            });

            // Configurar click para más detalles
            const detailsButton = card.querySelector('.feature-details');
            if (detailsButton) {
                VelziaCore.Events.on(detailsButton, 'click', (e) => {
                    e.preventDefault();
                    
                    const featureId = card.dataset.featureId;
                    this.showFeatureDetails(featureId, card);
                });
            }
        });

        console.log(`🎴 ${featureCards.length} tarjetas de características configuradas`);
    }

    /**
     * Mostrar detalles de característica
     */
    showFeatureDetails(featureId, card) {
        if (!window.VelziaModals) {
            // Fallback: scroll a sección de detalles
            const detailsSection = document.querySelector(`#feature-${featureId}`);
            if (detailsSection) {
                VelziaCore.DOM.scrollTo(detailsSection, { offset: -80 });
            }
            return;
        }

        const title = card.querySelector('.feature-title')?.textContent || 'Característica';
        const description = card.querySelector('.feature-description')?.textContent || '';
        const image = card.querySelector('.feature-image')?.src || '';
        const benefits = card.dataset.benefits ? card.dataset.benefits.split(',') : [];

        const modalContent = `
            <div class="modal-header">
                <h3>${title}</h3>
            </div>
            <div class="modal-body">
                ${image ? `<img src="${image}" alt="${title}" class="feature-modal-image">` : ''}
                <p class="feature-modal-description">${description}</p>
                ${benefits.length > 0 ? `
                    <h4>Beneficios principales:</h4>
                    <ul class="feature-benefits">
                        ${benefits.map(benefit => `<li>${benefit.trim()}</li>`).join('')}
                    </ul>
                ` : ''}
                <div class="feature-modal-actions">
                    <button class="btn btn-primary" data-modal-close>
                        Entendido
                    </button>
                </div>
            </div>
        `;

        const modals = new VelziaModals();
        modals.createModal('demo-modal-' + Date.now(), modalContent, {
            title: `Solicitar Demo - ${planName}`,
            size: 'large',
            closeOnOverlay: true,
            closeOnEscape: true
        });
    }

    /**
     * Inicializar scroll a secciones
     */
    initScrollToSection() {
        const sectionLinks = document.querySelectorAll('[data-scroll-to]');
        
        sectionLinks.forEach(link => {
            VelziaCore.Events.on(link, 'click', (e) => {
                e.preventDefault();
                
                const targetId = link.dataset.scrollTo;
                const target = document.querySelector(targetId);
                
                if (target) {
                    VelziaCore.DOM.scrollTo(target, { 
                        offset: -80,
                        duration: 800 
                    });
                }
            });
        });
    }

    /**
     * Inicializar modales de características
     */
    initFeatureModals() {
        // Configurar modales para características específicas
        const modalTriggers = document.querySelectorAll('[data-feature-modal]');
        
        modalTriggers.forEach(trigger => {
            VelziaCore.Events.on(trigger, 'click', (e) => {
                e.preventDefault();
                
                const modalId = trigger.dataset.featureModal;
                const modalElement = document.querySelector(`#${modalId}`);
                
                if (modalElement && window.VelziaModals) {
                    const modals = new VelziaModals();
                    modals.open(modalId);
                }
            });
        });
    }

    /**
     * Obtener características filtradas
     */
    getFilteredFeatures() {
        if (!this.featuresGrid) return [];
        
        const visibleCards = this.featuresGrid.querySelectorAll('.feature-card:not(.hidden)');
        return Array.from(visibleCards).map(card => ({
            id: card.dataset.featureId,
            title: card.querySelector('.feature-title')?.textContent,
            category: card.dataset.categories,
            element: card
        }));
    }

    /**
     * Destruir página
     */
    destroy() {
        // Limpiar timeouts
        if (this.searchTimeout) {
            clearTimeout(this.searchTimeout);
            this.searchTimeout = null;
        }

        // Limpiar referencias
        this.featuresGrid = null;
        this.filterButtons = [];
        this.searchInput = null;
        this.comparisonTable = null;
        this.isInitialized = false;

        console.log('⚡ Página de características destruida');
    }
}

// Exponer globalmente
window.VelziaFeaturesPage = VelziaFeaturesPage;

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VelziaFeaturesPage;
}