# Definition of Done — Equipo Capacita

Una Historia de Usuario se considera **Done** únicamente cuando cumple **todas** las
condiciones siguientes. El Product Owner verifica la lista en el Sprint Review y cualquier
condición incumplida devuelve la historia al tablero.

## 1. Aceptación comprobada
Cada criterio de aceptación de la historia (en Jira) está verificado con evidencia
reproducible: el flujo ejecutado por API y/o navegador, con resultado observado y registrado
en `docs/HU-XX-VALIDACION.md`.

## 2. Calidad técnica
La suite `pytest` corre en verde incluyendo las pruebas de regresión de auditoría, y el
frontend compila en producción (`npm run build`) con el linter sin errores. El comando y el
resultado quedan en la descripción del Pull Request.

## 3. Revisión por otra persona
El Pull Request es revisado y aprobado por un integrante distinto del autor (el autor no se
aprueba a sí mismo). Sin comentarios pendientes al momento del merge.

## 4. Cambio completo y seguro
La configuración y documentación afectadas están actualizadas (Swagger, README, `docs/`);
no se versionan secretos ni archivos ajenos (`.env` fuera del repositorio); toda entrada nueva
valida sus datos (cupo, precio, fechas, formatos) y los recursos sensibles respetan
propiedad (ownership) y rol.

## 5. Integrado y trazable
El PR está integrado en la rama acordada (`develop`); `main` recibe solo por PR revisado. El
Issue de Jira enlaza la necesidad, el PR y los commits (Convención: `SCRUM-XX` en la rama,
Conventional Commits en el historial).

## 6. Contratos alineados
El contrato frontend-backend está verificado: endpoints existentes, formatos de request/response
correctos y mensajes de error de la API mostrados al usuario sin éxito falso.

## 7. Requisitos no funcionales comprobados
Los RNF declarados por la historia se verifican con su métrica o por inspección; los que no se
pudieron comprobar se declaran pendientes de forma explícita (limitaciones del informe).

## Nota AG-C01
Las historias que tratan datos personales o seguridad incorporan la evaluación de impacto
privacidad/seguridad/cumplimiento legal como parte de la condición 4, en los términos del
atributo del graduado AG-C01.
