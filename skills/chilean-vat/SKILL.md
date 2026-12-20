---
name: chilean-vat
description: >
  Guía del IVA chileno (DL 825) para empresas contribuyentes, en especial de software
  y SaaS en régimen Pro Pyme: decide si el IVA de una compra es crédito fiscal
  recuperable, con qué documento se respalda y cómo se declara. Cubre los requisitos
  del crédito fiscal (art. 23, factura a nombre de la empresa, giro, RCV, plazos,
  facturas reclamadas, proporcionalidad), los servicios digitales extranjeros
  (Claude, OpenAI, GitHub, Meta Ads y similares: registrar el RUT, factura de
  compra, régimen simplificado), la exportación de
  servicios (calificación de Aduanas, factura 110, DUS por SICEX, devolución del art.
  36), las ventas (afecta, exenta, exportación) y el F29 con postergación Pro Pyme.
  Usar al preguntar si se recupera el IVA de una compra o suscripción, antes de pagar
  o contratar un servicio, al revisar el Registro de Compras y Ventas o preparar el
  F29, al facturar a un cliente chileno o extranjero, al reembolsar gastos pagados
  con tarjeta personal. Para cobros y pasarelas usar chilean-payments.
---

# Chilean VAT (IVA)

El IVA de una compra se recupera solo si se cumplen **a la vez** tres cosas: el
documento correcto, a nombre de la empresa, por algo del giro. Lo que falla casi
siempre es el documento, y eso se decide **antes de pagar**. Esta skill responde,
para cada compra o venta, si el IVA es crédito fiscal, cómo se respalda y dónde se
declara.

Versión: **v1.0** · Normas y proveedores vistos el **2026-12-20**.

## Antes de usar cualquier dato de esta skill

- **No es asesoría tributaria.** Ordena la norma y dice qué preguntar; las
  decisiones con monto relevante, las devoluciones y todo lo marcado `[verificar]`
  pasan por el contador de la empresa.
- **Lo marcado `[verificar]` no se afirma.** Se dice que no está confirmado en
  fuente oficial y dónde confirmarlo. La lista completa está en
  [sources.md](references/sources.md).
- **Normas, códigos del F29 y conducta de los proveedores cambian.** Las cifras
  escritas en esta skill sin marca se pueden decir, indicando que son las vigentes
  a la fecha de arriba. Si la consulta es por un período posterior, o hay acceso a
  sii.cl o a la página del proveedor, confirmarlas primero.
- **El F29 es una declaración jurada.** El agente prepara, concilia y explica; no
  presenta declaraciones, no emite documentos tributarios ni solicita devoluciones
  sin confirmación explícita de la persona responsable.
- **Sin datos personales.** RUT de personas, números de tarjeta y cartolas no se
  copian a documentos del proyecto.

## Referencias

| Archivo | Leer cuando |
| --- | --- |
| [cases.md](references/cases.md) | se pregunta "¿recupero el IVA de esto?" por una compra concreta; trae la tabla de casos y la lista de chequeo antes de pagar |
| [credit.md](references/credit.md) | se necesita el detalle del crédito fiscal: requisitos, qué lo pierde, plazos, factura reclamada, proporcionalidad, RCV, remanente |
| [foreign-digital-services.md](references/foreign-digital-services.md) | el proveedor es extranjero (IA, nube, SaaS, publicidad): quién cobra el IVA, registrar el RUT, factura de compra, proveedor por proveedor |
| [exports.md](references/exports.md) | se vende a clientes sin domicilio en Chile: exención, calificación de Aduanas, factura 110, DUS, devolución del IVA |
| [sales-and-f29.md](references/sales-and-f29.md) | se emite una factura, se elige tipo de documento, se prepara el F29 o se evalúa postergar el IVA |
| [sources.md](references/sources.md) | se quiere la fuente oficial de una regla, la lista de `[verificar]` o las skills de terceros auditadas |

## Modo "¿recupero el IVA?"

Recorrer en orden. El análisis termina en cuanto un paso descarta el crédito.

1. **¿La operación tiene IVA?** Boleta de honorarios, factura exenta (34) y
   documentos extranjeros sin IVA chileno no traen impuesto que recuperar.
