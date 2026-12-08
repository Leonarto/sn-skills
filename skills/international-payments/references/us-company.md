# Empresa en EE. UU. para cobrar, siendo no residente

Hechos vistos el **2026-12-05**, no una recomendación de estructura. La decisión de
constituir, el tipo de entidad y sus efectos tributarios en EE. UU. **y en Chile**
(residencia fiscal, rentas de fuente extranjera, declaración de inversiones en el
exterior) requieren contador y abogado en ambos países antes de actuar.

## Qué habilita y qué no

- Habilita abrir cuentas en procesadores que no operan para entidades chilenas
  (Stripe) y en varios merchant of record, y vender en USD con abono a una cuenta
  de EE. UU.
- No es necesaria para **trabajar para** empresas de EE. UU.: el cliente cobra en
  su propia cuenta y el desarrollador factura sus servicios. Tampoco para vender
  SaaS global: un merchant of record que acepte vendedores chilenos puede bastar
  (verificar países admitidos).
- Trae obligaciones anuales aunque no haya ventas: agente registrado, impuestos o
  tasas estatales y declaraciones federales.

## Constitución

| Servicio | Precio visto | Incluye |
| --- | --- | --- |
| Stripe Atlas | USD 500 | C-corp o LLC en Delaware, trámite del EIN, documentos, primer año de agente registrado (luego USD 100/año) |
| Firstbase | USD 99 + tasa estatal | Agente registrado USD 299/año; declaración para LLC de un solo dueño extranjero ofrecida aparte |
| doola | Desde USD 297/año + tasas | EIN y agente registrado |
| Clerky | USD 427 por uso | Solo C-corp en Delaware |

Sin SSN ni dirección en EE. UU., obtener el EIN puede tardar varias semanas.

## LLC o C-corp, en lo que toca a pagos y banca

- Los requisitos de procesadores y bancos vistos no distinguen por tipo de entidad.
- La diferencia observada es tributaria y de reportes: una LLC de un solo dueño
  extranjero es una entidad transparente que debe presentar el **Formulario 5472**
  con un 1120 pro forma cada año, por correo o fax, informando aportes y retiros
  entre el dueño y la empresa. La multa por no presentarlo es de USD 25.000.
- Las herramientas de inversión de riesgo asumen C-corp de Delaware.

## Cuenta en Stripe

- Requiere identificador tributario verificable (EIN) y verificación de las
  personas asociadas. El artículo de soporte de Stripe pide el SSN de cada persona
  asociada incluso con EIN; cómo se verifica un representante sin SSN ni ITIN
  (pasaporte u otro documento) está *sin verificar*: confirmarlo con Stripe o con
  el servicio de constitución **antes** de pagar la constitución.
- Requisito exacto de cuenta bancaria y dirección en EE. UU.: *sin verificar*.

## Banca

- **Mercury**: acepta no residentes con empresa constituida en EE. UU. y pasaporte
  como identificación (*visto vía buscador; lista de países excluidos sin
  verificar*).
- **Relay**: acepta empresas de EE. UU. con dueños no residentes que tengan
  presencia operativa en EE. UU.; tiene lista de países excluidos (*sin
  verificar*).
- **Brex**: exige operaciones y dirección física en EE. UU.; una dirección virtual
  requiere un beneficiario final presente en el país.

La apertura no está garantizada: los bancos revisan caso a caso.
Al citar estos datos al usuario, conservar la marca *sin verificar*.

## Reportes

- **Beneficiarios finales (Corporate Transparency Act)**: desde 2025, y de forma
  permanente desde agosto de 2026, las empresas **constituidas en EE. UU.** no
  reportan, sin importar quién sea el dueño. Solo reportan entidades constituidas
  en el extranjero registradas para operar en un estado.
- **Formulario 5472**: ver arriba.
- Impuesto de franquicia o tasa anual del estado de constitución, y registro como
  entidad foránea en el estado donde se opere físicamente, si corresponde.
- Sales tax, IVA y demás obligaciones de legal.md aplican a la empresa nueva desde
  la primera venta.

## Orden sugerido de verificación antes de decidir

1. ¿El caso se resuelve sin empresa (cliente cobra en su cuenta, o merchant of
   record que acepta Chile)?
2. Contador en Chile y en EE. UU.: efectos tributarios de la estructura.
3. Confirmar por escrito con el procesador y el banco que aceptan el perfil
   (no residente, sin SSN) antes de constituir.
4. Recién entonces constituir, abrir cuentas y dejar calendarizadas las
   obligaciones anuales.
