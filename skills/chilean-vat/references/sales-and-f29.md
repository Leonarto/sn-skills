# Ventas y Formulario 29

Qué documento emitir por cada venta y cómo se arma la declaración mensual. Datos
vistos el **2026-12-20**. Fuentes en [sources.md](sources.md).

## Índice

1. [Qué documento emitir](#1-qué-documento-emitir)
2. [Cuándo un servicio de software es afecto](#2-cuándo-un-servicio-de-software-es-afecto)
3. [Códigos del F29](#3-códigos-del-f29)
4. [Plazos](#4-plazos)
5. [Postergación del IVA](#5-postergación-del-iva)
6. [Honorarios](#6-honorarios)

## 1. Qué documento emitir

Todos los documentos son electrónicos (art. 54). Tasa: 19 % sobre el valor neto
(art. 14).

| Venta | Documento | IVA |
| --- | --- | --- |
| Servicio o producto afecto a otra empresa o contribuyente | Factura electrónica (33) | 19 % |
| Operación exenta o no afecta | Factura no afecta o exenta (34) | No |
| Venta a consumidor final | Boleta electrónica (39), o exenta (41) | Incluido |
| Servicio calificado como exportación | Factura de exportación (110) | No |
| Rebaja, anulación o corrección | Nota de crédito (61) o de débito (56) | Según el original |
| Servicio recibido de un proveedor extranjero | Factura de compra (46), emitida por quien compra | 19 % retenido |

- Se factura a otros vendedores y prestadores de servicios; se emite boleta en los
  demás casos (art. 53).
- En servicios, la factura se emite en el mismo período en que la remuneración se
  percibe o se pone a disposición del prestador (art. 55). El impuesto se devenga
  al emitir la factura o, si no se ha emitido, cuando se percibe la remuneración
  (art. 9 letra a). Facturar antes de cobrar adelanta el pago del IVA.
- Una empresa de software normal no emite facturas exentas (34) por su servicio.
  Usarla exige identificar la exención concreta; ante la duda, la venta es afecta.

## 2. Cuándo un servicio de software es afecto

- Desde el 1 de enero de 2023 **todos los servicios están afectos** salvo exención
  expresa (Ley 21.420; art. 2 N°2).
- El SII ha dicho que lo pagado entre contribuyentes chilenos por usar programas
  alojados en servidores remotos (SaaS) está gravado con IVA (Circular 26 de
  2021).
- La cesión del uso de licencias también es hecho gravado (art. 8 letra h).
- Desarrollo a medida, soporte, mantención y consultoría para un cliente chileno:
  afectos por la regla general.
- Si una prestación mezcla partes afectas y exentas que no se pueden separar, se
  grava el total (art. 2 N°2).
- La exención de las sociedades de profesionales (art. 12 letra E N°8) exige ser
  sociedad de personas, con objeto exclusivo de servicios profesionales, socios
  que ejerzan la profesión y registro como tal ante el SII. Una SpA de software no
  la cumple.

Cliente chileno: factura 33 con IVA. Cliente extranjero: ver
[exports.md](exports.md).

## 3. Códigos del F29

Tomados de las instrucciones del SII fechadas el 2024-11-12. Usar el **código**, no
el número de línea, que cambia entre versiones, y confirmar en las instrucciones
vigentes `[verificar]`.

| Concepto | Código (cantidad / monto) |
| --- | --- |
| Exportaciones | 585 / 20 |
| Ventas exentas o no gravadas del giro | 586 / 142 |
| Facturas emitidas (débito) | 503 / 502 |
| Notas de crédito emitidas | 509 / 510 |
| Total débitos | 538 |
| IVA retenido a terceros, retención total (facturas de compra por servicios extranjeros) | 39 |
| Facturas recibidas del giro, incluidas las facturas de compra emitidas como agente retenedor | 519 / 520 |
| Supermercados y comercios similares | 761 / 762 |
| Activo fijo | 524 / 525 |
| Notas de crédito recibidas | 527 / 528 |
| Notas de débito recibidas | 531 / 532 |
| Compras sin derecho a crédito | 564, 566, 584 / 521, 560, 562 |
| Remanente del mes anterior | 504 |
| Devolución solicitada por IVA exportador | 593 |
| Total créditos | 537 |
| Remanente para el mes siguiente / IVA determinado | 77 / 89 |
| Retención de honorarios | 151 |
| PPM: base, tasa, monto | 563, 115, 62 |
| Postergación del pago del IVA | 756 |
| Total a pagar | 91 |

Los códigos de boletas electrónicas no se confirmaron `[verificar]`.

Preparación del borrador:

1. Partir de la propuesta y del RCV del SII; conciliar, no recalcular.
2. Verificar que el débito del código 39 tenga su contrapartida en 519 / 520.
3. Marcar cada cifra como respaldada, estimada o pendiente. El PPM depende de la
   tasa que informa el SII para la empresa: no se supone.
4. Una persona revisa y envía.

## 4. Plazos

- Plazo legal: hasta el día **12** del mes siguiente (art. 64).
- Hasta el día **20** para quienes son facturadores electrónicos y declaran y
  pagan por internet.
- Hasta el día **28** para declaraciones sin pago por internet.
- Si vence en sábado, feriado o 31 de diciembre, pasa al primer día hábil
  siguiente.

## 5. Postergación del IVA

Art. 64 inc. 3°: se puede postergar el pago íntegro del IVA de un mes **hasta dos
meses** después de su vencimiento. La obligación de declarar no se posterga.

Quiénes: empresas acogidas a la letra D del art. 14 de la Ley de la Renta (Pro
Pyme), o de régimen general con ingresos promedio de hasta 100.000 UF en los
últimos tres años.

Requisitos del texto vigente:

1. estar inscrito para ser notificado por correo electrónico por el SII;
2. no presentar morosidad reiterada (tres períodos de IVA o un año de renta
   adeudados en los últimos 36 meses), salvo deuda pagada o con convenio vigente;
3. haber presentado en tiempo y forma el F29 de los 36 períodos precedentes y la
   renta de los 3 años precedentes.

Cómo: se elige en la misma declaración, código **756**; el SII gira el impuesto
con vencimiento el día 12 o 20 del mes subsiguiente.

- Cómo se aplica el requisito de los 36 períodos a una empresa con menos
  antigüedad `[verificar]`.
- Páginas antiguas del SII describen requisitos anteriores (régimen 14 ter,
  morosidad en 12 meses): no usarlas.
- Postergar no reduce el impuesto: junta dos pagos más adelante. Usarlo cuando el
  cliente paga a más de 30 días, no por costumbre.

## 6. Honorarios

- La boleta de honorarios de una persona natural **no lleva IVA** (art. 12 letra E
  N°8): no hay nada que recuperar.
- La empresa que la recibe retiene el impuesto a la renta: **15,25 % en 2026**,
  16 % en 2027 y 17 % en 2028, y lo declara en el código 151.
- Un prestador que opera como sociedad que no califica de sociedad de
  profesionales (por ejemplo, una SpA de contabilidad) factura con 19 %, y esa
  factura sí da crédito si el servicio es del giro.
