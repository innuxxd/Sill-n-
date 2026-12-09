// Configuración de la barbería. Edita aquí o usa variables de entorno en Vercel.
export const NEGOCIO = process.env.NEGOCIO_NOMBRE || "Barbería El Centro";

// Cada barbero se queda con su % del servicio; la propina es 100% suya.
export const BARBEROS = [
  { id: "juan", nombre: "Juan", comision: 50 },
  { id: "luis", nombre: "Luis", comision: 50 },
  { id: "marco", nombre: "Marco", comision: 60 },
];

export const SERVICIOS = [
  { id: "corte", nombre: "Corte", precio: 150 },
  { id: "corte-barba", nombre: "Corte + barba", precio: 220 },
  { id: "barba", nombre: "Arreglo de barba", precio: 100 },
  { id: "nino", nombre: "Corte niño", precio: 120 },
];

// Propinas "inteligentes" (patrón de Square): en servicios baratos se ofrecen
// montos fijos en pesos; en los caros, porcentajes. Siempre hay "Sin propina"
// y "Otra cantidad". El servidor solo acepta propinas enteras de 0 hasta el precio.
export const UMBRAL_PROPINA = 200; // pesos
export const PROPINAS_FIJAS = [10, 20, 30]; // pesos, para servicios < UMBRAL
export const PROPINAS_PCT = [10, 15, 20]; // %, para servicios >= UMBRAL

export function opcionesPropina(precio) {
  if (precio < UMBRAL_PROPINA) return PROPINAS_FIJAS.map((m) => ({ etiqueta: `$${m}`, monto: m }));
  return PROPINAS_PCT.map((p) => ({ etiqueta: `${p}%`, monto: Math.round((precio * p) / 100) }));
}

export function propinaValida(propina, precio) {
  return Number.isInteger(propina) && propina >= 0 && propina <= precio;
}

// Modo demo: muestra precios reales pero cobra $0.01 por CoDi.
// Para cobrar de verdad, pon MODO_DEMO=false en Vercel.
export const MODO_DEMO = process.env.MODO_DEMO !== "false";
export const MONTO_DEMO = 0.01;

export function barbero(id) {
  return BARBEROS.find((b) => b.id === id) || null;
}
export function servicio(id) {
  return SERVICIOS.find((s) => s.id === id) || null;
}

// "AAAA-MM-DD" de un timestamp (segundos) en hora de CDMX
export function diaCDMX(segundos) {
  const d = segundos ? new Date(segundos * 1000) : new Date();
  return d.toLocaleDateString("en-CA", { timeZone: "America/Mexico_City" });
}
