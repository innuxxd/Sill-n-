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

export const PROPINAS = [0, 10, 15, 20]; // porcentajes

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