2. **¿Hay un documento que da crédito?** Solo la factura electrónica (33), la nota
   de débito y la **factura de compra (46)** que emite la propia empresa por
   servicios del extranjero. Boleta, comprobante de tarjeta, recibo o *invoice*
   extranjero con IVA cobrado bajo el régimen simplificado: no.
3. **¿Está a nombre (RUT) de la empresa** y con el IVA separado?
4. **¿Se relaciona con el giro** y con operaciones afectas o de exportación? Uso
   personal, automóviles y sus gastos, y supermercado sin justificación: no.
5. **¿Está en el RCV, sin reclamo, dentro de plazo?** El período en que se recibe;
   hasta los dos siguientes solo si llegó o se registró con retraso no imputable a
   la empresa.
6. **¿Hay ventas exentas** en el período? Si las hay, el IVA de uso común se
   recupera solo en proporción; si no, entero.

Responder con este formato, una fila por compra:

```
Compra · Documento · ¿IVA recuperable? · Por qué (norma) · Qué hacer
```

"¿IVA recuperable?" admite cuatro valores: **Sí**, **No**, **No trae IVA**,
**Falta dato** (y decir cuál). Cuando la respuesta es "No" por el documento, decir
si todavía se puede corregir (pedir factura, registrar el RUT con el proveedor) o
si ese IVA ya es costo.

## Reglas núcleo

1. **Factura, no boleta, y a nombre de la empresa.** Se pide antes de pagar; después
   rara vez se corrige.
2. **Proveedor extranjero de servicios digitales: registrar el RUT de la empresa en
   la cuenta.** Así el proveedor no cobra IVA y la empresa emite una factura de
   compra por cada cargo, cuyo IVA es débito y crédito a la vez. Si el proveedor
   cobra el 19 % por no tener el RUT, ese IVA no da crédito.
3. **Cuentas a nombre de la empresa y medios de pago de la empresa.** Lo que
   decide es la cuenta: en una cuenta personal el proveedor cobra IVA como a un
   consumidor y ese IVA no da crédito aunque la empresa reembolse. Una cuenta de
   la empresa pagada excepcionalmente con tarjeta personal sigue el camino de la
   factura de compra.
4. **Una venta al extranjero no es exenta por ser al extranjero.** Lo es si Aduanas
   califica el servicio como exportación y hay factura de exportación y DUS; si no,
   lleva 19 %.
5. **Cada cifra dice de dónde sale**: RCV, documento, F29 anterior o estimación. Un
   crédito estimado no es un crédito respaldado.
6. **Ante la duda, el supuesto conservador**: sin factura no hay crédito; sin DUS ni
   calificación la venta es afecta; lo dudoso se clasifica aparte y se consulta.
7. **No se inventan salidas.** Si la skill no trae una regla para el caso (un
   plazo vencido, una calificación posterior a la venta, un documento que
   reemplaza a otro), se dice que no está cubierto y se deriva al contador.

## Modo revisión de período (RCV y F29)

1. Fijar período, régimen y si hubo ventas exentas o de exportación.
2. Tomar el RCV del SII como base; no recalcular desde planillas.
3. Clasificar cada compra (del giro, activo fijo, supermercado, uso común, sin
   derecho a crédito, no incluir) según [credit.md](references/credit.md).
4. Listar los cargos de proveedores extranjeros del mes y verificar que cada uno
   tenga su factura de compra.
5. Entregar brechas: documentos faltantes, facturas por reclamar o aceptar, cargos
   sin factura de compra, IVA cobrado por proveedores extranjeros.
6. Dejar el F29 como borrador para revisión humana, con los códigos de
   [sales-and-f29.md](references/sales-and-f29.md).

## Skills complementarias

- `chilean-payments`: cobros, pasarelas y boleta en ventas en línea.
- `international-payments`: ventas desde una empresa de EE. UU., sales tax e IVA
  europeo.

## Versiones

- **v1.0** (2026-12-20): crédito fiscal, servicios digitales extranjeros,
  exportación de servicios, ventas y F29, tabla de casos. Fuentes: DL 825 y su
  reglamento, circulares y resoluciones del SII, Compendio de Normas Aduaneras, y
  estructura tomada de seis skills públicas auditadas.
