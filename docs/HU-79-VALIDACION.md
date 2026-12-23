# HU-79 — Reseñas con restricciones y promedio visible

## Criterios de aceptación (Jira: SCRUM-79)
1. Puntuación de 1 a 5 estrellas con comentario opcional.
2. Solo matrícula activa o completada y clase terminada.
3. Autor abreviado en vistas públicas (Luis F.), sin correo.
4. Promedio y total alimentan catálogo y detalle; orden por mejor valoración.

## Verificación
| # | Criterio | Método | Resultado observado |
|---|---|---|---|
| 1 | Puntuación inválida | `PUT /matriculas/{id}/resena` puntuacion=6 | 400 `La puntuación debe ser entre 1 y 5` |
| 2 | Clase no terminada | reseña sobre clase futura | 400 `No puedes reseñar una clase que aún no ha terminado` |
| 3 | Promedio en catálogo | `GET /clases` → `promedio_resenas` | 4.5 con 4 reseñas (base demo) |
| 4 | Autor abreviado | `GET /clases/{id}/resenas` | `Luis F.` sin correo |
| 5 | Orden del catálogo | catálogo del estudiante | mejor valoradas primero |

## Evidencia
- Suite: `pytest tests/test_modulos.py::test_resena_rango_invalido` → passed

## Estado
Integrada en develop mediante PR de la feature SCRUM-79 (dic 2026).
