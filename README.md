# Cobro que se reparte solo

_Antes llamado Sillón._

**Cada barbero cobra con CoDi desde su lugar. El banco confirma el pago, y el corte de caja y el reparto con cada barbero salen solos.**

Proyecto para el Cursor Hackatón México · Puebla (noviembre 2026), construido sobre el API de [pey](https://docs.pey.mx).

## El problema

En una barbería o salón chico, cobrar es un desastre de efectivo, capturas y cuentas a mano:

- **Capturas falsas.** El fraude del "ya te transferí" (comprobantes editados) golpea a negocios de belleza, comida y moda, sobre todo cuando el pago se valida a ojo.
- **La tarjeta sale cara.** Aceptar tarjeta cuesta en promedio cerca de 5% por cobro según la Alianza de Pequeños Comercios, y solo una minoría de comercios la acepta.
- **Todo en efectivo.** La mayoría de los pagos en México siguen siendo en efectivo, con riesgo de robo.
- **Cuentas a mano.** El dueño y cada barbero se reparten servicios (comisión) y propinas contando al final del día, con errores y desconfianza.

## La solución

1. El barbero elige el servicio en su celular y le da la pantalla al cliente.
2. El cliente elige propina y paga con CoDi: escaneando el QR o con un cobro directo a su celular.
3. Cuando pey confirma el pago, la pantalla se pone verde: **"Pago confirmado por el banco"**. Nada de revisar capturas.
4. El **corte de caja** se arma solo: cuánto se cobró, cuánto se lleva cada barbero (su % + sus propinas) y cuánto queda para el negocio.

CoDi: **0% de comisión, pago instantáneo y sin contracargos.**

### Detalles pensados para la barbería

- **Propinas inteligentes:** en servicios de menos de $200 se ofrecen montos fijos ($10, $20, $30); en los caros, porcentajes. Siempre hay "Otra cantidad" y "Sin propina", con el mismo peso visual.
- **Sonido y vibración al confirmar el pago**, en el celular del barbero, como las bocinas de cobro con QR.
- **Anti capturas falsas:** la confirmación aparece en la pantalla del negocio, con folio y hora, y se le recuerda al barbero que no acepte capturas del cliente.
- **"Mis ganancias de hoy":** cada barbero ve en vivo cuánto lleva (su comisión más sus propinas). Así no hay pleitos al final del día.
- **Corte de caja por WhatsApp:** un botón manda el resumen del día.
- **Se instala como app** en el celular (web app instalable).

## Pantallas

| Ruta | Para quién | Qué hace |
| --- | --- | --- |
| `/` | Todos | Elegir qué barbero cobra; ir al corte de caja |
| `/estacion?b=juan` | Barbero y cliente | Servicio → propina → QR o cobro al celular → confirmación del banco |
| `/caja` | Dueño | Corte de caja del día y reparto por barbero, en vivo |

## Cómo usa el API de pey

- `api/cobrar.js` calcula el total **en el servidor** (el navegador no puede cambiar el precio) y crea el cobro con `POST /codi/qr` o `POST /codi/pn`. Barbero, servicio, precio y propina viajan en `metadata`.
- `api/estado.js` confirma el pago consultando `GET /transaction/api-key`: el "pagado" viene de pey, no de una captura.
- `api/caja.js` arma el corte de caja con los pagos confirmados del día.
- `api/webhook.js` recibe el aviso de pago de pey y verifica la firma con [Standard Webhooks](https://www.standardwebhooks.com/).
- Sin base de datos: pey es la fuente de verdad.

## Configuración

Barberos (con su %), servicios (con precio) y opciones de propina están en `lib/config.js`.

| Variable en Vercel | Obligatoria | Valor |
| --- | --- | --- |
| `PEY_API_KEY` | Sí | API key de [portal.mipey.mx](https://portal.mipey.mx/developers) |
| `PEY_WEBHOOK_SECRET` | Para el webhook | Secreto que muestra pey al crear el webhook |
| `NEGOCIO_NOMBRE` | No | Nombre en pantalla (por defecto "Barbería El Centro") |
| `MODO_DEMO` | No | Por defecto activo: muestra precios reales pero cobra $0.01. Pon `false` para cobrar de verdad |

Despliegue: importa el repo en [vercel.com/new](https://vercel.com/new), agrega `PEY_API_KEY` y despliega. En pey, apunta el webhook a `https://TU-PROYECTO.vercel.app/api/webhook`.

## Siguiente paso: el dinero directo a cada barbero

pey permite mandar cada cobro a una cuenta distinta (`bankAccountId`). Así, un barbero que renta silla recibe su pago directo en su banco. Registrar una cuenta tarda hasta 5 días hábiles en activarse, por eso la demo usa una sola cuenta y muestra el reparto calculado.

## Limitaciones conocidas

- Un pago confirmado prueba que llegó el dinero, no quién lo pagó.
- Pagos fuera de tiempo (después de que vence el QR) y devoluciones se resuelven a mano por ahora.
- Las pantallas no tienen inicio de sesión todavía: cualquiera con el link puede ver el corte de caja.

## Componentes de terceros

- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (licencia MIT), para dibujar el QR.
