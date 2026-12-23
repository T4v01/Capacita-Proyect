# HU-74 — Comprobante Yape/Plin con aprobación del administrador

## Criterios de aceptación (Jira: SCRUM-74)
1. `POST /pagos/manual` registra la referencia y deja el pago pendiente de aprobación.
2. El administrador ve los pagos pendientes y los confirma o rechaza desde su panel.
3. Al confirmar, la matrícula se activa y se notifica al estudiante; si no hay cupo disponible,
   la matrícula se cancela con aviso de reembolso.
4. Solo se aceptan métodos yape, plin o transferencia.

## Verificación
| # | Criterio | Método | Resultado observado |
|---|---|---|---|
| 1 | Registro de comprobante | `POST /pagos/manual?matricula_id=X&referencia_manual=YAPE-TEST&metodo=yape` (Bearer estudiante) | 200 `{"mensaje": "Comprobante registrado. Pendiente de aprobación..."}` |
| 2 | Método inválido | `metodo=bitcoin` | 400 `Método de pago no válido (yape, plin o transferencia)` |
| 3 | Aprobación por el admin | `PATCH /pagos/{id}/estado?estado=completado` (Bearer admin) | 200 + matrícula `activa` + notificación al estudiante |
| 4 | Sin cupo al confirmar | clase con cupo lleno | matrícula cancelada + notificación de reembolso |
| 5 | Ownership | `GET /pagos/{id}` con token de otro estudiante | 403 |

## Evidencia
- Suite: `pytest tests/test_auditoria.py::test_pago_ajeno_restringido` → passed
- Captura: `evidencias-informe/capturas-v2/16-admin-pagos.png`

## Estado
Integrada en develop mediante PR de la feature SCRUM-74 (dic 2026).
