# Despliegue en Render

## Prerrequisitos
- Cuenta en Render con acceso a repositorio GitHub.
- Proyecto subido a GitHub (ver `docs/README.md` para inicializar y subir).
- `requirements.txt` actualizado.

## Configuración del servicio
- Tipo: servicio web Python.
- Build: `pip install -r requirements.txt`.
- Start: `gunicorn -w 4 -b 0.0.0.0:$PORT app:app`.
- Health check: `healthCheckPath: /health`.
- Auto deploy: activado.

### Blueprint `render.yaml`
```
services:
  - type: web
    name: velzia
    env: python
    buildCommand: pip install -r requirements.txt
    startCommand: gunicorn -w 4 -b 0.0.0.0:$PORT app:app
    autoDeploy: true
    healthCheckPath: /health
    envVars:
      - key: FLASK_ENV
        value: production
```

## Variables de entorno
- Definir en Render (no en código):
  - `SECRET_KEY`: clave segura.
  - `FLASK_ENV=production`.
- No establecer `PORT`; Render la inyecta automáticamente.

## CI/CD
- Enlazar la rama principal.
- Activar despliegues automáticos en cada push.
- Activar entornos de preview para validar PR.

## Monitoreo y alertas
- Revisar logs del servicio tras cada despliegue.
- Configurar notificaciones de plataforma (Slack) para actividad y errores.

## Balanceo de carga y escalado
- Ajustar número de instancias según tráfico.
- Habilitar autoscaling basado en carga desde la consola de Render.

## Rollback
- Usar el historial de despliegues para revertir a una versión estable.
- Si hay base de datos, asegurar backups previos.

## Verificación post-despliegue
- Endpoints: `/`, `/features`, `/faq`, `/contact`, `/cookie-policy`, `/terminos-y-condiciones`, `/politica-de-privacidad`, `/health`.
- Confirmar respuestas 200 y carga de estáticos.

## Desarrollo local
- Windows: usar `flask run` o `waitress-serve --listen=0.0.0.0:8000 app:app`.
- Gunicorn no funciona en Windows por dependencia a `fcntl`.
