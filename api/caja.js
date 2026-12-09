// GET /api/caja?dia=AAAA-MM-DD — corte de caja del día, calculado con los pagos confirmados por pey
import { listarTransacciones, cobroDeTransaccion } from "../lib/pey.js";
import { NEGOCIO, BARBEROS, SERVICIOS, MODO_DEMO, diaCDMX, opcionesPropina } from "../lib/config.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const dia = /^\d{4}-\d{2}-\d{2}$/.test(req.query?.dia || "") ? req.query.dia : diaCDMX();

  try {
    const cobros = (await listarTransacciones())
      .map(cobroDeTransaccion)
      .filter((c) => c && c.estado === "PAID" && diaCDMX(c.pagadoEn) === dia)
      .sort((a, b) => (b.pagadoEn || 0) - (a.pagadoEn || 0));

    const porBarbero = BARBEROS.map((b) => {
      const suyos = cobros.filter((c) => c.barbero === b.id);
      const servicios = suyos.reduce((t, c) => t + c.precio, 0);
      const propinas = suyos.reduce((t, c) => t + c.propina, 0);
      const comision = Math.round((servicios * b.comision) / 100);
      return {
        id: b.id,
        nombre: b.nombre,
        porcentaje: b.comision,
        cortes: suyos.length,
        servicios,
        propinas,
        paraBarbero: comision + propinas, // su comisión + todas sus propinas
        paraNegocio: servicios - comision,
      };
    });

    const totales = porBarbero.reduce(
      (t, b) => ({
        cortes: t.cortes + b.cortes,
        cobrado: t.cobrado + b.servicios + b.propinas,
        paraBarberos: t.paraBarberos + b.paraBarbero,
        paraNegocio: t.paraNegocio + b.paraNegocio,
      }),
      { cortes: 0, cobrado: 0, paraBarberos: 0, paraNegocio: 0 }
    );

    return res.status(200).json({
      negocio: NEGOCIO,
      demo: MODO_DEMO,
      dia,
      barberos: BARBEROS,
      // Cada servicio trae sus opciones de propina ya calculadas
      servicios: SERVICIOS.map((s) => ({ ...s, propinas: opcionesPropina(s.precio) })),
      porBarbero,
      totales,
      cobros,
    });
  } catch (err) {
    console.error("Error en /api/caja:", err.message, err.data);
    return res.status(502).json({ error: `No se pudo consultar pey: ${err.message}` });
  }
}
