/**
 * Velzia Validator - Sistema de validación y diagnóstico
 * Herramienta para verificar el correcto funcionamiento del sistema Velzia
 */

class VelziaValidator {
    constructor() {
        this.results = {
            core: {},
            pages: {},
            dependencies: {},
            overall: 'pending'
        };
        this.errors = [];
        this.warnings = [];
    }

    /**
     * Ejecutar validación completa del sistema
     */
    async validate() {
        console.log('🔍 Velzia Validator: Iniciando validación completa...');
        
        try {
            // Validar dependencias core
            this.validateCoreDependencies();
            
            // Validar estructura de páginas
            this.validatePageStructure();
            
            // Validar configuración
            this.validateConfiguration();
            
            // Validar funcionalidad
            await this.validateFunctionality();
            
            // Generar reporte final
            this.generateReport();
            
        } catch (error) {
            this.errors.push(`Error durante validación: ${error.message}`);
            this.results.overall = 'error';
        }
        
        return this.results;
    }

    /**
     * Validar dependencias core de Velzia
     */
    validateCoreDependencies() {
        console.log('🔧 Validando dependencias core...');
        
        const dependencies = {
            'window.Velzia': {
                exists: !!window.Velzia,
                required: true
            },
            'window.Velzia.page': {
                exists: !!(window.Velzia && window.Velzia.page),
                required: true
            },
            'window.Velzia.page.register': {
                exists: !!(window.Velzia && window.Velzia.page && typeof window.Velzia.page.register === 'function'),
                required: true
            },
            'window.Velzia.registerPage': {
                exists: !!(window.Velzia && typeof window.Velzia.registerPage === 'function'),
                required: false // Fallback
            },
            'window.VelziaConfig': {
                exists: !!window.VelziaConfig,
                required: false
            },
            'AOS': {
                exists: typeof AOS !== 'undefined',
                required: false
            }
        };

        this.results.dependencies = dependencies;

        // Verificar dependencias críticas
        const criticalMissing = Object.entries(dependencies)
            .filter(([name, dep]) => dep.required && !dep.exists)
            .map(([name]) => name);

        if (criticalMissing.length > 0) {
            this.errors.push(`Dependencias críticas faltantes: ${criticalMissing.join(', ')}`);
        }

        console.log('✅ Dependencias core validadas');
    }

    /**
     * Validar estructura de páginas
     */
    validatePageStructure() {
        console.log('📄 Validando estructura de páginas...');
        
        const expectedPages = ['index', 'features', 'faq', 'contact', 'demo'];
        const pageClasses = {
            'index': 'VelziaIndexPage',
            'features': 'VelziaFeaturesPage',
            'faq': 'VelziaFAQPage',
            'contact': 'VelziaContactPage',
            'demo': 'VelziaDemoPage'
        };

        expectedPages.forEach(pageName => {
            const className = pageClasses[pageName];
            const pageClass = window[className];
            
            this.results.pages[pageName] = {
                classExists: !!pageClass,
                className: className,
                isRegistered: this.isPageRegistered(pageName),
                canInstantiate: false
            };

            if (pageClass) {
                try {
                    const instance = new pageClass();
                    this.results.pages[pageName].canInstantiate = true;
                    this.results.pages[pageName].hasInitMethod = typeof instance.init === 'function';
                } catch (error) {
                    this.errors.push(`Error instanciando ${className}: ${error.message}`);
                }
            } else if (pageName === 'index') {
                // La página index es crítica
                this.errors.push(`Clase crítica faltante: ${className}`);
            } else {
                this.warnings.push(`Clase opcional faltante: ${className}`);
            }
        });

        console.log('✅ Estructura de páginas validada');
    }

    /**
     * Verificar si una página está registrada
     */
    isPageRegistered(pageName) {
        if (window.Velzia && window.Velzia.pages && window.Velzia.pages[pageName]) {
            return true;
        }
        
        if (window.Velzia && window.Velzia.page && window.Velzia.page.pages && window.Velzia.page.pages[pageName]) {
            return true;
        }
        
        return false;
    }

