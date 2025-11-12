/**
 * Velzia Forms - Manejo de formularios, validación y envío
 */

class VelziaForms {
    constructor() {
        this.forms = new Map();
        this.validators = new Map();
        this.defaultConfig = {
            validateOnInput: true,
            validateOnBlur: true,
            showSuccessMessages: true,
            submitWithAjax: true,
            resetOnSuccess: true
        };
        
        // Bind methods
        this.init = this.init.bind(this);
        this.handleSubmit = this.handleSubmit.bind(this);
        this.validateField = this.validateField.bind(this);
        this.validateForm = this.validateForm.bind(this);
    }

    /**
     * Inicializar manejo de formularios
     */
    init() {
        this.setupDefaultValidators();
        this.findAndInitializeForms();
        this.setupGlobalEventListeners();
    }

    /**
     * Configurar validadores por defecto
     */
    setupDefaultValidators() {
        // Email
        this.addValidator('email', (value) => {
            return VelziaCore.Validation.isEmail(value) || 'Ingresa un email válido';
        });

        // Teléfono
        this.addValidator('phone', (value) => {
            return VelziaCore.Validation.isPhone(value) || 'Ingresa un teléfono válido';
        });

        // URL
        this.addValidator('url', (value) => {
            return VelziaCore.Validation.isUrl(value) || 'Ingresa una URL válida';
        });

        // Requerido
        this.addValidator('required', (value) => {
            return VelziaCore.Validation.isRequired(value) || 'Este campo es requerido';
        });

        // Longitud mínima
        this.addValidator('minlength', (value, min) => {
            return VelziaCore.Validation.hasLength(value, parseInt(min)) || `Mínimo ${min} caracteres`;
        });

        // Longitud máxima
        this.addValidator('maxlength', (value, max) => {
            return value.length <= parseInt(max) || `Máximo ${max} caracteres`;
        });

        // Número
        this.addValidator('number', (value) => {
            return VelziaCore.Validation.isNumber(value) || 'Ingresa un número válido';
        });

        // Entero
        this.addValidator('integer', (value) => {
            return VelziaCore.Validation.isInteger(value) || 'Ingresa un número entero';
        });

        // Contraseña fuerte
        this.addValidator('strong-password', (value) => {
            return VelziaCore.Validation.isStrongPassword(value) || 
                   'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número';
        });

        // Confirmar contraseña
        this.addValidator('confirm-password', (value, targetFieldName) => {
            const targetField = document.querySelector(`[name="${targetFieldName}"]`);
            return (targetField && value === targetField.value) || 'Las contraseñas no coinciden';
        });
    }

    /**
     * Encontrar e inicializar formularios
     */
    findAndInitializeForms() {
        const forms = document.querySelectorAll('[data-velzia-form]');
        
        forms.forEach(form => {
            this.initializeForm(form);
        });
    }

