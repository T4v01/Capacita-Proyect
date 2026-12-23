# HU-80 — Imágenes temáticas por curso

## Criterios de aceptación (Jira: SCRUM-80)
1. Cada curso tiene una imagen temática (ilustraciones vectoriales propias).
2. La imagen aparece en catálogo, mis matrículas y detalle.
3. Sin imagen, la tarjeta mantiene el gradiente de categoría.

## Verificación
| # | Criterio | Método | Resultado observado |
|---|---|---|---|
| 1 | 13 ilustraciones SVG | `frontend/public/cursos/*.svg` | excel, python, ingles, quechua, liderazgo, oratoria, emprendimiento, contabilidad, auxilios, nutricion, fotografia, tejido, matriculas |
| 2 | Generación reproducible | `python scripts/generar_imagenes.py` | 13 SVG regenerados con la paleta del proyecto |
| 3 | Campo en la API | `GET /clases` → `curso.imagen_url` | `/cursos/excel.svg` etc. |
| 4 | Fallback visual | curso sin imagen | gradiente índigo de categoría |

## Estado
Integrada en develop mediante PR de la feature SCRUM-80 (dic 2026).
