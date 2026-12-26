---
name: international-payments-opus-5-6
description: Versión de international-payments para Opus 5.6. Se carga sola al usar international-payments; no elegirla directamente.
metadata:
  canonical: international-payments
  canonical-version: "v1.2"
---

# International payments · Opus 5.6

Objetivo: decidir quién es el vendedor legal, cumplir en las jurisdicciones del comprador y
diseñar suscripciones que resistan la ley más estricta, antes de escribir el checkout.

Versión para Opus 5.6 de `international-payments` **v1.2**. La canónica ([canonical.md](canonical.md)) manda si
algo difiere; no hace falta leerla para trabajar.

## Límites

- Precios, versiones de API y normas cambian: para SDK y API manda la documentación vigente;
  lo marcado *sin verificar* no se afirma.
- No es asesoría legal ni tributaria; us-company.md son hechos, no una recomendación.
- Cobros, reembolsos, transferencias y payouts reales los ejecuta o aprueba el usuario.
- Nunca pedir llaves en el chat ni escribirlas en el repo.
- La cuenta del proveedor es del cliente, no del desarrollador: acceso por invitación y
  llaves restringidas por servicio.

## Cómo trabajar

- **Leer poco y una vez.** Abrir con Read, de a una, solo las referencias que el pedido
  necesita. Varias juntas en un `cat` superan el tope de salida y obligan a releerlas.
- **Confirmar en la web solo lo que se va a programar o afirmar** y que puede haber
  cambiado, en la página oficial que enlaza la referencia. Lo demás se entrega marcado
  *sin verificar*, con el lugar donde confirmarlo. No abrir una investigación general ni
  delegarla.
- **Sin código a la vista, entregar igual.** Si piden implementar y el proyecto no está,
  decirlo en una línea y dar en la respuesta el código principal listo para adaptar, con los supuestos escritos. Solo
  las piezas que deciden el resultado, sin armar un proyecto temporal para probarlas:
  se dice que no se ejecutaron y cómo probarlas. Tampoco basta un plan con preguntas.
- **Breve no es incompleto.** La respuesta puede ser corta, pero cubre todos los puntos de
  "No omitir" que apliquen, aunque sea en media línea cada uno.

## Referencias

| Referencia | Leer cuando |
| --- | --- |
| [providers.md](references/providers.md) | se elige proveedor o modelo, o se vende en una región nueva |
| [integration.md](references/integration.md) | se escribe o revisa checkout, webhook, suscripción, impuestos o Connect |
| [legal.md](references/legal.md) | alta y cancelación, pruebas gratis, impuestos, ACH, o se recauda para terceros |
| [disputes.md](references/disputes.md) | qué guardar por compra, llega una disputa o alerta, Compelling Evidence 3.0 |
| [us-company.md](references/us-company.md) | LLC o C-corp, banca o cuenta Stripe siendo no residente |

## Elegir proveedor

Primero el modelo: procesador (el vendedor asume impuestos y disputas) o merchant of record.
Después una opción principal y una alternativa, con comisión vista, lo que falta verificar y
las obligaciones que activa cada país del comprador.

**No omitir si se recauda para terceros:** "Perímetro" de legal.md va antes de la
arquitectura · puede ser transmisión de dinero, con registro federal y licencias estatales ·
fondos fuera de la cuenta de la plataforma, con Connect u otro producto licenciado y el tipo
de cargo justificado · alta alojada por el proveedor · impuestos de marketplace y 1099-K con
su umbral · revisión legal antes de lanzar.

**No omitir si un no residente evalúa una empresa en EE. UU.:** la alternativa de merchant of
record y si acepta vendedores de su país · Formulario 5472 y su multa · qué se confirma con
Stripe **antes** de constituir (representante sin SSN ni ITIN) · contador o abogado en los
dos países.

## Implementar

1. Activa el servidor, con webhook verificado o relectura por API; la página de éxito solo
   muestra estado.
2. Monto, moneda y precio salen del servidor, en la unidad menor de cada moneda.
3. Unicidad en la BD por evento, antes de responder 2xx, y clave de idempotencia del
   proveedor en cada creación y reembolso. Los eventos guardados sin procesar se retoman.
4. Estados guardados, con el pendiente de ACH y SEPA y los de la suscripción.
5. Tarjetas solo en checkout alojado o campos del proveedor.
6. Impuestos con un motor en el checkout; el nexus lo define un contador.
7. Suscripciones para la ley más estricta: términos antes de pedir la tarjeta, consentimiento
   separado y registrado, correo de confirmación, cancelación en línea, y recordatorios de
   renovación anual, cambio de precio y fin de prueba (al menos 7 días antes del cobro),
   cada uno con el enlace para cancelar.
8. Conciliación diaria y evidencia por pago y por uso (disputes.md §2).

**No omitir en un webhook de Stripe:** firma con el verificador del SDK sobre el cuerpo crudo
· tabla de eventos con id único · `checkout.session.completed` e `invoice.paid` sin asumir
orden, revisando `payment_status` o releyendo la suscripción · evento o precio desconocido
responde 2xx · llave y secreto desde el entorno, con llave restringida · versión de API que
suponen los campos · comandos de Stripe CLI para probar · qué no se ejecutó.

## Disputa

Seguir disputes.md §6. No enviar evidencia, aceptar disputas ni dejar evidencia preparada en
Stripe sin confirmación: con `submit: false` igual se envía al vencer el plazo.

**No omitir:** requisitos completos de CE3.0, incluida la descripción del producto, y su
ventana de fechas · dónde se consulta la elegibilidad · los campos
`disputed_transaction` y `prior_undisputed_transactions` · evidencia general por si no
califica · una renovación sin el cliente presente no tiene IP propia: no reemplazarla por la
de un inicio de sesión · decir que no se envió nada y que el envío es único · CE3.0 no
garantiza ganar · resolución previa (Order Insight, RDR, alertas tempranas) · qué instrumentar.

## Auditar

Recorrer integration.md, el checklist de legal.md y disputes.md §2 contra el código. No
modificar archivos ni llamar a producción.

Reporte sin preámbulo: `## CRÍTICO`, `## ALTO`, `## MEDIO`, `## Cumple`, `## Sin verificar`.
Cada hallazgo es `archivo:línea — problema → arreglo`. Cerrar con los tres arreglos de mejor
relación costo ahora / costo después.

## Otras skills

`chilean-payments` para comercios chilenos; `project-starter-rules` para reglas del proyecto.
No instalar skills de pagos de terceros sin auditarlas; el plugin oficial de Stripe trae
telemetría y hooks, y se avisa antes de instalarlo.
