# Contracargos y evidencia

Qué guardar en cada compra para poder defenderla, y cómo responder cuando el
titular desconoce un cargo. Datos vistos el **2026-12-11**; lo que no se pudo
confirmar en la fuente del proveedor está en [Sin verificar](#10-sin-verificar).

## Índice

1. [Cómo funciona](#1-cómo-funciona)
2. [Evidencia que se captura al comprar](#2-evidencia-que-se-captura-al-comprar)
3. [Evidencia que se captura después](#3-evidencia-que-se-captura-después)
4. [Modelo de datos](#4-modelo-de-datos)
5. [Flujo de respuesta](#5-flujo-de-respuesta)
6. [Canal y plazo por proveedor](#6-canal-y-plazo-por-proveedor)
7. [Evidencia según el motivo](#7-evidencia-según-el-motivo)
8. [Prevención](#8-prevención)
9. [Ley y datos personales](#9-ley-y-datos-personales)
10. [Sin verificar](#10-sin-verificar)

## 1. Cómo funciona

El titular reclama a su banco; el emisor envía el contracargo por la marca al
adquirente (Transbank u otro), y este notifica al comercio, que acepta o defiende
la venta con documentos. Decide el emisor según las reglas de la marca. El
proveedor solo reenvía: Flow declara que "no revisa, valida ni evalúa" los
antecedentes.

Consecuencias para el software:

- **La evidencia se captura en el momento de la compra.** La IP, el dispositivo y
  la versión de términos aceptada no se pueden reconstruir después.
- **El envío es único** en Transbank, Mercado Pago y Fintoc: una vez cargados los
  archivos no se editan ni se agregan más. El expediente se arma completo antes.
- **Un caso que el proveedor recibe y reenvía no está ganado**: el emisor puede
  rechazar la defensa después, y el dinero se retiene igual.
- **Solo hay contracargo de marca en pagos con tarjeta.** En transferencias
  (Khipu, Fintoc) no hay proceso equivalente documentado; el desconocimiento se
  rige por la Ley 20.009 (sección 9).

## 2. Evidencia que se captura al comprar

Se guarda junto al pago, en la misma transacción que crea el pedido o al confirmar
el cobro. Nunca el número completo de tarjeta ni el CVV.

| Dato | Para qué sirve |
| --- | --- |
| Id de cuenta del cliente, correo y teléfono verificados, RUT si se pidió | Vincular la compra con una persona y con compras anteriores |
| IP y `user-agent` de la solicitud que inició el pago, con fecha y hora en UTC | Mostrar que es el mismo origen de compras previas no reclamadas |
| Id de dispositivo: identificador propio, aleatorio, guardado en cookie de origen y asociado a la cuenta | Igual que la IP. Es el dato que más cuesta agregar después |
| Dirección de despacho y nombre de quien recibe | Coincidencia con compras anteriores y con la entrega |
| Descripción del producto o servicio tal como se mostró, cantidad y precio | Los emisores la piden en casi todos los motivos |
| Versión de términos y de política de devolución aceptada, con fecha, hora e IP | Disputas por cancelación, retracto o "no era lo ofrecido" |
| Respuesta del proveedor al confirmar (abajo) | Probar autorización y autenticación |
| Folio de la boleta o factura emitida | Comprobante de venta |

**Transbank, respuesta de `commit`** (nombres confirmados en la referencia de
Webpay): `authorization_code`, `card_detail.card_number` (últimos cuatro dígitos),
`payment_type_code`, `response_code`, `vci`, `installments_number`, `buy_order`,
`session_id`, `transaction_date`, `amount`, `status`. Guardar la respuesta entera.

- `vci` es el resultado de la autenticación del titular (`TSY` autenticación
  exitosa, `NP` sin autenticación; la lista completa, incluidos los valores de
  tarjetas extranjeras, está en la referencia de Webpay y se consulta antes de
  afirmar que hubo autenticación). Se guarda como evidencia; Transbank
  indica que no se use para decidir si la venta se aprueba.
- **Oneclick**: guardar también la inscripción (`tbk_user`, tipo y últimos cuatro
  dígitos de la tarjeta, código de autorización de la inscripción, `username`,
  correo, IP y fecha) y el texto del mandato aceptado. Transbank declara que en los
  cargos posteriores a la inscripción, al no haber autenticación bancaria, "será el
  comercio el responsable de asumir el riesgo de fraude o desconocimientos".
- Formato recomendado, tomado de las Reglas de Visa para evidencia de compras
  anteriores (su uso en Chile no está confirmado, sección 10): IP pública del
  comprador en texto claro (detrás de un proxy o CDN, la del cliente); id de
  dispositivo de al menos 15 caracteres, sin *hash*; dirección completa con calle,
  comuna, región, código postal y país. Si un identificador aleatorio propio
  cuenta como "id de dispositivo" para la marca tampoco está confirmado.
- Flow advierte lo mismo para sus modalidades sin autenticación y de cargo
  automático: pueden quedar fuera de la transferencia de responsabilidad de las
  marcas.

## 3. Evidencia que se captura después

- **Despacho**: transportista, número de seguimiento, fecha de entrega, nombre y RUT
  de quien recibió, firma o foto, guía de despacho con aceptación.
- **Retiro en tienda**: quién retiró, documento mostrado, firma.
- **Producto digital o SaaS**: inicios de sesión, descargas y uso posteriores al
  pago, con fecha, IP e id de dispositivo. Es la "prueba de entrega" de lo digital.
- **Servicios y reservas**: contrato o aceptación del servicio, reserva, registro
  de asistencia (check-in).
- **Suscripciones**: aviso previo a cada cobro, recibo enviado, y si hubo solicitud
  de cancelación, su fecha y la respuesta.
- **Inicios de sesión** exitosos de la cuenta, con método, IP y dispositivo.
- **Correos enviados** (recibo, avisos): id del mensaje en el proveedor de correo.
- **Comunicaciones** con el cliente por cualquier canal, exportables.
- **Reembolsos y anulaciones**: monto, fecha e id en el proveedor.

Estos registros de uso son de mejor esfuerzo: si falla la escritura de uno, se
anota el error y el inicio de sesión o la compra continúan. Solo sirven desde su
despliegue; no hay cómo rellenar casos anteriores.

## 4. Modelo de datos

Dos tablas además de las de [integration.md](integration.md) §3:

```
payment_evidence            -- una fila por pago, se escribe al comprar
  payment_id (único)
  customer_id, email, phone
  ip, user_agent, device_id, captured_at
  shipping_address, recipient_name
  product_description
  terms_version, refund_policy_version, accepted_at
  provider_response (JSON completo de la confirmación)
  receipt_folio

disputes                    -- una fila por caso
  provider, provider_case_id (únicos juntos)
  payment_id, amount, reason
  notified_at, respond_by
  status: open → evidence_sent → won | lost | accepted | expired
  evidence_sent_at, sent_by, files (referencias)
  outcome_at
```

- `payment_evidence` no se actualiza: lo posterior (entrega, uso, comunicaciones)
  va en registros propios con fecha.
- Abrir un caso mueve el pago a `disputed` con la transición guardada de siempre.
- Índices por `customer_id`, `device_id` e `ip` para encontrar compras anteriores
  del mismo cliente.

## 5. Flujo de respuesta

1. **Registrar** el caso con su plazo en cuanto se conoce (webhook donde exista;
   revisión manual del portal donde no) y avisar a una persona responsable.
2. **Contener**: proponer a la persona responsable marcar la cuenta, retener los
   pedidos de esa cuenta aún no despachados, detener cobros recurrentes sobre esa
   tarjeta y, si el producto es digital, suspender el acceso. Decide la persona.
3. **Decidir** si se defiende, con lo que el proyecto guardó y no con suposiciones
   sobre quién es el titular:
   - Se acepta si el reclamo tiene razón (no se entregó, se cobró dos veces, no se
     procesó un reembolso prometido) o si falta la evidencia que el motivo exige.
   - En "no reconoce la compra" se defiende cuando hay autenticación del titular
     registrada (`vci`) **y** prueba de entrega o de uso, mejor aún con
     compras anteriores no reclamadas. Sin prueba de entrega ni de uso, la defensa
     casi no tiene con qué sostenerse.
   - No reembolsar por fuera un pago con contracargo abierto: el dinero puede salir
     dos veces.
4. **Armar el expediente** según el motivo (sección 7), en PDF, con un resumen de
   una página: datos de la venta, y por cada afirmación el documento adjunto que
   la prueba. Una frase sin documento que la respalde no se escribe; en un
   borrador, las que dependen de un dato por confirmar van marcadas como
   condicionales. Incluir compras anteriores del mismo cliente no reclamadas que
   compartan IP, dispositivo o dirección.
5. **Enviar una sola vez**, con revisión humana antes: el envío no se puede
   corregir. El agente prepara el expediente; no lo envía sin confirmación.
6. **Registrar el resultado** y conciliar la retención o la devolución del dinero
   contra la liquidación.
7. **Revisar la causa**: un mismo motivo repetido es un problema del producto, del
   nombre con que aparece el cargo en la cartola o del proceso de devoluciones.

## 6. Canal y plazo por proveedor

| Proveedor | Cómo se entera el comercio | Plazo | Envío |
| --- | --- | --- | --- |
| **Transbank** | Módulo Contracargos del Portal de Clientes. No hay API ni webhook documentados. El módulo se activa por Requerimientos en Línea | 10 días desde la notificación antes de la retención; el plazo de cada caso aparece en el portal | Único. Comprobantes de venta, vouchers firmados, guías de despacho con aceptación, contratos de servicio; pasajes, reservas y check-in según el rubro |
| **Mercado Pago** | Webhook de contracargos; `GET /v1/chargebacks/{id}` | `date_documentation_deadline` por caso | Único. `POST /v1/chargebacks/{id}/documentation`, hasta 10 archivos y 10 MB en total, JPEG, PNG o PDF |
| **Flow** | Notificación a los contactos de la cuenta | El que indique la notificación | Por el canal que indique Flow. Sin API documentada |
| **Fintoc** (tarjetas) | Eventos `dispute.*` y API de disputas | `documentation_upload_deadline` por caso | Único. PDF, JPEG o PNG de menos de 10 MB |
| **TUU / Haulmer** | Sus términos dicen que Haulmer "informará al Cliente, quien deberá resolver directamente la disputa" (cap. de pagos, 8.3). Sin canal, API ni webhook documentados | No publicado | No publicado. Descuenta o retiene de abonos futuros |
| **Khipu** | Sin proceso de contracargo: sus términos remiten la restitución a quien recibió el pago | — | — |

Notas:

- **Transbank sin webhook** obliga a un proceso humano: alguien con nombre revisa
  el portal al menos dos veces por semana, y el proyecto lo deja escrito.
- **Mercado Pago**: enviar documentación siempre que `documentation_status` sea
  `pending`, aunque `documentation_required` diga `false` (campo heredado). El
  monto queda retenido durante el caso y la resolución puede tardar hasta seis
  meses. Su aviso de alerta de fraude llega antes del contracargo: evaluar
  reembolsar en ese momento.
- **Flow** puede descontar el monto y otros costos de los abonos pendientes o
  futuros, y no devuelve la comisión del pago.
- **TUU / Haulmer** (términos del ecosistema TUU, 7.5 c): en ventas en línea el
  riesgo recae íntegramente en el comercio, salvo que la transacción use
  autenticación como 3D Secure **y** que tras la disputa el emisor asuma el monto.
  Exige obtener constancia de recepción del bien (8.2).
- **Fintoc**: un caso sin evidencia al vencer el plazo pasa a `expired` y se pierde.

## 7. Evidencia según el motivo

| Motivo | Qué prueba la venta |
| --- | --- |
| No reconoce la compra | Autenticación (`vci`), código de autorización, cuenta con historial, compras anteriores no reclamadas con la misma IP, dispositivo o dirección, entrega a esa dirección o uso del servicio después del pago |
| No recibió el producto | Seguimiento con entrega confirmada, receptor identificado, comunicaciones |
| Producto distinto o defectuoso | Descripción publicada, fotos del despacho, política de devolución aceptada, que no hubo solicitud de devolución o cómo se respondió |
| Canceló y se le cobró | Condiciones de cancelación aceptadas, ausencia de solicitud antes del cobro, aviso previo, uso posterior |
| Reembolso no recibido | Comprobante del reembolso con fecha e id, o la política que explica por qué no correspondía |
| Cobro duplicado | Que son dos pedidos distintos, cada uno con su entrega; si es un duplicado real, aceptar |

Solo se envía lo que responde al motivo del caso: un expediente genérico pierde.

## 8. Prevención

- Mantener la autenticación del emisor; no elegir una modalidad sin autenticación
  para subir la conversión.
- Nombre del cargo reconocible en la cartola, y recibo por correo con ese nombre.
- Canal de contacto y política de devolución visibles: quien no encuentra cómo
  reclamar al comercio reclama al banco.
- Reembolsar rápido lo que corresponde, y responder las alertas de fraude antes de
  que sean contracargos.
- Límites de velocidad por cuenta, IP, dispositivo y tarjeta; revisión manual de
  pedidos de alto monto con despacho a una dirección nueva.
- Medir contracargos sobre ventas por mes y por producto. Flow advierte que la
  reiteración puede terminar en retención de fondos o suspensión.

## 9. Ley y datos personales

- **Ley 20.009, art. 4**: ante el titular, es el emisor quien debe probar que la
  operación fue autorizada, y "el solo registro de las operaciones no bastará,
  necesariamente". El emisor restituye en 10 días hábiles hasta 35 UF (Decreto
  Exento 473 de Hacienda, 2026).
- **Art. 6**: los comercios deben adoptar medidas de seguridad, su falta o
  deficiencia pesa al repartir responsabilidades, y el emisor puede perseguir la
  restitución según los contratos que los vinculan. Ese es el anclaje legal del
  contracargo; su mecánica es contractual y de las marcas.
- **Art. 7 b)**: desconocer falsamente una operación propia es delito. No autoriza
  al comercio a acusar al cliente: se responde con evidencia.
- **Datos personales hoy (Ley 19.628, art. 4)**: tratar datos requiere
  consentimiento o autorización legal, y no existe la base de interés legítimo. La
  política de privacidad aceptada al comprar debe decir que se guardan IP e
  identificador de dispositivo para prevenir fraude y defender cobros.
- **Desde el 2027-10-15 (Ley 21.719, art. 13)**: habrá bases sin consentimiento
  para ejecutar el contrato, por interés legítimo y para la defensa de un derecho.
  El responsable debe acreditar la licitud y conservar los datos solo el tiempo
  necesario para el fin (art. 3 c).
- Retención: IP, dispositivo y registros de uso se conservan el tiempo en que una
  compra puede ser reclamada y resuelta (los plazos de las marcas y los casos
  abiertos; 18 meses es una estimación de esta skill, no un plazo legal), y después se borran o anonimizan. El
  piso de 6 años de [legal.md](legal.md) es para registros de pago y tributarios,
  no para estos datos.

## 10. Sin verificar

- Si los 10 días de Transbank son hábiles o corridos (mientras no se confirme,
  contarlos como corridos), si además avisa por correo, y cómo aplica la
  retención.
- Cómo se acepta un contracargo en el portal de Transbank (acción explícita o
  dejar vencer el plazo).
- Que una venta de Webpay Plus autenticada traslade la responsabilidad al emisor:
  Transbank no lo declara en su documentación pública.
- Proceso, plazo y costo de contracargos en Getnet, Klap, Toku y TUU; costo en Flow y
  Fintoc.
- Requisitos del programa de protección al vendedor de Mercado Pago en Chile.
- Si los adquirentes chilenos tramitan la evidencia de compras anteriores bajo la
  regla *Compelling Evidence 3.0* de Visa (dos compras previas de la misma
  tarjeta, no reportadas como fraude, de entre 120 y 365 días, que coincidan en IP
  o dispositivo y en otro dato), o si ofrecen resolución previa (Verifi, Ethoca).
  Ningún proveedor chileno lo documenta. Las Reglas de Visa nombran a Chile solo
  para excluirlo de la ampliación de octubre de 2026 a compras en otros comercios.
  Los datos de la sección 2 se guardan igual: cuestan poco, son los que pide esa
  regla y los que acompañan cualquier expediente. Detalle de la regla en la skill
  `international-payments`.
- Que la Ley 20.009 art. 6 baste como autorización legal para guardar IP y
  dispositivo: es una interpretación, por eso se pide además el consentimiento.