    /**
     * Inicializar un formulario específico
     */
    initializeForm(form) {
        const formId = form.id || `form-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        if (!form.id) form.id = formId;

        // Configuración del formulario
        const config = {
            ...this.defaultConfig,
            ...this.parseFormConfig(form)
        };

        // Registrar formulario
        this.forms.set(formId, {
            element: form,
            config,
            fields: new Map(),
            isValid: false
        });

        // Inicializar campos
        this.initializeFormFields(formId);

        // Event listeners del formulario
        this.setupFormEventListeners(formId);
    }

    /**
     * Parsear configuración del formulario desde data attributes
     */
    parseFormConfig(form) {
        const config = {};
        
        if (form.dataset.validateOnInput !== undefined) {
            config.validateOnInput = form.dataset.validateOnInput !== 'false';
        }
        
        if (form.dataset.validateOnBlur !== undefined) {
            config.validateOnBlur = form.dataset.validateOnBlur !== 'false';
        }
        
        if (form.dataset.showSuccessMessages !== undefined) {
            config.showSuccessMessages = form.dataset.showSuccessMessages !== 'false';
        }
        
        if (form.dataset.submitWithAjax !== undefined) {
            config.submitWithAjax = form.dataset.submitWithAjax !== 'false';
        }
        
        if (form.dataset.resetOnSuccess !== undefined) {
            config.resetOnSuccess = form.dataset.resetOnSuccess !== 'false';
        }

        return config;
    }

    /**
     * Inicializar campos del formulario
     */
    initializeFormFields(formId) {
        const formData = this.forms.get(formId);
        if (!formData) return;

        const fields = formData.element.querySelectorAll('input, textarea, select');
        
        fields.forEach(field => {
            const fieldConfig = this.parseFieldConfig(field);
            
            formData.fields.set(field.name || field.id, {
                element: field,
                config: fieldConfig,
                isValid: !fieldConfig.required, // Los campos opcionales son válidos por defecto
                errors: []
            });
        });
    }

    /**
     * Parsear configuración del campo desde atributos
     */
    parseFieldConfig(field) {
        const config = {
            required: field.hasAttribute('required') || field.dataset.required === 'true',
            validators: []
        };

        // Validadores desde data attributes
        Object.keys(field.dataset).forEach(key => {
            if (key.startsWith('validate')) {
                const validatorName = key.replace('validate', '').toLowerCase();
                const validatorValue = field.dataset[key];
                
                config.validators.push({
                    name: validatorName,
                    value: validatorValue
                });
            }
        });

        // Validadores desde atributos HTML5
        if (field.type === 'email') {
            config.validators.push({ name: 'email' });
        }
        
        if (field.type === 'url') {
            config.validators.push({ name: 'url' });
        }
        
        if (field.type === 'number') {
            config.validators.push({ name: 'number' });
        }
        
        if (field.minLength) {
            config.validators.push({ name: 'minlength', value: field.minLength });
        }
        
        if (field.maxLength) {
            config.validators.push({ name: 'maxlength', value: field.maxLength });
        }

        return config;
    }

    /**
     * Configurar event listeners del formulario
     */
    setupFormEventListeners(formId) {
        const formData = this.forms.get(formId);
        if (!formData) return;

        const { element: form, config } = formData;

        // Submit del formulario
        form.addEventListener('submit', (e) => {
            this.handleSubmit(e);
        });

        // Event listeners de campos
        formData.fields.forEach((fieldData, fieldName) => {
            const field = fieldData.element;

            // Validación en input
            if (config.validateOnInput) {
                field.addEventListener('input', VelziaCore.Events.debounce(() => {
                    this.validateField(formId, fieldName);
                }, VelziaConfig.forms.validationDelay));
            }

            // Validación en blur
            if (config.validateOnBlur) {
                field.addEventListener('blur', () => {
                    this.validateField(formId, fieldName);
                });
            }

            // Limpiar errores en focus
            field.addEventListener('focus', () => {
                this.clearFieldErrors(formId, fieldName);
            });
        });
    }

    /**
     * Configurar event listeners globales
     */
    setupGlobalEventListeners() {
        // Escuchar formularios dinámicos
        document.addEventListener('DOMContentLoaded', () => {
            // Re-escanear formularios después de que el DOM esté listo
            setTimeout(() => {
                this.findAndInitializeForms();
                this.initializeContactForm();
            }, 100);
        });
    }

    /**
     * Inicializar formulario de contacto específico
     */
    initializeContactForm() {
        const contactForm = document.getElementById('contact-form');
        if (!contactForm) return;

        // Configurar validación en tiempo real
        const formFields = contactForm.querySelectorAll('input, select, textarea');
        formFields.forEach(field => {
            // Validación al perder el foco
            field.addEventListener('blur', () => {
                this.validateContactField(field);
            });

            // Limpiar errores al escribir
            field.addEventListener('input', () => {
                if (field.classList.contains('border-red-500')) {
                    this.clearContactFieldError(field);
                }
            });
        });

        // Manejar envío del formulario
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleContactFormSubmit(contactForm);
        });
    }

    /**
     * Validar campo específico del formulario de contacto
     */
    validateContactField(field) {
        const fieldId = field.id;
        let isValid = true;
        let errorMessage = '';

        switch(fieldId) {
            case 'full-name':
                if (!field.value.trim()) {
                    errorMessage = 'Este campo es obligatorio';
                    isValid = false;
                } else if (field.value.trim().length < 2) {
                    errorMessage = 'El nombre debe tener al menos 2 caracteres';
                    isValid = false;
                }
                break;

            case 'email':
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!field.value.trim()) {
                    errorMessage = 'Este campo es obligatorio';
                    isValid = false;
                } else if (!emailRegex.test(field.value)) {
                    errorMessage = 'Ingresa un correo válido';
                    isValid = false;
                }
                break;

            case 'subject':
                if (!field.value) {
                    errorMessage = 'Selecciona un asunto';
                    isValid = false;
                }
                break;

            case 'message':
                if (!field.value.trim()) {
                    errorMessage = 'Este campo es obligatorio';
                    isValid = false;
                } else if (field.value.trim().length < 10) {
                    errorMessage = 'El mensaje debe tener al menos 10 caracteres';
                    isValid = false;
                }
                break;
        }

        if (!isValid) {
            this.showContactFieldError(field, errorMessage);
        } else {
            this.clearContactFieldError(field);
        }

        return isValid;
    }

    /**
     * Mostrar error en campo de contacto
     */
    showContactFieldError(field, message) {
        field.classList.remove('border-gray-300');
        field.classList.add('border-red-500');

        const errorSpan = field.parentNode.querySelector('.error-message');
        if (errorSpan) {
            errorSpan.textContent = message;
            errorSpan.classList.remove('hidden');
        }
    }

    /**
     * Limpiar error en campo de contacto
     */
    clearContactFieldError(field) {
        field.classList.remove('border-red-500');
        field.classList.add('border-gray-300');

        const errorSpan = field.parentNode.querySelector('.error-message');
        if (errorSpan) {
            errorSpan.classList.add('hidden');
        }
    }

    /**
     * Manejar envío del formulario de contacto
     */
    async handleContactFormSubmit(form) {
        // Limpiar errores previos
        this.clearAllContactErrors(form);

        // Validar todos los campos
        const fields = form.querySelectorAll('input, select, textarea');
        let isValid = true;

        fields.forEach(field => {
            if (!this.validateContactField(field)) {
                isValid = false;
            }
        });

        if (!isValid) {
            // Enfocar primer campo con error
            const firstError = form.querySelector('.border-red-500');
            if (firstError) {
                firstError.focus();
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }

        // Preparar datos del formulario
        const formData = {
            fullName: form.querySelector('#full-name').value.trim(),
            email: form.querySelector('#email').value.trim(),
            subject: form.querySelector('#subject').value,
            message: form.querySelector('#message').value.trim()
        };

        // Mostrar estado de carga
        const submitButton = form.querySelector('button[type="submit"]');
        const originalText = submitButton.innerHTML;
        submitButton.disabled = true;
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Enviando...';

        try {
            // Enviar al backend
            const response = await fetch('/velzia/contact/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (data.success) {
                // Resetear formulario
                form.reset();
                this.clearAllContactErrors(form);

                // Mostrar mensaje de éxito
                this.showContactSuccessMessage(data.message);

                // Disparar evento personalizado
                const event = new CustomEvent('velzia:contactFormSubmitted', {
                    detail: { formData, response: data }
                });
                document.dispatchEvent(event);
            } else {
                // Mostrar errores
                if (data.errors && data.errors.length > 0) {
                    this.showContactGeneralError(data.errors[0]);
                }
            }
        } catch (error) {
            this.showContactGeneralError('Ha ocurrido un error al enviar el mensaje. Por favor intenta nuevamente.');
        } finally {
            // Restaurar botón
            submitButton.disabled = false;
            submitButton.innerHTML = originalText;
        }
    }

    /**
     * Limpiar todos los errores del formulario de contacto
     */
    clearAllContactErrors(form) {
        // Limpiar errores de campos
        const errorMessages = form.querySelectorAll('.error-message');
        errorMessages.forEach(msg => msg.classList.add('hidden'));

        // Resetear estilos de campos
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.classList.remove('border-red-500');
            input.classList.add('border-gray-300');
        });

        // Ocultar mensaje de error general
        const generalError = document.getElementById('general-error');
        if (generalError) {
            generalError.classList.add('hidden');
        }
    }

    /**
     * Mostrar mensaje de éxito del contacto
     */
    showContactSuccessMessage(message) {
        const successMessage = document.getElementById('success-message');
        if (successMessage) {
            const successDiv = successMessage.querySelector('.bg-green-50');
            const successText = successDiv.querySelector('p');
            successText.textContent = message;

            successMessage.classList.remove('hidden');
            successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });

            // Ocultar después de 8 segundos
            setTimeout(() => {
                successMessage.classList.add('hidden');
            }, 8000);
        }
    }

    /**
     * Mostrar error general del contacto
     */
    showContactGeneralError(message) {
        let generalError = document.getElementById('general-error');
        const contactForm = document.getElementById('contact-form');

        if (!generalError && contactForm) {
            generalError = document.createElement('div');
            generalError.id = 'general-error';
            generalError.className = 'mb-4 p-4 bg-red-50 border border-red-200 rounded-lg';
            generalError.innerHTML = `
                <div class="flex items-center">
                    <i class="fas fa-exclamation-triangle text-red-500 mr-2"></i>
                    <p class="text-red-700 font-medium"></p>
                </div>
            `;
            contactForm.insertBefore(generalError, contactForm.firstChild);
        }

        if (generalError) {
            const errorText = generalError.querySelector('p');
            errorText.textContent = message;
            generalError.classList.remove('hidden');

            // Scroll al error
            generalError.scrollIntoView({ behavior: 'smooth', block: 'center' });

            // Ocultar después de 8 segundos
            setTimeout(() => {
                generalError.classList.add('hidden');
            }, 8000);
        }
    }

    /**
     * Manejar envío de formulario
     */
    async handleSubmit(e) {
        e.preventDefault();
        
        const form = e.target;
        const formId = form.id;
        const formData = this.forms.get(formId);
        
        if (!formData) {
            console.warn('Formulario no registrado:', formId);
            return;
        }

        // Validar formulario completo
        const isValid = this.validateForm(formId);
        
        if (!isValid) {
            this.focusFirstError(formId);
            return;
        }

        // Mostrar estado de carga
        this.setFormLoading(formId, true);

        try {
            if (formData.config.submitWithAjax) {
                await this.submitWithAjax(formId);
            } else {
                form.submit();
            }
        } catch (error) {
            this.handleSubmitError(formId, error);
        } finally {
            this.setFormLoading(formId, false);
        }
    }

    /**
     * Enviar formulario con AJAX
     */
    async submitWithAjax(formId) {
        const formData = this.forms.get(formId);
        if (!formData) return;

        const form = formData.element;
        const url = form.action || window.location.href;
        const method = form.method || 'POST';
        const data = new FormData(form);

        // Convertir FormData a objeto si es necesario
        const submitData = form.dataset.submitJson === 'true' 
            ? Object.fromEntries(data.entries())
            : data;

        const response = await VelziaCore.Http.request(url, {
            method,
            body: submitData
        });

        if (response.success) {
            this.handleSubmitSuccess(formId, response);
        } else {
            throw new Error(response.message || 'Error en el envío del formulario');
        }
    }

    /**
     * Manejar éxito en el envío
     */
    handleSubmitSuccess(formId, response) {
        const formData = this.forms.get(formId);
        if (!formData) return;

        // Mostrar mensaje de éxito
        if (formData.config.showSuccessMessages) {
            this.showSuccessMessage(formId, response.message || 'Formulario enviado correctamente');
        }

        // Resetear formulario si está configurado
        if (formData.config.resetOnSuccess) {
            this.resetForm(formId);
        }

        // Disparar evento personalizado
        VelziaCore.Events.trigger(formData.element, VelziaConstants.events.formSuccess, {
            response,
            formId
        });

        // Redireccionar si se especifica
        if (response.redirect) {
            setTimeout(() => {
                window.location.href = response.redirect;
            }, 1500);
        }
    }

    /**
     * Manejar error en el envío
     */
    handleSubmitError(formId, error) {
        const formData = this.forms.get(formId);
        if (!formData) return;

        // Mostrar mensaje de error
        this.showErrorMessage(formId, error.message || 'Error enviando el formulario');

        // Disparar evento personalizado
        VelziaCore.Events.trigger(formData.element, VelziaConstants.events.formError, {
            error,
            formId
        });
    }

    /**
     * Validar un campo específico
     */
    validateField(formId, fieldName) {
        const formData = this.forms.get(formId);
        if (!formData) return false;

        const fieldData = formData.fields.get(fieldName);
        if (!fieldData) return false;

        const field = fieldData.element;
        const value = field.value.trim();
        const errors = [];

        // Validar requerido
        if (fieldData.config.required && !VelziaCore.Validation.isRequired(value)) {
            errors.push('Este campo es requerido');
        }

        // Ejecutar validadores si el campo tiene valor o es requerido
        if (value || fieldData.config.required) {
            fieldData.config.validators.forEach(validator => {
                const validatorFn = this.validators.get(validator.name);
                if (validatorFn) {
                    const result = validatorFn(value, validator.value);
                    if (result !== true) {
                        errors.push(result);
                    }
                }
            });
        }

        // Actualizar estado del campo
        fieldData.isValid = errors.length === 0;
        fieldData.errors = errors;

        // Actualizar UI
        this.updateFieldUI(formId, fieldName);

        return fieldData.isValid;
    }

    /**
     * Validar formulario completo
     */
    validateForm(formId) {
        const formData = this.forms.get(formId);
        if (!formData) return false;

        let isValid = true;

        // Validar todos los campos
        formData.fields.forEach((fieldData, fieldName) => {
            const fieldValid = this.validateField(formId, fieldName);
            if (!fieldValid) {
                isValid = false;
            }
        });

        // Actualizar estado del formulario
        formData.isValid = isValid;

        return isValid;
    }

    /**
     * Actualizar UI del campo
     */
    updateFieldUI(formId, fieldName) {
        const formData = this.forms.get(formId);
        if (!formData) return;

        const fieldData = formData.fields.get(fieldName);
        if (!fieldData) return;

        const field = fieldData.element;
        const fieldGroup = field.closest('.form-group') || field.closest('.field-group');

        // Limpiar clases previas
        field.classList.remove(VelziaConstants.classes.valid, VelziaConstants.classes.invalid);
        fieldGroup?.classList.remove(VelziaConstants.classes.valid, VelziaConstants.classes.invalid);

        // Aplicar nueva clase
        if (fieldData.errors.length > 0) {
            field.classList.add(VelziaConstants.classes.invalid);
            fieldGroup?.classList.add(VelziaConstants.classes.invalid);
            this.showFieldErrors(formId, fieldName);
        } else if (field.value.trim()) {
            field.classList.add(VelziaConstants.classes.valid);
            fieldGroup?.classList.add(VelziaConstants.classes.valid);
            this.clearFieldErrors(formId, fieldName);
        }
    }

    /**
     * Mostrar errores del campo
     */
    showFieldErrors(formId, fieldName) {
        const formData = this.forms.get(formId);
        if (!formData) return;

        const fieldData = formData.fields.get(fieldName);
        if (!fieldData || fieldData.errors.length === 0) return;

        const field = fieldData.element;
        const fieldGroup = field.closest('.form-group') || field.closest('.field-group');
        
        if (!fieldGroup) return;

        // Buscar o crear contenedor de errores
        let errorContainer = fieldGroup.querySelector('.field-errors');
        if (!errorContainer) {
            errorContainer = VelziaCore.DOM.createElement('div', {
                className: 'field-errors',
                'aria-live': 'polite'
            });
            fieldGroup.appendChild(errorContainer);
        }

        // Mostrar errores
        errorContainer.innerHTML = fieldData.errors
            .map(error => `<span class="error-message">${error}</span>`)
            .join('');

        // Actualizar ARIA
        field.setAttribute('aria-invalid', 'true');
        field.setAttribute('aria-describedby', `${field.id || field.name}-errors`);
        errorContainer.id = `${field.id || field.name}-errors`;
    }

    /**
     * Limpiar errores del campo
     */
    clearFieldErrors(formId, fieldName) {
        const formData = this.forms.get(formId);
        if (!formData) return;

        const fieldData = formData.fields.get(fieldName);
        if (!fieldData) return;

        const field = fieldData.element;
        const fieldGroup = field.closest('.form-group') || field.closest('.field-group');
        
        if (fieldGroup) {
            const errorContainer = fieldGroup.querySelector('.field-errors');
            if (errorContainer) {
                errorContainer.innerHTML = '';
            }
        }

        // Actualizar ARIA
        field.setAttribute('aria-invalid', 'false');
        field.removeAttribute('aria-describedby');
    }

    /**
     * Enfocar primer campo con error
     */
    focusFirstError(formId) {
        const formData = this.forms.get(formId);
        if (!formData) return;

        for (const [fieldName, fieldData] of formData.fields) {
            if (fieldData.errors.length > 0) {
                fieldData.element.focus();
                break;
            }
        }
    }

    /**
     * Establecer estado de carga del formulario
     */
    setFormLoading(formId, loading) {
        const formData = this.forms.get(formId);
        if (!formData) return;

        const form = formData.element;
        const submitButton = form.querySelector('[type="submit"]');

        if (loading) {
            form.classList.add(VelziaConstants.classes.loading);
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.dataset.originalText = submitButton.textContent;
                submitButton.textContent = 'Enviando...';
            }
        } else {
            form.classList.remove(VelziaConstants.classes.loading);
            if (submitButton) {
                submitButton.disabled = false;
                if (submitButton.dataset.originalText) {
                    submitButton.textContent = submitButton.dataset.originalText;
                    delete submitButton.dataset.originalText;
                }
            }
        }
    }

    /**
     * Mostrar mensaje de éxito
     */
    showSuccessMessage(formId, message) {
        const formData = this.forms.get(formId);
        if (!formData) return;

        // Usar sistema de notificaciones si está disponible
        const notificationModule = window.Velzia?.getModule('notifications');
        if (notificationModule) {
            notificationModule.show({
                type: 'success',
                title: 'Éxito',
                message
            });
        } else {
            // Fallback: mostrar en el formulario
            this.showFormMessage(formId, message, 'success');
        }
    }

    /**
     * Mostrar mensaje de error
     */
    showErrorMessage(formId, message) {
        const formData = this.forms.get(formId);
        if (!formData) return;

        // Usar sistema de notificaciones si está disponible
        const notificationModule = window.Velzia?.getModule('notifications');
        if (notificationModule) {
            notificationModule.show({
                type: 'error',
                title: 'Error',
                message
            });
        } else {
            // Fallback: mostrar en el formulario
            this.showFormMessage(formId, message, 'error');
        }
    }

    /**
     * Mostrar mensaje en el formulario
     */
    showFormMessage(formId, message, type) {
        const formData = this.forms.get(formId);
        if (!formData) return;

        const form = formData.element;
        
        // Buscar o crear contenedor de mensajes
        let messageContainer = form.querySelector('.form-messages');
        if (!messageContainer) {
            messageContainer = VelziaCore.DOM.createElement('div', {
                className: 'form-messages'
            });
            form.insertBefore(messageContainer, form.firstChild);
        }

        // Crear mensaje
        const messageElement = VelziaCore.DOM.createElement('div', {
            className: `form-message form-message--${type}`,
            innerHTML: message
        });

        messageContainer.innerHTML = '';
        messageContainer.appendChild(messageElement);

        // Auto-ocultar después de un tiempo
        setTimeout(() => {
            messageElement.remove();
        }, 5000);
    }

    /**
     * Resetear formulario
     */
    resetForm(formId) {
        const formData = this.forms.get(formId);
        if (!formData) return;

        const form = formData.element;
        
        // Reset nativo
        form.reset();

        // Limpiar estados de validación
        formData.fields.forEach((fieldData, fieldName) => {
            fieldData.isValid = !fieldData.config.required;
            fieldData.errors = [];
            this.clearFieldErrors(formId, fieldName);
            
            const field = fieldData.element;
            field.classList.remove(VelziaConstants.classes.valid, VelziaConstants.classes.invalid);
            
            const fieldGroup = field.closest('.form-group') || field.closest('.field-group');
            fieldGroup?.classList.remove(VelziaConstants.classes.valid, VelziaConstants.classes.invalid);
        });

        // Limpiar mensajes
        const messageContainer = form.querySelector('.form-messages');
        if (messageContainer) {
            messageContainer.innerHTML = '';
        }
    }

    /**
     * Agregar validador personalizado
     */
    addValidator(name, validatorFn) {
        this.validators.set(name, validatorFn);
    }

    /**
     * Obtener datos del formulario
     */
    getFormData(formId) {
        const formData = this.forms.get(formId);
        if (!formData) return null;

        const data = {};
        const formElement = formData.element;
        const formDataObj = new FormData(formElement);

        for (const [key, value] of formDataObj.entries()) {
            data[key] = value;
        }

        return data;
    }

    /**
     * Destruir manejo de formularios
     */
    destroy() {
        this.forms.clear();
        this.validators.clear();
    }
}

// Exponer globalmente
window.VelziaForms = VelziaForms;

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VelziaForms;
}