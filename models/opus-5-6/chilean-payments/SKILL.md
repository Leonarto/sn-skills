---
name: chilean-payments-opus-5-6
description: Versión de chilean-payments para Opus 5.6. Se carga sola al usar chilean-payments; no elegirla directamente.
metadata:
  canonical: chilean-payments
  canonical-version: "v1.3"
---

# Chilean payments · Opus 5.6

Objetivo: elegir bien el proveedor, que el servidor sea la fuente de verdad del pago y que
el flujo cumpla la ley chilena, desde el primer commit.

Versión para Opus 5.6 de `chilean-payments` **v1.3**. La canónica ([canonical.md](canonical.md)) manda si
algo difiere; no hace falta leerla para trabajar.

## Límites

- Comisiones, plazos, endpoints y firmas cambian: lo marcado *sin verificar* no se afirma.
- No es asesoría legal: los disparadores para llamar a un abogado están en legal.md.
- Cobros, reembolsos, anulaciones y payouts reales los ejecuta o aprueba el usuario. Las
  pruebas van al ambiente de integración.
- Nunca pedir llaves en el chat ni escribirlas en el repo.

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
| [providers.md](references/providers.md) | se elige o compara proveedor |
| [integration.md](references/integration.md) | se escribe o revisa código de cobro, webhook, reembolso o conciliación |
| [legal.md](references/legal.md) | checkout, términos, cancelación, cargo automático, boleta, o se recauda para terceros |
| [disputes.md](references/disputes.md) | qué guardar por compra, o llega un contracargo |

## Elegir proveedor

Una opción principal y una alternativa, con comisión vista (o "no publicada"), plazo de
abono, modelo de confirmación y lo que queda sin verificar. Si se recauda para terceros,
"Perímetro regulatorio" de legal.md va antes de la arquitectura. Preguntar solo lo que no
se pueda inferir.

**No omitir en suscripciones:** el precio en UF se cobra en pesos, se guarda el valor de la
UF usado y se muestra el monto en CLP antes del cobro · cancelación autoservicio tan fácil
como el alta · revocación del mandato de cargo automático por el mismo canal en que se
otorgó.

**No omitir si hay vendedores:** producto mall o split de un proveedor licenciado que pague
a cada vendedor · inicio de actividades de los vendedores · IVA del operador de la
plataforma · datos de cada vendedor a la vista · abogado antes de lanzar.

**No omitir en comisiones:** cada una con la fecha en que se vio y el aviso de confirmarla
en la página del proveedor.

## Implementar

Lo propio de estos proveedores, además de la idempotencia, los webhooks y los estados que
ya corresponden a cualquier cobro:

1. El pedido se cumple cuando el servidor confirma con el proveedor (commit, consulta de
   estado, o webhook verificado más relectura por API). El retorno solo muestra estado.
2. Monto y moneda salen del servidor y se comparan con lo que informa el proveedor. CLP es
   entero.
3. Flow, SumUp, MACH y Reveniu no firman: su aviso obliga a releer por API. La relectura se
   exige también en webhooks firmados. Persistir el evento antes de responder 2xx.
4. Unicidad en la BD por evento y por operación; un evento tardío no devuelve un pago a
   `pending`, y el comprador puede ver el estado pendiente.
5. Conciliación diaria, y barrido de pendientes donde no hay webhook (Transbank).
6. Una fila inmutable de evidencia por pago (disputes.md §2).
7. Lo legal va en el flujo: total en CLP antes de pagar, retracto, términos aceptados con
   versión y fecha, correo de confirmación, documento tributario.

**No omitir:** SDK oficial del proveedor · credenciales por variables de entorno · checklist
de pruebas de integration.md, con lo que se corrió y lo que no.

## Contracargo

Seguir disputes.md §5. El envío es único en Transbank, Mercado Pago y Fintoc: no enviarlo
sin confirmación ni inventar evidencia.

**No omitir:** canal y plazo, y que manda el que muestra el portal · decir que no se envió
nada · evidencia que falta, como pregunta o marcador · no reembolsar por fuera mientras esté
abierto · lo que disputes.md §10 deja sin confirmar sobre autenticación y Compelling
Evidence 3.0 · qué guardar la próxima vez, informado en la política de privacidad y con su
plazo · quién revisa el portal.

## Auditar

Recorrer integration.md, el checklist de legal.md y disputes.md §2 contra el código. No
modificar archivos ni llamar a producción. Un secreto en el código es CRÍTICO y se pide
rotarlo. Lo que no está en el repo (checkout, términos, conciliación) va en "Sin verificar".

Reporte sin preámbulo: `## CRÍTICO`, `## ALTO`, `## MEDIO`, `## Cumple`, `## Sin verificar`.
Cada hallazgo es `archivo:línea — problema → arreglo`. Cerrar con los tres arreglos de mejor
relación costo ahora / costo después.

## Otras skills

`international-payments` para ventas fuera de Chile; `project-starter-rules` para reglas
del proyecto. No instalar skills de pagos de terceros sin auditarlas.
