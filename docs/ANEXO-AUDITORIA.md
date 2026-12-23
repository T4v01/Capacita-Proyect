# Anexo — Auditoría de seguridad e integridad (SCRUM-81)

## Alcance
Auditoría integral del sistema: seguridad (roles, ownership, validación de entrada),
integridad de negocio (cupos, estados), calidad (pruebas, linter) y flujos E2E por API.

## Hallazgos y correcciones
| # | Severidad | Hallazgo | Corrección aplicada |
|---|---|---|---|
| 1 | Bloqueante | `POST /clases` aceptaba cupo negativo, precio negativo y fechas invertidas | Validaciones 400 (cupo > 0, precio ≥ 0, fecha_fin > fecha_inicio, modalidad válida) |
| 2 | Bloqueante | Sobrecupo en clases de pago (2 matrículas por 1 cupo) | El cupo cuenta activas + pendientes y se revalida al confirmar el pago |
| 3 | Bloqueante | Matrícula posible sobre clases no publicadas o rechazadas | Solo `publicada` admite matrícula y detalle; reactivación solo por aprobación del admin |
| 4 | Bloqueante | Un estudiante podía consultar el pago de otro | Ownership: solo dueño de la matrícula o administrador |
| 5 | Importante | Matrícula completada modificable (constancia invulnerable) | Transición desde `completada` bloqueada |
| 6 | Importante | Método de pago inválido se sustituía silenciosamente | 400 con métodos válidos |
| 7 | Importante | CORS `*` con credenciales | CORS restringido a orígenes del proyecto |

## Regresión permanente
7 pruebas en `backend/tests/test_auditoria.py` resguardan las correcciones (suite total: 13).

## Checklist de seguridad
- [x] Autenticación JWT con expiración y contraseñas argon2
- [x] Autorización por rol en cada endpoint
- [x] Ownership en pagos, matrículas y constancias
- [x] Validación de entrada (Pydantic + reglas de negocio)
- [x] Secretos fuera del repositorio (`.env` en `.gitignore`)
- [x] CORS restringido
- [ ] Límite de intentos de login (pendiente — documentado como limitación)
