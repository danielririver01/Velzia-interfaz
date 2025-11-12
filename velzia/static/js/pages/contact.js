/**
 * Velzia Contact Page JavaScript
 * Maneja toda la funcionalidad de la página de contacto
 */

// Log inicial para verificar carga del archivo
console.log('🚀 [Contact.js] ===== INICIO DE CARGA DE CONTACT.JS =====');
console.log('🚀 [Contact.js] Timestamp:', new Date().toISOString());
console.log('🚀 [Contact.js] Document ready state:', document.readyState);
console.log('🚀 [Contact.js] Window object:', typeof window);

// Verificar que VelziaModals esté disponible
console.log('🔍 [Contact.js] Iniciando carga del archivo contact.js');
console.log('🔍 [Contact.js] VelziaModals disponible:', typeof window.VelziaModals);
console.log('🔍 [Contact.js] window.VelziaModals:', window.VelziaModals);

// Inicializar VelziaModals inmediatamente si está disponible
if (typeof window.VelziaModals !== 'undefined') {
    console.log('✅ [Contact.js] VelziaModals encontrado, inicializando...');
    try {
        window.contactModals = new window.VelziaModals();
        console.log('✅ [Contact.js] VelziaModals inicializado exitosamente:', window.contactModals);
    } catch (error) {
        console.error('❌ [Contact.js] Error al inicializar VelziaModals:', error);
    }
} else {
    console.warn('⚠️ [Contact.js] VelziaModals no está disponible aún');
}

console.log('🚀 contact.js cargado correctamente');
console.log('📍 Ubicación actual:', window.location.pathname);
console.log('🔍 Verificando elementos del DOM...');

class VelziaContactPage {    constructor() {
        this.contactForm = null;
        this.mapContainer = null;
        this.map = null;
        this.isInitialized = false;
        this.formSubmitted = false;
        
        // Bind methods
        this.init = this.init.bind(this);
        this.initContactForm = this.initContactForm.bind(this);
        this.initMap = this.initMap.bind(this);
        this.initQuickActions = this.initQuickActions.bind(this);
        this.initOfficeHours = this.initOfficeHours.bind(this);
    }

    /**
     * Inicializar página de contacto
     */
    init() {
        if (this.isInitialized) return;

        // Verificar que estamos en la página correcta con múltiples estrategias
        const isContactPage = (
            document.body.classList.contains('page-contact') ||
            (document.body.dataset && document.body.dataset.page === 'contact') ||
            window.location.pathname.includes('/contact')
        );
        if (!isContactPage) {
            return;
        }

        this.initContactForm();
        this.initMap();
        this.initQuickActions();
        this.initOfficeHours();
        this.initSocialLinks();
        this.initContactMethods();
        this.initFAQIntegration();
        
        // Manejar parámetros URL
        this.handleURLParams();
        
        this.isInitialized = true;
    }

    /**
     * Inicializar formulario de contacto
     */
    initContactForm() {
        this.contactForm = document.querySelector('.contact-form');
        if (!this.contactForm) return;

        // Configurar validación personalizada
        this.setupFormValidation();
        
        // Configurar envío AJAX
        this.setupFormSubmission();
        
        // Configurar campos dinámicos
        this.setupDynamicFields();
        
        // Configurar autocompletado
        this.setupAutocomplete();


    }

    /**
     * Configurar validación del formulario
     */
    setupFormValidation() {
        const nameField = this.contactForm.querySelector('[name="name"]');
        const emailField = this.contactForm.querySelector('[name="email"]');
        const phoneField = this.contactForm.querySelector('[name="phone"]');
        const subjectField = this.contactForm.querySelector('[name="subject"]');
        const messageField = this.contactForm.querySelector('[name="message"]');

        // Validación en tiempo real para nombre
        if (nameField) {
            VelziaCore.Events.on(nameField, 'input', (e) => {
                const value = e.target.value.trim();
                const isValid = value.length >= 2 && /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(value);
                this.updateFieldValidation(nameField, isValid, 
                    isValid ? '' : 'El nombre debe tener al menos 2 caracteres y solo contener letras');
            });
        }

        // Validación para teléfono
        if (phoneField) {
            VelziaCore.Events.on(phoneField, 'input', (e) => {
                let value = e.target.value.replace(/\D/g, ''); // Solo números
                
                // Formatear número
                if (value.length >= 10) {
                    value = value.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
                } else if (value.length >= 6) {
                    value = value.replace(/(\d{3})(\d{3})/, '($1) $2-');
                } else if (value.length >= 3) {
                    value = value.replace(/(\d{3})/, '($1) ');
                }
                
                e.target.value = value;
                
                const isValid = value.replace(/\D/g, '').length >= 10;
                this.updateFieldValidation(phoneField, isValid, 
                    isValid ? '' : 'Ingresa un número de teléfono válido');
            });
        }

        // Validación para asunto
        if (subjectField) {
            VelziaCore.Events.on(subjectField, 'input', (e) => {
                const value = e.target.value.trim();
                const isValid = value.length >= 5;
                this.updateFieldValidation(subjectField, isValid, 
                    isValid ? '' : 'El asunto debe tener al menos 5 caracteres');
            });
        }

        // Validación para mensaje
        if (messageField) {
            const charCounter = document.createElement('div');
            charCounter.className = 'char-counter';
            messageField.parentNode.appendChild(charCounter);

            VelziaCore.Events.on(messageField, 'input', (e) => {
                const value = e.target.value.trim();
                const length = value.length;
                const minLength = 20;
                const maxLength = 1000;
                
                charCounter.textContent = `${length}/${maxLength} caracteres`;
                charCounter.classList.toggle('warning', length > maxLength * 0.9);
                charCounter.classList.toggle('error', length > maxLength);
                
                const isValid = length >= minLength && length <= maxLength;
                this.updateFieldValidation(messageField, isValid, 
                    length < minLength ? `El mensaje debe tener al menos ${minLength} caracteres` :
                    length > maxLength ? `El mensaje no puede exceder ${maxLength} caracteres` : '');
            });
        }
    }

