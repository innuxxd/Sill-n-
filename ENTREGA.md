# Entrega de "Cobro que se reparte solo" · Hackatón México 2026

Cierre de entregas: **sábado 12 de diciembre de 2026**. Resultados: lunes 14 de diciembre.

## 1. Lista para entregar

- [x] Código en GitHub (público): https://github.com/innuxxd/Sill-n-
- [x] App funcionando en celular, tableta y computadora (17 pruebas pasan)
- [x] Análisis de 100 referencias: `docs/Cobro_que_se_reparte_solo_100_referencias.pdf`
- [ ] Cuenta en pey con tu cuenta bancaria y una API key
- [ ] Publicar en Vercel con la variable `PEY_API_KEY`
- [ ] Probar un pago real de $0.01 desde tu app del banco
- [ ] Grabar el video demo (máximo 3 minutos)
- [ ] Llenar el formulario de entrega

## 2. Publicar en Vercel

1. Entra a https://vercel.com/new con tu cuenta de GitHub.
2. Elige el repo **Sill-n-** y toca **Import**.
3. En **Environment Variables** agrega:
   - `PEY_API_KEY` = tu API key de pey (no la compartas con nadie)
   - `NEGOCIO_NOMBRE` = nombre de la barbería (opcional)
4. Toca **Deploy**. Te da un link como `sill-n-xxxx.vercel.app`.
5. Opcional: en pey registra el webhook `https://TU-LINK.vercel.app/api/webhook` y agrega en Vercel `PEY_WEBHOOK_SECRET`.

La app no necesita el webhook para funcionar: confirma cada pago preguntándole directo a pey.

## 3. Instalarla como app

| Aparato | Cómo |
| --- | --- |
| Android (Chrome) | Abre el link → menú ⋮ → **Instalar app** o **Agregar a pantalla de inicio** |
| iPhone (Safari) | Abre el link → botón **Compartir** → **Agregar a inicio** |
| Computadora (Chrome o Edge) | Abre el link → ícono de **Instalar** a la derecha de la barra de direcciones |
| Tableta | Igual que en el celular. El corte de caja se acomoda en dos columnas |

Queda con su ícono verde y abre sin la barra del navegador.

**Cómo se usa en la barbería:** cada barbero instala la app en su celular y entra a su estación. El dueño abre el corte de caja en la computadora o en la tableta de recepción.

## 4. Guion del video (2:30 a 3:00)

Se graba la pantalla del celular y tu voz. Tu cara no tiene que salir.

| Tiempo | Qué se ve | Qué dices |
| --- | --- | --- |
| 0:00–0:15 | Pantalla verde de "Pago confirmado" | "Esto es Cobro que se reparte solo: el barbero cobra con CoDi desde su lugar, el banco confirma el pago y el corte de caja se arma solo." |
| 0:15–0:40 | Texto en pantalla con el problema | "En una barbería se cobra en efectivo o con transferencias que se revisan por captura. Hay capturas falsas, la tarjeta cobra comisión y al final del día las cuentas con cada barbero se hacen a mano." |
| 0:40–1:00 | Inicio → elegir barbero → elegir servicio | "El barbero entra a su estación y elige el servicio. El precio lo pone el sistema, no se puede cambiar." |
| 1:00–1:20 | Pantalla de propina | "Le da el celular al cliente para la propina: montos fijos en servicios baratos, porcentaje en los caros, otra cantidad o sin propina." |
| 1:20–1:55 | QR → pagar con la app del banco → pantalla verde con sonido | "Pagar con QR. El cliente escanea con su banco… y en segundos suena y se pone verde. Esta confirmación viene del banco a través de pey, no del celular del cliente. Ya no hay capturas falsas." |
| 1:55–2:15 | "Mis ganancias de hoy" | "Cada barbero ve en vivo cuánto lleva: su comisión más sus propinas." |
| 2:15–2:40 | Corte de caja → botón de WhatsApp | "El dueño ve el corte del día: cuánto entró, cuánto se lleva cada barbero y cuánto queda para el negocio. Lo manda por WhatsApp con un botón." |
| 2:40–3:00 | Repo en GitHub y logo de pey | "Usa la API de pey para crear cobros por QR y al celular, y para confirmar cada pago. Cero comisión, pago al instante y sin contracargos. Esto es Cobro que se reparte solo." |

**Antes de grabar:** activa "No molestar", usa un pago real de $0.01 y no muestres tus datos bancarios ni tu API key.

## 5. Texto para el formulario

**Nombre:** Cobro que se reparte solo: CoDi para barberías, con el reparto de cada barbero automático

**Descripción:**

En barberías y salones pequeños, cobrar significa efectivo, capturas de transferencia falsas y cuentas a mano entre el dueño y cada barbero. Cobro que se reparte solo resuelve eso con CoDi.

Cada barbero cobra desde su celular: elige el servicio, el cliente elige la propina y paga con su app bancaria, escaneando un QR o con un cobro directo a su celular. Cuando pey confirma el pago, suena y la pantalla se pone verde con folio y hora: "Pago confirmado por el banco". Nadie revisa comprobantes. Cada barbero ve en vivo cuánto lleva ganado, y al final del día el corte de caja se arma solo: cuánto se cobró, cuánto se lleva cada barbero (su comisión más sus propinas) y cuánto queda para el negocio. El dueño lo manda por WhatsApp con un botón.

**Cómo usa pey:** crea cobros con `POST /codi/qr` y `POST /codi/pn`, y guarda barbero, servicio, precio y propina en la metadata. Confirma los pagos con `GET /transaction/api-key`, así que el "pagado" viene de pey y nunca del navegador. Recibe avisos en un webhook con la firma verificada (Standard Webhooks). El precio se calcula en el servidor para que no se pueda alterar.

**Cómo probarlo:** abre la app, elige un barbero, un servicio y una propina, y paga el QR con tu app bancaria. En modo demo se muestra el precio real pero se cobran $0.01. Después abre `/caja` para ver el corte del día.

**Componentes de terceros:** qrcode-generator (licencia MIT), para dibujar el QR.
