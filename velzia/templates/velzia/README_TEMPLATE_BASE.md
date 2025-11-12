# 📋 Guía de Uso - Plantilla Base Velzia

## 🎯 Descripción General

La plantilla base `base.html` es una estructura centralizada que elimina la duplicación de código y facilita el mantenimiento de todos los templates de Velzia. Proporciona una arquitectura modular con bloques específicos para diferentes tipos de contenido y scripts.

## 🏗️ Arquitectura de Bloques

### 📝 Bloques de Metadatos y SEO

```html
{% block title %}{% endblock %}                    <!-- Título de la página -->
{% block meta_description %}{% endblock %}         <!-- Descripción meta -->
{% block meta_keywords %}{% endblock %}            <!-- Palabras clave -->
{% block og_title %}{% endblock %}                 <!-- Open Graph título -->
{% block og_description %}{% endblock %}           <!-- Open Graph descripción -->
{% block og_image %}{% endblock %}                 <!-- Open Graph imagen -->
{% block twitter_title %}{% endblock %}            <!-- Twitter Card título -->
{% block twitter_description %}{% endblock %}      <!-- Twitter Card descripción -->
{% block twitter_image %}{% endblock %}            <!-- Twitter Card imagen -->
```

### 🎨 Bloques de Estilos

```html
{% block extra_css %}{% endblock %}                <!-- CSS adicional global -->
{% block page_css %}{% endblock %}                 <!-- CSS específico de página -->
```

### 🧭 Bloques de Estructura

```html
{% block navigation %}{% endblock %}               <!-- Navegación personalizada -->
{% block content %}{% endblock %}                  <!-- Contenido principal -->
{% block footer %}{% endblock %}                   <!-- Footer personalizado -->
```

### 📜 Bloques de Scripts (Orden Crítico)

```html
{% block scripts %}                                <!-- Bloque principal de scripts -->
    <!-- External Libraries -->
    <!-- Velzia Core Scripts (Order is critical) -->
    
    {% block component_scripts %}{% endblock %}     <!-- Scripts de componentes -->
    {% block page_scripts %}{% endblock %}         <!-- Scripts específicos de página -->
    
    <!-- Velzia Main Entry Point -->
    {% block extra_scripts %}{% endblock %}        <!-- Scripts adicionales -->
{% endblock %}
```

## 🚀 Ejemplos de Uso

### 1. Template Básico de Página

```html
{% extends "velzia/base.html" %}

{% block title %}Mi Página - Velzia{% endblock %}
{% block meta_description %}Descripción específica de mi página{% endblock %}

{% block page_css %}
<style>
    .mi-clase-especifica {
        color: #6366f1;
    }
</style>
{% endblock %}

{% block content %}
<div class="container mx-auto px-4 py-8">
    <h1 class="text-4xl font-bold mb-8">Mi Contenido</h1>
    <!-- Tu contenido aquí -->
</div>
{% endblock %}

{% block page_scripts %}
<script src="{{ url_for('velzia.static', filename='js/pages/mi-pagina.js') }}"></script>
{% endblock %}
```

### 2. Template con Componentes Específicos

```html
{% extends "velzia/base.html" %}

{% block title %}Página con Componentes - Velzia{% endblock %}

{% block content %}
<div class="container mx-auto px-4 py-8">
    <!-- Contenido que usa modales, carruseles, etc. -->
</div>
{% endblock %}

{% block component_scripts %}
{{ super() }}  <!-- Incluye los scripts base de componentes -->
<script src="{{ url_for('velzia.static', filename='js/components/gallery.js') }}"></script>
<script src="{{ url_for('velzia.static', filename='js/components/slider.js') }}"></script>
{% endblock %}
```

### 3. Template con Navegación Personalizada

```html
{% extends "velzia/base.html" %}

{% block navigation %}
<nav class="custom-navigation">
    <!-- Tu navegación personalizada -->
</nav>
{% endblock %}

{% block content %}
<!-- Tu contenido -->
{% endblock %}
```

## 📜 Orden de Carga de Scripts

### ⚠️ **CRÍTICO**: El orden de carga es fundamental para evitar errores

```html
1. External Libraries (AOS, etc.)
2. Velzia Core Scripts:
   - config.js      (Configuración global)
   - velzia.js      (Core del framework)
   - utils.js       (Utilidades que dependen del core)
3. Component Scripts (navigation, forms, modals, etc.)
4. Page-specific Scripts
5. velzia-common.js (Entry point principal)
6. Extra Scripts (adicionales)
```

## 🔧 Configuración de Scripts por Tipo de Página

### Página Simple (Solo navegación básica)
```html
{% block component_scripts %}
<script src="{{ url_for('velzia.static', filename='js/components/navigation.js') }}"></script>
{% endblock %}
```

### Página con Formularios
```html
{% block component_scripts %}
{{ super() }}
<script src="{{ url_for('velzia.static', filename='js/components/forms.js') }}"></script>
<script src="{{ url_for('velzia.static', filename='js/components/notifications.js') }}"></script>
{% endblock %}
```

