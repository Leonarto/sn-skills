# Disputas, contracargos y Compelling Evidence 3.0

Qué guardar en cada compra para poder defenderla, y cómo responder una disputa de
tarjeta, con detalle de Stripe. Datos vistos el **2026-12-11** en las Reglas de
Visa (edición del 2026-10-24), la documentación y la especificación OpenAPI de
Stripe (versión `2026-09-30`), y páginas de Mastercard y Verifi. Construido sobre
las skills públicas auditadas que lista
`chilean-payments/references/sources.md`.

## Índice

1. [Cómo funciona](#1-cómo-funciona)
2. [Instrumentar la aplicación](#2-instrumentar-la-aplicación)
3. [Compelling Evidence 3.0 de Visa](#3-compelling-evidence-30-de-visa)
4. [Mastercard: First-Party Trust](#4-mastercard-first-party-trust)
5. [Modelo de datos](#5-modelo-de-datos)
6. [Flujo de respuesta en Stripe](#6-flujo-de-respuesta-en-stripe)
7. [Evidencia según el motivo](#7-evidencia-según-el-motivo)
8. [Defender o aceptar](#8-defender-o-aceptar)
9. [Antes de la disputa](#9-antes-de-la-disputa)
10. [Privacidad y retención](#10-privacidad-y-retención)
11. [Sin verificar](#11-sin-verificar)

## 1. Cómo funciona

- El titular reclama a su banco, normalmente hasta 120 días después del pago. El
  emisor abre la disputa por la marca; el dinero y una comisión salen de la cuenta
  del comercio de inmediato.
- El comercio responde **una sola vez**, dentro del plazo de esa disputa (Stripe
  indica entre 7 y 21 días según la marca; usar siempre
  `evidence_details.due_by`). Sin respuesta a tiempo se pierde.
- Decide el emisor, en 60 a 75 días. El ciclo completo toma dos o tres meses.
- Cada disputa y cada reporte de fraude cuentan para el programa de monitoreo de
  la marca (legal.md), se gane o se pierda.

Consecuencia: la evidencia se captura al comprar y al usar el producto, no cuando
llega la disputa. Los registros del servidor de alojamiento duran horas o días.

## 2. Instrumentar la aplicación

Revisar el proyecto fila por fila (existe, parcial, falta) y mostrar la tabla
antes de escribir código:

| Área | Qué debe existir |
| --- | --- |
| **Compra** | Por pago: id de cuenta, correo, IP pública, id o huella de dispositivo, dirección de envío completa, descripción detallada de lo comprado, fecha en UTC |
| **Consentimiento** | Aceptación de términos y de política de reembolso exigida en el checkout; versión de la política, fecha, IP y `user-agent` guardados con el pedido |
| **Inicios de sesión** | Cada inicio exitoso con método, IP, `user-agent` y fecha. Con sesiones JWT no hay historial salvo que se agregue |
| **Uso** | Primera y última vista de cada contenido, descargas y acciones clave como eventos propios, con IP y dispositivo |
| **Entrega física** | Transportista, seguimiento, fecha de entrega, firma |
| **Correos** | Id del mensaje en el proveedor de correo por cada envío (recibo, avisos de renovación) |
| **Cancelación y reembolso** | Solicitudes con fecha y respuesta |
| **Alerta** | El webhook de disputa avisa a una persona con un resumen de solo lectura |
| **Exportación** | Vista interna por comprador con su línea de tiempo, exportable |

Reglas:

- **Los registros de uso son de mejor esfuerzo**: si falla la escritura de un
  evento de acceso, se registra el error y el inicio de sesión, el checkout o el
  envío de correo continúan. La fila de evidencia del pago, en cambio, se escribe
  junto con el pedido.
- **Vista, completado y descarga son eventos distintos.**
- **Las tablas nuevas solo sirven desde su despliegue.** No hay cómo rellenar
  disputas pasadas; decirlo al entregar.
- **Los mismos datos se envían al proveedor en cada cobro.** Stripe pide que toda
  transacción lleve IP, correo del cliente, descripción del producto y, si se
  puede, dirección de envío: con eso responde consultas del emisor y prellena la
  evidencia. Confirmar en su documentación vigente por qué campos viajan.
- **Las políticas publicadas no se tocan** para ganar una disputa. Si dos páginas
  prometen plazos de reembolso distintos, se informa y decide el dueño.

Formatos que exige Visa para que un dato cuente:

| Dato | Requisito |
| --- | --- |
| IP | La IP pública del titular, en texto claro, sin *hash*. Detrás de un proxy o CDN, tomar la del cliente y no la del proxy |
| Id de dispositivo | Al menos 15 caracteres, en texto claro, sin *hash* |
| Huella de dispositivo | Derivada de al menos dos propiedades de software o hardware, al menos 20 caracteres; puede ir con *hash* |
| Dirección de entrega | Completa: calle, ciudad, estado o provincia, código postal y país |
| Id de cuenta | El identificador con que el usuario inicia sesión, reconocible por él |
| Descripción | Detallada, de lo comprado en cada transacción |

## 3. Compelling Evidence 3.0 de Visa

Regla de Visa para disputas por fraude con tarjeta no presente (condición
**10.4**). Si el comercio demuestra que el mismo titular ya le compró antes sin
reclamar, la responsabilidad vuelve al emisor.

**Requisitos** (Reglas de Visa, tablas 11-29 y 11-32):

1. La disputa es Visa 10.4.
2. Hay **dos transacciones anteriores** con la misma tarjeta o credencial, que el
   emisor no reportó como fraude, procesadas **más de 120 y no más de 365 días**
   antes de la fecha de la disputa (no de la fecha del cobro disputado).
3. Coinciden entre la transacción disputada y las anteriores **la IP o el
   dispositivo** (id o huella) **y al menos un dato más** de esta lista: id de
   cuenta, dirección de entrega completa, id o huella de dispositivo, IP. El
   correo no está en la lista de Visa; Stripe lo acepta como dato secundario.
4. Id de dispositivo y huella cuentan como el mismo dato: no forman un par válido.
5. Se entrega la descripción detallada de lo comprado en las tres transacciones.
6. El adquirente solo puede presentar transacciones que él mismo procesó.

Límites que hay que decirle al usuario:

- **Un cliente nuevo no califica.** Sin dos compras de más de 120 días no hay
  CE3.0, por buena que sea la evidencia.
- **Solo un intento**, y no garantiza ganar: el emisor puede rechazarla con prueba
  en contra, y un reporte de fraude tardío sobre las compras anteriores las
  descalifica.
- **No aplica a otros motivos** ni, por sí sola, a otras marcas.
- **Renovaciones de suscripción**: un cobro sin el cliente presente no tiene IP ni
  dispositivo de compra propios. Qué dato aceptan Visa y Stripe en ese caso (el
  del alta, el de la última sesión) no está confirmado: no poner la IP de un
  inicio de sesión en `customer_purchase_ip` sin confirmarlo en la documentación
  vigente. Guardar IP y dispositivo del alta, de cada cambio de plan o de medio de
  pago y de cada sesión, y dejar que el estado de elegibilidad de Stripe diga si
  alcanza.

**Dos momentos de uso:**

| Momento | Cómo | Efecto |
| --- | --- | --- |
| Antes de la disputa | El emisor consulta los datos por Order Insight de Verifi. Requiere tener activada la prevención de disputas del proveedor y enviar los datos en cada cobro | La disputa se bloquea: no hay comisión ni cuenta en la tasa de disputas |
| Después de la disputa | Evidencia enviada por el adquirente en la respuesta | Si califica, la responsabilidad pasa al emisor |

Stripe describe el caso previo así: dos transacciones anteriores con descripción
completa, IP coincidente y al menos un correo o dirección de entrega coincidente.

**En la API de Stripe:**

- Elegibilidad: `enhanced_eligibility_types` contiene `visa_compelling_evidence_3`
  y `payment_method_details.card.network_reason_code` es `10.4`. Califica solo
  si el `status` descrito abajo es `qualified`; se consulta, no se supone.
- Evidencia en `evidence.enhanced_evidence.visa_compelling_evidence_3`:
  - `disputed_transaction`: `customer_account_id`, `customer_device_fingerprint`,
    `customer_device_id`, `customer_email_address`, `customer_purchase_ip`,
    `product_description`, `merchandise_or_services` (`merchandise` o `services`)
    y `shipping_address` con todos sus campos.
  - `prior_undisputed_transactions`: exactamente dos, con los mismos campos más
    `charge` y sin `merchandise_or_services`.
- Estado en `evidence_details.enhanced_eligibility.visa_compelling_evidence_3`:
  `status` es `qualified`, `requires_action` o `not_qualified`, y
  `required_actions` dice qué falta (`missing_customer_identifiers`,
  `missing_prior_undisputed_transactions`, entre otros).
- Stripe intenta prellenar la disputada y las anteriores, exige que las anteriores
  estén pagadas, sin disputa, procesadas por Stripe y que no sean cobros de
  validación, y acepta el correo como dato secundario.
- Llenar también la evidencia normal: si CE3.0 no califica, se envía esa.
- Prueba: `pm_card_createCe3EligibleDispute`.

Regla para el agente: solo se declaran transacciones anteriores que existen en la
base de datos con sus datos capturados en su momento. No se completan campos con
valores supuestos.

## 4. Mastercard: First-Party Trust

Programa equivalente de Mastercard, global desde 2024 (Europa en 2027). Pide un
dato de cada grupo:

- **Dispositivo**: IP, id de dispositivo o huella.
- **Entrega**: dirección de envío, correo o teléfono.
- **Tercero**: id de cuenta, teléfono, ubicación o nombre del dispositivo,
  dirección de facturación, o un dato no usado de los dos primeros grupos.

Los datos de la sección 2 lo cubren. Stripe no expone un campo propio para este
programa: se envía por la evidencia general.

## 5. Modelo de datos

```
payment_evidence        -- una fila por pago, escrita con el pedido, sin updates
  payment_id (único), provider_charge_id, card_fingerprint
  customer_id, email
  ip, device_id, device_fingerprint, user_agent, captured_at
  shipping_address (campos separados)
  product_description, merchandise_or_services
  terms_version, refund_policy_version, accepted_at

auth_events             -- inicio de sesión exitoso
access_events           -- vista, descarga, acción clave (tipo, recurso, ip, dispositivo)
sent_emails             -- destinatario, asunto, id del mensaje en el proveedor

disputes
  provider_dispute_id (único), payment_id, amount, currency
  reason, network_reason_code, case_type
  status, due_by, ce3_status
  decision: pending | defend | accept, decided_by
  submitted_at, outcome_at
```

Índice por (`card_fingerprint`, `captured_at`) y por `customer_id`: la consulta de
CE3.0 es "pagos de esta tarjeta, pagados y sin disputa ni reembolso por fraude,
de entre 120 y 365 días, que compartan IP o dispositivo y otro dato".

## 6. Flujo de respuesta en Stripe

Eventos: `charge.dispute.created`, `.updated`, `.closed`,
`.funds_withdrawn`, `.funds_reinstated`, y `radar.early_fraud_warning.created`.

1. **`charge.dispute.created`**: guardar el caso (idempotente por id), mover el
   pago a `disputed`, y avisar a soporte con id, monto, motivo, `due_by`, estado de
   CE3.0 y la línea de tiempo del comprador. Si el aviso falla, responder distinto
   de 2xx para que se reintente. La disputa no trae la factura ni la suscripción:
   resolverlas por el cobro.
2. **Contener**: proponer pausar los cobros futuros de esa tarjeta y qué hacer
   con el acceso. Decide la persona.
3. **Decidir** defender o aceptar (sección 8). Una persona decide.
4. **Preparar** la evidencia según `reason` (sección 7) y, si aplica, CE3.0.
5. **Enviar una vez.** El agente arma el borrador y no lo envía sin confirmación.
6. **`charge.dispute.closed`**: registrar `won` o `lost` y restaurar o no el acceso
   con un mapa exhaustivo de estados, de modo que un estado nuevo del SDK no
   compile hasta decidir qué hacer con él.

Reglas de la API que cambian el diseño:

- **`submit: false` no es un borrador inocuo.** Deja la evidencia preparada y
  Stripe la envía sola justo antes del plazo, con la comisión por responder.
  Guardar el borrador en la base propia hasta que la persona decida.
- **Solo un envío**: después no se edita ni se agregan archivos.
- **Límites**: 150.000 caracteres entre todos los campos de texto, 4,5 MB entre
  todos los archivos, un archivo por tipo de evidencia, 19 páginas en Mastercard.
  Los emisores no abren enlaces, audio ni video.
- **Reembolso**: no se puede reembolsar un cobro con disputa abierta. Si el
  cliente tiene razón, se acepta la disputa (irreversible); pedirle que la retire
  no evita que cuente. Si ya hubo un reembolso parcial, se incluye como evidencia.
- **Consultas** (`warning_needs_response`): todavía no son contracargo y se pueden
  resolver con un reembolso total.
- **Disputas de cumplimiento** (`reason: noncompliant`): responder exige aceptar un
  cargo de la marca de USD 500, que Stripe devuelve si se gana. Nunca aceptarlo
  sin la persona.
- **Smart Disputes** (mecanismo aparte del anterior): Stripe puede enviar sola una respuesta prellenada antes del
  plazo y cobra solo si gana. Revisar `intended_submission_method` y si el
  proyecto quiere eso activado.

## 7. Evidencia según el motivo

Campos de `evidence` que Stripe recomienda por valor de `reason`. Todos admiten
además `customer_communication` y `uncategorized_text`.

| `reason` | Qué hay que demostrar | Campos |
| --- | --- | --- |
| `fraudulent`, `unrecognized` | Que pagó el titular o alguien autorizado: autenticación 3DS o CE3.0 | Físico: `shipping_*`, `customer_signature`. Digital: `customer_purchase_ip`, `customer_name`, `customer_email_address`, `access_activity_log` |
| `product_not_received` | Que se entregó o que el plazo no ha vencido | `shipping_address`, `shipping_carrier`, `shipping_date`, `shipping_tracking_number`, `shipping_documentation`; digital: `access_activity_log` |
| `product_unacceptable` | Que se describió bien y no llegó dañado | `product_description`, `refund_policy`, `refund_policy_disclosure` |
| `subscription_canceled` | Que seguía activa y el cliente conocía el procedimiento de cancelación y no lo usó | `cancellation_policy`, `cancellation_policy_disclosure`, `cancellation_rebuttal`, uso posterior |
| `credit_not_processed` | Que el reembolso ya se hizo o no correspondía | `refund_policy`, `refund_policy_disclosure`, `refund_refusal_explanation` |
| `duplicate` | Que eran dos compras distintas | `duplicate_charge_id`, `duplicate_charge_explanation`, `duplicate_charge_documentation` |
| `general` | Motivo sin categoría | Contactar al cliente para saber qué reclama |

- En fraude Visa, Stripe advierte que sin *compelling evidence* la probabilidad de
  revertir es muy baja. Las disputas Visa 10.5 no se pueden responder.
- `customer_purchase_ip` lleva la IP de la solicitud que originó ese cobro. En una
  renovación sin el cliente presente no la hay: el campo queda vacío y la IP del
  alta y de las sesiones va, con sus fechas, en `access_activity_log`.
- `access_activity_log` se arma con columnas fecha, tipo y detalle, desde
  `auth_events` y `access_events`.
- Cada afirmación del texto apunta a un adjunto, con fechas. Se argumentan hechos,
  no lo injusto del reclamo, y no se describe evidencia que no se tiene.

## 8. Defender o aceptar

En EE. UU. Stripe cobra USD 15 por disputa recibida, que no devuelve, y USD 15 más
por responderla, que devuelve solo si se gana (montos distintos en otras monedas).

- **Aceptar** cuando el reclamo es cierto, cuando falta la evidencia que ese motivo
  exige, o cuando el monto no justifica el costo de responder.
- **Defender** cuando la evidencia del motivo está completa.
- **Fraude Visa sin CE3.0 calificada ni 3DS**: lo esperable es perder. Defender
  solo si el registro de uso es contundente y el monto supera con holgura la
  comisión; si no, aceptar.
- Aceptar no la saca de la tasa de disputas: lo único que evita que cuente es
  resolverla antes (sección 9).
- Tras perder existe una segunda instancia (prearbitraje, 20 días) y un arbitraje
  cuyos costos pueden pasar de USD 600: solo con decisión del dueño.
- Tras cada caso, anotar la causa: nombre del cargo irreconocible, cancelación
  difícil, entrega sin registro, o abuso reiterado de un mismo cliente.

## 9. Antes de la disputa

| Herramienta | Marca | Qué hace |
| --- | --- | --- |
| **Order Insight** (Verifi) | Visa | El emisor consulta el detalle de la compra mientras atiende al titular. Sirve para cualquier motivo y, con datos CE3.0, bloquea la disputa |
| **Rapid Dispute Resolution** (Verifi) | Visa | Reglas del comercio que reembolsan automáticamente (por ejemplo, bajo cierto monto). No cuenta en la tasa de disputas ni paga comisión de disputa; tiene costo por caso |
| **Consumer Clarity** (Ethoca) | Mastercard | Equivalente a Order Insight |
| **Ethoca Alerts** | Mastercard | Resolución automática por reglas antes del contracargo |
| **Alerta temprana de fraude** | Visa, Mastercard | `radar.early_fraud_warning.created`. Cerca de 40 % termina en disputa si no se reembolsa; Stripe sugiere reembolsar cuando el monto no supera la comisión de disputa. Reembolsar no borra el reporte de fraude |

En Stripe todo esto se activa en la prevención de disputas de la cuenta. Además:
3DS donde el riesgo lo pide, nombre del cargo reconocible, recibo por correo,
cancelación y reembolso fáciles de encontrar, y aviso antes de cada renovación.

## 10. Privacidad y retención

- **UE y Reino Unido**: IP, dispositivo e historial de uso son datos personales.
  La base habitual es el interés legítimo de prevenir fraude (GDPR art. 6.1.f y
  considerando 47), con su evaluación escrita y mención en el aviso de privacidad.
- **EE. UU.**: declararlo en el aviso de privacidad. Las leyes estatales suelen
  exceptuar el uso para seguridad y prevención de fraude de los derechos de
  exclusión y borrado; confirmar por estado.
- **Minimizar**: nunca número de tarjeta ni CVV; la huella de tarjeta del proveedor
  basta para agrupar compras.
- **Retención**: cubrir al menos el plazo de disputa más la ventana de 365 días de
  CE3.0; legal.md fija 18 meses como mínimo para evidencia de disputas.
- **Acceso**: la vista de evidencia es solo para personal autorizado y no entra en
  la analítica de marketing.

## 11. Sin verificar

- Qué IP y dispositivo valen como dato de compra en una renovación de suscripción
  sin el cliente presente.
- Si un identificador aleatorio propio guardado en una cookie cuenta como "id de
  dispositivo" para Visa. Las reglas dan formato, no definición operativa.
- Por qué campos exactos viajan IP y dispositivo a Stripe en cada cobro, y si
  Stripe ya adoptó el texto de octubre de 2026 que admite compras anteriores en
  otros comercios.
- Si guardar un identificador en el dispositivo para prevenir fraude requiere
  consentimiento de cookies en la UE.
- Cantidad de transacciones, antigüedad y código de motivo de First-Party Trust
  (el manual de contracargos de Mastercard no se pudo leer).
- Plazos de respuesta por marca; el costo de Smart Disputes y de la calificación
  automática de CE3.0 por Visa Secure.
- Si un caso resuelto por RDR o Ethoca deja igual un reporte de fraude que cuente
  en el monitoreo.
- Equivalentes en Adyen, PayPal y los merchant of record: con estos últimos las
  disputas las maneja el proveedor.
