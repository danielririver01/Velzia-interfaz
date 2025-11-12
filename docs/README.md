# Guía de despliegue y repositorio

## Inicializar y subir el repositorio
- Inicializar Git: `git init`.
- Crear `.gitignore` (ya incluido en el proyecto).
- Añadir y confirmar: `git add . && git commit -m "Inicializar proyecto"`.
- Crear repositorio en GitHub y enlazar:
  - `git branch -M main`
  - `git remote add origin https://github.com/<usuario>/<repo>.git`
  - `git push -u origin main`

## Despliegue en Render
- Crear servicio web Python y vincular el repositorio.
- Build: `pip install -r requirements.txt`.
- Start: `gunicorn -w 4 -b 0.0.0.0:$PORT app:app`.
- Health check: `/health`.
- Auto deploy: activado.

## Variables de entorno
- Definir en Render:
  - `SECRET_KEY`: clave segura.
  - `FLASK_ENV=production`.

## CI/CD
- Despliegue automático en cada push a `main`.
- Entornos de preview para PR.

## Verificación en producción
- Endpoints principales deben responder 200.
- Revisar logs para errores.

## Rollback
- Usar el historial de despliegues para revertir.
- Mantener backups si se integra base de datos.

## Desarrollo local (Windows)
- Ejecutar: `flask run --debug`.
- Alternativa WSGI: `waitress-serve --listen=0.0.0.0:8000 app:app`.