### Página con Modales y Carruseles
```html
{% block component_scripts %}
{{ super() }}
<script src="{{ url_for('velzia.static', filename='js/components/modals.js') }}"></script>
<script src="{{ url_for('velzia.static', filename='js/components/carousel.js') }}"></script>
{% endblock %}
```

### Página Completa (Todos los componentes)
```html
{% block component_scripts %}
{{ super() }}  <!-- Incluye todos los scripts base -->
{% endblock %}
```

## 🎨 Personalización de Estilos

### CSS Global Adicional
```html
{% block extra_css %}
{{ super() }}
<style>
    .mi-estilo-global {
        /* Estilos que se aplicarán en toda la página */
    }
</style>
{% endblock %}
```

### CSS Específico de Página
```html
{% block page_css %}
<link rel="stylesheet" href="{{ url_for('velzia.static', filename='css/pages/mi-pagina.css') }}">
<style>
    .estilo-especifico {
        /* Solo para esta página */
    }
</style>
{% endblock %}
```

## 🔍 SEO y Meta Tags

### Configuración Completa de SEO
```html
{% block title %}Mi Página Específica - Velzia{% endblock %}
{% block meta_description %}Descripción detallada de mi página para SEO{% endblock %}
{% block meta_keywords %}palabra1, palabra2, palabra3{% endblock %}

{% block og_title %}Mi Página en Redes Sociales{% endblock %}
{% block og_description %}Descripción para compartir en redes sociales{% endblock %}
{% block og_image %}{{ url_for('velzia.static', filename='images/mi-pagina-og.jpg', _external=True) }}{% endblock %}

{% block twitter_title %}Mi Página en Twitter{% endblock %}
{% block twitter_description %}Descripción específica para Twitter{% endblock %}
{% block twitter_image %}{{ url_for('velzia.static', filename='images/mi-pagina-twitter.jpg', _external=True) }}{% endblock %}
```

## 🚨 Mejores Prácticas

### ✅ Hacer
- Usar `{{ super() }}` cuando quieras mantener el contenido base del bloque
- Mantener el orden de scripts establecido
- Incluir solo los scripts de componentes que realmente uses
- Usar bloques específicos para cada tipo de contenido
- Documentar scripts personalizados

### ❌ No Hacer
- Cambiar el orden de los scripts core (config.js → velzia.js → utils.js)
- Incluir scripts duplicados
- Sobreescribir bloques sin usar `{{ super() }}` cuando sea necesario
- Cargar todos los componentes en páginas que no los necesitan

## 🔧 Debugging y Troubleshooting

### Verificar Orden de Scripts
```javascript
// En la consola del navegador
console.log('Config loaded:', typeof VelziaConfig !== 'undefined');
console.log('Core loaded:', typeof Velzia !== 'undefined');
console.log('Utils loaded:', typeof VelziaCore !== 'undefined');
```

### Verificar Componentes Cargados
```javascript
// Verificar que los componentes estén disponibles
console.log('Navigation:', typeof VelziaCore.Navigation !== 'undefined');
console.log('Forms:', typeof VelziaCore.Forms !== 'undefined');
console.log('Modals:', typeof VelziaCore.Modals !== 'undefined');
```

## 📁 Estructura de Archivos Recomendada

```
templates/velzia/
├── base.html                    # Plantilla base
├── index.html                   # Página principal
├── features.html                # Página de características
├── contact.html                 # Página de contacto
├── faq.html                     # Página de FAQ
└── partials/                    # Componentes reutilizables
    ├── navigation.html
    ├── footer.html
    └── modals.html
```

## 🔄 Migración de Templates Existentes

### Pasos para Migrar
1. Cambiar `<!DOCTYPE html>...` por `{% extends "velzia/base.html" %}`
2. Mover el contenido del `<title>` a `{% block title %}`
3. Mover meta descriptions a `{% block meta_description %}`
4. Mover el contenido del `<body>` a `{% block content %}`
5. Mover scripts específicos a `{% block page_scripts %}`
6. Eliminar scripts duplicados que ya están en la base

### Ejemplo de Migración
```html
<!-- ANTES -->
<!DOCTYPE html>
<html>
<head>
    <title>Mi Página</title>
    <!-- CSS duplicado -->
</head>
<body>
    <!-- Navegación duplicada -->
    <main>Mi contenido</main>
    <!-- Footer duplicado -->
    <!-- Scripts duplicados -->
</body>
</html>

<!-- DESPUÉS -->
{% extends "velzia/base.html" %}

{% block title %}Mi Página{% endblock %}

{% block content %}
<main>Mi contenido</main>
{% endblock %}

{% block page_scripts %}
<script src="mi-script-especifico.js"></script>
{% endblock %}
```

## 🎯 Beneficios de la Plantilla Base

- ✅ **Mantenimiento Centralizado**: Un solo lugar para actualizar scripts y estilos
- ✅ **Consistencia**: Todos los templates siguen la misma estructura
- ✅ **Performance**: Carga optimizada de scripts según necesidades
- ✅ **SEO**: Meta tags y estructura optimizada para buscadores
- ✅ **Escalabilidad**: Fácil agregar nuevos componentes y páginas
- ✅ **Debugging**: Orden predecible de carga de scripts