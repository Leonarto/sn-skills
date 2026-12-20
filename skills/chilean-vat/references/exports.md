# Exportación de servicios

Ventas a clientes sin domicilio ni residencia en Chile: cuándo no llevan IVA y
cómo se recupera el IVA de las compras. Datos vistos el **2026-12-20**. Fuentes
en [sources.md](sources.md). Todo este capítulo se ejecuta con el contador la
primera vez.

## Índice

1. [La regla](#1-la-regla)
2. [Calificación de Aduanas](#2-calificación-de-aduanas)
3. [Documentos por cada venta](#3-documentos-por-cada-venta)
4. [Recuperar el IVA de las compras](#4-recuperar-el-iva-de-las-compras)
5. [En el F29](#5-en-el-f29)
6. [SaaS con muchos cobros pequeños](#6-saas-con-muchos-cobros-pequeños)
7. [Calendario de una exportación](#7-calendario-de-una-exportación)

## 1. La regla

- Un servicio desarrollado en Chile **se presta en Chile** aunque se use afuera, y
  por eso está gravado (art. 5). Vender a un extranjero no lo exime por sí solo.
- Está **exento** si se presta a una persona sin domicilio ni residencia en Chile
  **y el Servicio Nacional de Aduanas lo califica como exportación** (art. 12 letra
  E N°16). El SII ha dicho que sin esa calificación el servicio queda gravado.
- El exportador **recupera el IVA de sus compras** destinadas a la exportación,
  como crédito contra sus ventas internas o por devolución (art. 36).

Supuesto conservador: mientras no haya calificación, factura de exportación y DUS,
la venta se trata como afecta al 19 %.

No cubierto `[verificar]`, se consulta antes de facturar:

- con qué documento y qué RUT de receptor se factura una venta afecta a un
  cliente extranjero;
- si una calificación obtenida después cubre servicios ya prestados o facturados;
- cómo se acredita "utilizado exclusivamente en el extranjero" para un SaaS.

Existe otra vía en el art. 36 inc. 4° para servicios prestados **y** utilizados
íntegramente en el extranjero en un país con un impuesto similar al IVA. No aplica
a un software desarrollado y operado desde Chile.

## 2. Calificación de Aduanas

Requisitos del servicio (Compendio de Normas Aduaneras, cap. IV, apéndice III):

- realizado total o parcialmente en Chile y prestado a una persona sin domicilio
  ni residencia en el país;
- **utilizado exclusivamente en el extranjero**;
- verificable en su existencia real y en su valor;
- el prestador desarrolla la actividad en Chile, con domicilio o residencia aquí.

Dos formas:

- **Servicio incluido en el listado de Aduanas**: el exportador se autocalifica,
  cumpliendo los requisitos anteriores.
- **Servicio no listado**: solicitud fundada a la Dirección Nacional de Aduanas
  (descripción, etapas, beneficiario, forma de envío, país). Sin costo y de
  vigencia indefinida; plazo de respuesta informado de hasta 35 días hábiles.

Servicios del listado cercanos a una empresa de software. Los códigos se leyeron
de documentos de 2015 y 2016; confirmar en el anexo vigente `[verificar]`:

| Servicio | Código probable |
| --- | --- |
| Diseño de software original (a la medida) | 10700060 |
| Suministro de aplicaciones computacionales en línea vía internet (ASP), el más cercano a SaaS | 10700090 |
| Licenciamiento o arriendo de software, con mantención, soporte y actualización | 10700095 |
| Suministro de infraestructura para operar tecnologías de la información, incluido alojamiento | 10700100 |

Los servicios prestados totalmente en el extranjero no se califican en Aduanas.
El arriendo de bienes de capital no es exportación.

Guardar por cinco años el registro de cada operación y sus antecedentes: contrato,
evidencia de que el cliente está afuera y de que el servicio se usa afuera.

## 3. Documentos por cada venta

1. **Factura de exportación electrónica (tipo 110)**. Se puede emitir en moneda
   extranjera y desde el sistema gratuito del SII. Para un receptor extranjero, en
   el RUT se registra 55.555.555-5. Notas: 111 (débito) y 112 (crédito).
2. **DUS** (Documento Único de Salida) de legalización de exportación de servicios:
   - Servicios sin soporte material: el propio exportador puede tramitarlo en
     **SICEX**, cualquiera sea el monto, con tipo de operación **214**. **Un DUS
     por cada factura**, dentro de los **50 días** siguientes a su emisión, sin
     prórroga.
   - Por agente de aduanas: tipo de operación 202. Hasta USD 2.000 FOB el
     exportador puede tramitar una DUSSI (203) en una aduana. En este régimen,
     varias facturas del mismo mes y país se pueden consolidar en un documento
     dentro de los primeros 10 días del mes siguiente.
   - Valor FOB: el valor de la transacción según la factura.

## 4. Recuperar el IVA de las compras

Regulado por el DS 348 de 1975, que el SII declara vigente.

- **Opción 1, imputar**: si hay ventas internas afectas, el IVA de las compras se
  usa como crédito normal contra ese débito.
- **Opción 2, devolución**: se solicita con el **Formulario 3600** (Solicitud de
  Devolución IVA Exportador) y la declaración jurada **F3601** (detalle de
  exportaciones), en sii.cl, sección de impuestos mensuales. Debe estar presentado
  el F29 del período.
- **Plazo**: dentro del mes siguiente a la aceptación a trámite del DUS.
- **Monto**: al crédito fiscal total del período se aplica el porcentaje que las
  exportaciones representan de las ventas totales del mismo período. Los
  remanentes de períodos anteriores ligados a ventas internas se recuperan hasta
  el 19 % del valor FOB exportado.
- **Tipo de cambio**: el dólar vigente a la fecha de aceptación a trámite del DUS.
- Lo que se pide en devolución se **rebaja del crédito fiscal** del período.
- Una devolución indebida se restituye con reajuste e intereses, y el SII puede
  fiscalizar antes de pagar.

Confirmar con el contador la versión vigente del DS 348 y del procedimiento:
el texto leído es una versión actualizada a 2006 publicada por el SII
`[verificar]`.

## 5. En el F29

Confirmar en las instrucciones vigentes:

| Código | Contenido |
| --- | --- |
| 585 / 20 | Cantidad de documentos de exportación y su monto neto |
| 593 | Devolución solicitada por IVA exportador (art. 36) |
| 504 | Remanente de crédito del mes anterior |
| 77 / 89 | Remanente para el mes siguiente / IVA determinado |

## 6. SaaS con muchos cobros pequeños

No hay pronunciamiento de Aduanas ni del SII sobre suscripciones cobradas por
tarjeta a muchos clientes extranjeros `[verificar]`. Lo que sí es oficial:

- el servicio puede enviarse por medios electrónicos, incluido un sitio de
  internet;
- el SII reconoce que un SaaS queda exento si Aduanas lo califica como
  exportación.

La carga es una factura 110 y un DUS por cobro. Es llevadero con pocos clientes
empresa facturados una vez al mes, y pesado con cientos de cobros a personas en
muchos países. Antes de vender a consumidores extranjeros, decidir con el
contador entre tramitar la exportación o cobrar con 19 %.

Para probar que el cliente está afuera, guardar lo contrario de las presunciones
del art. 5: IP, país del medio de pago, domicilio de facturación.

## 7. Calendario de una exportación

| Momento | Qué |
| --- | --- |
| Antes de la primera venta | Confirmar que el servicio está en el listado o pedir la calificación |
| Al facturar | Factura 110 |
| Hasta 50 días después | DUS por SICEX |
| Mes de la factura | F29 con el código 20 |
| Mes siguiente a la aceptación del DUS | F3600 y F3601, si se pide devolución |

Obligaciones de informar al Banco Central por exportaciones de servicios: no se
pudo leer la norma vigente `[verificar]`.
