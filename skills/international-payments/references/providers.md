# Catálogo internacional de proveedores de pago

Datos vistos el **2026-12-05** en fuentes oficiales salvo donde dice *sin verificar*.
Precios en USD para cuentas de EE. UU. Confirmar antes de programar o cotizar.

## Índice

1. [Primera decisión: procesador o merchant of record](#primera-decisión-procesador-o-merchant-of-record)
2. [Matriz de decisión](#matriz-de-decisión)
3. [Stripe](#stripe)
4. [Merchant of record](#merchant-of-record)
5. [Otros procesadores](#otros-procesadores)
6. [Facturación y cobro por uso](#facturación-y-cobro-por-uso)
7. [Marketplaces y plataformas](#marketplaces-y-plataformas)
8. [Pagos bancarios](#pagos-bancarios)
9. [LatAm transfronterizo y payouts](#latam-transfronterizo-y-payouts)
10. [Apps móviles](#apps-móviles)
11. [Sin verificar](#sin-verificar)

## Primera decisión: procesador o merchant of record

| | Procesador (PSP) | Merchant of record (MoR) |
| --- | --- | --- |
| Vendedor legal | La empresa del proyecto | El proveedor, que revende |
| Sales tax / IVA / GST | Los registra, cobra y declara la empresa (con un motor de impuestos) | Los asume el proveedor |
| Disputas y fraude | De la empresa | Del proveedor, en general |
| Comisión | ~2,9 % + 30 ¢ más extras | ~4–5 % + 40–50 ¢ |
| Control del checkout y los datos | Total | Limitado |
| Qué vende | Cualquier cosa | Casi siempre solo digital |

Regla práctica: equipo pequeño que vende SaaS o contenido digital a muchos países y
no quiere registrarse en impuestos → MoR. Empresa con contador, volumen, bienes
físicos, B2B con facturas o marketplace → procesador.

## Matriz de decisión

| Caso | Recomendación |
| --- | --- |
| SaaS por suscripción de un cliente de EE. UU. | Cuenta Stripe **del cliente**: Checkout Sessions + Billing + Customer Portal + Stripe Tax |
| SaaS global, equipo mínimo, sin registros de impuestos | MoR: Paddle, Stripe Managed Payments (requiere entidad en país elegible), Polar o Dodo |
| Cobro por uso | Medidores de Stripe Billing; Metronome u Orb si la tarificación es compleja |
| Marketplace con pagos a vendedores | Stripe Connect (cargos destino o cargos y transferencias separadas). Managed Payments no admite Connect |
| Facturas B2B con ACH o transferencia | Stripe Invoicing con ACH Direct Debit o transferencia bancaria |
| E-commerce de bienes físicos en EE. UU. | Procesador + motor de impuestos (los MoR vistos son solo digitales) |
| Vender a UE / Reino Unido | MoR, o procesador + registro de IVA (OSS). El checkout alojado resuelve SCA / 3DS |
| Vender a LatAm con medios locales | dLocal, EBANX o Rapyd; Pix vía Stripe donde esté disponible. En Chile: `chilean-payments` |
| Compras digitales dentro de app móvil | Ver [Apps móviles](#apps-móviles) |

## Stripe

Opción por defecto cuando hay entidad en un país soportado. **Chile no está en la
lista de países** (en LatAm solo Brasil y México): un negocio chileno sin entidad
extranjera no puede abrir cuenta. Sí puede ser *receptor de pagos* de una plataforma
Connect de EE. UU.

| Concepto | Precio visto (<https://stripe.com/pricing>) |
| --- | --- |
| Tarjetas nacionales | 2,9 % + 30 ¢ |
| Tarjetas internacionales | +1,5 % |
| Conversión de moneda | +1 % |
| ACH Direct Debit | 0,8 %, tope USD 5 |
| Disputa recibida | USD 15 (y USD 15 más al disputarla, devueltos solo si se gana) |
| Billing | 0,7 % del volumen facturado |
| Tax (básico) | 0,5 % por transacción, o USD 0,50 por API, donde hay registro |
| Managed Payments (MoR) | 3,5 % sobre las comisiones de pago |
| Atlas (constituir empresa) | USD 500 |

- Primer abono típico 7–14 días después del primer pago real; luego ~2 días hábiles
  en EE. UU.
- SDK oficiales: npm `stripe`, `@stripe/stripe-js`, `@stripe/react-stripe-js`,
  `@stripe/stripe-react-native`; PyPI `stripe`; Go `stripe-go`; gem `stripe`;
  `stripe/stripe-php`; `stripe-java`; `Stripe.net`.
- Detalle técnico en [integration.md](integration.md). Docs: <https://docs.stripe.com>

## Merchant of record

| Proveedor | Comisión vista | Notas |
| --- | --- | --- |
| **Paddle** | 5 % + 50 ¢ | Incluye impuestos, fraude, contracargos y soporte al comprador. Webhook firmado. npm `@paddle/paddle-node-sdk`, `@paddle/paddle-js`. <https://developer.paddle.com> |
| **Stripe Managed Payments** | 3,5 % + comisiones de pago | Solo productos digitales, solo con Checkout o Payment Links, acceso por revisión de elegibilidad. Entidad en EE. UU., Canadá, gran parte de Europa, Australia, Hong Kong, Japón o Singapur |
| **Polar** | 5 % + 50 ¢ (o 3,8 % + 40 ¢ con plan de USD 20/mes); +1,5 % tarjetas no estadounidenses | Enfocado en desarrolladores. Países de vendedor admitidos *sin verificar* |
| **Dodo Payments** | 4 % + 40 ¢; +1,5 % internacional; +0,5 % suscripciones | Países de vendedor admitidos *sin verificar* |
| **FastSpring** | No publicada | — |
| **Lemon Squeezy** | — | **En cierre**: sin altas nuevas desde 2026-11-16; deja de procesar el 2027-03-31; migración a Stripe Managed Payments. No iniciar proyectos nuevos; si un proyecto existente lo usa, planificar la migración |

Antes de elegir un MoR: confirmar que acepta vendedores del país de la entidad, que
el tipo de producto está permitido y cómo y cuándo paga (moneda, mínimo, plazo).

## Otros procesadores

- **Adyen**: interchange++ (USD 0,13 + tarifa del medio; Visa/Mastercard
  interchange + 0,60 %); puede aplicar factura mínima. Para volumen alto y muchos
  países. Flujo recomendado: Sessions. Webhook firmado dentro del cuerpo. npm
  `@adyen/api-library`, `@adyen/adyen-web`. <https://docs.adyen.com>
- **PayPal / Braintree**: checkout actual con JS SDK v6 + Orders v2. Útil como
  medio adicional (billetera PayPal, Venmo), más caro que tarjeta directa. npm
  `@paypal/paypal-server-sdk`, `braintree`. Comisiones exactas *sin verificar*.
- **Checkout.com, Square, Authorize.net**: existen como alternativas; nada
  verificado en esta revisión.

## Facturación y cobro por uso

- **Stripe Billing**: suscripciones, pruebas, cupones, prorrateo, cobranza
  (reintentos y correos) y medidores de uso. Suficiente para la mayoría.
- **Chargebee, Recurly**: capa de facturación sobre un procesador, cuando se
  necesita independencia del procesador o flujos de cotización y facturación
  complejos. Precios *sin verificar*.
- **Metronome, Orb**: medición y tarificación por uso a gran escala (créditos,
  compromisos, precios por contrato). Precios *sin verificar*.

No construir un motor de facturación propio si el del proveedor alcanza: el
prorrateo, los reintentos y los impuestos por factura son donde nacen los errores.

## Marketplaces y plataformas

**Stripe Connect** (<https://docs.stripe.com/connect>):

- Los tipos Standard / Express / Custom están marcados como heredados. Las
  plataformas nuevas usan **Accounts v2**: configuraciones (`merchant`, `customer`,
  `recipient`), tipo de panel (`full`, `express`, `none`) y quién asume comisiones
  y pérdidas (`stripe` o `application`).
- Tipos de cargo: **directo** (el vendedor es el comercio; la plataforma cobra una
  comisión), **destino** (la plataforma cobra y Stripe transfiere al vendedor) y
  **cargos y transferencias separadas** (varios vendedores por compra).
  `on_behalf_of` hace al vendedor el negocio de registro.
- Decidir temprano quién responde por contracargos y saldos negativos.

Alternativas: Adyen for Platforms, PayPal multiparty (*sin verificar*). Lo esencial
es que los fondos nunca pasen por la cuenta bancaria de la plataforma (legal.md).

## Pagos bancarios

- **ACH Direct Debit** (EE. UU.): barato, liquida en ~4 días hábiles, puede
  devolverse semanas después; reglas Nacha en legal.md. Vía Stripe, Plaid + un
  procesador, o Dwolla (*los dos últimos sin verificar*).
- **FedNow / RTP**: pagos instantáneos entre bancos de EE. UU.; disponibilidad como
  medio de checkout *sin verificar*.
- **SEPA Direct Debit** (zona euro): asíncrono, con mandato y plazo de devolución.
- **Transferencias bancarias con conciliación** (número de cuenta virtual por
  cliente): útiles para facturas B2B de monto alto.

Todos son asíncronos: el pedido queda pendiente hasta el evento de pago, y un pago
"exitoso" puede revertirse.

## LatAm transfronterizo y payouts

- **dLocal, EBANX, Rapyd**: medios locales (Pix, boleto, OXXO, tarjetas locales,
  efectivo) sin entidad local. Detalles *sin verificar*.
- **Wise, Payoneer, Deel**: sirven para recibir dinero de clientes o pagar a
  personas, no para un checkout.

## Apps móviles

Bienes digitales dentro de una app caen bajo las reglas de las tiendas, que
cambiaron mucho y siguen en litigio. Verificar siempre el estado actual.

- **Apple, tienda de EE. UU.**: se permiten botones y enlaces a compras externas
  sin permiso especial; la comisión sobre esas compras está en disputa judicial
  (*sin verificar*).
- **Apple, UE** (desde 2026-10-01): comisiones distintas para compra dentro de la
  app, procesador alternativo y enlace externo.
- **Google Play, EE. UU. / EEE / Reino Unido** (desde 2026-06-30): tarifa de
  servicio más una tarifa de facturación solo si se usa Play Billing; se admiten
  facturación alternativa y enlaces externos.
- Bienes físicos y servicios consumidos fuera de la app no están sujetos a compra
  dentro de la app.

## Sin verificar

- Stripe: si el representante sin SSN ni ITIN puede verificarse con pasaporte;
  requisito exacto de cuenta bancaria y dirección en EE. UU.; estado (general o
  preliminar) de Managed Payments.
- PayPal: comisiones fijas y de disputa. Adyen: factura mínima y Adyen for
  Platforms.
- Checkout.com, Square, Authorize.net, Chargebee, Recurly, Orb, Metronome, Wise,
  Payoneer, Deel, dLocal, EBANX, Rapyd, Plaid, Dwolla, SEPA: sin revisión directa.
- FedNow y RTP como medio de pago en checkout.
- Comisión de Apple sobre enlaces externos en EE. UU.
- Fechas del cierre de Lemon Squeezy (vistas en su documentación vía buscador).
- Países de vendedor admitidos por Polar y Dodo.
