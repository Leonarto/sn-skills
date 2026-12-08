# Mapa legal chileno para software que cobra

**No es asesoría legal.** Estado al **2026-12-05**. Traduce normas a comportamiento
del software y marca cuándo llamar a un abogado. Lo marcado *sin verificar* no se leyó
en fuente primaria: no afirmarlo como hecho.

## Índice

1. [Checklist: norma → qué hace el software](#checklist-norma--qué-hace-el-software)
2. [Cuándo llamar a un abogado](#cuándo-llamar-a-un-abogado)
3. [Consumidor: Ley 19.496 y reglamento de comercio electrónico](#consumidor)
4. [Cobros recurrentes y mandatos](#cobros-recurrentes-y-mandatos)
5. [Fraude y desconocimiento: Ley 20.009](#fraude-y-desconocimiento-ley-20009)
6. [Documentos tributarios (SII)](#documentos-tributarios-sii)
7. [Datos personales y ciberseguridad](#datos-personales-y-ciberseguridad)
8. [Datos de tarjeta: PCI DSS](#datos-de-tarjeta-pci-dss)
9. [Perímetro regulatorio: recaudar para terceros](#perímetro-regulatorio-recaudar-para-terceros)
10. [Precio, recargos y moneda](#precio-recargos-y-moneda)
11. [Retención de registros](#retención-de-registros)
12. [Lo que cambió en 2024–2026](#lo-que-cambió-en-20242026)
13. [Sin verificar](#sin-verificar)

## Checklist: norma → qué hace el software

| # | Norma | El software debe |
| --- | --- | --- |
| 1 | Ley 19.496 art. 30; Decreto 6/2021 arts. 11 y 18 | Mostrar antes de pagar un resumen con el **total en CLP, impuestos incluidos**, y el despacho desglosado |
| 2 | Art. 12 A; Decreto 6 art. 16 | Enlazar los términos antes de contratar, guardar **versión y fecha de aceptación**, y enviar por correo confirmación con copia íntegra del contrato |
| 3 | Art. 3 bis | Mostrar el **derecho a retracto** (o su exclusión, solo en servicios) junto al precio antes del pago; permitir ejercerlo en línea; devolver todo en ≤ 45 días |
| 4 | Art. 17 A; Decreto 6 art. 17 | Informar al contratar cómo se termina; **cancelación autoservicio no más difícil que el alta**, sin exigir deuda al día |
| 5 | Art. 16 a) y b) | No cambiar precio ni plan unilateralmente: pedir nueva aceptación |
| 6 | Decreto 6 arts. 12–13 | Mostrar falta de stock antes de contratar; fecha o rango de entrega (días hábiles o corridos); seguimiento y canal de reclamos |
| 7 | Decreto 6 arts. 7 y 15 | Publicar razón social, RUT, domicilio, contacto y representante legal; canal de soporte |
| 8 | Art. 17 I; Ley 20.009 | Guardar el consentimiento del mandato; procesar la revocación por el mismo canal; conservar evidencia de autorización |
| 9 | DL 825; Res. Ex. SII 176/2020 | Emitir boleta o factura electrónica (o apoyarse en el voucher de tarjeta, según el modelo declarado); **boleta siempre en transferencias**; nota de crédito en reembolsos |
| 10 | Res. Ex. SII 44/2025 | Pedir nombre y RUT del pagador en boletas sobre 135 UF |
| 11 | Arts. 20–21 | Anunciar la garantía legal de 6 meses y ofrecer el flujo de reparación, cambio o devolución |
| 12 | Ley 20.956 art. 13 | No redondear cobros electrónicos |
| 13 | PCI DSS (contrato) | Redirección o campos alojados; no guardar CVV; controlar scripts de la página de pago |
| 14 | Ley 21.719 (desde 2027-10-15) | Base legal por dato, derechos con respuesta en 30 días, contratos con encargados, plan de brechas |
| 15 | Cód. Tributario art. 68 (plataformas) | Verificar inicio de actividades de los vendedores y reportar |

## Cuándo llamar a un abogado

Detener el diseño y pedir revisión legal cuando el proyecto:

- recibe dinero de compradores y paga a terceros (marketplace, recaudación), o
  guarda saldos de usuarios;
- quiere excluir el retracto, renovar automáticamente, o cambiar precios de planes
  vigentes;
- cobra recargo por medio de pago;
- procesa pagos de clientes o vendedores extranjeros (adquirencia transfronteriza);
- presta servicios a entidades financieras o podría ser "servicio esencial" bajo la
  Ley 21.663;
- redacta términos y condiciones o el texto del mandato de cargo automático (esta
  skill indica qué deben cubrir, no los redacta como definitivos).

## Consumidor

Ley 19.496 (texto refundido: <https://www.bcn.cl/leychile/navegar?idNorma=1160403>).

- **Retracto (art. 3 bis b)**: 10 días desde la recepción del producto o desde la
  contratación del servicio y antes de prestarlo, en contratos electrónicos o a
  distancia.
  - **Bienes**: ya no se puede excluir, salvo los que no pueden devolverse, perecen
    rápido, son a medida o de uso personal.
  - **Servicios**: se puede excluir solo informándolo de forma inequívoca,
    destacada y accesible **antes** de contratar y pagar. El reglamento de
    exclusiones (vigente desde 2025-02-28) pide el aviso junto al precio, de tamaño
    no menor, con las palabras "derecho a retracto" (*contenido visto en resumen de
    estudio jurídico*).
  - Se ejerce por los mismos medios usados para contratar.
  - Sin la confirmación escrita del art. 12 A, el plazo sube a **90 días**.
  - Devolución de todo lo pagado, sin descuentos, cuanto antes y en ≤ 45 días; en
    servicios, la parte no prestada.
- **Consentimiento (art. 12 A)**: no hay contrato si el consumidor no tuvo acceso
  claro a las condiciones y posibilidad de guardarlas o imprimirlas. Después, enviar
  confirmación escrita con copia legible.
- **Precio (art. 30)** total con impuestos antes de completar la compra.
  **Idioma y moneda (art. 32)**: información en español y en moneda de curso legal;
  otras monedas, como añadido.
- **Garantía legal (arts. 20–21)**: el consumidor elige reparación, cambio o
  devolución dentro de 6 meses; debe anunciarse en el sitio.
- **Contratos de adhesión**: son nulas las cláusulas de modificación o término
  unilateral, alzas no pactadas y límites a los canales para ejercer derechos
  (art. 16). El término no puede ser más gravoso que la contratación (art. 17 A).
- **Renovación automática**: no hay artículo específico; cae bajo arts. 12 A, 16 y
  17 A → abogado.
- **Correo comercial (art. 28 B)**: asunto, remitente y baja funcional.
- **Reglamento de Comercio Electrónico**, Decreto 6/2021
  (<https://www.bcn.cl/leychile/navegar?idNorma=1165504>): datos del vendedor
  (art. 7), características (9), condiciones de pago y costo total (10–11), stock
  (12), despacho (13), retracto (14), soporte (15), términos visibles (16), término
  de contratos recurrentes (17), resumen previo al pago y copia posterior (18). Los
  marketplaces muestran los datos de cada vendedor y siguen respondiendo.
- **Patrones oscuros**: sin norma dedicada, pero SERNAC los ha estudiado
  (suscripciones ocultas, precios por goteo). Evitarlos: casillas premarcadas,
  costos que aparecen al final, cancelación escondida.

## Cobros recurrentes y mandatos

- **Art. 17 I Ley 19.496**: el mandato de pago automático se revoca en cualquier
  momento con las mismas formalidades con que se otorgó, con efecto desde el
  período siguiente; el proveedor responde aunque un tercero ejecute la revocación.
  Está entre las reglas de productos financieros: su alcance a una suscripción con
  tarjeta inscrita es discutible → abogado. Diseñar como si aplicara.
- **Ley 20.009 art. 1** cubre "pagos y cargos automáticos": un cargo recurrente no
  reconocido es disputable.

## Fraude y desconocimiento: Ley 20.009

<https://www.bcn.cl/leychile/navegar?idNorma=236736> (con las reformas hasta la Ley
21.673).

- El usuario reclama al emisor dentro de 30 días hábiles bancarios desde el aviso,
  por operaciones de los 60 días corridos previos. El **emisor** debe probar que el
  usuario autorizó; el mero registro de la operación no basta necesariamente.
- El emisor restituye en 10 días hábiles bancarios hasta el umbral (fijado por
  decreto entre 15 y 35 UF; 35 UF según fuentes secundarias).
- **Comercio (art. 6)**: debe adoptar medidas de seguridad; sus deficiencias pesan
  al repartir responsabilidad y el emisor puede repetir contra él vía contrato
  (contracargos). De ahí la evidencia por pago de integration.md §11.
- La autenticación reforzada de la CMF (NCG 538, exigible desde 2026-08-01) obliga a
  emisores, no al comercio; aun así, no desactivar 3DS para "mejorar conversión".

## Documentos tributarios (SII)

- **DL 825** arts. 52–55: factura a contribuyentes de IVA, boleta al resto; solo
  electrónicas. Boleta de bienes al entregar; de servicios al percibir el pago.
- **Voucher como boleta** (Res. Ex. 176/2020 y 76/2021): el comprobante de pago con
  tarjeta u otro medio electrónico vale como boleta, también en ventas por
  internet. **Las transferencias bancarias quedan excluidas: siempre boleta.** Si
  el comercio emite boleta por todas sus ventas, declara ese modelo de emisión ante
  el SII para no duplicar.
- **Reembolsos**: anulación por el sistema de pago o nota de crédito; para
  recuperar el IVA la devolución debe ocurrir dentro de 6 meses.
- **Sobre 135 UF** a no contribuyentes de IVA: boleta con nombre y RUT del pagador
  y el medio de pago (Res. Ex. 44/2025).
- **Ley 21.713** (2024):
  - Proveedores de pago y **plataformas de intermediación** deben exigir a sus
    comercios o vendedores acreditar inicio de actividades y cumplimiento
    tributario, y reportar (Cód. Tributario art. 68). El SII ofrece una API de
    verificación. Fechas exactas de exigibilidad *sin verificar*.
  - Los bancos reportan al SII las cuentas con más de 50 abonos de 50 personas
    distintas en un día, semana o mes, o 100 de 100 en un semestre (art. 85 ter).
    Consecuencia práctica: no recaudar ventas a una cuenta personal.
  - El operador de una plataforma puede ser el contribuyente de IVA por ventas de
    vendedores no contribuyentes (DL 825 art. 3 bis).
- En el diseño: el documento tributario se emite después de la transición a `paid`,
  es idempotente por pago y queda enlazado al pago y a su eventual nota de crédito.

## Datos personales y ciberseguridad

- **Hoy rige la Ley 19.628.** La **Ley 21.719** entra en vigencia el **15 de
  octubre de 2027** (la Ley 21.855, de noviembre de 2026, la postergó; tutoriales
  anteriores dicen 1 de diciembre de 2026).
- Lo que traerá, y conviene construir ya:
  - base legal por dato (el pago se apoya en ejecución del contrato y obligación
    legal, no en consentimiento); consentimiento libre y revocable para lo demás;
  - derechos de acceso, rectificación, supresión, oposición, portabilidad y
    bloqueo, con respuesta en 30 días corridos y prueba de la respuesta;
  - deber de seguridad proporcional al riesgo y **notificación de brechas** a la
    Agencia sin dilación indebida; también a los titulares cuando hay datos
    económicos, financieros o bancarios;
  - contrato escrito con cada encargado (el proveedor de pagos lo es o es
    corresponsable: revisar su contrato) y mecanismo para transferencias
    internacionales;
  - multas de hasta 20.000 UTM y, en reincidencia de empresas grandes, porcentaje
    de ventas.
- Minimizar: no guardar más datos de pago que ids del proveedor, marca, últimos 4 y
  evidencia. Sin datos de tarjeta en logs ni analítica.
- **Ley 21.663** (ciberseguridad): los servicios esenciales incluyen medios de pago
  y servicios digitales; reporte de incidentes en 3 horas. Si alcanza a un SaaS
  concreto → abogado. **Ley 21.459**: delitos informáticos.

## Datos de tarjeta: PCI DSS

- Es obligación **contractual** (marcas y adquirente), no ley chilena. No se
  encontró norma chilena específica sobre guardar PAN o CVV.
- El CVV no se guarda nunca después de la autorización.
- Tipo de integración → cuestionario: redirección completa o iframe alojado por el
  procesador (SAQ A); página propia que controla cómo viajan los datos (SAQ A-EP);
  tocar o guardar PAN (SAQ D). Elegir siempre lo primero.
- Desde 2025-03-31, SAQ A exige confirmar que el sitio no es susceptible a ataques
  por scripts: CSP y control de scripts en la página que lanza el pago.

## Perímetro regulatorio: recaudar para terceros

Banco Central, Compendio de Normas Financieras Cap. III.J.2; Ley 20.950; Ley 21.521.

- **Operador** es quien liquida o paga a los comercios por el uso de tarjetas:
  requiere sociedad de giro exclusivo, registro en la CMF y capital mínimo.
- Un **PSP** que solo autoriza, captura, enruta o afilia queda fuera. Si además
  liquida a comercios por cuenta de un operador, es subadquirente y debe registrarse
  al superar umbrales de volumen. La adquirencia transfronteriza siempre exige ser
  operador.
- **Una plataforma que recibe el dinero de compradores y luego paga a vendedores
  está liquidando.** Sin contrato con un operador licenciado, opera sin registro.
- **Cómo quedar fuera** (inferencia de las definiciones, no criterio del
  regulador): usar el producto *split* o *mall* de un proveedor licenciado, donde
  el proveedor paga directo a cada vendedor y la plataforma solo recibe su
  comisión. Nunca pasar los fondos por la cuenta de la plataforma. Que el producto
  elegido (Webpay Mall, split de un PSP) abone a cada vendedor en **su propia
  cuenta** está *sin verificar*: confirmarlo por escrito con el proveedor antes de
  basar la arquitectura en ello.
- Guardar saldos de usuarios apunta a las reglas de emisores de prepago
  (Ley 20.950).
- Iniciadores de pago (Ley 21.521 art. 20) se registran en la CMF y no pueden
  custodiar fondos; Finanzas Abiertas parte en julio de 2027.
- **Lavado de activos** (Ley 19.913): un comercio o SaaS común no es sujeto
  obligado; emisores, operadores y fintech registradas sí.
- Todo esto → abogado antes de lanzar.

## Precio, recargos y moneda

- **Recargo por pagar con tarjeta**: *sin verificar* en la ley; los contratos de
  adquirencia suelen prohibirlo → abogado. **Descuento por medio de pago**: en
  general permitido, con el precio contado igual de visible.
- **Redondeo** (Ley 20.956): solo para pagos en efectivo.
- **Moneda**: informar en pesos; USD o UF como añadido. Obligaciones en moneda
  extranjera se pagan en pesos al tipo de cambio del día (Ley 18.010 art. 20). Para
  planes en UF, mostrar el monto en CLP antes de cada cobro y usar un índice
  objetivo declarado en el contrato.

## Retención de registros

| Registro | Plazo | Fuente |
| --- | --- | --- |
| Contabilidad y documentos tributarios | 3 años; 6 si no se declaró o hubo malicia | Cód. Tributario arts. 17 y 200 |
| Infracciones de consumo | 2 años desde que cesa la infracción | Ley 19.496 art. 26 |
| Infracciones de datos personales | 4 años (desde 2027) | Ley 21.719 art. 40 |
| Disputas de tarjeta | 60 días + 30 hábiles por ley; los contracargos de marca duran más | Ley 20.009 art. 4 |

Piso conservador para registros de pago y tributarios: **6 años**. Compatibilizar con
la minimización de datos personales (conservar lo necesario, no todo).

## Lo que cambió en 2024–2026

Tutoriales y ejemplos antiguos suelen equivocarse en:

- Ley 21.719 rige desde 2027-10-15, no desde 2026-12-01.
- El retracto ya no se puede excluir en bienes; devolución en ≤ 45 días.
- La garantía legal es de 6 meses, no 3.
- Restitución por fraude: 10 días hábiles bancarios; umbral por decreto.
- Boletas sobre 135 UF identifican al pagador.
- Plataformas y proveedores de pago verifican el inicio de actividades de sus
  vendedores; los bancos reportan cuentas con muchos abonos.
- El operador de una plataforma puede ser contribuyente de IVA por sus vendedores.
- Elegibilidad de SAQ A cambió el 2025-03-31.
- Finanzas Abiertas se postergó a julio de 2027.
- Stripe sigue sin operar para entidades chilenas; SOAP de Transbank está obsoleto.

## Sin verificar

- Número y texto del reglamento de exclusiones del retracto; decretos del umbral de
  35 UF.
- Texto completo de la NCG 538 y su efecto en compras con tarjeta.
- NCG 502, 514 y 569; fecha de inicio de la iniciación de pagos.
- Fechas de exigibilidad y resoluciones del art. 68 del Código Tributario; tasa de
  retención de IVA a vendedores incumplidores.
- IVA en SaaS nacional; legalidad del recargo por tarjeta.
- Posición de SERNAC sobre cancelación de pedidos pagados y renovación automática.
- Alcance del art. 17 I a suscripciones con tarjeta inscrita.
- Alcance de la Ley 21.663 a un SaaS común.
- Obligaciones de accesibilidad del checkout más allá del art. 17.
- Detalle de la Ley 20.950 y del Cap. III.J.1.
