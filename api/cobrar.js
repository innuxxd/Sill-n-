// POST /api/cobrar — el barbero genera el cobro de un servicio (+ propina)
import { crearQR, crearNotificacion } from "../lib/pey.js";
import { NEGOCIO, MODO_DEMO, MONTO_DEMO, barbero, servicio, propinaValida } from "../lib/config.js";
import { randomInt, randomUUID } from "node:crypto";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Método no permitido" });

  const { barberoId, servicioId, propina: propinaPedida = 0, metodo = "qr", telefono } = req.body || {};
  const b = barbero(barberoId);
  const s = servicio(servicioId);
  const propina = Number(propinaPedida);

  if (!b) return res.status(400).json({ error: "Barbero no válido" });
  if (!s) return res.status(400).json({ error: "Servicio no válido" });
  if (!propinaValida(propina, s.precio)) {
    return res.status(400).json({ error: `La propina debe ser un número entero entre $0 y $${s.precio}` });
  }
  if (metodo === "celular" && !/^[0-9]{10}$/.test(String(telefono || ""))) {
    return res.status(400).json({ error: "El celular debe tener 10 dígitos" });
  }

  // El precio sale del servidor: el navegador solo elige la propina
  const total = s.precio + propina;
  const cobrar = MODO_DEMO ? MONTO_DEMO : total;

  const cobroId = randomUUID().slice(0, 8);
  const numRef = String(randomInt(1, 9999999));
  const concept = `${NEGOCIO} - ${s.nombre} con ${b.nombre}`.slice(0, 80);
  const metadata = {
    cobroId,
    barbero: b.id,
    servicio: s.id,
    precio: s.precio,
    propina,
    total,
    demo: MODO_DEMO,
  };

  try {
    if (metodo === "celular") {
      await crearNotificacion({ amount: cobrar, phoneNumber: telefono, concept, numRef, metadata });
      return res.status(200).json({ cobroId, metodo, total, propina, cobrado: cobrar, demo: MODO_DEMO });
    }
    const qr = await crearQR({ amount: cobrar, concept, numRef, metadata });
    return res.status(200).json({ cobroId, metodo: "qr", qrString: qr.qrString, total, propina, cobrado: cobrar, demo: MODO_DEMO });
  } catch (err) {
    console.error("Error en /api/cobrar:", err.message, err.data);
    return res.status(502).json({ error: `No se pudo crear el cobro: ${err.message}` });
  }
}
