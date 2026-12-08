# Reglas de integración de pagos

Cada regla dice qué hacer y cómo se verifica. Aplican a cualquier proveedor; las
particularidades están en las secciones por proveedor.

## Índice

1. [Fuente de verdad](#1-fuente-de-verdad)
2. [Montos y moneda](#2-montos-y-moneda)
3. [Modelo de datos y estados](#3-modelo-de-datos-y-estados)
4. [Webhooks](#4-webhooks)
5. [Idempotencia](#5-idempotencia)
6. [Transbank: retorno y commit](#transbank-retorno-y-commit)
7. [Firmas por proveedor](#firmas-por-proveedor)
8. [Reembolsos](#8-reembolsos)
9. [Recurrentes](#9-recurrentes)
10. [Datos de tarjeta y secretos](#10-datos-de-tarjeta-y-secretos)
11. [Conciliación y evidencia](#11-conciliación-y-evidencia)
12. [Checklist de pruebas](#12-checklist-de-pruebas)
13. [Anti-patrones vistos en ejemplos públicos](#13-anti-patrones-vistos-en-ejemplos-públicos)

## 1. Fuente de verdad

- El pedido se cumple (activar plan, despachar, emitir documento) **solo** desde código
  de servidor que confirmó el pago con el proveedor. La página de retorno puede no
  cargarse nunca, cargarse dos veces o ser visitada a mano con parámetros falsos.
- Tres mecanismos según proveedor: *commit* tras el retorno (Transbank), webhook
  verificado, y consulta de estado. Con webhook, la notificación es un disparador:
  tomar el id, **releer el pago por API** y usar el estado y monto de esa respuesta.
- Todo flujo tiene además un **barrido**: un job que consulta los pagos `pending`
  con más de N minutos y los resuelve (pagado, fallido o expirado). Cubre webhooks
  perdidos y usuarios que cierran la pestaña.
- Medios asíncronos (transferencia, efectivo, PAC): un checkout "terminado" puede
  seguir impago. Mostrar al comprador un estado **pendiente** distinto de éxito y
  error, y cumplir recién con el evento de pago.

Verificación: prueba que visita la URL de retorno sin pagar y comprueba que el pedido
sigue impago.

## 2. Montos y moneda

- Monto, moneda, precio y permiso de reembolso salen de registros del servidor. El
  cliente envía ids, no precios.
- **CLP es entero, sin decimales** (columna entera; nunca float, nunca `* 100`).
  Otras monedas, en su unidad menor. La moneda se guarda junto al monto.
- **UF**: guardar el precio en UF y, por cada cobro, el valor de la UF usado, su
  fecha y el monto final en pesos. Redondeo documentado en un solo lugar. Mostrar el
  monto en CLP antes de cobrar.
- Antes de cumplir, comparar monto, moneda y comercio informados por el proveedor
  con el pedido; si difieren, no cumplir y alertar.
- Los cobros electrónicos son por el monto exacto: el redondeo legal es solo para
  efectivo.

Verificación: prueba que altera el monto en el request del cliente y espera rechazo o
que se ignore.

## 3. Modelo de datos y estados

Mínimo (nombres orientativos):

| Tabla | Campos clave |
| --- | --- |
| `payments` | `id`, `order_id`, `provider`, `provider_payment_id` (único con `provider`), `amount`, `currency`, `status`, `idempotency_key` (única), `environment`, `authorization_code`, `payment_type`, `installments`, `card_last4`, timestamps |
| `payment_events` | `provider`, `provider_event_id` (único con `provider`), `payload` crudo, `signature_valid`, `received_at`, `processed_at` |
| `refunds` | `payment_id`, `amount`, `status`, `provider_refund_id`, `idempotency_key` (única), `reason`, `requested_by` |

Estados y transiciones permitidas:

```
pending → paid | failed | expired | canceled
paid    → partially_refunded | refunded | disputed
```

- La transición se hace con un `UPDATE ... WHERE status = <esperado>`; si no afecta
  filas, el evento era duplicado o tardío y se ignora. Un pago `paid` nunca vuelve a
  `pending` ni a `failed`.
- **Cobro confirmado por el proveedor cuya transición local no aplica** (el pago ya
  estaba `canceled` o `expired`): no se ignora en silencio. Queda marcado para
  revisión y alerta, porque hay dinero cobrado sin pedido pagado.
- `buy_order` / referencia externa única por intento de pago: un pedido puede tener
  varios intentos, pero como máximo uno `paid` (restricción en la BD).
- Guardar los ids del proveedor (pago, cliente, suscripción, inscripción) y el
  ambiente; un registro de integración no se acepta en producción ni al revés.

## 4. Webhooks

1. Leer el **cuerpo crudo** (antes de parsear JSON) y verificar la firma con el
   verificador del SDK oficial si existe; si no, HMAC propio con comparación en
   tiempo constante.
2. Rechazar firmas con marca de tiempo fuera de tolerancia (≈5 min) para evitar
   repeticiones.
3. Insertar el evento en `payment_events` (unicidad) **antes** de responder 2xx. Si
   ya existía **y está procesado**, responder 2xx sin reprocesar; si existe pero
   quedó sin procesar (falló el encolado o el proceso cayó), se reprocesa. Un
   barrido retoma los eventos persistidos y no procesados.
4. Procesar: releer el pago por API, validar monto y moneda, aplicar la transición.
   Efectos no idempotentes (correo, stock, documento tributario) van después de la
   transición exitosa. Se encolan como trabajo durable en la misma transacción
   que la transición (no un callback en memoria que se pierde si el proceso cae).
   No mantener una transacción de BD abierta durante la llamada al proveedor.
5. Responder dentro del plazo del proveedor (Klap ~10 s y reversa si no; TUU ~5 s;
   Mercado Pago ~22 s; Khipu ~30 s). Si el proceso es lento, persistir, responder y
   procesar en cola.
6. Devolver no-2xx solo cuando se quiere el reintento (fallas transitorias). Un
   evento desconocido o que no corresponde al proyecto se registra y responde 2xx.
7. La ruta del webhook queda fuera de la autenticación de sesión y de CSRF, pero no
   de la verificación de firma. El secreto de firma se trata como una llave de API.
8. Proveedor sin firma: la notificación no prueba nada; solo dispara la relectura.

Verificación: pruebas con firma inválida (401/400 y sin efectos), marca de tiempo
vieja, y el mismo evento dos veces (un solo efecto).

## 5. Idempotencia

- Unicidad en la BD, no "consultar y luego insertar".
- Una **clave por operación lógica** (crear cobro, reembolsar): se genera una vez, se
  persiste y se reutiliza en los reintentos; se envía al proveedor cuando lo
  soporta.
- Doble clic y recarga del checkout: el botón de pagar reutiliza el intento
  `pending` vigente o crea uno nuevo solo si el anterior terminó.
- Deduplicar eventos no evita efectos duplicados por eventos *distintos* sobre el
  mismo pago: la transición guardada de la sección 3 es la segunda barrera.

## Transbank: retorno y commit

Flujo Webpay Plus (REST, credenciales en headers `Tbk-Api-Key-Id` y
`Tbk-Api-Key-Secret`; usar el SDK oficial):

1. `create` con `buy_order`, `session_id`, `amount`, `return_url` → `token` + `url`.
2. Redirigir al usuario a `url` con `token_ws`. El token dura ~5 min; el formulario
   de pago expira a los ~4 min en producción.
3. El usuario vuelve a `return_url`. Leer los parámetros **por GET y POST**:

| Caso | Llega | Acción |
| --- | --- | --- |
| Flujo normal (aprobado o rechazado) | solo `token_ws` | hacer commit |
| Pago abortado por el usuario | `TBK_TOKEN`, `TBK_ID_SESION`, `TBK_ORDEN_COMPRA` | **no** hacer commit; marcar `canceled` |
| Timeout del formulario | `TBK_ID_SESION`, `TBK_ORDEN_COMPRA` | marcar `expired` |
| Error con "volver al sitio" | `token_ws` y los tres `TBK_*` | tratar como fallido; consultar estado |

4. `commit(token)`. Aprobado **solo** si `response_code == 0` **y**
   `status == "AUTHORIZED"`. Además comparar `amount` y `buy_order` con el pedido.
5. Commit es idempotente a nivel de negocio en el proyecto: si el pago ya está
   `paid`, la recarga del retorno muestra el resultado guardado sin volver a llamar.
6. No hay webhook: el barrido de la sección 1 cubre al usuario que pagó y cerró la
   pestaña antes de volver. **Nunca marcar pagado solo con `status(token)`**: el
   barrido intenta el commit y aprueba con el resultado del commit. Qué devuelve
   `status` y si Transbank reversa una transacción autorizada que nunca se confirmó
   está *sin verificar*: confirmarlo en la doc antes de diseñar el barrido. Hacer
   commit lo antes posible tras el retorno; el plazo máximo está *sin verificar*.
7. Guardar `authorization_code`, `payment_type_code`, `installments_number`,
   últimos 4 dígitos, `transaction_date`: se muestran en el comprobante y sirven de
   evidencia.

Oneclick Mall: `finish` de la inscripción debe llamarse dentro de ~60 s desde que
llega el token o la inscripción se pierde. `authorize` devuelve un resultado **por
cada comercio hijo**: revisar cada uno. Guardar `tbk_user` como secreto.

Reembolso: mismo endpoint para reversa y anulación; guardar el tipo devuelto
(`REVERSED` / `NULLIFIED`). Parcial no disponible en cuotas del comercio.

## Firmas por proveedor

Vistas el 2026-12-05; confirmar en la doc antes de implementar y preferir el
verificador del SDK.

| Proveedor | Header | Qué se firma |
| --- | --- | --- |
| Mercado Pago | `x-signature: ts=…,v1=…` | HMAC-SHA256 hex de `id:<data.id de la query>;request-id:<x-request-id>;ts:<ts>;` (no el cuerpo) |
| Fintoc | `Fintoc-Signature: t=…,v1=…` | HMAC-SHA256 hex de `t.cuerpo_crudo`; tolerancia 5 min |
| Khipu v3 | `x-khipu-signature: t=…,s=…` | HMAC-SHA256 base64 de `t.cuerpo_crudo` |
| VentiPay | `venti-signature: t=…,v1=…` | HMAC-SHA256 de `t.cuerpo` |
| Toku | `Toku-Signature: t=…,s=…` | HMAC-SHA256 de `t.<id del evento>` (no el cuerpo) |
| TUU | campo `x_signature` | HMAC-SHA256 de los `x_*` ordenados |
| dLocal Go | `Authorization: V2-HMAC-SHA256, Signature: …` | HMAC-SHA256 de `ApiKey + cuerpo` |
| ETpay | JWT HS256 | firmado con el token de la sesión |
| Shinkansen | `Shinkansen-JWS-Signature` | JWS separado (PS256) |
| Getnet | campo `signature` | SHA-256 de campos + secreto (no HMAC); se envía una vez |
| Klap | header `Apikey` | SHA-256 de ids + apikey (no HMAC) |
| **Flow, SumUp, MACH, Reveniu** | — | **sin firma criptográfica**: releer por API siempre |
| **Transbank** | — | no hay webhook: commit + barrido |

## 8. Reembolsos

- Solo desde el servidor, con permiso de rol y pertenencia del pago verificados.
- Validar: monto > 0 y ≤ saldo reembolsable (`amount` − reembolsos previos). Un
  monto vacío o cero se rechaza; nunca cae a reembolso total por defecto.
- Fila en `refunds` con clave de idempotencia **antes** de llamar al proveedor;
  estado final por respuesta o webhook.
- Conocer las restricciones del proveedor (saldo disponible, plazo, parcial o no) y
  mostrarlas al operador antes de intentar.
- Anular un pago pendiente ≠ reembolsar uno capturado. Cancelar una suscripción no
  reembolsa cobros pasados.
- Todo reembolso de una venta con documento tributario lleva nota de crédito (ver
  legal.md).

## 9. Recurrentes

- Guardar la evidencia del mandato: qué aceptó el usuario, versión del texto, fecha,
  IP, y el id de inscripción o mandato del proveedor.
- Cada cobro es un `payment` con su clave de idempotencia derivada de
  `suscripción + período`: un reintento del job no cobra dos veces el mismo mes.
- Fallos: calendario de reintentos acotado, aviso al usuario, y estado de la
  suscripción (`past_due` → `canceled`) explícito. Si el proveedor tiene motor de
  cobranza, usarlo en vez de reimplementarlo.
- Aviso previo al cobro con monto en CLP cuando el precio está en UF o cambió.
- Cancelación autoservicio, sin exigir deuda al día, efectiva para el período
  siguiente; al cancelar, eliminar la inscripción en el proveedor.
- PAC: el primer cargo puede demorar días hasta activar el mandato; diseñar el alta
  con ese desfase.

## 10. Datos de tarjeta y secretos

- Redirección o campos alojados por el proveedor. El servidor nunca recibe PAN ni
  CVV; nunca se loguean ni se guardan. Solo marca, últimos 4 y vencimiento si el
  proveedor los entrega.
- En la página que carga el script del proveedor: CSP estricta y sin scripts de
  terceros innecesarios (requisito para mantenerse en SAQ A).
- Llaves por ambiente y por servicio, con el mínimo privilegio; en el gestor de
  secretos, nunca en el repo, el bundle del cliente, logs o mensajes de error.
  Tokens en headers, no en la URL.
- El servidor comprueba al arrancar que las llaves corresponden al ambiente (no
  llaves de integración en producción ni al revés).
- OAuth de marketplaces: `state` aleatorio por solicitud, verificado en el callback;
  nunca el id del tenant. Tokens de vendedores cifrados en reposo.
- Plan de rotación escrito y probado.

## 11. Conciliación y evidencia

- Job diario: comparar pagos `paid` del día con el reporte o la API del proveedor.
  Reportar pagos del proveedor sin pedido, pedidos pagados sin cumplir, diferencias
  de monto y reembolsos no registrados.
- Registrar abonos (liquidaciones) y comisiones para cuadrar con el banco.
- Evidencia por pago para disputas: código de autorización, resultado de
  autenticación, fecha, IP, versión de términos aceptada, mandato, prueba de
  entrega y comunicaciones. Retención sugerida: 6 años (ver legal.md).
- Log de cada notificación recibida y cada solicitud de reembolso, con quién la
  pidió.

## 12. Checklist de pruebas

```
- [ ] Retorno sin pagar: el pedido sigue impago
- [ ] Usuario aborta en el proveedor: pedido canceled, puede reintentar
- [ ] Timeout del formulario: pedido expired
- [ ] Pago rechazado (tarjeta de prueba de rechazo): failed, mensaje claro
- [ ] Recarga de la página de retorno: no duplica efectos
- [ ] Usuario paga y cierra la pestaña: el barrido lo resuelve
- [ ] Webhook duplicado y concurrente: un solo efecto
- [ ] Webhook con firma inválida o marca de tiempo vieja: rechazado, sin efectos
- [ ] Eventos fuera de orden: el pago no retrocede
- [ ] Monto alterado en el cliente: ignorado o rechazado
- [ ] Caída entre persistir el evento y procesarlo: se recupera
- [ ] Reembolso total, parcial, y parcial que excede el saldo
- [ ] Medio asíncrono: estado pendiente visible y luego pagado
- [ ] Recurrente: reintento del job no cobra dos veces el período
- [ ] Llaves de integración rechazadas en producción
```

Todo en el ambiente de integración del proveedor, con sus tarjetas y simuladores.

## 13. Anti-patrones vistos en ejemplos públicos

Aparecen en skills y tutoriales de pagos; no copiarlos:

- Responder 2xx al webhook **antes** de persistir el evento (se pierde si el proceso
  cae).
- Deduplicar con un `Set` en memoria o con "consultar y luego marcar".
- Convertir montos con `Math.round(amount * 100)` desde floats.
- Comparar firmas con `===` o firmar `JSON.stringify(body)` en vez del cuerpo crudo.
- Usar el id del tenant como `state` de OAuth; guardar tokens en texto plano; CORS
  `*` en endpoints de pago.
- "Bóveda" propia de tarjetas o tokenizar el PAN desde código propio.
- Pedir al usuario que pegue una llave de producción en el chat o pasarla como
  argumento de un comando.
- No comparar monto y moneda pagados contra el pedido.
- SDK o flujos obsoletos (SOAP de Transbank, IPN) tomados de ejemplos antiguos:
  verificar la versión instalada y la doc vigente.
