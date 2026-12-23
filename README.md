# Capacita-Proyect

**Capacita** — Sistema de Gestión de Capacitaciones (IF614 · Ingeniería de Software I · UNSAAC).

Plataforma web para planificar capacitaciones, matricular participantes, cobrar por pasarela
(MercadoPago) o comprobante (Yape/Plin), comunicar docentes y estudiantes, y emitir constancias
de participación con código de verificación público.

## Estructura del repositorio

```
backend/     API REST (FastAPI + SQLAlchemy + PostgreSQL)
  app/         aplicación (routers por dominio, modelos, esquemas, seguridad)
  tests/       suite pytest (unitarias + regresión de auditoría)
  scripts/     siembra de datos y utilidades
frontend/    SPA (React + Vite, CSS con variables, fetch nativo, Leaflet)
  src/         componentes y páginas
  public/      ilustraciones temáticas por curso (SVG propios)
docs/        documentación técnica (arquitectura, DoD, especificación, HU)
.github/     plantilla de PR y flujos de integración continua
```

## Levantar en local

**Base de datos:** PostgreSQL en ejecución (local o gestionada).

```bash
# Backend (puerto 8000)
cd backend
python -m venv venv
venv\Scripts\pip install -r requirements.txt   # Linux/Mac: venv/bin/pip
cp .env.example .env                            # configurar DATABASE_URL y SECRET_KEY
venv\Scripts\python -m uvicorn app.main:app --port 8000

# Frontend (puerto 5173)
cd frontend
npm install
npm run dev
```

La API expone documentación interactiva en `http://localhost:8000/docs` (Swagger).

## Flujo de trabajo

- **Git Flow**: desarrollo en ramas `feature/SCRUM-XX-descripcion` hacia `develop`;
  integración por **Pull Request** (plantilla en `.github/`); `main` protegida.
- **Commits**: Conventional Commits (feat, fix, chore, test, docs, refactor), sin tildes.
- **Calidad**: `pytest` en verde y `npm run build` + lint sin errores como requisito del PR
  (verificado por la CI en cada PR).

## Documentación

| Documento | Contenido |
|---|---|
| `docs/ARQUITECTURA.md` | Arquitectura en capas, modelo de datos, decisiones (ADRs) |
| `docs/DEFINITION-OF-DONE.md` | Criterios de Definition of Done del equipo |
| `docs/SPEC.md` | Especificación funcional e historias de usuario |
| `docs/HU-XX-VALIDACION.md` | Validación por historia (criterios y evidencia) |

## Roles demo (sembrados)

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@demo.matriculas | Demo12345! |
| Docente | docente@demo.matriculas | Demo12345! |
| Estudiante | estudiante@demo.matriculas | Demo12345! |
