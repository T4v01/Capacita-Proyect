# Plantillas de correo — Capacita

El módulo `backend/app/correo.py` envía correos por SMTP cuando está configurado
(`SMTP_HOST`, `SMTP_PORT`, `SMTP_USUARIO`, `SMTP_CLAVE`, `SMTP_DESDE` en `backend/.env`);
sin configuración, registra el contenido en consola (desarrollo).

Las plantillas HTML de esta carpeta definen el formato visual de cada tipo de correo,
con la paleta del proyecto (índigo #4f46e5 sobre navy #312e81). Los campos `{{…}}` se
reemplazan antes del envío.

| Archivo | Evento | Campos |
|---|---|---|
| `plantilla-base.html` | estructura común (encabezado, pie) | `{{titulo}}`, `{{nombre}}`, `{{cuerpo}}` |
| `bienvenida.html` | registro de usuario | nombre |
| `matricula-confirmada.html` | matrícula activada | curso, enlace virtual (si aplica) |
| `matricula-cancelada.html` | cancelación | curso |
| `pago-aprobado.html` | comprobante aprobado / pago confirmado | curso, monto |
| `constancia-emitida.html` | constancia emitida | curso, código de verificación |
| `clase-aprobada.html` / `clase-rechazada.html` | decisión del administrador sobre la propuesta | curso, motivo (en rechazo) |
| `nuevo-mensaje.html` | mensaje recibido en la clase | curso, autor, extracto |

## Uso

El módulo de correo compone el cuerpo a partir de `plantilla-base.html` (o texto plano si la
plantilla no está disponible) y lo envía en segundo plano; el envío nunca bloquea la respuesta
de la API.
