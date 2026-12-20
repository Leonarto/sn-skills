# Crédito fiscal

Cuándo el IVA de una compra se puede descontar del IVA de las ventas. Artículos del
DL 825 salvo que se indique otra norma. Fuentes en [sources.md](sources.md).

## Índice

1. [Requisitos](#1-requisitos)
2. [Qué lo pierde](#2-qué-lo-pierde)
3. [Plazo para usarlo](#3-plazo-para-usarlo)
4. [Acuse de recibo y factura reclamada](#4-acuse-de-recibo-y-factura-reclamada)
5. [Proporcionalidad](#5-proporcionalidad)
6. [Clasificación en el RCV](#6-clasificación-en-el-rcv)
7. [Remanente y activo fijo](#7-remanente-y-activo-fijo)
8. [Notas de crédito y débito](#8-notas-de-crédito-y-débito)

## 1. Requisitos

Todos a la vez:

| Requisito | Norma |
| --- | --- |
| El IVA viene **recargado en una factura** que acredita la compra o el servicio | Art. 23 N°1 |
| Está **recargado separadamente** en ella | Art. 25; Reglamento art. 40 |
| El documento está **registrado** en el Registro de Compras y Ventas (RCV) | Art. 25 y 59 |
| La compra es activo realizable, activo fijo o **gasto general relacionado con el giro** | Art. 23 N°1 |
| Se destina a operaciones **gravadas** (o a exportaciones, por el art. 36) | Art. 23 N°2 |
| La factura es fidedigna, cumple los requisitos formales y la emite un contribuyente de IVA | Art. 23 N°5 |

La factura debe estar emitida al RUT de la empresa: es la única forma de que entre
a su RCV. Una factura a nombre de una persona, aunque sea el dueño, entra al
registro de esa persona.

Documentos que dan crédito: factura electrónica (33), nota de débito (56) y
factura de compra (46) emitida por la propia empresa cuando la ley la hace sujeto
del impuesto (ver
[foreign-digital-services.md](foreign-digital-services.md)).

## 2. Qué lo pierde

| Situación | Por qué | Norma |
| --- | --- | --- |
| **Boleta** en vez de factura | No hay IVA recargado en factura ni separado. Si una boleta ya emitida se puede reemplazar por factura `[verificar]`: no contar con ello | Art. 23 N°1, art. 25 |
| Factura **a nombre de otra persona** | No acredita una compra de la empresa ni entra a su RCV | Art. 23 N°1, art. 25 |
| Compra para **uso particular** o ajena al giro | No guarda relación directa con la actividad | Art. 23 N°2; Reglamento art. 41 N°3 |
| Compra destinada a operaciones **exentas o no gravadas** | Se afecta a hechos no gravados | Art. 23 N°2 |
| **Automóviles, station wagons y similares**: compra, arriendo, combustible, lubricantes, repuestos y reparaciones | Excluidos, salvo que el giro sea venderlos o arrendarlos, o que se ejerza la facultad del art. 31 inc. 1° de la Ley de la Renta | Art. 23 N°4 |
| **Supermercados y comercios similares** | Solo si el gasto cumple el art. 31 inc. 1° de la Ley de la Renta | Art. 23 N°4 |
| Factura **falsa, no fidedigna** o de quien no es contribuyente | Salvo pago con cheque nominativo, vale vista o transferencia desde la cuenta de la empresa al emisor, con RUT y número de factura en el respaldo; o que se acredite que el vendedor enteró el impuesto | Art. 23 N°5 |
| Factura **reclamada** | No da derecho a crédito | Sección 4 |
| Factura registrada **fuera de plazo** | Pasados los dos períodos siguientes | Art. 24 |
| IVA cobrado por un proveedor extranjero bajo el **régimen simplificado** | El proveedor no emite documento tributario | Art. 35 C, art. 25 |

Sobre "gastos rechazados": el art. 23 no usa esa expresión. El efecto sale del N°2
(sin relación directa con la actividad) y del N°4 (remisión al art. 31 de la Ley
de la Renta), y el RCV tiene un código de IVA no recuperable con ese nombre
(sección 6).

Pagar las facturas por transferencia desde la cuenta de la empresa, con el número
de factura en la glosa, protege el crédito si después el proveedor resulta
irregular.

## 3. Plazo para usarlo

- El crédito se usa en el período en que la factura se recibe y registra.
- Si se recibe o registra con retraso por un hecho no imputable a la empresa, se
  puede usar **dentro de los dos períodos tributarios siguientes** (art. 24 inc.
  3°). Después se pierde como crédito.
- Si se ocupó un período distinto del que correspondía, rectificar con el contador.
- Si existe otra vía para recuperar un crédito no usado a tiempo `[verificar]`.

## 4. Acuse de recibo y factura reclamada

- La factura electrónica da crédito en el período en que se hace el acuse de
  recibo o se entienden recibidos los bienes o el servicio (art. 23 N°7). La ley
  exceptúa de esta limitación a las **prestaciones de servicios**.
- Quien recibe una factura tiene **8 días corridos** para reclamarla; si no lo
  hace, se entiende aceptada (Ley 19.983, art. 3).
- El SII indica que el acuse se da automáticamente a los 8 días desde que recibe
  la factura, que las facturas pagadas al contado se entienden con acuse en el
  acto del pago, y que las recibidas en los últimos 8 días del mes tienen su acuse
  automático al mes siguiente. La base legal de la regla del pago al contado no
  quedó identificada `[verificar]`.
- **Factura reclamada: no da derecho a crédito** (SII). Reclamar a tiempo la que no
  corresponde (duplicada, monto errado, servicio no recibido) y no usar su IVA.

Rutina: revisar el RCV cada semana; los 8 días corren aunque nadie mire.

## 5. Proporcionalidad

Si en el período hay ventas gravadas **y** ventas exentas o no gravadas:

- El IVA de compras destinadas solo a ventas gravadas se recupera entero.
- El de compras destinadas solo a ventas exentas no se recupera.
- El de **uso común** (arriendo, servicios generales, herramientas) se recupera en
  la proporción que las ventas gravadas representan del total de ventas,
  acumulando mes a mes dentro del año calendario (art. 23 N°3; Reglamento art. 43).

Las exportaciones no restan: el exportador recupera ese IVA por el art. 36 (ver
[exports.md](exports.md)).

Para una empresa de software cuyas ventas son todas afectas o de exportación, la
proporcionalidad no aplica. Aparece si emite facturas exentas (34).

## 6. Clasificación en el RCV

El SII registra las facturas recibidas y las deja por defecto como "del giro". La
empresa corrige el tipo de cada compra:

| Código | Tipo | Cuándo |
| --- | --- | --- |
| 1 | Del giro | Compra normal con derecho a crédito |
| 2 | Supermercados o comercios similares | Se declara aparte en el F29 |
| 3 | Bienes raíces | Adquisición de inmuebles |
| 4 | Activo fijo | Equipos y bienes durables de la operación |
| 5 | IVA uso común | Requiere el factor de proporcionalidad |
| 6 | Sin derecho a crédito (IVA no recuperable) | Con uno de los códigos de abajo |
| 7 | No corresponde incluir | No es necesaria para la actividad: ni crédito ni gasto |

Códigos de IVA no recuperable, una tabla distinta que solo se usa dentro del tipo
de compra 6: **1** compras destinadas a operaciones no gravadas
o exentas; **2** facturas registradas fuera de plazo; **3** gastos rechazados;
**4** entregas gratuitas recibidas; **9** otros.

Una factura a nombre de la empresa por algo personal se clasifica como 7 o como 6
con código 3; dejarla "del giro" es usar un crédito que no corresponde.

## 7. Remanente y activo fijo

- Si el crédito supera al débito, la diferencia queda como **remanente** para el
  mes siguiente, reajustado en UTM (art. 26 y 27). No se devuelve en dinero.
- Excepción: remanentes de **dos o más períodos consecutivos** originados en
  compras de **activo fijo** permiten pedir imputación a otros impuestos o
  devolución (art. 27 bis). Tiene requisitos y obligación de restituir; con el
  contador.
- Otra excepción: el exportador (art. 36).

## 8. Notas de crédito y débito

- Nota de crédito recibida: rebaja el crédito fiscal del período en que se recibe.
- Nota de débito recibida y registrada: lo aumenta.
- Ambas siguen la regla de los dos períodos siguientes si llegan con retraso.
- Una nota se concilia siempre con la factura a la que hace referencia.
