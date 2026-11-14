// Cliente mínimo para el API de pey (https://docs.pey.mx)
const PEY_API = "https://api.pey.mx";

function apiKey() {
  const key = process.env.PEY_API_KEY;
  if (!key) throw new Error("Falta la variable de entorno PEY_API_KEY");
  return key;
}

async function peyFetch(path, options = {}) {
  const res = await fetch(PEY_API + path, {
    ...options,
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    const msg = data?.error?.message || `Error ${res.status} de pey`;
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

// POST /codi/qr — crea un QR de CoDi
export function crearQR({ amount, concept, numRef, metadata, expiration = 600 }) {
  return peyFetch("/codi/qr", {
    method: "POST",
    body: JSON.stringify({ amount, concept, numRef, metadata, expiration }),
  });
}

// POST /codi/pn — manda una solicitud de cobro al celular del cliente
export function crearNotificacion({ amount, phoneNumber, concept, numRef, metadata }) {
  return peyFetch("/codi/pn", {
    method: "POST",
    body: JSON.stringify({ amount, phoneNumber, concept, numRef, metadata, expiration: 360 }),
  });
}

// GET /transaction/api-key — transacciones recibidas (más nuevas primero, 80 por página)
export async function listarTransacciones(maxPaginas = 3) {
  const items = [];
  let nextToken = null;
  for (let i = 0; i < maxPaginas; i++) {
    const qs = nextToken ? `?nextToken=${encodeURIComponent(nextToken)}` : "";
    const data = await peyFetch(`/transaction/api-key${qs}`);
    items.push(...(data.items || []));
    nextToken = data.nextToken;
    if (!nextToken) break;
  }
  return items;
}

// Lee los datos del cobro que guardamos en metadata al crearlo
export function cobroDeTransaccion(tx) {
  const meta = tx?.metadata?.externalMetadata || {};
  if (!meta.cobroId) return null;
  return {
    cobroId: meta.cobroId,
    barbero: meta.barbero || "",
    servicio: meta.servicio || "",
    precio: Number(meta.precio || 0), // precio real del servicio
    propina: Number(meta.propina || 0),
    total: Number(meta.total || 0),
    demo: meta.demo === "true",
    cobrado: tx.amount, // lo que realmente se cobró por CoDi
    estado: tx.status, // PENDING | PAID
    pagadoEn: tx.datePaid || null,
    creadoEn: tx.dateCreated || null,
    transactionId: tx.id,
  };
}
