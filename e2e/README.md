# Pruebas de extremo a extremo (e2e)

Suite de Playwright que valida los flujos críticos de la plataforma contra la interfaz real.

## Requisitos

1. API en `http://127.0.0.1:8000` con la base de demostración sembrada
   (`backend/scripts/sembrar_catalogo.py` + `backend/scripts/sembrar_datos_prueba.py`).
2. Frontend en `http://localhost:5173` (`npm run dev`).
3. Cuentas demo sembradas (estudiante/docente/admin `@demo.matriculas`, clave `Demo12345!`).

## Ejecución

```bash
npm install           # en la raíz: instala @playwright/test
npx playwright install chromium
npx playwright test
```

El reporte HTML queda en `e2e/inf/` cuando se ejecuta con `CI=1`.

## Cobertura

| Archivo | Flujos |
|---|---|
| `autenticacion.spec.js` | login por rol y redirección, catálogo con valoraciones e imágenes, detalle con mapa e inscripción, registro con validación de contraseña |
| `pagos-constancias.spec.js` | Mis Matrículas por estados, constancia con código único, verificación pública (válida/inválida), modal de pago con tarjeta y comprobante |

Estas pruebas acompañan al DoD (condición 4: verificación de extremo a extremo) y son la
base recomendada para automatizar los flujos críticos de pago y constancias.