    /**
     * Actualizar validación de campo
     */
    updateFieldValidation(field, isValid, message) {
        const formGroup = field.closest('.form-group');
        if (!formGroup) return;

        let errorElement = formGroup.querySelector('.field-error');
        
        if (!isValid && message) {
            if (!errorElement) {
                errorElement = document.createElement('div');
                errorElement.className = 'field-error';
                formGroup.appendChild(errorElement);
            }
            errorElement.textContent = message;
            formGroup.classList.add('has-error');
            field.setAttribute('aria-invalid', 'true');
            field.setAttribute('aria-describedby', errorElement.id || 'error-' + field.name);
        } else {
            if (errorElement) {
                errorElement.remove();
            }
            formGroup.classList.remove('has-error');
            field.setAttribute('aria-invalid', 'false');
            field.removeAttribute('aria-describedby');
        }
    }

    /**
     * Configurar envío del formulario
     */
    setupFormSubmission() {
        VelziaCore.Events.on(this.contactForm, 'submit', async (e) => {
            e.preventDefault();
            
            if (this.formSubmitted) return;
            
            const formData = new FormData(this.contactForm);
            const submitButton = this.contactForm.querySelector('[type="submit"]');
            
            // Validar formulario
            if (!this.validateForm()) {
                this.showFormMessage('Por favor, corrige los errores antes de enviar', 'error');
                return;
            }
            
            // Mostrar estado de carga
            this.setFormLoading(true);
            this.formSubmitted = true;
            
            try {
                const response = await VelziaCore.HTTP.post('/api/contact', formData);
                
                if (response.success) {
                    this.showSuccessMessage();
                    this.resetForm();
                    
                    // Tracking de evento
                    this.trackContactSubmission(formData);
                    
                } else {
                    throw new Error(response.message || 'Error al enviar el mensaje');
                }
                
            } catch (error) {
                console.error('Error al enviar formulario:', error);
                this.showFormMessage(
                    'Hubo un error al enviar tu mensaje. Por favor, intenta nuevamente o contáctanos directamente.',
                    'error'
                );
            } finally {
                this.setFormLoading(false);
                this.formSubmitted = false;
            }
        });
    }

    /**
     * Validar formulario completo
     */
    validateForm() {
        const requiredFields = this.contactForm.querySelectorAll('[required]');
        let isValid = true;
        
        requiredFields.forEach(field => {
            const value = field.value.trim();
            const fieldValid = value.length > 0;
            
            if (!fieldValid) {
                this.updateFieldValidation(field, false, 'Este campo es obligatorio');
                isValid = false;
            }
        });
        
        // Validaciones específicas
        const emailField = this.contactForm.querySelector('[name="email"]');
        if (emailField && !VelziaCore.Validation.isEmail(emailField.value)) {
            this.updateFieldValidation(emailField, false, 'Ingresa un email válido');
            isValid = false;
        }
        
        return isValid;
    }

    /**
     * Mostrar mensaje de éxito
     */
    showSuccessMessage() {
        const successHTML = `
            <div class="contact-success">
                <div class="success-icon">✅</div>
                <h3>¡Mensaje enviado exitosamente!</h3>
                <p>Gracias por contactarnos. Hemos recibido tu mensaje y te responderemos dentro de las próximas 24 horas.</p>
                <div class="success-actions">
                    <button class="btn btn-primary" onclick="location.reload()">
                        Enviar otro mensaje
                    </button>
                    <a href="/" class="btn btn-secondary">
                        Volver al inicio
                    </a>
                </div>
                <div class="next-steps">
                    <h4>Mientras tanto:</h4>
                    <ul>
                        <li>Revisa nuestro <a href="/faq">FAQ</a> para respuestas inmediatas</li>
                        <li>Síguenos en redes sociales para actualizaciones</li>
                        <li>Explora nuestros <a href="/features">servicios</a></li>
                    </ul>
                </div>
            </div>
        `;
        
        const formContainer = this.contactForm.parentNode;
        formContainer.innerHTML = successHTML;
        
        // Scroll al mensaje de éxito
        VelziaCore.DOM.scrollTo(formContainer, { offset: -100 });
        
        // Notificación global
        if (window.VelziaNotifications) {
            const notifications = new VelziaNotifications();
            notifications.success('Mensaje enviado exitosamente');
        }
    }

