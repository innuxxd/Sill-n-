// GET /api/estado?cobroId=... — ¿ya llegó el pago? Se confirma directo con pey.
import { listarTransacciones, cobroDeTransaccion } from "../lib/pey.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const { cobroId } = req.query || {};
  if (!cobroId) return res.status(400).json({ error: "Falta cobroId" });

  try {
    const cobro = (await listarTransacciones(1))
      .map(cobroDeTransaccion)
      .find((c) => c && c.cobroId === cobroId && c.estado === "PAID");
    return res.status(200).json({ cobroId, pagado: Boolean(cobro), cobro: cobro || null });
  } catch (err) {
    console.error("Error en /api/estado:", err.message, err.data);
    return res.status(502).json({ error: `No se pudo consultar pey: ${err.message}` });
  }
}
