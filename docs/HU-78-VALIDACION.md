# HU-78 — Propuesta de clase con aprobación del administrador

## Criterios de aceptación (Jira: SCRUM-78)
1. La propuesta del docente queda en estado pendiente de aprobación y notifica al administrador.
2. El administrador aprueba (se publica y aparece en el catálogo) o rechaza con motivo.
3. El docente recibe la notificación de aprobación o el motivo del rechazo.
4. El catálogo público solo muestra clases publicadas.

## Verificación
| # | Criterio | Método | Resultado observado |
|---|---|---|---|
| 1 | Propuesta del docente | `POST /clases` (Bearer docente) | 200 `{"estado": "pendiente_aprobacion"}` + notificación al admin |
| 2 | Aprobación | `PATCH /clases/{id}/aprobacion {"aprobar": true}` | 200 `Clase aprobada y publicada` + visible en `GET /clases` |
| 3 | Rechazo con motivo | `{"aprobar": false, "motivo": "..."}` | estado `rechazada` + notificación con el motivo |
| 4 | Filtro del catálogo | `GET /clases` (estudiante) | solo `publicada` |
| 5 | Reactivación prohibida | `PATCH /clases/{id}/estado {"activo": true}` (docente, clase rechazada) | 403 |

## Evidencia
- Suite: `pytest tests/test_auditoria.py::test_matricula_rechaza_clase_no_publicada` → passed

## Estado
Integrada en develop mediante PR de la feature SCRUM-78 (dic 2026).
