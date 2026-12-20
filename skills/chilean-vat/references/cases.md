# Casos: ¿recupero el IVA?

Ejemplos de una empresa chilena de software (SpA, Pro Pyme, giro de desarrollo y
operación de software y SaaS). El detalle de cada regla está en las otras
referencias; aquí está la respuesta corta.

## Índice

1. [Tabla de casos](#1-tabla-de-casos)
2. [Compras en el extranjero con tarjeta personal](#2-compras-en-el-extranjero-con-tarjeta-personal)
3. [Lista de chequeo antes de pagar](#3-lista-de-chequeo-antes-de-pagar)
4. [Datos de facturación que se entregan al proveedor](#4-datos-de-facturación-que-se-entregan-al-proveedor)

## 1. Tabla de casos

| Compra | Documento | ¿IVA recuperable? | Por qué | Qué hacer |
| --- | --- | --- | --- | --- |
| Certificado de firma electrónica (por ejemplo FirmaYa), factura afecta a nombre de la empresa | Factura 33 | **Sí** | Gasto general del giro con IVA separado en factura (art. 23 N°1, art. 25) | Verificar RUT y que aparezca en el RCV |
| Dominio `.cl` en NIC Chile | Factura exenta | **No trae IVA** | NIC Chile informa que sus tarifas son exentas por un oficio del SII de 2023 sobre la Universidad de Chile | Nada que recuperar. Es gasto. Tipo de documento 34 `[verificar]` |
| Suscripción de IA o nube extranjera con el RUT de la empresa registrado, sin IVA en el *invoice* | Factura de compra (46) emitida por la empresa | **Sí** | Cambio de sujeto (art. 11 letra e): el IVA retenido es débito y crédito | Una factura de compra por cargo, en el mes del cargo |
| La misma suscripción, pero el *invoice* trae 19 % de IVA | *Invoice* extranjero | **No** | Régimen simplificado: sin documento tributario no hay crédito (art. 35 C, art. 25) | Registrar el RUT; pedir devolución al proveedor; lo no devuelto es costo. Hay un oficio del SII de 2025 sobre recuperar ese impuesto que no se pudo leer `[verificar]` |
| Suscripción de IA en un plan personal a nombre de una persona | *Invoice* extranjero a nombre de la persona | **No** | No es una compra de la empresa | Pasar a un plan de empresa o de API con el RUT de la empresa |
| Meta Ads con el RUT registrado en la cuenta publicitaria | Factura de compra (46) | **Sí** | Publicidad gravada por el art. 8 letra n) N°4, con cambio de sujeto | Factura de compra por cada cargo; revisar que los recibos no traigan IVA |
| Meta Ads sin RUT registrado | Recibo con IVA | **No** | Régimen simplificado | Registrar el RUT y confirmar la calidad de contribuyente |
| Hardware comprado en Chile con factura a nombre de la empresa | Factura 33 | **Sí** | Activo fijo (art. 23 N°1) | Clasificar como activo fijo en el RCV |
| El mismo hardware con boleta | Boleta | **No** | Sin factura no hay crédito | Pedir factura **antes** de pagar. Reemplazar después la boleta por factura `[verificar]` |
| Honorarios del contador persona natural | Boleta de honorarios | **No trae IVA** | Exenta (art. 12 letra E N°8) | Retener el impuesto a la renta y declararlo |
| Contabilidad prestada por una sociedad que factura con IVA | Factura 33 | **Sí** | Gasto general del giro | — |
| Supermercado con factura a nombre de la empresa | Factura 33 | **Falta dato** | Solo si cumple el art. 31 de la Ley de la Renta (art. 23 N°4) | Justificar la necesidad para el giro; si no, sin derecho a crédito |
| Bencina, mantención o arriendo de un auto | Factura 33 | **No** | Excluidos por el art. 23 N°4, salvo giro de venta o arriendo de vehículos | Clasificar sin derecho a crédito |
| Almuerzo o compra personal con factura a nombre de la empresa | Factura 33 | **No** | Sin relación con el giro (art. 23 N°2) | "No corresponde incluir" en el RCV |
| Factura de un proveedor chileno reclamada | Factura 33 reclamada | **No** | Factura reclamada no da crédito | Resolver con el proveedor: nota de crédito y nueva factura |
| Factura que aparece en el RCV tres meses después | Factura 33 | **No** | Fuera de los dos períodos siguientes (art. 24) | Tipo de compra 6, sin derecho a crédito, con el código 2 de IVA no recuperable |
| Compra a un proveedor chileno que cobra en dólares | Factura 33 | **Sí** | Igual que cualquier factura afecta | — |
| Compras destinadas a una venta de exportación | Factura 33 o factura de compra | **Sí** | El exportador lo recupera (art. 36) | Imputar o pedir devolución, ver exports.md |

"Sí" supone siempre que la compra es del giro, está en el RCV sin reclamo y dentro
de plazo.

## 2. Compras en el extranjero con tarjeta personal

Primero separar qué se compró.

**Servicio digital** (suscripción, nube, publicidad):

| Situación | ¿Recuperable? | Qué hacer |
| --- | --- | --- |
| Cuenta a nombre de la empresa con su RUT; el proveedor no cobró IVA; pagó la tarjeta personal | **Sí**, con factura de compra de la empresa. La ley no distingue el medio de pago; no hay criterio del SII específico `[verificar]` | Factura de compra en el mes del cargo; rendición que una *invoice*, cargo y reembolso |
| Cuenta personal; el proveedor cobró 19 % | **No** | Reembolsar el total como gasto; mover la cuenta a la empresa |
| Cuenta personal; el proveedor no cobró IVA | **Falta dato** | Con el contador: ni la persona ni la empresa lo han declarado |

**Bien físico** traído del extranjero:

- Importación a nombre de la empresa: el IVA pagado por la importación da crédito
  (art. 23 N°1). El documento de respaldo y su registro `[verificar]` con el
  contador o el agente de aduanas.
- Compra en línea de bajo valor (hasta USD 500) hecha por una persona: desde el 25
  de octubre de 2025 el vendedor o la plataforma recarga IVA a compradores no
  contribuyentes. Ese IVA no da crédito a la empresa.
- Compra presencial en otro país: paga el impuesto de ese país, no IVA chileno. No
  hay nada que recuperar en Chile.

Para la renta, el gasto en el extranjero se respalda con el documento de allá
(prestador y domicilio, naturaleza, fecha y monto).

## 3. Lista de chequeo antes de pagar

1. **¿Quién vende?** Chileno: pedir factura. Extranjero: revisar que la cuenta
   tenga el RUT de la empresa.
2. **Pedir factura, no boleta.** Decirlo antes de pagar; en línea, elegir
   "factura" en el checkout.
3. **A nombre de la empresa**: razón social y RUT exactos.
4. **Giro** tal como está en el SII.
5. **Correo de recepción** de documentos tributarios de la empresa, no uno
   personal.
6. **¿Es del giro?** Si es personal, se paga con medios personales y no se pide
   factura a la empresa.
7. **Medio de pago de la empresa**: transferencia o tarjeta de la empresa.
8. **Después**: confirmar que la factura apareció en el RCV y, si no corresponde,
   reclamarla dentro de 8 días.
9. **Proveedor extranjero**: emitir la factura de compra del cargo en el mismo mes.

## 4. Datos de facturación que se entregan al proveedor

Mantener en la documentación privada de la empresa (no en esta skill ni en un
repositorio público) una ficha con: razón social, RUT, giro, dirección, comuna y
correo de recepción de facturas. Es lo que se pega en cada checkout y en cada
cuenta de proveedor.
