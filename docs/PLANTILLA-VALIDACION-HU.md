# Plantilla de validación por Historia de Usuario

Cada historia de usuario (HU) del backlog tiene su documento de validación `docs/HU-XX-VALIDACION.md`
con el formato siguiente. El Product Owner lo verifica en el Sprint Review (DoD, condición 1).

```markdown
# HU-XX — <nombre de la historia> (SCRUM-YY)

## Criterios de aceptación (Jira)
1. <criterio textual de Jira>
2. ...

## Verificación
| # | Criterio | Método (API / navegador) | Resultado observado |
|---|---|---|---|
| 1 | ... | `GET /clases` con Bearer estudiante → 200 | lista con N clases publicadas |
| 2 | ... | click en Matricularme → modal de pago | visible con tarjeta y Yape/Plin |

## Evidencia
- Suite: `pytest tests/test_<dominio>.py` → N passed
- Capturas: (referencia a la captura de la demo, si aplica)

## Seguridad y privacidad (AG-C01 cuando aplique)
- Roles involucrados y control de acceso verificado: ...
- Datos personales expuestos en la vista: ninguno / nombres abreviados ...

## Estado
Integrada en main mediante PR #<número> (fecha).
```

## Reglas

- La validación se escribe **después** de implementar y verificar, con los resultados reales
  (nunca se anticipa el resultado).
- Los criterios se copian **textuales** desde Jira.
- Si un criterio no pudo verificarse (por ejemplo, requiere llaves de producción), se registra
  como **pendiente** con el motivo, honestidad por encima de completitud.
