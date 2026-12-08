---
name: international-payments
description: >
  Guía para integrar y auditar cobros de empresas de EE. UU. que venden en EE. UU. y al
  resto del mundo: catálogo de proveedores por modelo (procesadores como Stripe, Adyen y
  PayPal; merchant of record como Paddle, Stripe Managed Payments y Polar; facturación;
  marketplaces con Stripe Connect; ACH y SEPA), reglas de integración verificables con
  detalle de Stripe (Checkout Sessions, webhooks, idempotencia, suscripciones,
  impuestos, 3DS) y el mapa legal (ROSCA y leyes estatales de renovación automática,
  reglas de marcas de tarjeta, PCI DSS, sales tax, IVA y SCA en la UE, privacidad, money
  transmission, OFAC, Nacha). Incluye la ruta de un fundador no residente que abre una
  empresa en EE. UU. Usar al elegir pasarela o merchant of record fuera de Chile, al
  implementar checkout, suscripciones, cobro por uso, marketplaces o ACH, al revisar
  cancelación, pruebas gratis o impuestos, al evaluar una LLC o C-corp para cobrar, o al
  auditar una integración internacional. Para comercios chilenos usar chilean-payments.
---

# International payments

Fuera de Chile cambian tres cosas: **quién es el vendedor legal** (tú, o un merchant
of record que asume los impuestos), **cuántas jurisdicciones aplican a la vez** (la
del comprador manda en impuestos y consumo) y **qué tan caro es equivocarse en
suscripciones** (cancelación, pruebas gratis, renovación). Esta skill fija esas
decisiones antes de escribir el checkout.

Versión: **v1.1** · Datos de proveedores y normas vistos el **2026-12-05**.

## Antes de usar cualquier dato de esta skill

- **Precios, versiones de API y normas cambian.** Lo escrito orienta; antes de
  programar o cotizar, confirmar en la documentación oficial (para SDK y API, usar
  la doc vigente, no ejemplos memorizados). Lo marcado *sin verificar* no se afirma
  como hecho.
- **No es asesoría legal ni tributaria.** [legal.md](references/legal.md) dice qué
  debe hacer el software y cuándo llamar a un abogado o contador. La parte de
  constituir empresa en [us-company.md](references/us-company.md) son hechos, no una
  recomendación de estructura.
- **Nunca mover dinero real sin confirmación explícita**: cobros, reembolsos,
  transferencias y payouts en producción los ejecuta o aprueba el usuario.
- **Secretos**: nunca pedir llaves en el chat ni escribirlas en el repo.
- **La cuenta del proveedor es del cliente**, no del desarrollador: llaves
  restringidas por servicio, acceso por invitación al equipo, y nada de cobrar en
  una cuenta propia por cuenta del cliente (ver perímetro en legal.md).

## Referencias

| Referencia | Leer cuando |
| --- | --- |
| [providers.md](references/providers.md) | se elige proveedor o modelo (procesador vs. merchant of record), se comparan comisiones o se vende en una región nueva |
| [integration.md](references/integration.md) | se escribe o revisa código de checkout, webhook, suscripción, reembolso, impuestos o Connect |
| [legal.md](references/legal.md) | se diseña alta y cancelación de suscripciones, pruebas gratis, precios, impuestos, ACH, o el proyecto recauda para terceros |
| [us-company.md](references/us-company.md) | se evalúa abrir una LLC o C-corp, cuenta bancaria o cuenta Stripe siendo no residente |

## Modo elegir proveedor

```
- [ ] 1. Preguntar solo lo no inferible: ¿quién vende (entidad y país)? ¿qué se vende
        (SaaS, contenido digital, bienes físicos, servicios)? ¿a qué países? ¿B2C o
        B2B? ¿suscripción, uso o pago único? ¿el dinero es del vendedor o de terceros?
        ¿hay app móvil con compras digitales?
- [ ] 2. Decidir primero el modelo: procesador (el vendedor asume impuestos y
        disputas) o merchant of record (los asume el proveedor, a mayor comisión)
- [ ] 3. Ubicar el caso en la matriz de providers.md; proponer 1 opción principal +
        1 alternativa con comisión vista y lo que queda sin verificar
- [ ] 4. Si recauda para terceros: leer "Perímetro" en legal.md ANTES de la
        arquitectura
- [ ] 5. Listar las jurisdicciones del comprador y marcar las obligaciones que
        activan (sales tax, IVA, renovación automática, SCA)
- [ ] 6. Confirmar en la doc oficial y dejar la decisión escrita en el proyecto
```

