# Reglas de integración de pagos (internacional)

Cada regla dice qué hacer y cómo se verifica. Las secciones 1–5 valen para cualquier
proveedor; el resto baja a Stripe por ser el caso por defecto. Datos de Stripe vistos
el 2026-12-05: confirmar en <https://docs.stripe.com> antes de implementar.

## Índice

1. [Fuente de verdad](#1-fuente-de-verdad)
2. [Montos, moneda e impuestos](#2-montos-moneda-e-impuestos)
3. [Modelo de datos y estados](#3-modelo-de-datos-y-estados)
4. [Webhooks](#4-webhooks)
5. [Idempotencia](#5-idempotencia)
6. [Stripe: superficie de integración](#6-stripe-superficie-de-integración)
7. [Stripe: webhooks y eventos](#7-stripe-webhooks-y-eventos)
8. [Stripe: llaves, versiones y ambientes](#8-stripe-llaves-versiones-y-ambientes)
9. [Suscripciones](#9-suscripciones)
10. [3DS, fraude y disputas](#10-3ds-fraude-y-disputas)
11. [Reembolsos](#11-reembolsos)
12. [Connect](#12-connect)
13. [Firmas de otros proveedores](#13-firmas-de-otros-proveedores)
14. [Conciliación y evidencia](#14-conciliación-y-evidencia)
15. [Checklist de pruebas](#15-checklist-de-pruebas)

## 1. Fuente de verdad

- El pedido se cumple solo desde código de servidor que confirmó el pago con el
  proveedor. La página de éxito puede no cargarse, cargarse dos veces o visitarse a
  mano.
- El webhook es el mecanismo principal. La página de retorno puede *además*
  disparar la misma función de cumplimiento (releyendo la sesión por API) para que
  el usuario no espere; por eso el cumplimiento es idempotente por sesión o pago.
- Un barrido resuelve los pagos `pending` antiguos consultando al proveedor.
- Medios asíncronos (ACH, SEPA, transferencias): "checkout completado" no es
  "pagado". Estado pendiente visible, cumplir con el evento de pago, y manejar la
  reversión posterior.

Verificación: prueba que visita la URL de éxito sin pagar y comprueba que no hay
cumplimiento.

## 2. Montos, moneda e impuestos

- Precio, moneda, cupón y permiso de reembolso salen del servidor; el cliente envía
  ids.
- Enteros en la **unidad menor de la moneda**. No todas tienen dos decimales (JPY y
  CLP no tienen; algunas tienen tres): usar la tabla del proveedor, nunca
  `* 100` fijo ni floats. La moneda se guarda junto a cada monto.
- Multimoneda: decidir quién fija el precio por moneda (lista propia o conversión
  del proveedor) y guardar la moneda y el monto *presentados* al comprador y los
  *liquidados*.
- **Impuestos**: los calcula un motor (Stripe Tax, el MoR u otro) con la dirección
  del comprador; nunca tasas en el código. Guardar por pago el monto de impuesto,
  la jurisdicción y la evidencia de ubicación. Cada producto lleva su código de
  impuesto. B2B: capturar y validar identificador tributario y certificados de
  exención.
- Precio mostrado: con todo cargo obligatorio incluido desde la primera vez que se
  muestra (ver legal.md).
- Antes de cumplir, comparar monto, moneda y cuenta informados por el proveedor
  con el pedido.

## 3. Modelo de datos y estados

Tablas mínimas: `payments` (id del proveedor único, monto, moneda, estado, clave de
idempotencia única, ambiente), `payment_events` (id de evento único, cuerpo crudo,
recibido y procesado), `refunds`, y si hay suscripciones `subscriptions` (id del
proveedor, estado, período vigente, `cancel_at_period_end`) y `consents` (texto y
versión aceptados, fecha, IP, dispositivo).

```
pago:         pending → paid | failed | expired | canceled
              paid → partially_refunded | refunded | disputed
suscripción:  trialing → active → past_due → canceled | unpaid
              active → canceled
```

- Transición con `UPDATE ... WHERE status = <esperado>`; un evento tardío o
  duplicado no afecta filas y se ignora.
- El estado local de la suscripción es una copia: ante la duda, releer del
  proveedor. El acceso al producto se deriva de ese estado, no de una bandera
  aparte.
- Guardar el ambiente; un registro de sandbox no se acepta en producción.

## 4. Webhooks

1. Leer el **cuerpo crudo** y verificar la firma con el verificador del SDK
   oficial. En frameworks que parsean JSON por defecto, desactivarlo para esa ruta.
2. Mantener la tolerancia de tiempo (no ponerla en 0).
3. Insertar el evento (unicidad) **antes** de responder 2xx. Si ya existía **y está
   procesado**, 2xx sin reprocesar; si existe pero quedó sin procesar (falló el
   encolado o el proceso cayó), se reprocesa. Un barrido retoma los eventos
   persistidos y no procesados.
4. Procesar en cola o después de responder: releer el objeto por API cuando el
   orden importa, validar monto y moneda, aplicar la transición. Efectos no
   idempotentes después de la transición. Encolarlos como trabajo durable; no
   mantener una transacción de BD ni un bloqueo abiertos durante la llamada al
   proveedor.
5. No asumir orden: `subscription.updated` puede llegar antes que `created`.
6. No-2xx solo cuando se quiere el reintento (fallas transitorias). Un evento,
   precio o producto desconocido se registra y responde 2xx: un 500 repetido hace
   que el proveedor reintente por días y pueda desactivar el endpoint.
7. La ruta queda fuera de autenticación de sesión y CSRF, nunca de la verificación
   de firma. Si la plataforma exige su propio token en las funciones, excluir esta
   ruta o los webhooks nunca llegarán.
8. Un secreto de firma por endpoint y por ambiente.

Verificación: pruebas con firma inválida, marca de tiempo vieja y evento duplicado.

## 5. Idempotencia

- Unicidad en la BD, no "consultar y luego insertar".
- Una clave por operación lógica, generada una vez, persistida y reutilizada en
  reintentos; enviada al proveedor en creaciones y reembolsos.
- Reutilizar una clave con parámetros distintos es un error: la clave se deriva de
  la operación (por ejemplo `pedido + intento`, `suscripción + período`).
- Doble clic o recarga del checkout reutiliza la sesión vigente.

## 6. Stripe: superficie de integración

- Stripe recomienda la **API de Checkout Sessions** para la mayoría de los casos.
  Tres presentaciones con el mismo objeto: página alojada (por defecto), formulario
  embebido, o Payment Element dirigido por una Checkout Session.
- **Payment Intents** es la primitiva de bajo nivel: impuestos, descuentos,
  suscripciones y moneda quedan a cargo del proyecto. Usarla solo con un motivo
  concreto.
- Preferir medios de pago dinámicos (configurados en el panel) a listas fijas en el
  código.
- Customer Portal para que el cliente cambie tarjeta, plan o cancele; no se puede
  poner en un iframe y sus sesiones caducan rápido: generar la sesión al hacer
  clic.
- Cobros sin el cliente presente: guardar el medio de pago con consentimiento en un
  flujo autenticado y luego cobrar fuera de sesión; manejar el caso en que el banco
  pide autenticación.

## 7. Stripe: webhooks y eventos

- Header `Stripe-Signature: t=<unix>,v1=<hex>`. HMAC-SHA256 de
  `"{t}.{cuerpo_crudo}"` con el secreto del endpoint (`whsec_…`). Puede traer
  varios `v1`: válido si alguno coincide. Tolerancia por defecto del SDK: 5 min.
  Usar `constructEvent` o equivalente del SDK.
- Reintentos en producción hasta ~3 días. Al rotar el secreto, el anterior sigue
  válido unos días.
- Dos formatos de carga: *snapshot* (el evento clásico con el objeto) y *thin*
  (solo referencia; hay que releer). Requieren destinos separados; elegir uno.
- **Pago único**: `checkout.session.completed` (cumplir solo si
  `payment_status != 'unpaid'`), `checkout.session.async_payment_succeeded`,
  `checkout.session.async_payment_failed`.
- **Suscripciones**: `customer.subscription.created` / `.updated` / `.deleted`,
  `customer.subscription.trial_will_end` (3 días antes), `invoice.paid` (dar o
  extender acceso), `invoice.payment_failed`, `invoice.payment_action_required`.
  En suscripciones, releer la suscripción y usar su estado reemplaza la revisión de
  `payment_status` de la sesión. `trial_will_end` llega con 3 días: no alcanza por
  sí solo para el recordatorio de 7 días de las marcas de tarjeta.
- **Riesgo**: `charge.dispute.created`, `charge.refunded`,
  `radar.early_fraud_warning.created`.
- La forma de los objetos cambia entre versiones mayores de la API (por ejemplo,
  dónde vive el id de suscripción dentro de una factura): leer el campo según la
  versión fijada, no según un ejemplo antiguo.

## 8. Stripe: llaves, versiones y ambientes

- Prefijos: `pk_` publicable, `sk_` secreta, `rk_` restringida. **Usar llaves
  restringidas** con los permisos mínimos, una por servicio.
- La clave de idempotencia va en el header `Idempotency-Key`; Stripe guarda la
  respuesta al menos 24 h y la repite, incluidos errores 500.
- Versiones con fecha y nombre; dos versiones mayores al año con cambios
  incompatibles. **Fijar la versión** (la del SDK instalado o el header
  `Stripe-Version`), fijar también la del endpoint de webhooks y subirla a
  propósito, con pruebas.
- **Sandboxes** para desarrollo; las llaves siguen siendo `*_test_`. El servidor
  rechaza al arrancar una combinación de ambiente y llaves que no corresponde.
- Local: `stripe listen --forward-to localhost:<puerto>/<ruta>` entrega un secreto
  de firma local; `stripe trigger <evento>` genera eventos de prueba.
- No instalar SDK con `@latest` a ciegas: fijar versión en el lockfile.

## 9. Suscripciones

- El motor de renovaciones, prorrateo y cobranza es el del proveedor; el proyecto
  refleja estado y gestiona acceso.
- **Alta**: términos de renovación (precio, frecuencia, cómo cancelar) junto al
  botón y **antes** del formulario de tarjeta; consentimiento separado, sin casilla
  premarcada; fila en `consents`; correo de confirmación con los términos y el
  enlace de cancelación.
- **Prueba gratis**: correo al iniciar con duración, precio posterior y cómo
  cancelar; recordatorio con enlace de cancelación al menos 7 días antes del primer
  cobro (o `trial_will_end` si la prueba es más corta).
- **Cancelación**: en línea, autoservicio, en el mismo medio del alta, sin llamada
  ni chat obligatorios; una oferta de retención como máximo y con salida inmediata;
  confirmación por correo. Por defecto `cancel_at_period_end`.
- **Recordatorios programados**: renovación anual y cambio de precio (7–30 días
  antes, con instrucciones de cancelación).
- **Fallos de cobro**: reintentos del proveedor, aviso al cliente con enlace para
  actualizar la tarjeta, período de gracia definido y luego corte de acceso.
- **Cambio de plan**: prorrateo según el proveedor; mostrar el monto antes de
  confirmar.

## 10. 3DS, fraude y disputas

- La autenticación (3DS) la dispara el proveedor cuando la ley o el emisor la
  exige; el flujo debe soportar el estado "requiere acción" tanto en el checkout
  como en cobros fuera de sesión (correo al cliente para autenticar).
- No desactivar la autenticación para mejorar conversión.
- Vigilar la tasa de disputas y fraude con alerta muy por debajo de los umbrales de
  las marcas (ver legal.md).
- Ante una alerta temprana de fraude, evaluar reembolsar antes de que se convierta
  en disputa.
- Responder disputas con la evidencia de la sección 14; una disputa bloquea el
  reembolso de ese pago.
- Probar tarjetas robadas en masa (*card testing*) es el ataque típico a un
  checkout nuevo: límite de intentos por IP y sesión, y captcha en formularios
  públicos de pago.

## 11. Reembolsos

- Solo desde el servidor, con rol y pertenencia verificados.
- Monto > 0 y ≤ saldo reembolsable; un monto vacío nunca significa reembolso total.
- Fila en `refunds` con clave de idempotencia antes de llamar al proveedor.
- Las comisiones del proveedor normalmente no se devuelven; los impuestos sí deben
  revertirse (el motor de impuestos lo refleja si el reembolso se hace por su API).
- Medios asíncronos: el reembolso puede tardar o fallar; estado propio.
- Cancelar una suscripción no reembolsa; decidir y documentar la política.

## 12. Connect

- Elegir tipo de cargo según quién es el vendedor ante el comprador y quién asume
  disputas (providers.md). Cambiarlo después obliga a migrar.
- Alta de vendedores con el flujo alojado del proveedor: el proyecto no recoge
  documentos de identidad ni datos bancarios.
- Webhooks de cuentas conectadas llegan a un endpoint distinto, con su propio
  secreto.
- Antes de pagar a un vendedor: cuenta habilitada para cobros y abonos, saldo
  disponible y sin disputa abierta sobre esos fondos.
- OAuth o enlaces de alta con `state` aleatorio por solicitud, verificado al
  volver; nunca el id del tenant.

## 13. Firmas de otros proveedores

| Proveedor | Dónde | Qué se firma |
| --- | --- | --- |
| Paddle | `Paddle-Signature: ts=…;h1=…` | HMAC-SHA256 de `"{ts}:{cuerpo_crudo}"`; tolerancia por defecto muy corta |
| Adyen | dentro del cuerpo, `additionalData.hmacSignature` | HMAC-SHA256 base64 (clave hex) de campos del evento unidos por `:` |
| PayPal | `paypal-transmission-sig` + certificado | RSA-SHA256 de `transmissionId\|timeStamp\|webhookId\|crc32(cuerpo)`; o la API de verificación |
| Lemon Squeezy | `X-Signature` | HMAC-SHA256 hex del cuerpo crudo |

Usar el verificador del SDK de cada uno cuando exista.

## 14. Conciliación y evidencia

- Job diario contra el reporte de saldo o liquidaciones del proveedor: pagos sin
  pedido, pedidos pagados sin cumplir, reembolsos y disputas no registrados,
  diferencias de monto. Registrar comisiones y abonos para cuadrar con el banco.
- Evidencia por pago: consentimiento (texto, versión, fecha, IP, dispositivo),
  resultado de autorización (AVS, CVV, 3DS), registros de entrega o de uso,
  recibos y recordatorios enviados, cancelaciones y reembolsos. Conservar el IP y
  el id de dispositivo de compras anteriores: sirven para disputas por fraude.
- Plazos de retención en legal.md.

## 15. Checklist de pruebas

```
- [ ] Página de éxito sin pagar: sin cumplimiento
- [ ] Checkout abandonado o expirado: pedido no queda pagado
- [ ] Tarjeta rechazada y tarjeta que exige autenticación
- [ ] Webhook duplicado y concurrente: un solo efecto
- [ ] Firma inválida o marca de tiempo vieja: rechazado, sin efectos
- [ ] Eventos fuera de orden: el estado no retrocede
- [ ] Monto o precio alterado en el cliente: ignorado o rechazado
- [ ] Caída entre persistir el evento y procesarlo: se recupera
- [ ] Medio asíncrono: pendiente → pagado, y pendiente → fallido
- [ ] Reembolso total, parcial y parcial que excede el saldo
- [ ] Suscripción: alta, fin de prueba, renovación, cobro fallido y recuperación,
      cambio de plan, cancelación al fin del período
- [ ] Recordatorios de prueba y renovación se envían una sola vez
- [ ] Impuesto calculado para dos jurisdicciones distintas y revertido al reembolsar
- [ ] Disputa: acceso y registro actualizados
- [ ] Llaves de sandbox rechazadas en producción
```

Todo en sandbox, con tarjetas de prueba y eventos disparados con la CLI.
