# Automatización de gimnasio

Sistema de gestión para un gimnasio chico, armado con **n8n** y **Google Sheets** como base de datos. Automatiza el alta de alumnos, el registro de asistencia con descuento de clases, la ficha de entrenamiento personalizada, un asistente por chat (Telegram/WhatsApp) que responde consultas con IA y un reporte semanal para el dueño.

## Flujos incluidos (`n8n/`)

| Flujo | Qué hace |
|---|---|
| `alta-alumnos.json` | Formulario de inscripción. Si el DNI ya existe, avisa. Si no, guarda al alumno en la planilla y manda un email de aviso. |
| `asistencia.json` | El alumno ingresa su DNI, se valida su plan, se descuenta una clase y se registra la asistencia. Incluye una lógica de clases de regalo. |
| `ficha-personalizada.json` | Formulario de anamnesis. Copia una plantilla de Google Docs, la completa con las respuestas y la vincula en la planilla. |
| `asistente-gimnasio.json` | Bot de Telegram/WhatsApp. Verifica al socio (DNI + fecha de nacimiento) y responde con Gemini sobre clases restantes, vencimiento y horarios. Las consultas que no puede resolver las deriva al dueño para que las apruebe. |
| `reporte-semanal.json` | Cada lunes a las 9:00 calcula métricas de la semana y le manda un resumen al dueño por Telegram. |

Además:
- `public/asistencia.html`: página para registrar la asistencia por DNI (pensada para una tablet en recepción).
- `server.js`: servidor Express que sirve esa página y reenvía el DNI al webhook de n8n.

## Stack

- **n8n** (flujos, formularios y webhooks)
- **Google Sheets** (pestañas `Alumnos`, `Asistencia`, `Vinculos`, `Consultas`), **Google Docs**, **Google Drive** y **Gmail**
- **Gemini API** (respuestas y resúmenes)
- **Telegram Bot API** y **WhatsApp Cloud API**
- **Node.js** + **Express** para la página de asistencia

## Cómo ejecutarlo

### 1. Flujos de n8n

1. En n8n, importá cada JSON de `n8n/` (*Import from file*).
2. Creá tus credenciales en n8n (Google Sheets, Google Docs, Google Drive, Gmail, Telegram, WhatsApp y un *Header Auth* con la API key de Gemini) y asignalas a cada nodo. **Los JSON no traen credenciales.**
3. Reemplazá los placeholders por tus valores:

| Placeholder | Variable en `.env.example` | Dónde se usa |
|---|---|---|
| `[ID_PLANILLA]` | `GOOGLE_SHEETS_ID_PLANILLA` | Todos los nodos de Google Sheets |
| `[ID_PLANTILLA_DOC]` | `GOOGLE_DOCS_ID_PLANTILLA_FICHA` | Ficha personalizada (copia de la plantilla) |
| `[URL_N8N]` / `[ID_FORMULARIO_ASISTENCIA]` | `N8N_BASE_URL` | Botón "volver" del formulario de asistencia |
| `[EMAIL_NOTIFICACIONES]` | `EMAIL_NOTIFICACIONES` | Aviso de alta nueva |
| `[NOMBRE_GIMNASIO]` / `[INSTAGRAM_GIMNASIO]` | `NOMBRE_GIMNASIO` / `INSTAGRAM_GIMNASIO` | Mensajes de bienvenida |
| `[CHAT_ID_DUENO]` | `TELEGRAM_CHAT_ID_DUENO` | Aprobaciones y reporte semanal |
| `[ID_NUMERO_WHATSAPP]` | `WHATSAPP_PHONE_NUMBER_ID` | Envío por WhatsApp (opcional) |

> Si tu instancia permite leer variables de entorno en las expresiones (`N8N_BLOCK_ENV_ACCESS_IN_NODE=false`), podés usar `{{ $env.GOOGLE_SHEETS_ID_PLANILLA }}` en lugar de pegar el valor.

4. Activá los flujos.

### 2. Página de asistencia

Requiere Node.js 20.6 o superior.

```bash
npm install
cp .env.example .env   # completar PORT y N8N_WEBHOOK_ASISTENCIA_URL
npm start
```

Después abrí `http://localhost:3000/asistencia.html`.

Variables necesarias:
- `PORT`: puerto del servidor (por defecto, 3000).
- `N8N_WEBHOOK_ASISTENCIA_URL`: URL del webhook de n8n que procesa la asistencia.

## Estado actual

- ✅ Alta de alumnos, asistencia con descuento de clases y ficha personalizada: funcionando en producción.
- ✅ Asistente por Telegram con verificación de socio y aprobación del dueño: funcionando. WhatsApp es opcional.
- ✅ Reporte semanal: funcionando.
- 🚧 Página de asistencia con Node: en desarrollo. Espera un flujo con *Webhook* (`POST`) que responda `{ success, status, message }`. Ese flujo todavía no está incluido; el de `asistencia.json` usa el formulario nativo de n8n.

## Capturas

> Todos los datos que aparecen en las capturas (nombres, DNI, teléfonos, fechas) son **inventados**, de prueba.

### Flujos en n8n

**Alta de alumnos:** valida si el DNI ya existe; si no, lo agrega a la planilla y avisa por email.

![Flujo de alta de alumnos](capturas/flujo-alta-alumnos.png)

**Asistencia:** normaliza la fecha, busca al alumno, aplica la lógica de regalo, descuenta la clase y registra la asistencia.

![Flujo de asistencia](capturas/flujo-asistencia.png)

### Planilla de alumnos (Google Sheets)

![Planilla de alumnos](capturas/planilla-alumnos.png)

### Asistente por Telegram

| Inicio y verificación | Consultas del socio | Aprobación del dueño |
|---|---|---|
| ![Inicio](capturas/asistente-inicio.jpg) | ![Verificación y consultas](capturas/asistente-verificacion.jpg) | ![Aprobación](capturas/asistente-aprobacion-dueno.jpg) |

Conversación completa, incluida la derivación al dueño:

<img src="capturas/asistente-conversacion.jpg" alt="Conversación completa con el asistente" width="300">

## Privacidad

Este repositorio no contiene credenciales, IDs de planillas, URLs de webhooks reales ni datos de alumnos reales. Todos los valores sensibles se reemplazaron por placeholders y los datos de las capturas son de prueba.