## Modo implementar

Las mismas reglas núcleo que `chilean-payments`, más las propias del contexto
internacional (detalle en [integration.md](references/integration.md)):

1. **El servidor decide si se pagó**: webhook verificado o relectura por API; la
   página de retorno solo muestra estado.
2. **Monto, moneda y precio salen del servidor**, en la unidad menor de cada moneda
   (ojo con monedas sin decimales), y se comparan con lo que informa el proveedor.
3. **Webhook: firma sobre el cuerpo crudo, tiempo constante, tolerancia, persistir
   antes de responder 2xx**; el orden de llegada no está garantizado.
4. **Idempotencia con unicidad en la BD** por evento y por operación; enviar la
   clave de idempotencia del proveedor en cada creación y reembolso.
5. **Estados con transiciones guardadas**, incluido el estado pendiente de medios
   asíncronos (ACH, SEPA) y los de suscripción (`trialing`, `past_due`, `canceled`).
6. **Datos de tarjeta nunca tocan el servidor**: checkout alojado o campos del
   proveedor; CSP y control de scripts en la página que los carga.
7. **Impuestos calculados por un motor en el checkout** con la dirección del
   comprador; nunca tasas escritas a mano.
8. **Suscripciones diseñadas para la ley más estricta**: términos junto al botón
   antes de pedir la tarjeta, consentimiento separado y registrado, correo de
   confirmación, cancelación en línea en el mismo medio del alta, recordatorios de
   fin de prueba, renovación anual y cambio de precio.
9. **Conciliación diaria** y evidencia por pago para disputas.

Verificación antes de entregar: checklist de pruebas de integration.md en sandbox,
con la salida mostrada.

## Modo auditoría

1. Detectar proveedor, SDK y versión de API fijada; ubicar creación de pago, webhook,
   suscripciones, reembolsos, impuestos y cancelación.
2. Recorrer las reglas de integration.md y el checklist de legal.md contra el código
   y el flujo de compra. No modificar archivos ni llamar a producción.
3. Reportar por impacto, sin preámbulo:

   ```
   ## CRÍTICO
   src/app/api/stripe/webhook/route.ts:14 — verifica la firma sobre req.json() y no sobre el cuerpo crudo
   src/app/success/page.tsx:9 — activa el plan al cargar la página de éxito
   ## ALTO
   alta de suscripción: los términos de renovación aparecen después de pedir la tarjeta (ROSCA)
   cancelación solo por correo habiendo alta en línea (California ARL)
   ## Cumple
   ✓ clave de idempotencia en reembolsos · ✓ Stripe Tax en checkout
   ## Sin verificar
   nexus por estado del cliente (contador) · elegibilidad SAQ A
   ```

4. Cerrar con los tres arreglos de mejor relación costo ahora / costo después.

## Skills complementarias

- `chilean-payments`: comercios chilenos, CLP, Transbank, SII y ley chilena. Un
  proyecto que cobra en Chile **y** fuera usa ambas.
- `project-starter-rules`: idempotencia de webhooks, contrato de errores y datos
  personales a nivel de proyecto.
- Skills de pagos de terceros: auditadas en
  `chilean-payments/references/sources.md` (ninguna con inyección de
  instrucciones); no se instalan ni se descargan en ejecución. El plugin oficial de
  Stripe trae telemetría y hooks: si el usuario quiere instalarlo, avisarlo y
  reauditar el commit.

## Versiones

- **v1.1** (tras correr los evals): eventos persistidos sin procesar se retoman;
  eventos desconocidos responden 2xx; sin transacción abierta durante llamadas al
  proveedor; "puede constituir" transmisión de dinero, con sus exenciones; SaaS en
  California marcado sin verificar.
- **v1.0** (2026-12-05): catálogo internacional, reglas de integración con detalle
  de Stripe, mapa legal EE. UU. / UE / Reino Unido y ruta de empresa en EE. UU. para
  no residentes.
