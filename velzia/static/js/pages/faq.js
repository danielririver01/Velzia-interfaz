/**
 * Velzia FAQ Page - Funcionalidad específica de la página de preguntas frecuentes
 */

class VelziaFAQPage {
    constructor() {
        this.activeCategory = 'all';
        this.searchInput = null;
        this.searchTimeout = null;
        this.accordions = new Map();
        this.categoryButtons = [];
        this.isInitialized = false;
        
        // Bind methods
        this.init = this.init.bind(this);
        this.initSearch = this.initSearch.bind(this);
        this.initCategoryFilter = this.initCategoryFilter.bind(this);
        this.initAccordions = this.initAccordions.bind(this);
        this.searchFAQs = this.searchFAQs.bind(this);
        this.filterByCategory = this.filterByCategory.bind(this);
    }

    /**
     * Inicializar página de FAQ
     */
    init() {
        if (this.isInitialized) return;

        // Verificar que estamos en la página correcta buscando elementos específicos del FAQ
        const faqSearch = document.querySelector('.faq-search');
        const faqItems = document.querySelectorAll('.faq-item');
        
        if (!faqSearch && faqItems.length === 0) {
            console.log('❓ No se encontraron elementos de FAQ, saltando inicialización');
            return;
        }

        this.initSearch();
        this.initCategoryFilter();
        this.initAccordions();
        this.initQuickActions();
        this.initScrollToFAQ();
        this.initFeedback();
        this.initContactSupport();
        
        // Configurar URL inicial
        this.handleInitialURL();
        
        this.isInitialized = true;
        console.log('❓ Página de FAQ inicializada');
    }

    /**
     * Inicializar búsqueda de FAQs
     */
    initSearch() {
        this.setupSearch();
        this.initSearchSuggestions();
        console.log('🔍 Búsqueda de FAQ configurada');
    }

