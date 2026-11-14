// POST /api/webhook — pey avisa aquí cuando llega un pago.
// Verifica la firma con el estándar Standard Webhooks antes de confiar en el aviso.
import { createHmac, timingSafeEqual } from "node:crypto";

function firmaValida(secret, id, timestamp, body, signatureHeader) {
  if (!secret || !id || !timestamp || !signatureHeader) return false;

  // Rechazar avisos de más de 5 minutos (evita reenvíos viejos)
  const ahora = Math.floor(Date.now() / 1000);
  if (Math.abs(ahora - Number(timestamp)) > 300) return false;

  const llave = Buffer.from(secret.startsWith("whsec_") ? secret.slice(6) : secret, "base64");
  const esperada = createHmac("sha256", llave).update(`${id}.${timestamp}.${body}`).digest();

  // El header puede traer varias firmas: "v1,abc v1,def"
  return signatureHeader.split(" ").some((parte) => {
    const [version, firma] = parte.split(",");
    if (version !== "v1" || !firma) return false;
    const recibida = Buffer.from(firma, "base64");
    return recibida.length === esperada.length && timingSafeEqual(recibida, esperada);
  });
}

export async function POST(request) {
  const body = await request.text();
  const ok = firmaValida(
    process.env.PEY_WEBHOOK_SECRET,
    request.headers.get("webhook-id"),
    request.headers.get("webhook-timestamp"),
    body,
    request.headers.get("webhook-signature")
  );

  if (!ok) return new Response("Firma inválida", { status: 401 });

  const evento = JSON.parse(body);
  // El panel del negocio lee el estado real desde pey; aquí dejamos registro del aviso.
  console.log("Pago confirmado por pey:", evento.type, evento.transactionId, evento.amount, evento.concept);
  return new Response("ok", { status: 200 });
}
