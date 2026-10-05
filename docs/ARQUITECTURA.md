# Arquitectura — Capacita

## Visión general

Monolito modular en capas con API REST desacoplada del frontend:

```
┌─────────────────────────────────────────────┐
│  Presentación: React + Vite (SPA)           │
│  componentes / páginas / servicios          │
└────────────────────┬────────────────────────┘
                     │ fetch (JSON + Bearer)
┌────────────────────▼────────────────────────┐
│  Lógica de negocio: FastAPI                 │
│  routers por dominio + dependencias de rol  │
└────────────────────┬────────────────────────┘
┌────────────────────▼────────────────────────┐
│  Persistencia: SQLAlchemy ORM               │
│  modelos declarativos → PostgreSQL          │
└─────────────────────────────────────────────┘
```

La API es *stateless* (autenticación por JWT Bearer, sin sesiones de servidor), por lo que
escala horizontalmente detrás de un balanceador sin cambios de código.

## Regla de capas

La capa *n* solo usa la capa *n−1*: los routers hablan con los modelos a través de la sesión
inyectada; el frontend nunca accede al dominio directamente, solo a `services/api.js`. La
verificación es manual en revisión de PR y la CI rechaza un build roto.

## Organización del backend

```
backend/app/
  main.py        aplicación FastAPI, CORS, montaje de routers y arranque
  database.py    engine, sesión y base declarativa
  security.py    hashing (argon2) y JWT (PyJWT)
  correo.py      envío SMTP desacoplado (fallback a consola en desarrollo)
  models/        Usuario, Rol, Curso, Categoria, Clase, Matricula, Pago,
                 Resena, Notificacion, Mensaje
  routers/       un router por dominio de negocio
  schemas/       esquemas Pydantic (DTO)
backend/tests/   pytest: unitarias + regresión de auditoría
backend/scripts/ siembra reproducible de datos de demostración
```

## Decisiones de arquitectura (ADR)

### ADR-001 — Migración de Node.js/Express a FastAPI
**Estado:** aceptada (Sprint 4). **Contexto:** el MVP v1 (Node + Prisma) cubrió el núcleo,
pero el equipo requería tipado de contratos con Pydantic, inyección de dependencias nativa
para control por rol y una suite de pruebas sobre API. **Decisión:** backend FastAPI +
SQLAlchemy + PostgreSQL, preservando los contratos consumidos por el frontend. **Consecuencia:**
migración por dominios sin reescribir la interfaz.

### ADR-002 — Dos canales de pago bajo un mismo flujo (Strategy)
**Estado:** aceptada (Sprint 5). **Contexto:** el público objetivo paga con tarjeta o
billeteras (Yape/Plin); la afiliación comercial formal puede llegar después del desarrollo.
**Decisión:** canal 1 = pasarela MercadoPago (Checkout Pro, credenciales configurables por
`.env`); canal 2 = comprobante con referencia aprobado por el administrador. Ambos convergen
en la activación de la matrícula y comparten el modelo `Pago`. **Consecuencia:** activar la
cuenta de producción no cambia código.

### ADR-003 — Constancia verificable por código único
**Estado:** aceptada (Sprint 5). **Decisión:** la matrícula completada genera un código
`CAP-XXXX-XXXX` con índice único; verificación pública sin autenticación; la matrícula
completada se vuelve inmutable para preservar la integridad del documento emitido.

### ADR-004 — Notificaciones internas + correo desacoplado (Observer)
**Estado:** aceptada (Sprint 5). **Decisión:** los eventos de negocio (pago confirmado, clase
aprobada, nuevo mensaje) generan `Notificacion` in-app por rol y, opcionalmente, correo SMTP;
el envío va en segundo plano y no bloquea la respuesta.

### ADR-005 — Sin frameworks de estilos en el frontend
**Estado:** aceptada. **Decisión:** CSS con variables de diseño y paleta propia según el
prototipo de Figma; iconografía SVG propia; `fetch` nativo. **Consecuencia:** cero
dependencias de estilos, bundle mínimo.

## Modelo de datos (resumen)

| Entidad | Claves y restricciones relevantes |
|---|---|
| Usuario | `rol_id` FK; `validado` (docentes); `foto` opcional |
| Clase | `estado`: pendiente_aprobacion / publicada / rechazada; `lugar`, `lat`, `lng` |
| Matricula | única por (estudiante, clase); estados: activa, pendiente_pago, completada, cancelada; `codigo_constancia` único |
| Pago | 1:1 con matrícula; `metodo`: mercado_pago / yape / plin / transferencia; `referencia_mp` / `referencia_manual` |
| Resena | única por matrícula; puntuación 1–5 |
| Notificacion | por usuario, `leido` |
| Mensaje | por clase, autor con rol |

## Seguridad

- Autenticación JWT (PyJWT) con expiración de 60 minutos; contraseñas con argon2.
- Autorización por dependencias (`verificar_rol`) en cada endpoint.
- Propiedad (ownership) en recursos sensibles: pagos, matrículas, constancias.
- Validación de entrada (Pydantic + reglas de negocio: cupo > 0, precio ≥ 0, fechas coherentes).
- Secretos en `.env` (fuera del repositorio; `.env.example` documentado).
- CORS restringido a los orígenes del proyecto.

## Pruebas

- `backend/tests/`: 13 pruebas (6 unitarias + 7 de regresión de auditoría) con suite en verde
  como requisito del DoD.
- CI en cada Pull Request (ver `.github/workflows/`).
