# Catálogo de proveedores de pago en Chile

Datos vistos el **2026-12-05** en fuentes oficiales salvo donde dice *sin verificar*.
Comisiones sin IVA. Confirmar en la doc oficial antes de programar o cotizar.

## Índice

1. [Estructura del mercado](#estructura-del-mercado)
2. [Matriz de decisión](#matriz-de-decisión)
3. [Transbank](#transbank-webpay) · [Mercado Pago](#mercado-pago) · [Flow](#flow) ·
   [Khipu](#khipu) · [Fintoc](#fintoc)
4. [Otros adquirentes y PSP](#otros-adquirentes-y-psp)
5. [Recurrentes: PAT, PAC y suscripciones](#recurrentes-pat-pac-y-suscripciones)
6. [Transfronterizo y payouts](#transfronterizo-y-payouts)
7. [Efectivo, billeteras y BNPL](#efectivo-billeteras-y-bnpl)
8. [Sin verificar](#sin-verificar)

## Estructura del mercado

- **Modelo de cuatro partes.** Emisor y adquirente son roles separados; Transbank es
  un adquirente entre varios. Adquirentes (operadores) vistos: Transbank, Getnet
  (Santander), Klap, BCI Pagos, Compraquí (BancoEstado), Mercado Pago.
- **PSP / subadquirentes** (Flow, Payku, Reveniu, TUU, VentiPay, Toku): contratan con
  un adquirente y afilian comercios. Su comisión se suma al costo del adquirente y
  varios solo envuelven Webpay. A cambio: alta rápida, varios medios en una
  integración y, a veces, persona natural.
- **Tasas de intercambio** (Ley 21.365): topes vigentes desde 30-09-2024: débito
  0,50 %, crédito 1,14 %, prepago 0,94 %. La rebaja definitiva (0,35 / 0,80 / 0,80)
  está suspendida y en revisión. Es el piso del costo de tarjetas.
- **Transferencias "A2A" de hoy** (Khipu, Fintoc, ETpay) no son aún la iniciación de
  pagos regulada del Sistema de Finanzas Abiertas (Ley 21.521), cuya entrada en
  vigencia se movió a **julio de 2027** (CMF NCG 569). Funcionan, pero dependen de la
  conexión de cada proveedor con cada banco: revisar cobertura de bancos y límites
  de transferencia del pagador.
- **Stripe no abre cuentas a entidades chilenas** (Chile no está en su lista de
  países). Solo sirve con una sociedad extranjera.

## Matriz de decisión

| Caso | Tipo de proveedor | Candidatos |
| --- | --- | --- |
| Checkout con tarjeta, pago único | Adquirente directo (menor comisión) o PSP (alta rápida, más medios) | Transbank Webpay Plus, Getnet, Klap · Flow, Payku, Mercado Pago |
| Checkout barato por transferencia | Iniciador A2A | Khipu (0,69 %), Fintoc, ETpay |
| Suscripción SaaS | Tarjeta inscrita + motor de cobro; sumar PAC para retención | Oneclick Mall con cobro propio, Fintoc Subscriptions (tarjeta + PAC), Toku (PAT + PAC), Mercado Pago `preapproval`, Reveniu, Flow |
| Marketplace con reparto | Producto Mall o split del proveedor, confirmando que abona directo a cada vendedor (ver perímetro en legal.md) | Webpay / Oneclick Mall, Mercado Pago Split, Fintoc split, Flow |
| B2B de ticket alto | A2A o cuentas de recaudación (ojo con límites bancarios del pagador) | Fintoc, Khipu, ETpay, Toku |
| Presencial | Adquirente o mPOS | Transbank, Getnet, Klap, Compraquí, TUU, SumUp, Mercado Pago Point |
| Clientes extranjeros / cobro en USD | PSP transfronterizo o sociedad extranjera | dLocal, PayPal, Stripe (solo con entidad extranjera) |
| Pagar a terceros (payouts) | API de transferencias | Fintoc Business Accounts, Shinkansen, ETpay Payouts |

Criterios de desempate: ¿tiene webhook firmado? ¿reembolso parcial por API? ¿SDK
mantenido en el lenguaje del proyecto? ¿plazo de abono? ¿acepta persona natural?

## Transbank (Webpay)

- **Productos**: Webpay Plus (pago único), Webpay Plus Mall (varios comercios en una
  compra), Oneclick Mall (tarjeta inscrita; Oneclick solo existe como Mall), captura
  diferida, PatPass (PAT, solo crédito), Transacción Completa (formulario propio:
  fuera de la oferta pública y exige certificación PCI DSS anual; evitar). SOAP está
  obsoleto: solo REST. Onepay: estado *sin verificar*.
- **Medios**: crédito, débito Redcompra, prepago. Cuotas según tipo de pago (`VN`,
  `VC`, `SI`, `S2`, `NC`; `VD` débito, `VP` prepago).
- **Modelo**: redirección. El iframe no se recomienda. Sin datos de tarjeta en el
  comercio.
- **Confirmación (no hay webhook)**: crear transacción → redirigir con `token_ws` →
  el usuario vuelve a `return_url` → el servidor hace *commit* → aprobado **solo si
  `response_code == 0` y `status == "AUTHORIZED"`**. Parámetros del retorno y plazos
  en [integration.md](integration.md#transbank-retorno-y-commit).
- **Reembolsos**: un endpoint; responde `REVERSED` (reversa: dentro de ~3 h, monto
  total) o `NULLIFIED` (anulación: hasta 90 días). Parcial en débito y prepago y en
  crédito sin cuotas o cuotas del emisor; no en cuotas del comercio.
- **Sandbox**: host `webpay3gint.transbank.cl`; códigos de comercio de integración
  públicos (Webpay Plus `597055555532`, Oneclick Mall `597055555541`) y tarjetas de
  prueba en la doc ("Cómo empezar" → ambientes). Paso a producción: formulario de
  validación con evidencias y una compra real de bajo monto.
- **SDK oficiales** (GitHub `TransbankDevelopers`, mantenidos): Node `transbank-sdk`,
  Python `transbank-sdk`, PHP `transbank/transbank-sdk`, Java, .NET `TransbankSDK`,
  Ruby.
- **Comisión publicada** (comercios nuevos desde 2026-09): crédito 2,29 %, débito y
  prepago 1,49 %, con mínimos en UF. Abono 24–72 h.
- Docs: <https://www.transbankdevelopers.cl> · Estado:
  <https://status.transbankdevelopers.cl> · Tarifas: <https://publico.transbank.cl/tarifas>

## Mercado Pago

- **Productos**: Checkout Pro (redirección), Checkout API con MercadoPago.js y Bricks
  (campos tokenizados), Suscripciones (`preapproval`), Split de pagos (marketplace
  por OAuth). Lista exacta de medios en Chile: consultar `GET /v1/payment_methods`.
- **Confirmación**: webhook firmado + relectura del recurso por API. Responder 2xx
  dentro de ~22 s; reintenta.
- **Reembolsos**: total o parcial hasta 180 días; requiere saldo disponible.
  Cancelar aplica solo a pagos pendientes.
- **Sandbox**: usuarios y credenciales de prueba en "Tus integraciones"; el nombre
  del titular de la tarjeta de prueba define el resultado (`APRO`, `FUND`, …).
- **SDK**: `mercadopago` (Node, Python, PHP), `@mercadopago/sdk-js` en el navegador.
- **Comisiones**: *sin verificar* (página no legible sin navegador).
- Docs: <https://www.mercadopago.cl/developers>

## Flow

- **Medios**: tarjetas vía Webpay, Apple Pay / Google Pay, transferencias (Khipu,
  ETpay), MACH, Servipag (efectivo), cuotas sin tarjeta, registro de tarjeta y
  suscripciones, cobros en CLP o UF.
- **Modelo**: redirección. Cada request va firmado con el parámetro `s`
  (HMAC-SHA256 de los parámetros ordenados).
- **Confirmación**: Flow hace POST de `token` a `urlConfirmation` **sin firma**; el
  comercio debe llamar `payment/getStatus` (1 pendiente, 2 pagado, 3 rechazado,
  4 anulado).
- **Reembolsos**: `refund/create` con callback; tiene costo fijo por reembolso.
- **Sandbox**: `https://sandbox.flow.cl/api` con simuladores de medios.
- **SDK**: solo cliente PHP y colecciones Postman; hay OpenAPI
  (<https://developers.flow.cl/es-openApiFlow.yaml>) para generar cliente.
- **Comisión publicada**: 2,89 % (abono al 3.er día hábil) o 3,19 % (día hábil
  siguiente); recargo por cuotas sin interés. <https://web.flow.cl/tarifas/>

## Khipu

- **Medios**: solo transferencia bancaria: simplificada (automática) y normal
  (manual). Pagos automáticos (PAC) por activación comercial.
- **Confirmación**: API v3 (`x-api-key`). La URL de retorno **no** prueba el pago;
  el webhook a `notify_url` llega firmado al conciliar. `GET /v3/payments/{id}` para
  releer. La guía rápida aún muestra el esquema de autenticación antiguo: seguir la
  especificación v3.
- **Reembolsos**: anulación total antes de la liquidación; reembolsos (también
  parciales) desde una billetera de reembolsos. Plazos *sin verificar*.
- **Sandbox**: cuenta de cobro en modo desarrollo + DemoBank.
- **SDK**: generar cliente desde el OpenAPI v3 (los clientes antiguos están
  abandonados).
- **Comisión publicada**: 0,69 % o fijo en UF por transacción; abono al día hábil
  siguiente. Docs: <https://docs.khipu.com>

## Fintoc

- **Medios**: transferencia (iniciación de pago), tarjetas con 3DS, Apple Pay, BNPL,
  transferencia manual. Suscripciones por **PAC o tarjeta** (no por transferencia).
  Split payments y cuentas para payouts.
- **Modelo**: Checkout Session alojada (redirección o widget) o campos alojados
  para tarjeta.
- **Confirmación**: webhooks firmados (`checkout_session.finished`,
  `payment_intent.succeeded` / `failed`, `invoice.payment_succeeded`). El primer
  cargo PAC se agenda ~2 días hábiles después si el mandato no está activo.
- **Reembolsos**: total o parcial en transferencias y tarjetas; se financian con
  ventas no liquidadas del mismo medio.
- **Sandbox**: llaves de modo test, RUT y tarjetas de prueba en la doc.
- **SDK**: `fintoc-node`, `fintoc-python` (activos), Ruby, JS y React Native.
- **Alta**: la cuenta de abono debe ser de la empresa contratante (mismo RUT); no
  cuentas personales. **Comisiones no publicadas.**
- Docs: <https://docs.fintoc.com> · Estado: <https://status.fintoc.com>

## Otros adquirentes y PSP

| Proveedor | Medios y modelo | Confirmación | Notas |
| --- | --- | --- | --- |
| **Getnet** (Santander) | Tarjetas con 3DS, token (Getnet Click), PAT. Web Checkout alojado (base Placetopay). | Notificación con firma SHA-256 de campos + secreto; se envía una vez: consultar estado como respaldo. | Acepta persona natural con giro. Abono diario a cuenta Santander. <https://www.getnet.cl/developers> |
| **Klap** (ex Multicaja) | Tarjetas, Apple/Google Pay, efectivo, transferencia, recurrente. Checkout embebido. | `webhook_confirm` debe responder 2xx en ~10 s **o Klap reversa el pago**. | Comisión *sin verificar*. |
| **Kushki** | Tarjetas, transferencia, efectivo, suscripciones. | Esquema de firma *sin verificar*. | Comisión no publicada. <https://status.kushkipagos.com> |
| **Payku** | Webpay, transferencias, efectivo, MACH, Apple/Google Pay, suscripciones. Redirección. | Notificación + consulta `GET /api/transaction/{id}`. | Tarjetas 2,79–2,99 %; transferencias 1,79–1,99 %. Sin SDK. <https://docs.payku.com> |
| **BCI Pagos** | Mastercard Gateway: botón alojado, embebido o directo. | Según doc de Mastercard Gateway. | Venta consultiva. |
| **MACH** | QR / deeplink aprobado en la app; inscripciones recurrentes. | Webhook **sin firma**: releer el pago. | Solo empresas. <https://docs.business-api.soymach.com> |
| **TUU / Haulmer** | Tarjetas, CLP. Intento de pago alojado. | Callback con `x_signature` (HMAC-SHA256); responder en ~5 s. | Fuerte en presencial. <https://developers.tuu.cl> |
| **SumUp** | Tarjetas, Apple/Google Pay. Checkout alojado o widget. | Webhook **sin firma**: verificar por API. | Acepta persona natural. <https://developer.sumup.com> |
| **Compraquí** (BancoEstado) | Web, link y QR. | Sin API pública encontrada. | 2,3 %. |

## Recurrentes: PAT, PAC y suscripciones

- **PAT** = cargo automático a tarjeta de crédito; **PAC** = cargo automático a
  cuenta bancaria (mandato). PAC falla menos por tarjetas vencidas, pero el mandato
  tarda en activarse.
- **Oneclick Mall** (Transbank): inscripción de tarjeta (crédito, débito, prepago) y
  cobros iniciados por el comercio. El motor de cobro, reintentos y avisos son
  responsabilidad del proyecto.
- **Toku**: orquesta Webpay, Oneclick, PatPass, PAC, transferencias y Servipag con
  portal de pago y cobranza. Webhook firmado. Venta consultiva.
  <https://docs.trytoku.com>
- **Reveniu**: suscripciones sobre Transbank; comisión propia sobre la del
  procesador; webhooks no firmados (secreto propio devuelto en un header); sin
  endpoint de reembolso.
- **VentiPay**: tarjetas, transferencia, BNPL, suscripciones en CLP o UF; webhook
  firmado; SDK `@ventipay/ventipay`.
- **Mercado Pago `preapproval`**, **Fintoc Subscriptions**, **Flow** y **Payku**
  también cubren el caso.
- La revocación del mandato y la cancelación tienen reglas legales: ver legal.md.

## Transfronterizo y payouts

- **dLocal Go**: acepta empresas y personas chilenas; liquida en la moneda del país
  del comercio (no entrega USD a un comercio chileno); retiene fondos de tarjeta
  unos días. **dLocal** (enterprise) permite cobrar en USD; venta consultiva.
- **PayPal**: retiro a cuentas chilenas en CLP reportado por terceros; comisiones y
  condiciones *sin verificar* en fuente oficial.
- **Shinkansen**: payouts y avisos de abono, no checkout; mensajes con firma JWS.
- **ETpay**: transferencias; resultado como JWT firmado; requiere contrato y
  certificación; tiene mínimo mensual.

## Efectivo, billeteras y BNPL

- **Servipag, Sencillito, Unired**: sin API pública de comercio; se accede por
  agregador (Flow, Toku o dLocal para Servipag).
- **Apple Pay / Google Pay**: documentado en Flow, Payku, Klap, BCI Pagos y SumUp;
  Fintoc solo Apple Pay. En Webpay y Getnet: *sin verificar*.
- **BNPL**: Banca.me (también vía Fintoc), VentiPay, Cleo, cuotas sin tarjeta de
  Flow.

## Sin verificar

No afirmar sin revisar la fuente oficial:

- Transbank: plazo máximo para hacer commit, estado de Onepay, billeteras en Webpay,
  requisitos para persona natural.
- Mercado Pago: comisiones, medios exactos en Chile y requisitos de paso a
  producción.
- Flow: plazo de respuesta del callback. Khipu: plazos de reembolso y reintentos.
- Fintoc, Toku, VentiPay, Kushki, Klap, Shinkansen, dLocal: comisiones.
- Getnet: que su manual coincida con el esquema Placetopay; valores de MDR.
- PayPal en Chile: todo lo que no venga de su sitio oficial.
- Umbrales de registro de PSP y registro de operadores de la CMF.
