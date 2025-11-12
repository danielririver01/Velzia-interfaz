from flask import Flask, render_template

app = Flask(
    __name__, template_folder="velzia/templates", static_folder="velzia/static"
)

@app.route("/")
def index():
    """Página principal de Velzia - Landing Page Premium"""
    return render_template(
        "velzia/index.html",
        page_title="Velzia - Tu Tienda Online Profesional",
        meta_description="La plataforma de e-commerce más avanzada para crear y gestionar tu tienda online. Herramientas profesionales, diseño premium y soporte 24/7.",
    )

@app.route("/features")
def features():
    """Página de características detalladas"""
    return render_template(
        "velzia/features.html",
        page_title="Características - Velzia",
        meta_description="Descubre todas las características profesionales que hacen de Velzia la mejor plataforma para tu tienda online.",
    )

@app.route("/faq")
def faq():
    """Página de preguntas frecuentes de Velzia"""
    return render_template(
        "velzia/faq.html",
        page_title="Preguntas Frecuentes - Velzia",
        meta_description="Encuentra respuestas a las preguntas más frecuentes sobre Velzia y nuestros servicios de e-commerce.",
    )

@app.route("/contact")
def contact():
    """Página de contacto"""
    return render_template(
        "velzia/contact.html",
        page_title="Contacto - Velzia",
        meta_description="Contáctanos para obtener más información sobre Velzia y nuestros servicios de e-commerce.",
    )


@app.route("/politica-de-privacidad")
def privacy_policy():
    """Página de política de privacidad"""
    return render_template(
        "velzia/politica_privacidad.html",
        page_title="Política de Privacidad - Velzia",
        meta_description="Lea nuestra política de privacidad para comprender cómo protegemos sus datos personales.",
    )

@app.route("/terminos-y-condiciones")
def terms_conditions():
    """Página de términos y condiciones"""
    return render_template(
        "velzia/terminos_condiciones.html",
        page_title="Términos y Condiciones - Velzia",
        meta_description=" Lea nuestros términos y condiciones para utilizar nuestros servicios de e-commerce.",
    )

@app.route("/cookie-policy")
def cookie_policy():
    """Página de política de cookies"""
    return render_template(
        "velzia/cookie_policy.html",
        page_title="Política de Cookies - Velzia",
        meta_description=" Lea nuestra política de cookies para comprender cómo utilizamos sus cookies.",
    )


@app.route("/health")
def health():
    return "OK", 200