    /**
     * Configurar funcionalidad de búsqueda
     */
    setupSearch() {
        this.searchInput = document.querySelector('[data-search="faq"]');
        
        if (!this.searchInput) {
            return;
        }
        
        // Configurar búsqueda con debounce
        let searchTimeout;
        this.searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                const query = e.target.value.trim();
                this.searchFAQs(query);
            }, 300);
        });
        
        // Configurar tecla Enter
        this.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const query = e.target.value.trim();
                this.searchFAQs(query);
            }
        });

        // Limpiar búsqueda con Escape
        this.searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.clearSearch();
            }
        });

        // Configurar botón de limpiar
        const clearButton = document.querySelector('.search-clear');
        if (clearButton) {
            clearButton.addEventListener('click', () => {
                this.clearSearch();
            });
        }
    }

    /**
     * Inicializar sugerencias de búsqueda
     */
    initSearchSuggestions() {
        const suggestionsContainer = document.querySelector('.search-suggestions');
        if (!suggestionsContainer) return;

        const suggestions = suggestionsContainer.querySelectorAll('.suggestion-item');
        
        suggestions.forEach(suggestion => {
            suggestion.addEventListener('click', (e) => {
                e.preventDefault();
                
                const query = suggestion.textContent.trim();
                this.searchInput.value = query;
                this.searchFAQs(query);
                
                // Ocultar sugerencias
                suggestionsContainer.classList.add('hidden');
            });
        });

        // Mostrar/ocultar sugerencias según el foco
        this.searchInput.addEventListener('focus', () => {
            if (!this.searchInput.value.trim()) {
                suggestionsContainer.classList.remove('hidden');
            }
        });

        document.addEventListener('click', (e) => {
            if (!this.searchInput.contains(e.target) && !suggestionsContainer.contains(e.target)) {
                suggestionsContainer.classList.add('hidden');
            }
        });
    }

    /**
     * Limpiar búsqueda
     */
    clearSearch() {
        this.searchInput.value = '';
        this.searchFAQs('');
        this.searchInput.focus();
        
        // Mostrar sugerencias
        const suggestionsContainer = document.querySelector('.search-suggestions');
        if (suggestionsContainer) {
            suggestionsContainer.classList.remove('hidden');
        }
    }

    /**
     * Inicializar filtro de categorías
     */
    initCategoryFilter() {
        this.setupCategoryFilter();
        
        // Configurar categoría inicial
        const urlParams = new URLSearchParams(window.location.search);
        const initialCategory = urlParams.get('category') || 'all';
        this.setActiveCategory(initialCategory);

        console.log('🏷️ Filtro de categorías FAQ configurado');
    }

    /**
     * Configurar filtros por categoría
     */
    setupCategoryFilter() {
        this.categoryButtons = document.querySelectorAll('[data-category]');
        
        if (this.categoryButtons.length === 0) {
            return;
        }
        
        this.categoryButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                
                // Actualizar estado activo
                this.categoryButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                
                // Filtrar por categoría
                const category = button.getAttribute('data-category');
                this.filterByCategory(category);
            });
        });
    }

    /**
     * Establecer categoría activa
     */
    setActiveCategory(category) {
        this.activeCategory = category;
        
        // Actualizar botones
        this.categoryButtons.forEach(button => {
            const buttonCategory = button.getAttribute('data-category') || 'all';
            button.classList.toggle('active', buttonCategory === category);
            button.setAttribute('aria-pressed', buttonCategory === category);
        });

        // Filtrar por categoría
        this.filterByCategory(category);

        // Actualizar URL
        const url = new URL(window.location);
        if (category === 'all') {
            url.searchParams.delete('category');
        } else {
            url.searchParams.set('category', category);
        }
        window.history.replaceState({}, '', url);
    }

    /**
     * Inicializar acordeones de FAQ
     */
    initAccordions() {
        this.setupAccordions();
        console.log(`📋 Acordeones FAQ configurados`);
    }

    /**
     * Configurar acordeones FAQ
     */
    setupAccordions() {
        const faqItems = document.querySelectorAll('.faq-item');
        
        if (faqItems.length === 0) {
            console.warn('No se encontraron elementos FAQ');
            return;
        }
        
        faqItems.forEach((item, index) => {
            const question = item.querySelector('.faq-question');
            const answer = item.querySelector('.faq-answer');
            const icon = item.querySelector('.faq-icon');
            
            if (!question || !answer) {
                console.warn(`FAQ item ${index} incompleto`);
                return;
            }
            
            // Configurar IDs únicos
            const questionId = `faq-question-${index}`;
            const answerId = `faq-answer-${index}`;
            
            question.id = questionId;
            answer.id = answerId;
            
            // Configurar ARIA
            question.setAttribute('aria-expanded', 'false');
            question.setAttribute('aria-controls', answerId);
            answer.setAttribute('aria-labelledby', questionId);
            
            // Event listener para toggle
            question.addEventListener('click', () => {
                this.toggleAccordion(item, question, answer, icon);
            });
            
            // Soporte para teclado
            question.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.toggleAccordion(item, question, answer, icon);
                }
            });
        });
    }

    /**
     * Alternar acordeón
     */
    toggleAccordion(item, question, answer, icon) {
        const isOpen = item.classList.contains('open');
        
        if (isOpen) {
            // Cerrar
            item.classList.remove('open');
            question.setAttribute('aria-expanded', 'false');
            if (answer) {
                answer.style.maxHeight = '0';
            }
            if (icon) {
                icon.style.transform = 'rotate(0deg)';
            }
        } else {
            // Abrir
            item.classList.add('open');
            question.setAttribute('aria-expanded', 'true');
            if (answer) {
                answer.style.maxHeight = answer.scrollHeight + 'px';
            }
            if (icon) {
                icon.style.transform = 'rotate(180deg)';
            }
        }
        
        // Trigger evento personalizado
        const event = new CustomEvent('faqToggle', {
            detail: { item, isOpen: !isOpen }
        });
        item.dispatchEvent(event);
    }

    /**
     * Buscar en las FAQs
     */
    searchFAQs(query) {
        const faqItems = document.querySelectorAll('.faq-item');
        let visibleCount = 0;
        
        if (!query) {
            // Mostrar todos si no hay búsqueda
            faqItems.forEach(item => {
                item.style.display = '';
                item.classList.remove('search-hidden');
            });
            this.updateSearchResults(faqItems.length);
            return;
        }
        
        const searchTerm = query.toLowerCase();
        
        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            const answer = item.querySelector('.faq-answer');
            
            const questionText = question ? question.textContent.toLowerCase() : '';
            const answerText = answer ? answer.textContent.toLowerCase() : '';
            
            const matches = questionText.includes(searchTerm) || answerText.includes(searchTerm);
            
            if (matches) {
                item.style.display = '';
                item.classList.remove('search-hidden');
                visibleCount++;
            } else {
                item.style.display = 'none';
                item.classList.add('search-hidden');
            }
        });
        
        this.updateSearchResults(visibleCount);
    }

    /**
     * Actualizar resultados de búsqueda
     */
    updateSearchResults(count) {
        const counter = document.querySelector('.results-counter');
        if (counter) {
            counter.textContent = `${count} resultados encontrados`;
        }
        
        // Mostrar mensaje de no resultados
        this.toggleNoResults(count === 0);
    }

    /**
     * Filtrar por categoría
     */
    filterByCategory(category) {
        const faqItems = document.querySelectorAll('.faq-item');
        let visibleCount = 0;

        faqItems.forEach(item => {
            const itemCategory = item.getAttribute('data-category');
            const shouldShow = category === 'all' || itemCategory === category;
            
            if (shouldShow) {
                item.style.display = '';
                visibleCount++;
            } else {
                item.style.display = 'none';
                
                // Cerrar si está abierto
                if (item.classList.contains('open')) {
                    const question = item.querySelector('.faq-question');
                    const answer = item.querySelector('.faq-answer');
                    const icon = item.querySelector('.faq-icon');
                    this.toggleAccordion(item, question, answer, icon);
                }
            }
        });

        // Actualizar contador
        this.updateResultsCounter(visibleCount);

        console.log(`🏷️ Filtro FAQ: ${category} (${visibleCount} resultados)`);
    }

    /**
     * Resaltar términos de búsqueda
     */
    highlightSearchTerms(item, terms) {
        const textElements = item.querySelectorAll('.faq-question, .faq-answer');
        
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
     * Limpiar resaltado
     */
    clearHighlight(item) {
        const highlightedElements = item.querySelectorAll('.search-highlight');
        highlightedElements.forEach(element => {
            element.outerHTML = element.innerHTML;
        });
    }

    /**
     * Limpiar resaltado de búsqueda
     */
    clearSearchHighlight() {
        const faqItems = document.querySelectorAll('.faq-item');
        faqItems.forEach(item => {
            item.classList.remove('search-result');
            this.clearHighlight(item);
        });
    }

    /**
     * Mostrar/ocultar mensaje de no resultados
     */
    toggleNoResults(show) {
        let noResultsElement = document.querySelector('.no-results');
        
        if (show && !noResultsElement) {
            noResultsElement = document.createElement('div');
            noResultsElement.className = 'no-results';
            noResultsElement.innerHTML = `
                <div class="no-results-content">
                    <div class="no-results-icon">❓</div>
                    <h3 class="no-results-title">No se encontraron preguntas</h3>
                    <p class="no-results-description">
                        No hay preguntas que coincidan con tu búsqueda.
                        Intenta con otros términos o contacta con soporte.
                    </p>
                    <div class="no-results-actions">
                        <button class="btn btn-primary clear-search">
                            Limpiar búsqueda
                        </button>
                        <button class="btn btn-secondary contact-support">
                            Contactar soporte
                        </button>
                    </div>
                </div>
            `;
            
            // Configurar eventos
            const clearButton = noResultsElement.querySelector('.clear-search');
            VelziaCore.Events.on(clearButton, 'click', () => {
                this.clearSearch();
            });
            
            const contactButton = noResultsElement.querySelector('.contact-support');
            VelziaCore.Events.on(contactButton, 'click', () => {
                this.openContactSupport();
            });
            
            const faqContainer = document.querySelector('.faq-container');
            if (faqContainer) {
                faqContainer.appendChild(noResultsElement);
            }
            
        } else if (!show && noResultsElement) {
            noResultsElement.remove();
        }
    }

    /**
     * Actualizar contador de resultados
     */
    updateResultsCounter(count, query = null) {
        const counter = document.querySelector('.results-counter');
        if (!counter) return;

        const total = document.querySelectorAll('.faq-item').length;
        
        if (query) {
            counter.textContent = `${count} resultados para "${query}"`;
        } else {
            counter.textContent = `Mostrando ${count} de ${total} preguntas`;
        }
    }

    /**
     * Inicializar acciones rápidas
     */
    initQuickActions() {
        const quickActions = document.querySelectorAll('.quick-action');
        
        quickActions.forEach(action => {
            VelziaCore.Events.on(action, 'click', (e) => {
                e.preventDefault();
                
                const actionType = action.dataset.action;
                this.handleQuickAction(actionType, action);
            });
        });

        console.log('⚡ Acciones rápidas FAQ configuradas');
    }

    /**
     * Manejar acciones rápidas
     */
    handleQuickAction(actionType, element) {
        switch (actionType) {
            case 'popular':
                this.showPopularFAQs();
                break;
                
            case 'recent':
                this.showRecentFAQs();
                break;
                
            case 'contact':
                this.openContactSupport();
                break;
                
            case 'suggest':
                this.openSuggestionForm();
                break;
                
            default:
                console.warn('Acción rápida no reconocida:', actionType);
        }
    }

    /**
     * Mostrar FAQs populares
     */
    showPopularFAQs() {
        const popularFAQs = document.querySelectorAll('.faq-item[data-popular="true"]');
        
        // Limpiar filtros
        this.clearSearch();
        this.setActiveCategory('all');
        
        // Mostrar solo populares
        const allFAQs = document.querySelectorAll('.faq-item');
        allFAQs.forEach(item => {
            item.style.display = 'none';
        });
        
        popularFAQs.forEach(item => {
            item.style.display = '';
        });
        
        this.updateResultsCounter(popularFAQs.length);
        
        // Scroll al primer FAQ popular
        if (popularFAQs.length > 0) {
            VelziaCore.DOM.scrollTo(popularFAQs[0], { offset: -100 });
        }
    }

    /**
     * Mostrar FAQs recientes
     */
    showRecentFAQs() {
        const recentFAQs = document.querySelectorAll('.faq-item[data-recent="true"]');
        
        // Limpiar filtros
        this.clearSearch();
        this.setActiveCategory('all');
        
        // Mostrar solo recientes
        const allFAQs = document.querySelectorAll('.faq-item');
        allFAQs.forEach(item => {
            item.style.display = 'none';
        });
        
        recentFAQs.forEach(item => {
            item.style.display = '';
        });
        
        this.updateResultsCounter(recentFAQs.length);
        
        // Scroll al primer FAQ reciente
        if (recentFAQs.length > 0) {
            VelziaCore.DOM.scrollTo(recentFAQs[0], { offset: -100 });
        }
    }

    /**
     * Inicializar scroll a FAQ específico
     */
    initScrollToFAQ() {
        // Manejar enlaces directos a FAQs
        const faqLinks = document.querySelectorAll('[data-faq-link]');
        
        faqLinks.forEach(link => {
            VelziaCore.Events.on(link, 'click', (e) => {
                e.preventDefault();
                
                const faqId = link.dataset.faqLink;
                this.scrollToFAQ(faqId);
            });
        });
    }

    /**
     * Scroll a FAQ específico
     */
    scrollToFAQ(faqId) {
        const faqItem = document.querySelector(`[data-faq-id="${faqId}"]`);
        if (!faqItem) return;

        // Mostrar el FAQ si está oculto
        faqItem.style.display = '';
        
        // Abrir el acordeón
        this.toggleAccordion(faqId, true);
        
        // Scroll al elemento
        setTimeout(() => {
            VelziaCore.DOM.scrollTo(faqItem, { offset: -100, duration: 800 });
        }, 100);
    }

    /**
     * Manejar URL inicial
     */
    handleInitialURL() {
        const urlParams = new URLSearchParams(window.location.search);
        const faqId = urlParams.get('faq');
        const query = urlParams.get('q');
        
        if (faqId) {
            setTimeout(() => this.scrollToFAQ(faqId), 500);
        } else if (query) {
            this.searchInput.value = query;
            setTimeout(() => this.searchFAQs(query), 100);
        }
    }

    /**
     * Inicializar sistema de feedback
     */
    initFeedback() {
        const feedbackButtons = document.querySelectorAll('.faq-feedback');
        
        feedbackButtons.forEach(container => {
            const helpfulBtn = container.querySelector('.feedback-helpful');
            const notHelpfulBtn = container.querySelector('.feedback-not-helpful');
            
            if (helpfulBtn) {
                VelziaCore.Events.on(helpfulBtn, 'click', (e) => {
                    e.preventDefault();
                    this.submitFeedback(container, 'helpful');
                });
            }
            
            if (notHelpfulBtn) {
                VelziaCore.Events.on(notHelpfulBtn, 'click', (e) => {
                    e.preventDefault();
                    this.submitFeedback(container, 'not-helpful');
                });
            }
        });

        console.log('👍 Sistema de feedback FAQ configurado');
    }

    /**
     * Enviar feedback
     */
    submitFeedback(container, type) {
        const faqItem = container.closest('.faq-item');
        const faqId = faqItem?.dataset.faqId;
        
        if (!faqId) return;

        // Mostrar estado de carga
        container.classList.add('feedback-loading');
        
        // Simular envío (reemplazar con llamada real a API)
        setTimeout(() => {
            container.classList.remove('feedback-loading');
            container.classList.add('feedback-submitted');
            
            // Mostrar mensaje de agradecimiento
            const message = type === 'helpful' 
                ? 'Gracias por tu feedback positivo' 
                : 'Gracias por tu feedback. Trabajaremos para mejorar esta respuesta.';
                
            container.innerHTML = `
                <div class="feedback-success">
                    <span class="feedback-icon">${type === 'helpful' ? '👍' : '👎'}</span>
                    <span class="feedback-message">${message}</span>
                </div>
            `;
            
            // Si no fue útil, mostrar formulario de mejora
            if (type === 'not-helpful') {
                setTimeout(() => this.showImprovementForm(faqId), 1000);
            }
            
        }, 1000);

        console.log(`👍 Feedback enviado: ${type} para FAQ ${faqId}`);
    }

    /**
     * Mostrar formulario de mejora
     */
    showImprovementForm(faqId) {
        if (!window.VelziaModals) return;

        const modalContent = `
            <div class="modal-header">
                <h3>Ayúdanos a mejorar</h3>
            </div>
            <div class="modal-body">
                <p>¿Qué podríamos mejorar en esta respuesta?</p>
                <form class="improvement-form" data-form="true" data-form-ajax="true">
                    <div class="form-group">
                        <label for="improvement-reason">Razón principal:</label>
                        <select id="improvement-reason" name="reason" required>
                            <option value="">Selecciona una opción</option>
                            <option value="unclear">La respuesta no es clara</option>
                            <option value="incomplete">La información está incompleta</option>
                            <option value="outdated">La información está desactualizada</option>
                            <option value="irrelevant">No responde mi pregunta</option>
                            <option value="other">Otro motivo</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="improvement-details">Detalles adicionales (opcional):</label>
                        <textarea id="improvement-details" name="details" rows="3" 
                                  placeholder="Comparte más detalles sobre cómo podemos mejorar..."></textarea>
                    </div>
                    <input type="hidden" name="faq_id" value="${faqId}">
                    <div class="form-actions">
                        <button type="submit" class="btn btn-primary">
                            Enviar sugerencia
                        </button>
                        <button type="button" class="btn btn-secondary" data-modal-close>
                            Cancelar
                        </button>
                    </div>
                </form>
            </div>
        `;

        const modals = new VelziaModals();
        modals.createModal('suggestion-modal-' + Date.now(), modalContent, {
            title: 'Sugerir nueva pregunta',
            size: 'medium',
            closeOnOverlay: true,
            closeOnEscape: true
        });
    }

    /**
     * Inicializar contacto con soporte
     */
    initContactSupport() {
        const contactButtons = document.querySelectorAll('.contact-support-btn');
        
        contactButtons.forEach(button => {
            VelziaCore.Events.on(button, 'click', (e) => {
                e.preventDefault();
                this.openContactSupport();
            });
        });
    }

    /**
     * Abrir contacto con soporte
     */
    openContactSupport() {
        if (!window.VelziaModals) {
            // Fallback: redirigir a página de contacto
            window.location.href = '/contact?type=support';
            return;
        }

        const modalContent = `
            <div class="modal-header">
                <h3>Contactar Soporte</h3>
            </div>
            <div class="modal-body">
                <p>¿No encontraste lo que buscabas? Nuestro equipo de soporte está aquí para ayudarte.</p>
                <form class="support-form" data-form="true" data-form-ajax="true">
                    <div class="form-group">
                        <label for="support-name">Nombre completo</label>
                        <input type="text" id="support-name" name="name" required 
                               data-validate="required,minLength:2">
                    </div>
                    <div class="form-group">
                        <label for="support-email">Email</label>
                        <input type="email" id="support-email" name="email" required 
                               data-validate="email,required">
                    </div>
                    <div class="form-group">
                        <label for="support-subject">Asunto</label>
                        <input type="text" id="support-subject" name="subject" required 
                               data-validate="required,minLength:5">
                    </div>
                    <div class="form-group">
                        <label for="support-message">Mensaje</label>
                        <textarea id="support-message" name="message" rows="4" required 
                                  data-validate="required,minLength:10"
                                  placeholder="Describe tu consulta o problema..."></textarea>
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="btn btn-primary">
                            Enviar mensaje
                        </button>
                        <button type="button" class="btn btn-secondary" data-modal-close>
                            Cancelar
                        </button>
                    </div>
                </form>
            </div>
        `;

        const modals = new VelziaModals();
        modals.createModal('contact-modal-' + Date.now(), modalContent, {
            title: 'Contactar soporte',
            size: 'large',
            closeOnOverlay: true,
            closeOnEscape: true
        });
    }

    /**
     * Abrir formulario de sugerencias
     */
    openSuggestionForm() {
        if (!window.VelziaModals) return;

        const modalContent = `
            <div class="modal-header">
                <h3>Sugerir Nueva Pregunta</h3>
            </div>
            <div class="modal-body">
                <p>¿Hay alguna pregunta que te gustaría ver en nuestro FAQ?</p>
                <form class="suggestion-form" data-form="true" data-form-ajax="true">
                    <div class="form-group">
                        <label for="suggestion-question">Pregunta sugerida</label>
                        <input type="text" id="suggestion-question" name="question" required 
                               data-validate="required,minLength:10"
                               placeholder="¿Cuál es tu pregunta?">
                    </div>
                    <div class="form-group">
                        <label for="suggestion-category">Categoría</label>
                        <select id="suggestion-category" name="category">
                            <option value="">Selecciona una categoría</option>
                            <option value="general">General</option>
                            <option value="account">Cuenta</option>
                            <option value="billing">Facturación</option>
                            <option value="technical">Técnico</option>
                            <option value="features">Características</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="suggestion-context">Contexto adicional (opcional)</label>
                        <textarea id="suggestion-context" name="context" rows="3" 
                                  placeholder="Proporciona más contexto sobre por qué esta pregunta sería útil..."></textarea>
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="btn btn-primary">
                            Enviar sugerencia
                        </button>
                        <button type="button" class="btn btn-secondary" data-modal-close>
                            Cancelar
                        </button>
                    </div>
                </form>
            </div>
        `;

        const modals = new VelziaModals();
        modals.createModal('suggestion-form-modal-' + Date.now(), modalContent, {
            title: 'Enviar sugerencia',
            size: 'medium',
            closeOnOverlay: true,
            closeOnEscape: true
        });
    }

    /**
     * Obtener FAQs visibles
     */
    getVisibleFAQs() {
        const visibleItems = document.querySelectorAll('.faq-item:not([style*="display: none"])');
        return Array.from(visibleItems).map(item => ({
            id: item.dataset.faqId,
            question: item.querySelector('.faq-question')?.textContent,
            category: item.dataset.categories,
            isOpen: this.accordions.get(item.dataset.faqId)?.isOpen || false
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

        // Limpiar acordeones
        this.accordions.clear();

        // Limpiar referencias
        this.searchInput = null;
        this.categoryButtons = [];
        this.isInitialized = false;

        console.log('❓ Página de FAQ destruida');
    }
}

// Exponer globalmente
window.VelziaFAQPage = VelziaFAQPage;

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VelziaFAQPage;
}