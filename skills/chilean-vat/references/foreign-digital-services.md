# Servicios digitales de proveedores extranjeros

IA, nube, SaaS y publicidad contratados a empresas sin domicilio en Chile. Datos
vistos el **2026-12-20**. Fuentes en [sources.md](sources.md).

## Índice

1. [La regla en tres líneas](#1-la-regla-en-tres-líneas)
2. [Qué servicios están gravados](#2-qué-servicios-están-gravados)
3. [Dos caminos según quién compra](#3-dos-caminos-según-quién-compra)
4. [Registrar el RUT con el proveedor](#4-registrar-el-rut-con-el-proveedor)
5. [La factura de compra](#5-la-factura-de-compra)
6. [Cómo se declara](#6-cómo-se-declara)
7. [Si el proveedor ya cobró IVA](#7-si-el-proveedor-ya-cobró-iva)
8. [Proveedor por proveedor](#8-proveedor-por-proveedor)
9. [Impuesto Adicional](#9-impuesto-adicional)
10. [Tarjeta personal y reembolsos](#10-tarjeta-personal-y-reembolsos)

## 1. La regla en tres líneas

- Una empresa contribuyente de IVA **no debe pagarle IVA al proveedor extranjero**.
  Le informa su RUT, el proveedor cobra el valor neto, y la empresa emite una
  **factura de compra** por cada cargo.
- El IVA de esa factura de compra se declara como débito retenido y, si el servicio
  es del giro, **es al mismo tiempo crédito fiscal**: no sale dinero.
- Si el proveedor cobra el 19 % porque no tiene el RUT, ese IVA **no da crédito**:
  es costo.

## 2. Qué servicios están gravados

Art. 8 letra n): servicios remunerados de prestadores domiciliados o residentes en
el extranjero:

1. intermediación de servicios prestados en Chile o de ventas que originen una
   importación;
2. contenido de entretenimiento digital (video, música, juegos, textos, libros);
3. **puesta a disposición de software, almacenamiento, plataformas o
   infraestructura informática** (el SII incluye SaaS, PaaS e IaaS);
4. **publicidad**, por cualquier medio.

Desde el 1 de noviembre de 2024 el SII trata como gravados, además, los otros
servicios afectos prestados en forma remota, y las presunciones de uso en Chile
rigen para todos ellos. Se presume utilizado en Chile si concurren dos de: IP en
Chile, medio de pago emitido o registrado en Chile, domicilio de facturación en
Chile, SIM chilena (art. 5).

## 3. Dos caminos según quién compra

| | Comprador **no** contribuyente de IVA | Comprador **contribuyente** de IVA |
| --- | --- | --- |
| Régimen | Simplificado (art. 35 A) | Cambio de sujeto (art. 11 letra e) |
| Quién cobra el IVA | El proveedor recarga 19 % y lo paga al SII | Nadie: el proveedor no lo recarga |
| Documento | Ninguno tributario: el proveedor está liberado de emitirlos (art. 35 C) | Factura de compra emitida por la empresa |
| Quién declara | El proveedor | La empresa, en su F29 |
| ¿Crédito fiscal? | **No** | **Sí**, según las reglas generales |

El proveedor aplica el primer camino **por defecto**. El SII dice que es
responsabilidad exclusiva del comprador informar que es contribuyente de IVA
indicando su RUT, y que sin esa comunicación el proveedor debe recargar el
impuesto. El proveedor no está obligado a verificar lo que el cliente le informa.

Existe además un mecanismo aparte para proveedores que no se inscriben: el emisor
de la tarjeta recarga el IVA al titular cuando el comercio figura en una nómina
distinta, la de cambio de sujeto para emisores de tarjetas. El SII indica que
aplica solo a compradores no contribuyentes. Cómo distingue el emisor una compra
de empresa de una personal `[verificar]`.

## 4. Registrar el RUT con el proveedor

Por cada cuenta, antes del próximo cobro:

1. La cuenta está a nombre de la **empresa** (razón social, dirección).
2. En facturación, completar el campo de identificación tributaria (*Tax ID*,
   *VAT ID*, RUT) con el RUT de la empresa y, si lo pide, declarar que es
   contribuyente de IVA o cuenta de empresa.
3. Revisar el **siguiente** *invoice*: no debe traer IVA chileno. En varios
   proveedores el cambio vale solo para cobros futuros.
4. Guardar una captura de la configuración con fecha.

Los planes de consumo personal a veces no ofrecen ese campo: usar el plan de
empresa, equipo o API, que sí lo tiene.

## 5. La factura de compra

Documento electrónico tipo 46, emitido por la empresa compradora.

- **Cuándo**: en el mismo mes en que se produce el cargo en el medio de pago.
- **Cuántas**: una por cada cargo. El SII indica que no se puede agrupar varios
  pagos de un proveedor en un documento mensual.
- **RUT del proveedor**: su número de usuario en la "Nómina de contribuyentes
  extranjeros inscritos" del SII. Si no está inscrito, **55.555.555-5**.
- **Contenido**: valor neto, más 19 % de IVA a retener, menos 19 % de IVA retenido.
  El total es igual al neto pagado al proveedor.
- **Anulación**: con nota de crédito.
- **Cargos anteriores sin factura de compra**: si el proveedor no cobró IVA y
  nunca se emitió la factura de compra, hay impuesto retenido sin declarar. Se
  regulariza con el contador (emisión tardía y rectificación del F29); el
  procedimiento y sus recargos `[verificar]`.
- **Moneda**: el tipo de cambio con que se convierte el cargo en dólares
  `[verificar]`.
- Guardar junto a ella el *invoice* del proveedor.

## 6. Cómo se declara

En el F29 del mes del cargo (confirmar los códigos en las instrucciones vigentes):

- **Débito**: el IVA retenido va en el código **39**, IVA retenido a terceros por
  cambio de sujeto con retención total. Se registra manualmente.
- **Crédito**: la factura de compra emitida como agente retenedor se cuenta entre
  las facturas con derecho a crédito, códigos **519** (cantidad) y **520** (monto).
- Las facturas de compra aparecen también en el código 515 / 587, facturas de
  compra recibidas con retención total; cómo se relaciona con el 39 para quien las
  emite `[verificar]`.

Si el servicio es del giro y todas las ventas son gravadas o de exportación, débito
y crédito se compensan. Si hay ventas exentas, el crédito se prorratea y la
diferencia se paga.

No emitir la factura de compra es un incumplimiento aunque el efecto neto sea
cero: el impuesto retenido queda sin declarar.

## 7. Si el proveedor ya cobró IVA

- Ese IVA no es crédito fiscal: no consta en una factura (art. 25, art. 35 C).
- En 2020 el SII permitió transitoriamente usarlo como crédito; esa regla terminó
  el **30 de septiembre de 2020**.
- Qué hacer:
  1. registrar el RUT para que no se repita;
  2. pedir al proveedor la devolución del impuesto de los cobros ya hechos (la ley
     le permite descontar lo que devuelva); muchos responden que el cambio solo
     aplica hacia adelante;
  3. contabilizar el IVA no devuelto como parte del costo del servicio, con el
     tratamiento de renta que indique el contador `[verificar]`.
- Se decide **cargo por cargo**, mirando el *invoice*: si no trae impuesto,
  factura de compra; si trae 19 %, no se emite factura de compra por ese cargo
  mientras el contador no lo confirme, porque el impuesto se pagaría dos veces
  `[verificar]`. En un mes de transición habrá cargos de las dos clases.
- El SII emitió el Oficio 2627 del 18-12-2025 sobre "posibilidad de recuperar
  impuesto recargado" por una entidad extranjera. Su texto no se pudo leer
  `[verificar]`: revisarlo antes de dar por perdido un monto relevante.

## 8. Proveedor por proveedor

Estado en la nómina del SII de contribuyentes extranjeros inscritos, descargada
el 2026-12-20 (se actualiza cada semana). El número es el que va como RUT en la
factura de compra; confirmar en la nómina y contra la entidad que aparece en el
*invoice*. La nómina trae el número corrido; el guion antes del último carácter
se agregó aquí `[verificar]`.

| Proveedor | En la nómina | Entidad (número de usuario) | Campo de identificación tributaria |
| --- | --- | --- | --- |
| Anthropic (Claude) | Sí | Anthropic, PBC (59250690-4) | Sí, opcional según la dirección |
| OpenAI | Sí | OpenAI OpCo, LLC (59256130-1) | Sí |
| GitHub | Sí | GitHub, Inc. (59293040-4) | Texto libre en los recibos |
| Railway | Sí | Railway Corporation (59334000-7) | Sí |
| Adobe | Sí | Adobe Systems Software Ireland Ltd (59292560-5) | Sí, RUT `[verificar]` |
| Higgsfield | Sí | Higgsfield Inc (59335220-K) | Sí, en planes pagados |
| Meta Ads | Sí | Meta Platforms Ireland Limited (59292780-2) | Sí, RUT en la cuenta publicitaria `[verificar]` |
| Cloudflare | No aparece | Usar 55.555.555-5 | Sí |
| Resend | No aparece | Usar 55.555.555-5 | Sí |

También aparecen Google (tres entidades), Amazon Web Services, Microsoft, Slack,
Zoom, Supabase, DigitalOcean, Atlassian, Canva, Twilio y Paddle. No aparecen
Vercel, Stripe, Notion ni Figma.

Lo que **no** está confirmado en la página oficial de cada proveedor
`[verificar]`:

- Que cobren 19 % a clientes en Chile sin identificación tributaria, y que dejen
  de cobrarlo al ingresar un RUT. Solo Adobe y Meta lo dicen expresamente para
  Chile, y esas dos páginas se conocen por resúmenes de buscador, no por lectura
  directa.
- Que acepten el formato del RUT chileno en el campo.
- Que el *invoice* muestre el impuesto por separado (Railway sí lo declara).

Lo confirmado: Anthropic, OpenAI y Cloudflare indican que los cambios en la
identificación tributaria aplican solo a facturas futuras; Higgsfield indica que
las ya emitidas no se reemiten.

La forma de confirmarlo en un caso real es mirar el último *invoice*: si trae una
línea de impuesto, se está pagando IVA sin derecho a crédito.

## 9. Impuesto Adicional

Los pagos al extranjero pueden estar afectos a Impuesto Adicional (art. 59 de la
Ley de la Renta). Para lo que compra una empresa de software:

- **Software estándar**: exento de Impuesto Adicional y, por eso, gravado con IVA
  (art. 59 inc. 1°; art. 12 letra E N°7).
- **Empresas Pro Pyme** (art. 14 letra D) con ingresos promedio de hasta
  100.000 UF: los pagos por publicidad en el extranjero y por uso y suscripción de
  plataformas tecnológicas de internet están exentos del Impuesto Adicional del
  art. 59 N°2 (art. 14 letra F), y quedan afectos a IVA.
- **Otros servicios desde el extranjero** (un consultor o desarrollador
  independiente, software a medida, asesorías): pueden estar afectos a Impuesto
  Adicional con retención, y en ese caso exentos de IVA. Consultar al contador
  antes de pagar.

## 10. Tarjeta personal y reembolsos

- La ley hace sujeto del IVA al **beneficiario del servicio que sea
  contribuyente**, sin distinguir el medio de pago. Si la cuenta está a nombre de
  la empresa con su RUT, corresponde la factura de compra aunque el cargo se haya
  hecho en una tarjeta personal. No hay pronunciamiento del SII específico sobre
  ese caso `[verificar]`.
- Si la cuenta es **personal** (nombre y dirección de una persona, sin RUT de
  empresa), el proveedor aplica el régimen de consumidor y recarga IVA: no hay
  crédito, aunque la empresa reembolse.
- Para la renta, un gasto en el extranjero se acredita con el documento emitido
  allá que identifique al prestador y su domicilio, la naturaleza de la operación,
  la fecha y el monto (art. 31 de la Ley de la Renta). El reembolso se documenta
  con una rendición que una el *invoice*, el cargo en la tarjeta y la
  transferencia.
- Lo sano: tarjeta de la empresa en cuentas de la empresa. El reembolso es la
  excepción y se deja escrito.
