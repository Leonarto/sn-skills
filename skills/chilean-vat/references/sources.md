# Fuentes, pendientes y auditoría de skills de terceros

Regla del repo: la fuente de verdad es oficial; las ideas de terceros se leen, se
auditan y se reescriben con palabras propias. Esta skill **no instala ni descarga**
nada en tiempo de ejecución.

## Índice

1. [Fuentes oficiales](#1-fuentes-oficiales)
2. [Pendientes `[verificar]`](#2-pendientes-verificar)
3. [Skills de terceros auditadas](#3-skills-de-terceros-auditadas)
4. [Mantenimiento](#4-mantenimiento)

## 1. Fuentes oficiales

Leídas el 2026-12-20.

**Leyes y reglamentos** (Biblioteca del Congreso Nacional, <https://www.bcn.cl/leychile>)

- DL 825 de 1974, Ley sobre Impuesto a las Ventas y Servicios (idNorma 6369),
  versión con fecha 2026-02-05: arts. 2, 3 bis, 4, 5, 8 letras h) y n), 9, 11
  letra e), 12 letra E N°7, N°8 y N°16, 14, 23 a 27 bis, 35 A a 35 I, 36, 53 a 55,
  59 y 64.
- DS 55 de 1977, Reglamento del DL 825 (idNorma 8355): arts. 40, 41 y 43.
- DL 824, Ley sobre Impuesto a la Renta (idNorma 6368), versión 2026-10-17: arts.
  14 letra F, 31, 59 y 59 bis.
- Ley 19.983 (idNorma 233421), art. 3: aceptación de la factura.
- Leyes 21.210, 21.420 y 21.713: leídas a través del texto consolidado del DL 825
  y de las circulares del SII, no en su texto propio.
- DS 348 de 1975, recuperación del IVA exportador: versión publicada por el SII,
  actualizada a 2006.

**Servicio de Impuestos Internos** (<https://www.sii.cl>)

- Circular 42 de 2020 (servicios digitales) y Circular 12 de 2025 (Ley 21.713).
- Resolución Exenta 67 de 2020 y Resolución 107 de 2024, que la reemplaza
  (régimen simplificado; versión oficial en inglés).
- Portal de IVA a servicios digitales (<https://www.sii.cl/vat/>), su nómina de
  contribuyentes extranjeros inscritos y sus preguntas frecuentes sobre factura de
  compra.
- Circular 50 de 2022 (Ley 21.420) y Circular 26 de 2021 (software y SaaS).
- Circular 4 de 2017 y Resolución Exenta 61 de 2017 (acuse de recibo y RCV).
- Resoluciones Exentas 208 de 2009 y 81 de 2019 (devolución IVA exportador,
  F3600 y F3601).
- Instrucciones del Formulario 29 fechadas el 2024-11-12; Formato DTE versión 2.5
  de 2026-02 (códigos de documentos).
- Páginas de ayuda y preguntas frecuentes: uso del crédito fiscal, clasificación
  de compras, tabla de IVA no recuperable, postergación del IVA, plazos del F29,
  retención de honorarios, portal del exportador de servicios.

**Servicio Nacional de Aduanas** (<https://www.aduana.cl>)

- Compendio de Normas Aduaneras, capítulo IV, numeral 13.2 y apéndice III, con la
  Resolución Exenta 1931 de 2024.
- Resolución Exenta 2511 de 2007 y anexo de la Resolución 2976 de 2016 (listado
  de servicios).
- SICEX (<https://www.sicexchile.cl>).

**Proveedores**: páginas oficiales de ayuda de facturación de Anthropic, OpenAI,
GitHub, Cloudflare, Railway y Higgsfield, leídas directamente. NIC Chile
(<https://www.nic.cl>): tarifas y anuncio de 2023.

## 2. Pendientes `[verificar]`

Nada de esto se afirma en la skill como confirmado.

**Servicios digitales extranjeros**

1. Texto del Oficio SII 2627 del 18-12-2025, sobre recuperar el impuesto recargado
   por una entidad extranjera. Es el punto más importante: define si el IVA ya
   cobrado por un proveedor tiene salida.
2. Conducta de cada proveedor con clientes chilenos: si cobra 19 %, si acepta el
   RUT y deja de cobrarlo, si muestra el impuesto por separado. Las páginas de
   Adobe y Meta sobre Chile no se pudieron abrir; lo que se sabe viene de
   resúmenes de buscador.
3. Tipo de cambio para la factura de compra de un cargo en dólares.
4. Relación entre el código 39 y los códigos 515 / 587 del F29 para quien emite
   facturas de compra.
5. Tratamiento en renta del IVA cobrado por el proveedor que no se recupera.
6. Qué hacer con un cargo en que el proveedor ya recargó IVA respecto de la
   factura de compra.
7. Criterio del SII sobre cargos en tarjeta personal de un socio o trabajador,
   reembolsados por la empresa.
8. Que el número de usuario de la nómina se escriba con dígito verificador como
   aparece en la tabla de proveedores.

**Crédito fiscal y casos**

9. Base legal de la regla "factura pagada al contado se entiende con acuse de
   recibo".
10. Texto del Oficio SII 2714 de 2023 sobre la Universidad de Chile y que NIC
    Chile emita documento tipo 34.
11. Documento de respaldo y registro del IVA de una importación de bienes.
12. Pronunciamiento específico del SII sobre certificados de firma electrónica
    (se aplica la regla general: servicio afecto).

**Exportación**

13. Anexo vigente del listado de servicios calificados y sus códigos.
14. Versión vigente del DS 348 y si se dictó el decreto que anuncia el art. 36.
15. Tratamiento de suscripciones SaaS con muchos cobros pequeños a clientes
    extranjeros.
16. Obligaciones de información al Banco Central.

**F29 y postergación**

17. Códigos y líneas del F29 vigente en 2026, incluidos los de boletas
    electrónicas.
18. Cómo se aplica a una empresa nueva el requisito de 36 períodos declarados para
    postergar el IVA.

**Otros**

19. Si una boleta ya emitida puede reemplazarse por factura, y si hay vía para
    recuperar un crédito no usado dentro de los dos períodos.
20. Regularización de cargos de proveedores extranjeros sin factura de compra.
21. Venta afecta a cliente extranjero: documento y RUT de receptor; efecto de una
    calificación de Aduanas posterior a la prestación.
22. Cómo el emisor de una tarjeta distingue compras de empresa al aplicar el
    cambio de sujeto.

**Texto legal**

23. BCN lista una versión del DL 825 vigente desde 2026-03-01; el texto leído es
    el de 2026-02-05. No se compararon.

## 3. Skills de terceros auditadas

Leídas en un commit fijo el 2026-12-20. Búsqueda programática de caracteres
invisibles (ancho cero, bidi, bloque de etiquetas), comentarios HTML, blobs
codificados, hooks y permisos de herramientas: ninguna los tiene. No se copió
texto de ninguna y **no se usaron como fuente de hechos**.

| Fuente | Commit | Licencia | Veredicto | Qué se tomó y reparos |
| --- | --- | --- | --- | --- |
| `riquelmechile/Skills-Chile` — `tributacion-pyme-chile`, `facturacion-electronica-dte-chile` | `d454903` | MIT | Limpia | Fecha de verificación y revalidar lo posterior; estados respaldado / estimado / pendiente; no reconstruir IVA sin antecedente; no declarar sin evidencia. No cubre servicios extranjeros ni exportación |
| `openaccountants/openaccountants` — `cl-vat-return` (y encabezados de `cl-tax-overview`, `cl-cross-border`) | `dad3f3e` | AGPL-3.0 y licencia propia de contenido | Limpia con reparos | Lista explícita de no confirmados; supuestos conservadores cuando faltan datos; preguntar antes de calcular. **Reparo**: su sección final pide llamar a un conector remoto del proveedor para "cifras del día"; no se siguió ni se reprodujo. Su licencia restringe la reutilización: solo ideas de estructura |
| `keepsync-hub/ks-skill-hub` — `ks-skill-f29-reconciliar` | `c966961` | Sin licencia | Limpia | Conciliar con el RCV en vez de recalcular; PPM sin estimar; envío siempre humano. Omite el plazo legal del día 12 |
| `MatiasBalbontin/proaudita-cl` — `tributaria-chile`, `contador-cl` | `ba6b2d5` | Sin licencia | Limpia con reparos | Separar conocimiento de procedimiento. Sesgo comercial hacia su firma; datos que parecen desactualizados |
| `taxtic/claude-plugins-taxtic` — `checklist-f29` | `0f302e5` | MIT | Limpia con reparos | Idea de lista de chequeo previa. Tasa de retención de honorarios de otro año |
| `tontojil/PerfeckCode` — `sii-chile` | `be9b325` | MIT | Limpia | Regla núcleo en una línea; pares de ejemplo. Orientada a integración DTE, no a IVA |

Ninguna skill pública encontrada cubre el cambio de sujeto en servicios digitales
extranjeros, la factura de compra ni la exportación de servicios: esas partes
salen solo de las fuentes oficiales.

Los veredictos valen para esos commits. Reauditar antes de instalar cualquiera.

## 4. Mantenimiento

Al actualizar, en este orden:

1. Nómina de contribuyentes extranjeros inscritos (cambia cada semana) y conducta
   de los proveedores que la empresa usa.
2. Instrucciones vigentes del F29 y sus códigos.
3. Versión del DL 825 en BCN, en especial arts. 23, 35 A a 35 I, 36 y 64.
4. Tasa de retención de honorarios del año.
5. Lista de pendientes de arriba: cerrar los que el contador confirme, citando el
   documento.

Subir la versión en `SKILL.md` y la fecha de los datos.
