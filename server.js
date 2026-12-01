// Servidor mínimo: sirve la página de asistencia y reenvía el DNI al webhook de n8n.
const path = require("path");
const express = require("express");

const PORT = process.env.PORT || 3000;
const N8N_WEBHOOK_ASISTENCIA_URL = process.env.N8N_WEBHOOK_ASISTENCIA_URL;

if (!N8N_WEBHOOK_ASISTENCIA_URL) {
  console.error("Falta la variable de entorno N8N_WEBHOOK_ASISTENCIA_URL (ver .env.example).");
  process.exit(1);
}

const app = express();
app.use(express.json());
// Solo se publica la carpeta public/, nunca la raíz del proyecto (donde está .env).
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/asistencia", async (req, res) => {
  try {
    const response = await fetch(N8N_WEBHOOK_ASISTENCIA_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    console.error("Error conectando con n8n:", error.message);
    res.status(500).json({ success: false, message: "Error conectando con n8n" });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}/asistencia.html`);
});