    /**
     * Validar configuración
     */
    validateConfiguration() {
        console.log('⚙️ Validando configuración...');
        
        this.results.core.config = {
            velziaConfigExists: !!window.VelziaConfig,
            velziaCommonExists: !!window.VelziaCommon,
            debugMode: !!(window.VelziaCommon && window.VelziaCommon.config && window.VelziaCommon.config.debug)
        };

        // Verificar configuración de AOS
        if (window.VelziaConfig && window.VelziaConfig.aos) {
            this.results.core.aosConfig = window.VelziaConfig.aos;
        }

        console.log('✅ Configuración validada');
    }

    /**
     * Validar funcionalidad
     */
    async validateFunctionality() {
        console.log('🧪 Validando funcionalidad...');
        
        // Test de registro de página
        if (window.Velzia) {
            try {
                // Crear página de prueba
                class TestPage {
                    init() {
                        console.log('Test page initialized');
                    }
                }

                const testInstance = new TestPage();
                
                // Intentar registro
                if (window.Velzia.page && typeof window.Velzia.page.register === 'function') {
                    window.Velzia.page.register('test', testInstance);
                    this.results.core.registrationWorks = true;
                } else if (typeof window.Velzia.registerPage === 'function') {
                    window.Velzia.registerPage('test', testInstance);
                    this.results.core.registrationWorks = true;
                } else {
                    this.results.core.registrationWorks = false;
                    this.errors.push('No hay método de registro disponible');
                }
                
            } catch (error) {
                this.results.core.registrationWorks = false;
                this.errors.push(`Error en test de registro: ${error.message}`);
            }
        }

        console.log('✅ Funcionalidad validada');
    }

    /**
     * Generar reporte final
     */
    generateReport() {
        console.log('📊 Generando reporte final...');
        
        const hasErrors = this.errors.length > 0;
        const hasWarnings = this.warnings.length > 0;
        
        if (hasErrors) {
            this.results.overall = 'error';
        } else if (hasWarnings) {
            this.results.overall = 'warning';
        } else {
            this.results.overall = 'success';
        }

        // Mostrar reporte en consola
        console.group('📋 Reporte de Validación Velzia');
        
        console.log(`Estado general: ${this.results.overall.toUpperCase()}`);
        
        if (this.errors.length > 0) {
            console.group('❌ Errores:');
            this.errors.forEach(error => console.error(error));
            console.groupEnd();
        }
        
        if (this.warnings.length > 0) {
            console.group('⚠️ Advertencias:');
            this.warnings.forEach(warning => console.warn(warning));
            console.groupEnd();
        }
        
        console.log('Dependencias:', this.results.dependencies);
        console.log('Páginas:', this.results.pages);
        console.log('Core:', this.results.core);
        
        console.groupEnd();
        
        // Recomendaciones
        this.generateRecommendations();
    }

    /**
     * Generar recomendaciones
     */
    generateRecommendations() {
        const recommendations = [];
        
        if (!this.results.dependencies['window.Velzia'].exists) {
            recommendations.push('Verificar que velzia.js se carga correctamente');
        }
        
        if (!this.results.dependencies['window.Velzia.page.register'].exists) {
            recommendations.push('Verificar la implementación de window.Velzia.page.register');
        }
        
        if (!this.results.pages.index?.classExists) {
            recommendations.push('Verificar que index.js se carga correctamente');
        }
        
        if (!this.results.core.registrationWorks) {
            recommendations.push('Revisar el sistema de registro de páginas');
        }
        
        if (recommendations.length > 0) {
            console.group('💡 Recomendaciones:');
            recommendations.forEach(rec => console.log(`• ${rec}`));
            console.groupEnd();
        }
    }
}

// Función de utilidad para ejecutar validación
window.validateVelzia = async function() {
    const validator = new VelziaValidator();
    return await validator.validate();
};

// Auto-ejecutar validación en modo debug
if (window.VelziaCommon && window.VelziaCommon.config && window.VelziaCommon.config.debug) {
    document.addEventListener('DOMContentLoaded', function() {
        setTimeout(async () => {
            console.log('🔍 Ejecutando validación automática...');
            await window.validateVelzia();
        }, 2000); // Esperar 2 segundos para que todo se cargue
    });
}

// Exponer clase globalmente
window.VelziaValidator = VelziaValidator;