    /**
     * Configurar campos dinámicos
     */
    setupDynamicFields() {
        const typeSelect = this.contactForm.querySelector('[name="type"]');
        if (!typeSelect) return;

        VelziaCore.Events.on(typeSelect, 'change', (e) => {
            const selectedType = e.target.value;
            this.updateFormForType(selectedType);
        });

        // Configurar tipo inicial
        const initialType = typeSelect.value || this.getURLParam('type');
        if (initialType) {
            typeSelect.value = initialType;
            this.updateFormForType(initialType);
        }
    }

    /**
     * Actualizar formulario según tipo
     */
    updateFormForType(type) {
        const dynamicFields = this.contactForm.querySelector('.dynamic-fields');
        if (!dynamicFields) return;

        let additionalHTML = '';

        switch (type) {
            case 'support':
                additionalHTML = `
                    <div class="form-group">
                        <label for="priority">Prioridad</label>
                        <select id="priority" name="priority">
                            <option value="low">Baja</option>
                            <option value="medium" selected>Media</option>
                            <option value="high">Alta</option>
                            <option value="urgent">Urgente</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="order_id">ID de Orden (opcional)</label>
                        <input type="text" id="order_id" name="order_id" 
                               placeholder="Ej: ORD-12345">
                    </div>
                `;
                break;
                
            case 'sales':
                additionalHTML = `
                    <div class="form-group">
                        <label for="company">Empresa</label>
                        <input type="text" id="company" name="company" 
                               placeholder="Nombre de tu empresa">
                    </div>
                    <div class="form-group">
                        <label for="budget">Presupuesto estimado</label>
                        <select id="budget" name="budget">
                            <option value="">Selecciona un rango</option>
                            <option value="under-1k">Menos de $1,000</option>
                            <option value="1k-5k">$1,000 - $5,000</option>
                            <option value="5k-10k">$5,000 - $10,000</option>
                            <option value="over-10k">Más de $10,000</option>
                        </select>
                    </div>
                `;
                break;
                
            case 'partnership':
                additionalHTML = `
                    <div class="form-group">
                        <label for="company">Empresa</label>
                        <input type="text" id="company" name="company" required
                               placeholder="Nombre de tu empresa">
                    </div>
                    <div class="form-group">
                        <label for="website">Sitio web</label>
                        <input type="url" id="website" name="website" 
                               placeholder="https://tuempresa.com">
                    </div>
                    <div class="form-group">
                        <label for="partnership_type">Tipo de colaboración</label>
                        <select id="partnership_type" name="partnership_type">
                            <option value="">Selecciona una opción</option>
                            <option value="integration">Integración técnica</option>
                            <option value="reseller">Programa de revendedores</option>
                            <option value="affiliate">Marketing de afiliados</option>
                            <option value="strategic">Alianza estratégica</option>
                        </select>
                    </div>
                `;
                break;
        }

        dynamicFields.innerHTML = additionalHTML;
        
        // Reconfigurar validación para nuevos campos
        this.setupFormValidation();
    }

    /**
     * Configurar autocompletado
     */
    setupAutocomplete() {
        const nameField = this.contactForm.querySelector('[name="name"]');
        const emailField = this.contactForm.querySelector('[name="email"]');
        
        if (nameField) {
            nameField.setAttribute('autocomplete', 'name');
        }
        
        if (emailField) {
            emailField.setAttribute('autocomplete', 'email');
        }
    }

    /**
     * Inicializar mapa
     */
    initMap() {
        this.mapContainer = document.querySelector('.map-container');
        if (!this.mapContainer) return;

        // Configurar mapa básico (sin dependencias externas)
        this.setupStaticMap();
        
        // Configurar botones de mapa
        this.setupMapActions();


    }

    /**
     * Configurar mapa estático
     */
    setupStaticMap() {
        const mapPlaceholder = this.mapContainer.querySelector('.map-placeholder');
        if (!mapPlaceholder) return;

        // Coordenadas de ejemplo (reemplazar con coordenadas reales)
        const lat = 40.7128;
        const lng = -74.0060;
        const zoom = 15;

        // Crear enlace a Google Maps
        const mapLink = document.createElement('a');
        mapLink.href = `https://www.google.com/maps?q=${lat},${lng}`;
        mapLink.target = '_blank';
        mapLink.rel = 'noopener noreferrer';
        mapLink.className = 'map-link';
        mapLink.innerHTML = `
            <div class="map-overlay">
                <div class="map-info">
                    <h4>Velzia Headquarters</h4>
                    <p>123 Business Street<br>New York, NY 10001</p>
                    <span class="map-action">Ver en Google Maps →</span>
                </div>
            </div>
        `;

        mapPlaceholder.appendChild(mapLink);

        // Configurar imagen de fondo del mapa
        mapPlaceholder.style.backgroundImage = `url('https://api.mapbox.com/styles/v1/mapbox/light-v10/static/pin-s-building+285A98(${lng},${lat})/${lng},${lat},${zoom}/400x300@2x?access_token=pk.example')`;
        mapPlaceholder.style.backgroundSize = 'cover';
        mapPlaceholder.style.backgroundPosition = 'center';
    }

