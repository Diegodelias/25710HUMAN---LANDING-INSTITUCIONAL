# API del formulario de contacto

`POST /api/contacto.php` recibe la consulta del formulario y la envía por correo (SMTP autenticado, PHPMailer) a la casilla de `config.php`.

## Compilar el sitio (variables)

El formulario lee dos variables en el momento de compilar. Ponelas en un archivo `.env.production` en la raíz del proyecto (no se versiona):

```
VITE_CONTACT_ENDPOINT=/api/contacto.php
VITE_TURNSTILE_SITEKEY=<clave PÚBLICA de Turnstile>
```

Después `npm run build` y subir el contenido de `dist/`.

> **Windows / Git Bash:** no pases la ruta inline (`VITE_CONTACT_ENDPOINT=/api/contacto.php npm run build`). Git Bash la convierte en una ruta de disco (`C:/Program Files/Git/api/...`) y el formulario queda roto sin avisar. Usá el archivo `.env.production`, PowerShell, o `MSYS_NO_PATHCONV=1`.

- Sin `VITE_CONTACT_ENDPOINT` el formulario abre el correo del visitante (`mailto:`), sin envío desde el servidor.
- Sin `VITE_TURNSTILE_SITEKEY` no se carga la verificación y el servidor (con Turnstile activado) rechazará los envíos. Las dos claves tienen que corresponder al mismo sitio de Cloudflare.
- Para probar con claves falsas de Cloudflare: sitekey `1x00000000000000000000AA` (siempre pasa) y secreta `1x0000000000000000000000000000000AA`.

## Instalación en el hosting

1. Subir el contenido de `dist/` al sitio. La carpeta `api/` viaja dentro.
2. En el servidor, copiar `api/config.example.php` como `api/config.php` y completar:
   - `smtp.pass`: la contraseña de la casilla (solo se escribe en el servidor, nunca en el repo ni por chat).
   - `salt`: una cadena aleatoria larga.
   - `origins`: los dominios del sitio.
3. Al subir un build nuevo, **no borrar** `api/config.php` ni `api/data/`: no están en el build.
4. Si el hosting permite carpetas fuera de la pública, se puede guardar `config.php` ahí y apuntar a esa ruta con la variable de entorno `CONTACTO_CONFIG`.

## Contrato

Solicitud: `Content-Type: application/json`, desde un dominio de `origins`, máximo `max_body` bytes.

```json
{ "nombre": "Ana Pérez", "empresa": "ACME", "whatsapp": "+54 9 11 4558-1425",
  "consulta": "Texto de al menos 8 caracteres", "servicio": "Ámbito educativo",
  "t": 7421, "website": "", "cf_token": "<token de Turnstile>" }
```

| Campo | Regla |
|---|---|
| `nombre` | texto, 2 a 100 caracteres |
| `empresa` | texto, 2 a 120 caracteres |
| `whatsapp` | solo `0-9 + ( ) . -` y espacios; 8 a 15 dígitos |
| `consulta` | texto, 8 a 2000 caracteres |
| `t` | milisegundos desde que cargó el formulario; mínimo 3000, máximo 24 h |
| `website` | campo trampa: tiene que ir vacío (un bot lo completa) |
| `cf_token` | token de Cloudflare Turnstile |
| `servicio` | opcional; uno de: Diagnóstico inicial, Fórmula SuperW, Mejora de procesos, Ámbito educativo, Ámbito empresas |

Respuestas:

| Código | Cuerpo | Cuándo |
|---|---|---|
| 200 | `{"ok":true}` | enviado |
| 400 | `{"ok":false,"error":"validacion","campos":["empresa"]}` | campos inválidos (o JSON ilegible: `campos` vacío) |
| 400 | `{"ok":false,"error":"tiempo"}` / `"expirado"` | se envió demasiado rápido o la página lleva más de 24 h abierta |
| 403 | `{"ok":false,"error":"origen"}` | sin `Origin`/`Referer` o de un dominio no permitido |
| 403 | `{"ok":false,"error":"verificacion"}` | token de Turnstile ausente o inválido |
| 405 | `{"ok":false,"error":"metodo"}` + `Allow: POST` | no es POST |
| 413 | `{"ok":false,"error":"tamano"}` | cuerpo mayor al máximo |
| 415 | `{"ok":false,"error":"tipo"}` | no es JSON |
| 429 | `{"ok":false,"error":"limite","retry_after":n}` + `Retry-After` | más de 5 envíos por hora desde la misma IP |
| 503 | `{"ok":false,"error":"verificacion_no_disponible"}` | Cloudflare no responde o falta la clave secreta |
| 500 | `{"ok":false,"error":"envio"}` o `"servidor"` | falla del SMTP o de configuración |

Cualquier valor que no sea texto se rechaza. Los saltos de línea se quitan de nombre, empresa, WhatsApp y servicio. Remitente y destinatario salen solo de la configuración.

## Registro de errores

`api/data/errores.log` guarda fecha, tipo y motivo técnico. **Nunca** guarda nombre, WhatsApp ni el texto de la consulta. Rota a los 200 KB. La carpeta `data/` está bloqueada por `.htaccess`.

## Probar

```bash
curl -i -X POST https://posibilia.com.ar/api/contacto.php \
  -H "Origin: https://posibilia.com.ar" -H "Content-Type: application/json" \
  --data-binary @consulta.json
```

(`consulta.json` en UTF-8. En Windows, pasar el JSON por archivo y no en la línea de comandos para no romper los acentos.)

En local: `php -S 127.0.0.1:8099 -t public` con `CONTACTO_CONFIG` apuntando a una configuración de prueba, y un servidor SMTP falso (`secure: ''`, sin usuario) para no enviar correo real.

## Anti-abuso

Orden de las defensas: método → tipo → tamaño → origen → honeypot → tiempo → validación → límite por IP → Turnstile → envío.

- **Honeypot:** si `website` trae algo, responde 200 sin enviar (no le da pistas al bot).
- **Límite por IP:** 5 por hora (`rate` en la configuración). Guarda solo un hash de la IP en `data/rl/`; los archivos se borran solos al vencer.
- **Turnstile:** con `enabled => true` (por defecto) y sin clave secreta, el endpoint **no envía** (503): falla cerrado. Solo se desactiva a propósito con `enabled => false`, y solo para pruebas.
- **IP real:** antes de publicar, verificar que cada visitante llega con su propia IP. Si el hosting está detrás de un proxy y todas las visitas figuran con la misma, el límite las bloquearía a todas juntas. En ese caso indicar el encabezado correcto en `proxy_header`.

## PHPMailer

Versión 6.9.3 en `vendor/phpmailer/` (ver `VERSION.txt`). Licencia LGPL-2.1 incluida.
