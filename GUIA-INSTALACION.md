# GUÍA DE INSTALACIÓN Y EJECUCIÓN — CAPACITA

Este documento explica cómo levantar el proyecto completo desde cero para que cualquier integrante del equipo pueda ver y usar la aplicación web.

## Requisitos previos

Instala estos programas antes de comenzar:

| Programa | Versión | Descarga |
|---|---|---|
| Python | 3.11 o superior | https://www.python.org/downloads/ |
| Node.js | 18 o superior | https://nodejs.org/ |
| PostgreSQL | 14 o superior | https://www.postgresql.org/download/ |

## PASO 1: Configurar la base de datos

1. Abre **pgAdmin** (viene con PostgreSQL) o usa la terminal.
2. Crea una base de datos llamada `matriculas`:

```sql
CREATE DATABASE matriculas;
```

3. Crea un usuario (o usa el que tienes). Anota el usuario, contraseña y puerto.

## PASO 2: Configurar el backend

Abre una terminal en la carpeta `backend/` del proyecto:

```bash
cd backend
```

### 2.1 Crear el entorno virtual

```bash
python -m venv venv
```

### 2.2 Activar el entorno virtual

**Windows:**
```bash
venv\Scripts\activate
```

**Linux / Mac:**
```bash
source venv/bin/activate
```

### 2.3 Instalar las dependencias

```bash
pip install -r requirements.txt
```

### 2.4 Configurar las variables de entorno

Copia el archivo de ejemplo:

```bash
cp .env.example .env        # Linux/Mac
copy .env.example .env      # Windows
```

Abre `backend/.env` con un editor de texto y **ajusta estos valores**:

```
DATABASE_URL=postgresql+psycopg2://TU_USUARIO:TU_CONTRASEÑA@localhost:5433/matriculas
SECRET_KEY=cualquier-texto-largo-y-aleatorio-para-seguridad
```

**Ejemplo real** (usuario `postgres`, contraseña `admin`, puerto 5433):
```
DATABASE_URL=postgresql+psycopg2://postgres:admin@localhost:5433/matriculas
SECRET_KEY=mi-clave-secreta-super-larga-123456
```

Las demás variables (MercadoPago, SMTP) pueden quedar vacías — el sistema funciona sin ellas.

### 2.5 Iniciar el backend

```bash
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Deberías ver:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
```

El backend crea automáticamente las tablas y las cuentas de demostración.

## PASO 3: Configurar el frontend

Abre **otra terminal** (no cierres la del backend) en la carpeta `frontend/`:

```bash
cd frontend
npm install
```

Esto tarda unos 1-2 minutos.

### 3.1 Iniciar el frontend

```bash
npm run dev
```

Deberías ver:
```
  VITE ready in XXX ms

  ➜  Local:   http://localhost:5173/
```

## PASO 4: Usar la aplicación

Abre tu navegador en **http://localhost:5173**

### Cuentas de demostración (se crean automáticamente):

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@demo.matriculas | Demo12345! |
| Docente | docente@demo.matriculas | Demo12345! |
| Estudiante | estudiante@demo.matriculas | Demo12345! |

Usa los botones de **acceso rápido demo** en la pantalla de login para entrar directamente.

### Para poblar el catálogo con datos de ejemplo:

Con la base de datos creada y el backend corriendo por primera vez, ejecuta en la terminal del backend:

```bash
python scripts/sembrar_catalogo.py
python scripts/sembrar_datos_prueba.py
```

Esto crea 13 cursos con 28 clases, categorías, estudiantes de prueba, valoraciones y constancias.

## Qué puede hacer cada rol

| Rol | Puede |
|---|---|
| **Estudiante** | Explorar el catálogo, matricularse, pagar (MercadoPago o comprobante Yape/Plin), valorar cursos, ver constancias, comunicarse por mensajes |
| **Docente** | Ver sus clases, consultar estudiantes matriculados, proponer nuevas clases, comunicarse por mensajes |
| **Administrador** | Gestionar usuarios (validar docentes), cursos, categorías, clases, aprobar comprobantes y propuestas, ver estadísticas y reportes |

## Detener todo

- **Backend:** presiona `Ctrl + C` en la terminal del backend.
- **Frontend:** presiona `Ctrl + C` en la terminal del frontend.

## Solución de problemas

| Problema | Solución |
|---|---|
| "Failed to fetch" al iniciar sesión | El backend no está corriendo. Inicia el backend primero (Paso 2.5). |
| Error de conexión a la base de datos | Verifica que PostgreSQL esté corriendo y que `DATABASE_URL` en `.env` tenga el usuario, contraseña y puerto correctos. |
| "relation usuarios does not exist" | El backend no se ha iniciado nunca. Inícialo una vez para que cree las tablas. |
| `pip install` falla | Asegúrate de tener el entorno virtual activado (verás `(venv)` en la terminal). |
| Puerto 8000 ocupado | Cierra el proceso anterior o cambia el puerto: `--port 8001`. |
| Puerto 5173 ocupado | Vite buscará otro puerto automáticamente (5174, 5175...). |

## Estructura del proyecto

```
backend/          API REST (FastAPI)
  app/              Código fuente (routers por dominio)
  tests/            Pruebas automatizadas (pytest)
  scripts/          Scripts de siembra de datos
  requirements.txt  Dependencias de Python
frontend/         Interfaz web (React + Vite)
  src/              Código fuente
  public/           Imágenes de cursos
  package.json      Dependencias de Node
docs/             Documentación técnica
e2e/              Pruebas de extremo a extremo (Playwright)
```