    /**
     * Configurar acciones del mapa
     */
    setupMapActions() {
        const directionsBtn = this.mapContainer.querySelector('.get-directions');
        const shareLocationBtn = this.mapContainer.querySelector('.share-location');

        if (directionsBtn) {
            VelziaCore.Events.on(directionsBtn, 'click', (e) => {
                e.preventDefault();
                this.openDirections();
            });
        }

        if (shareLocationBtn) {
            VelziaCore.Events.on(shareLocationBtn, 'click', (e) => {
                e.preventDefault();
                this.shareLocation();
            });
        }
    }

    /**
     * Abrir direcciones
     */
    openDirections() {
        const address = encodeURIComponent('123 Business Street, New York, NY 10001');
        const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${address}`;
        window.open(mapsUrl, '_blank', 'noopener,noreferrer');
    }

    /**
     * Compartir ubicación
     */
    async shareLocation() {
        const shareData = {
            title: 'Velzia - Ubicación',
            text: 'Visítanos en nuestra oficina',
            url: 'https://www.google.com/maps?q=40.7128,-74.0060'
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                // Fallback: copiar al portapapeles
                await navigator.clipboard.writeText(shareData.url);
                
                if (window.VelziaNotifications) {
                    const notifications = new VelziaNotifications();
                    notifications.success('Ubicación copiada al portapapeles');
                }
            }
        } catch (error) {
            console.error('Error al compartir ubicación:', error);
        }
    }

    /**
     * Inicializar acciones rápidas
     */
    initQuickActions() {
        console.log('🚀 Inicializando acciones rápidas...');
        
        const quickActions = document.querySelectorAll('.quick-action');
        console.log('📋 Quick actions encontradas:', quickActions.length);
        
        quickActions.forEach(action => {
            VelziaCore.Events.on(action, 'click', (e) => {
                e.preventDefault();
                
                const actionType = action.dataset.action;
                const actionValue = action.dataset.value;
                
                console.log('🎯 Quick action ejecutada:', { actionType, actionValue });
                this.handleQuickAction(actionType, actionValue, action);
            });
        });

        // Configurar botones de chat (múltiples implementaciones)
        console.log('🔍 [Contact.js] Buscando botones de chat...');
        
        const startChatBtn = document.getElementById('startChatBtn');
        const openChatBtn = document.getElementById('open-chat-btn');
        
        console.log('💬 [Contact.js] Botón startChatBtn encontrado:', startChatBtn);
        console.log('💬 [Contact.js] Botón open-chat-btn encontrado:', openChatBtn);
        
        // Configurar startChatBtn
        if (startChatBtn) {
            console.log('✅ [Contact.js] Configurando event listener para startChatBtn');
            startChatBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('🔥 [Contact.js] CLICK en botón startChatBtn detectado!');
                this.openLiveChat();
            });
        } else {
            console.warn('⚠️ [Contact.js] Botón startChatBtn no encontrado en el DOM');
        }
        
        // Configurar open-chat-btn
        if (openChatBtn) {
            console.log('✅ [Contact.js] Configurando event listener para open-chat-btn');
            openChatBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('🔥 [Contact.js] CLICK en botón open-chat-btn detectado!');
                this.openLiveChat();
            });
        } else {
            console.warn('⚠️ [Contact.js] Botón open-chat-btn no encontrado en el DOM');
        }
        
        // Verificar si al menos uno de los botones existe
        if (!startChatBtn && !openChatBtn) {
            console.error('❌ [Contact.js] Ningún botón de chat encontrado en el DOM');
            console.log('🔍 [Contact.js] Elementos con "chat" en el ID:', 
                Array.from(document.querySelectorAll('[id*="chat"]')).map(el => ({id: el.id, tag: el.tagName})));
        }
    }

    /**
     * Manejar acciones rápidas
     */
    handleQuickAction(actionType, value, element) {
        switch (actionType) {
            case 'call':
                this.initiateCall(value);
                break;
                
            case 'email':
                this.composeEmail(value);
                break;
                
            case 'whatsapp':
                this.openWhatsApp(value);
                break;
                
            case 'chat':
                this.openLiveChat();
                break;
                
            case 'schedule':
                this.openScheduler();
                break;
                
            default:
                console.warn('Acción rápida no reconocida:', actionType);
        }
        
        // Tracking de acción
        this.trackQuickAction(actionType, value);
    }

    /**
     * Iniciar llamada
     */
    initiateCall(phoneNumber) {
        window.location.href = `tel:${phoneNumber}`;
        
        // Mostrar información adicional
        if (window.VelziaNotifications) {
            const notifications = new VelziaNotifications();
            notifications.info(`Iniciando llamada a ${phoneNumber}`);
        }
    }

    /**
     * Componer email
     */
    composeEmail(email, subject = '', body = '') {
        const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.location.href = mailtoUrl;
    }

    /**
     * Abrir WhatsApp
     */
    openWhatsApp(phoneNumber, message = '') {
        const whatsappUrl = `https://wa.me/${phoneNumber.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    }

    /**
     * Abrir chat en vivo
     */
    openLiveChat() {
        console.log('🚀 openLiveChat() ejecutada');
        console.log('🔍 Verificando integraciones de chat...');
        
        // Integración con sistema de chat (ej: Intercom, Zendesk, etc.)
        if (window.Intercom) {
            console.log('✅ Intercom detectado, abriendo widget...');
            window.Intercom('show');
        } else if (window.zE) {
            console.log('✅ Zendesk detectado, abriendo widget...');
            window.zE('webWidget', 'open');
        } else {
            console.log('⚠️ No se encontraron integraciones de chat, usando fallback...');
            console.log('🎯 Ejecutando openChatModal()...');
            // Fallback: abrir modal de contacto
            this.openChatModal();
        }
    }

    /**
     * Abrir modal de chat
     */
    openChatModal() {
        console.log('🚀 [Contact.js] openChatModal() ejecutada');
        console.log('🔍 [Contact.js] Verificando VelziaModals...');
        console.log('📦 [Contact.js] window.VelziaModals:', window.VelziaModals);
        console.log('📦 [Contact.js] window.contactModals:', window.contactModals);
        
        // Intentar usar la instancia global primero
        let modalsInstance = window.contactModals;
        
        if (!modalsInstance && window.VelziaModals) {
            console.log('🔧 [Contact.js] Creando nueva instancia de VelziaModals...');
            try {
                modalsInstance = new window.VelziaModals();
                window.contactModals = modalsInstance;
            } catch (error) {
                console.error('❌ [Contact.js] Error al crear instancia de VelziaModals:', error);
            }
        }
        
        if (!modalsInstance) {
            console.error('❌ [Contact.js] VelziaModals no está disponible');
            console.log('🔍 [Contact.js] Objetos disponibles en window:', Object.keys(window).filter(key => key.includes('Modal') || key.includes('modal')));
            return;
        }

        console.log('✅ [Contact.js] VelziaModals disponible, creando modal...');

        // Función auxiliar para enfocar el formulario de contacto
        const focusContactForm = () => {
            const nameField = document.querySelector('.contact-form [name="name"]');
            if (nameField) {
                nameField.focus();
                nameField.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        };

        // Función auxiliar para abrir email
        const openEmailClient = () => {
            window.open('mailto:support@velzia.com', '_blank');
        };

        const modalContent = `
            <div class="modal-header">
                <h3>Chat en Vivo</h3>
            </div>
            <div class="modal-body">
                <div class="chat-unavailable">
                    <div class="chat-icon">💬</div>
                    <h4>Chat temporalmente no disponible</h4>
                    <p>Nuestro equipo de soporte no está disponible en este momento.</p>
                    <div class="alternative-options">
                        <h5>Opciones alternativas:</h5>
                        <div class="option-buttons">
                            <button class="btn btn-primary" id="focus-contact-form">
                                Enviar mensaje
                            </button>
                            <button class="btn btn-secondary" id="open-email-client">
                                Enviar email
                            </button>
                        </div>
                    </div>
                    <div class="office-hours">
                        <h5>Horarios de atención:</h5>
                        <p>Lunes a Viernes: 9:00 AM - 6:00 PM<br>
                           Sábados: 10:00 AM - 2:00 PM</p>
                    </div>
                </div>
            </div>
        `;

        console.log('📝 [Contact.js] Contenido del modal preparado');
        
        try {
            console.log('🏗️ [Contact.js] Usando instancia de VelziaModals:', modalsInstance);
            
            const modalConfig = {
                content: modalContent,
                size: 'medium',
                closeOnOverlay: true
            };
            console.log('⚙️ [Contact.js] Configuración del modal:', modalConfig);
            
            const result = modalsInstance.createModal('chat-modal-' + Date.now(), modalContent, {
                title: 'Chat en Vivo',
                size: 'medium',
                closeOnOverlay: true,
                closeOnEscape: true
            });
            console.log('✅ [Contact.js] Modal creado exitosamente:', result);
            
            // Agregar event listeners después de crear el modal
            setTimeout(() => {
                const focusBtn = document.getElementById('focus-contact-form');
                const emailBtn = document.getElementById('open-email-client');
                
                if (focusBtn) {
                    focusBtn.addEventListener('click', focusContactForm);
                }
                
                if (emailBtn) {
                    emailBtn.addEventListener('click', openEmailClient);
                }
            }, 100);
            
        } catch (error) {
            console.error('❌ [Contact.js] Error al crear el modal:', error);
            console.log('📊 [Contact.js] Stack trace:', error.stack);
            console.log('📊 [Contact.js] modalsInstance methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(modalsInstance)));
        }
    }

    /**
     * Abrir programador de citas
     */
    openScheduler() {
        // Integración con sistema de citas (ej: Calendly)
        if (window.Calendly) {
            window.Calendly.initPopupWidget({
                url: 'https://calendly.com/velzia/consultation'
            });
        } else {
            // Fallback: redirigir a página de programación
            window.open('/schedule', '_blank', 'noopener,noreferrer');
        }
    }

    /**
     * Inicializar horarios de oficina
     */
    initOfficeHours() {
        const officeHoursElement = document.querySelector('.office-hours');
        if (!officeHoursElement) return;

        this.updateOfficeStatus();
        
        // Actualizar cada minuto
        setInterval(() => {
            this.updateOfficeStatus();
        }, 60000);


    }

    /**
     * Actualizar estado de oficina
     */
    updateOfficeStatus() {
        const statusElement = document.querySelector('.office-status');
        if (!statusElement) return;

        const now = new Date();
        const day = now.getDay(); // 0 = Domingo, 1 = Lunes, etc.
        const hour = now.getHours();
        const minute = now.getMinutes();
        const currentTime = hour * 60 + minute;

        // Horarios de oficina (en minutos desde medianoche)
        const weekdayStart = 9 * 60; // 9:00 AM
        const weekdayEnd = 18 * 60; // 6:00 PM
        const saturdayStart = 10 * 60; // 10:00 AM
        const saturdayEnd = 14 * 60; // 2:00 PM

        let isOpen = false;
        let nextOpenTime = '';

        if (day >= 1 && day <= 5) { // Lunes a Viernes
            isOpen = currentTime >= weekdayStart && currentTime < weekdayEnd;
            if (!isOpen && currentTime < weekdayStart) {
                nextOpenTime = 'Abrimos a las 9:00 AM';
            } else if (!isOpen) {
                nextOpenTime = 'Abrimos mañana a las 9:00 AM';
            }
        } else if (day === 6) { // Sábado
            isOpen = currentTime >= saturdayStart && currentTime < saturdayEnd;
            if (!isOpen && currentTime < saturdayStart) {
                nextOpenTime = 'Abrimos a las 10:00 AM';
            } else if (!isOpen) {
                nextOpenTime = 'Abrimos el lunes a las 9:00 AM';
            }
        } else { // Domingo
            nextOpenTime = 'Abrimos el lunes a las 9:00 AM';
        }

        // Actualizar UI
        statusElement.className = `office-status ${isOpen ? 'open' : 'closed'}`;
        statusElement.innerHTML = `
            <span class="status-indicator"></span>
            <span class="status-text">
                ${isOpen ? 'Oficina abierta' : 'Oficina cerrada'}
            </span>
            ${nextOpenTime ? `<span class="next-open">${nextOpenTime}</span>` : ''}
        `;
    }

    /**
     * Inicializar enlaces sociales
     */
    initSocialLinks() {
        const socialLinks = document.querySelectorAll('.social-link');
        
        socialLinks.forEach(link => {
            VelziaCore.Events.on(link, 'click', (e) => {
                const platform = link.dataset.platform;
                this.trackSocialClick(platform);
            });
        });
    }

    /**
     * Inicializar métodos de contacto
     */
    initContactMethods() {
        const contactMethods = document.querySelectorAll('.contact-method');
        
        contactMethods.forEach(method => {
            // Configurar tooltips
            if (window.VelziaTooltips) {
                const tooltips = new VelziaTooltips();
                tooltips.register(method);
            }
            
            // Configurar eventos de clic
            VelziaCore.Events.on(method, 'click', (e) => {
                const methodType = method.dataset.method;
                const methodValue = method.dataset.value;
                
                if (methodType && methodValue) {
                    this.handleQuickAction(methodType, methodValue, method);
                }
            });
        });
    }

    /**
     * Inicializar integración con FAQ
     */
    initFAQIntegration() {
        const faqSuggestions = document.querySelector('.faq-suggestions');
        if (!faqSuggestions) return;

        const faqLinks = faqSuggestions.querySelectorAll('.faq-link');
        
        faqLinks.forEach(link => {
            VelziaCore.Events.on(link, 'click', (e) => {
                e.preventDefault();
                
                const faqId = link.dataset.faqId;
                const faqUrl = `/faq${faqId ? `?faq=${faqId}` : ''}`;
                
                // Abrir en nueva pestaña o navegar
                if (e.ctrlKey || e.metaKey) {
                    window.open(faqUrl, '_blank', 'noopener,noreferrer');
                } else {
                    window.location.href = faqUrl;
                }
                
                this.trackFAQClick(faqId);
            });
        });
    }

    /**
     * Manejar parámetros URL
     */
    handleURLParams() {
        const urlParams = new URLSearchParams(window.location.search);
        
        // Pre-llenar tipo de contacto
        const type = urlParams.get('type');
        if (type) {
            const typeSelect = this.contactForm?.querySelector('[name="type"]');
            if (typeSelect) {
                typeSelect.value = type;
                this.updateFormForType(type);
            }
        }
        
        // Pre-llenar asunto
        const subject = urlParams.get('subject');
        if (subject) {
            const subjectField = this.contactForm?.querySelector('[name="subject"]');
            if (subjectField) {
                subjectField.value = decodeURIComponent(subject);
            }
        }
        
        // Scroll a sección específica
        const section = urlParams.get('section');
        if (section) {
            const sectionElement = document.querySelector(`#${section}`);
            if (sectionElement) {
                setTimeout(() => {
                    VelziaCore.DOM.scrollTo(sectionElement, { offset: -100 });
                }, 500);
            }
        }
    }

    /**
     * Obtener parámetro URL
     */
    getURLParam(param) {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(param);
    }

    /**
     * Establecer estado de carga del formulario
     */
    setFormLoading(loading) {
        const submitButton = this.contactForm.querySelector('[type="submit"]');
        const formFields = this.contactForm.querySelectorAll('input, textarea, select');
        
        if (loading) {
            submitButton.disabled = true;
            submitButton.innerHTML = `
                <span class="loading-spinner"></span>
                Enviando...
            `;
            
            formFields.forEach(field => {
                field.disabled = true;
            });
            
            this.contactForm.classList.add('form-loading');
        } else {
            submitButton.disabled = false;
            submitButton.innerHTML = 'Enviar mensaje';
            
            formFields.forEach(field => {
                field.disabled = false;
            });
            
            this.contactForm.classList.remove('form-loading');
        }
    }

    /**
     * Mostrar mensaje del formulario
     */
    showFormMessage(message, type = 'info') {
        let messageElement = this.contactForm.querySelector('.form-message');
        
        if (!messageElement) {
            messageElement = document.createElement('div');
            messageElement.className = 'form-message';
            this.contactForm.insertBefore(messageElement, this.contactForm.firstChild);
        }
        
        messageElement.className = `form-message ${type}`;
        messageElement.textContent = message;
        
        // Auto-ocultar después de 5 segundos
        setTimeout(() => {
            if (messageElement.parentNode) {
                messageElement.remove();
            }
        }, 5000);
    }

    /**
     * Resetear formulario
     */
    resetForm() {
        this.contactForm.reset();
        
        // Limpiar campos dinámicos
        const dynamicFields = this.contactForm.querySelector('.dynamic-fields');
        if (dynamicFields) {
            dynamicFields.innerHTML = '';
        }
        
        // Limpiar errores
        const errorElements = this.contactForm.querySelectorAll('.field-error');
        errorElements.forEach(error => error.remove());
        
        const errorGroups = this.contactForm.querySelectorAll('.has-error');
        errorGroups.forEach(group => group.classList.remove('has-error'));
    }

    /**
     * Tracking de envío de contacto
     */
    trackContactSubmission(formData) {
        const trackingData = {
            event: 'contact_form_submitted',
            form_type: formData.get('type') || 'general',
            timestamp: new Date().toISOString()
        };
        
        // Enviar a analytics (Google Analytics, etc.)
        if (window.gtag) {
            window.gtag('event', 'form_submit', {
                form_type: trackingData.form_type
            });
        }
        

    }

    /**
     * Tracking de acciones rápidas
     */
    trackQuickAction(actionType, value) {
        const trackingData = {
            event: 'quick_action_used',
            action_type: actionType,
            action_value: value,
            timestamp: new Date().toISOString()
        };
        
        if (window.gtag) {
            window.gtag('event', 'contact_action', {
                action_type: actionType
            });
        }
        

    }

    /**
     * Tracking de clics en redes sociales
     */
    trackSocialClick(platform) {
        if (window.gtag) {
            window.gtag('event', 'social_click', {
                platform: platform
            });
        }
    }

    /**
     * Tracking de clics en FAQ
     */
    trackFAQClick(faqId) {
        if (window.gtag) {
            window.gtag('event', 'faq_click', {
                faq_id: faqId
            });
        }
    }

    /**
     * Destruir página
     */
    destroy() {
        // Limpiar referencias
        this.contactForm = null;
        this.mapContainer = null;
        this.map = null;
        this.isInitialized = false;
        this.formSubmitted = false;


    }
}

// Exponer globalmente
window.VelziaContactPage = VelziaContactPage;
console.log('✅ VelziaContactPage expuesta globalmente:', window.VelziaContactPage);

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VelziaContactPage;
}

// Función global para abrir modal de chat desde cualquier lugar
window.openChatModal = function() {
    console.log('🔥 [Contact.js] CLICK detectado en botón de chat desde footer');
    
    // Verificar si existe una instancia de VelziaContactPage
    if (window.contactPageInstance && typeof window.contactPageInstance.openChatModal === 'function') {
        console.log('✅ [Contact.js] Usando instancia existente de VelziaContactPage');
        window.contactPageInstance.openChatModal();
    } else {
        console.log('⚠️ [Contact.js] No hay instancia de VelziaContactPage, creando modal directamente');
        
        // Crear modal directamente si no hay instancia de la página
        if (window.VelziaModals) {
            try {
                const modalsInstance = window.contactModals || new window.VelziaModals();
                if (!window.contactModals) {
                    window.contactModals = modalsInstance;
                }
                
                const modalContent = `
                    <div class="modal-header">
                        <h3>Chat en Vivo</h3>
                    </div>
                    <div class="modal-body">
                        <div class="chat-unavailable">
                            <div class="chat-icon">💬</div>
                            <h4>Chat temporalmente no disponible</h4>
                            <p>Nuestro equipo de soporte no está disponible en este momento.</p>
                            <div class="alternative-options">
                                <h5>Opciones alternativas:</h5>
                                <div class="option-buttons">
                                    <button class="btn btn-primary" id="focus-contact-form-global">
                                        Ir a formulario de contacto
                                    </button>
                                    <button class="btn btn-secondary" id="open-email-client-global">
                                        Enviar email
                                    </button>
                                </div>
                            </div>
                            <div class="office-hours">
                                <h5>Horarios de atención:</h5>
                                <p>Lunes a Viernes: 9:00 AM - 6:00 PM<br>
                                   Sábados: 10:00 AM - 2:00 PM</p>
                            </div>
                        </div>
                    </div>
                `;
                
                const result = modalsInstance.createModal('chat-modal-global-' + Date.now(), modalContent, {
                    title: 'Chat en Vivo',
                    size: 'medium',
                    closeOnOverlay: true,
                    closeOnEscape: true
                });
                
                // Agregar event listeners
                setTimeout(() => {
                    const focusBtn = document.getElementById('focus-contact-form-global');
                    const emailBtn = document.getElementById('open-email-client-global');
                    
                    if (focusBtn) {
                        focusBtn.addEventListener('click', () => {
                            // Redirigir a la página de contacto si no estamos en ella
                            if (!window.location.pathname.includes('contact')) {
                                window.location.href = '/velzia/contact';
                            } else {
                                const nameField = document.querySelector('.contact-form [name="name"]');
                                if (nameField) {
                                    nameField.focus();
                                    nameField.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                }
                            }
                        });
                    }
                    
                    if (emailBtn) {
                        emailBtn.addEventListener('click', () => {
                            window.open('mailto:support@velzia.com', '_blank');
                        });
                    }
                }, 100);
                
                console.log('✅ [Contact.js] Modal de chat creado desde función global');
                
            } catch (error) {
                console.error('❌ [Contact.js] Error al crear modal desde función global:', error);
            }
        } else {
            console.error('❌ [Contact.js] VelziaModals no está disponible');
        }
    }
};

// Inicialización automática para debugging
console.log('🔍 Verificando inicialización automática...');
console.log('📦 window.Velzia disponible:', !!window.Velzia);

// Inicializar VelziaModals si está disponible y no se ha inicializado ya
if (window.VelziaModals && !window.contactModals) {
    console.log('✅ [Contact.js] VelziaModals disponible, inicializando instancia global...');
    try {
        window.contactModals = new window.VelziaModals();
        if (typeof window.contactModals.init === 'function') {
            window.contactModals.init();
        }
        console.log('🎯 [Contact.js] VelziaModals inicializado correctamente como instancia global');
    } catch (error) {
        console.error('❌ [Contact.js] Error al inicializar VelziaModals:', error);
    }
} else if (window.contactModals) {
    console.log('✅ [Contact.js] VelziaModals ya inicializado como instancia global');
} else {
    console.warn('⚠️ [Contact.js] VelziaModals no está disponible aún');
}

// Intentar inicialización directa para debugging
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 DOM cargado, intentando inicialización directa de VelziaContactPage...');
    
    // Verificar VelziaModals nuevamente después del DOM
    if (window.VelziaModals && !window.contactModals) {
        console.log('🔧 [Contact.js] Inicializando VelziaModals después del DOM...');
        try {
            window.contactModals = new window.VelziaModals();
            if (typeof window.contactModals.init === 'function') {
                window.contactModals.init();
            }
            console.log('✅ [Contact.js] VelziaModals inicializado después del DOM');
        } catch (error) {
            console.error('❌ [Contact.js] Error al inicializar VelziaModals después del DOM:', error);
        }
    } else if (window.contactModals) {
        console.log('✅ [Contact.js] VelziaModals ya estaba inicializado');
    }
    
    try {
        const contactPage = new VelziaContactPage();
        console.log('✅ [Contact.js] VelziaContactPage instanciada:', contactPage);
        
        if (typeof contactPage.init === 'function') {
            console.log('🎯 [Contact.js] Ejecutando init() directamente...');
            contactPage.init();
        } else {
            console.error('❌ [Contact.js] VelziaContactPage no tiene método init');
        }
    } catch (error) {
        console.error('❌ [Contact.js] Error al instanciar VelziaContactPage:', error);
    }

    // Fallback robusto: configurar listeners para los botones de chat aunque
    // la inicialización de la clase no se ejecute por alguna razón
    try {
        const setupChatButtonFallback = () => {
            const handler = (e) => {
                e.preventDefault();
                // Preferir función global si existe
                if (typeof window.openChatModal === 'function') {
                    window.openChatModal();
                    return;
                }
                // Fallback: intentar usar instancia de la página
                if (window.contactPageInstance && typeof window.contactPageInstance.openLiveChat === 'function') {
                    window.contactPageInstance.openLiveChat();
                    return;
                }
                // Último recurso: abrir modal directamente si VelziaModals está disponible
                if (window.VelziaModals) {
                    try {
                        const modals = window.contactModals || new window.VelziaModals();
                        if (!window.contactModals) window.contactModals = modals;
                        modals.createModal('chat-modal-fallback-' + Date.now(), '<div class="p-4">\n  <h3 class="text-lg font-semibold mb-2">Chat en Vivo</h3>\n  <p class="text-sm text-gray-600">El chat no está disponible temporalmente. Por favor, envía un mensaje mediante el formulario o escríbenos a soporte@velzia.com</p>\n</div>', {
                            title: 'Chat en Vivo',
                            size: 'medium',
                            closeOnOverlay: true,
                            closeOnEscape: true
                        });
                    } catch (err) {
                        console.error('❌ [Contact.js] Error en fallback de modal:', err);
                    }
                } else {
                    console.warn('⚠️ [Contact.js] No hay sistema de modales disponible para fallback');
                }
            };

            const attach = (btn) => {
                if (!btn) return;
                // Evitar duplicar listeners
                if (btn.dataset && btn.dataset.chatListenerSet === '1') return;
                if (btn.dataset) btn.dataset.chatListenerSet = '1';
                btn.addEventListener('click', handler);
            };

            attach(document.getElementById('startChatBtn'));
            attach(document.getElementById('open-chat-btn'));
        };

        setupChatButtonFallback();
    } catch (err) {
        console.error('❌ [Contact.js] Error configurando fallback de botones de chat:', err);
    }
});