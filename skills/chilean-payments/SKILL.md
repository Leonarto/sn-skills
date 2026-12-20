---
name: chilean-payments
description: >
  Guía para integrar y auditar cobros en proyectos de comercios chilenos (CLP, RUT):
  catálogo de proveedores por medio de pago (Transbank Webpay y Oneclick, Mercado Pago,
  Flow, Khipu, Fintoc, Getnet, Klap, Toku y otros), reglas de integración verificables
  (confirmación en servidor, webhooks firmados, idempotencia, máquina de estados,
  reembolsos, conciliación) y el mapa legal chileno que el software debe cumplir
  (Ley 19.496 y retracto, reglamento de comercio electrónico, Ley 20.009 de fraude,
  boleta y SII, datos personales, PCI DSS, perímetro regulatorio de marketplaces). Usar
  al elegir pasarela o medio de pago en Chile, al implementar checkout, suscripciones,
  PAT/PAC, transferencias, reembolsos o webhooks de pago, al responder un contracargo o decidir qué evidencia guardar por compra, al revisar los términos y el
  flujo de compra frente a la ley, o al auditar una integración de pagos existente.
---

# Chilean payments

Cobrar en Chile tiene tres decisiones que salen caras si se toman tarde: **qué
proveedor** (define comisión, medios y si hay webhook), **quién es la fuente de verdad
del pago** (nunca el navegador) y **qué exige la ley** antes y después de cobrar. Esta
skill fija las tres desde el primer commit.

Versión: **v1.3** · Datos de proveedores y normas vistos el **2026-12-05**
(contracargos: 2026-12-11).

## Antes de usar cualquier dato de esta skill

- **Comisiones, plazos, endpoints y firmas cambian.** Lo escrito aquí orienta la
  elección; antes de programar o de prometer un costo, abrir la documentación oficial
  del proveedor (enlaces en el catálogo) y confirmar. Lo marcado *sin verificar* no se
  afirma al usuario como hecho.
- **No es asesoría legal.** [legal.md](references/legal.md) es un mapa para saber qué
  debe hacer el software y cuándo llamar a un abogado; ahí están los disparadores.
- **Nunca mover dinero real sin confirmación explícita**: cobros, reembolsos,
  anulaciones y payouts en producción los ejecuta o aprueba el usuario. Las pruebas
  van al ambiente de integración.
- **Secretos**: nunca pedir que peguen llaves en el chat ni escribirlas en el repo;
  van en variables de entorno o el gestor de secretos del proyecto.

## Referencias

| Referencia | Leer cuando |
| --- | --- |
| [providers.md](references/providers.md) | se elige proveedor o medio de pago, se comparan comisiones, o se necesita el flujo y sandbox de uno concreto |
| [integration.md](references/integration.md) | se escribe o revisa código de cobro, webhook, reembolso, suscripción o conciliación |
| [legal.md](references/legal.md) | se diseña el checkout, los términos, la cancelación, la boleta, o el proyecto recauda para terceros |
| [disputes.md](references/disputes.md) | se diseña qué guardar por compra, llega un contracargo o un desconocimiento, o se arma el expediente para defender una venta |
| [sources.md](references/sources.md) | se quiere saber de dónde salió cada práctica y qué skills de terceros se auditaron |

## Modo elegir proveedor

```
- [ ] 1. Preguntar solo lo no inferible: ¿qué se vende (bien, servicio, suscripción)?
        ¿ticket promedio? ¿B2C o B2B? ¿el dinero es del comercio o de terceros
        (marketplace)? ¿hay clientes fuera de Chile? ¿persona natural o empresa?
- [ ] 2. Ubicar el caso en la matriz de decisión de providers.md
- [ ] 3. Proponer 1 opción principal + 1 alternativa, con comisión vista, plazo de
        abono, modelo de confirmación (¿hay webhook firmado?) y qué queda sin verificar
- [ ] 4. Si recauda para terceros: leer "Perímetro regulatorio" en legal.md ANTES de
        proponer arquitectura
- [ ] 5. Confirmar en la doc oficial lo que se va a usar y dejar la decisión escrita
        en el proyecto (docs/ o AGENTS.md) con fecha
```

## Modo implementar

Reglas núcleo (detalle, modelo de datos y firmas por proveedor en
[integration.md](references/integration.md)):

1. **El servidor decide si se pagó.** La página de retorno solo muestra estado; el
   pedido se cumple cuando el servidor confirma contra el proveedor (commit, consulta
   de estado o webhook verificado + relectura por API).
2. **Monto y moneda salen de registros del servidor**, nunca del cliente, y se
   comparan con lo que informa el proveedor antes de cumplir. CLP es entero sin
   decimales; UF se convierte con el valor del día y se cobra en pesos.
3. **Webhook: firma sobre el cuerpo crudo, comparación en tiempo constante, tolerancia
   de tiempo, persistir antes de responder 2xx.** Si el proveedor no firma (Flow,
   SumUp, MACH, Reveniu), la notificación es solo un aviso: releer por API.
4. **Idempotencia con unicidad en la BD**: una fila por evento del proveedor
   (`insert` que falla si existe) y una clave por operación de cobro o reembolso.
5. **Estados con transiciones guardadas**: `pending → paid | failed | expired`,
   `paid → refunded | partially_refunded | disputed`. Un evento tardío no devuelve un
   pago a `pending`. Existe el estado *pendiente* visible para el comprador.
6. **Datos de tarjeta nunca tocan el servidor**: redirección o campos alojados por el
   proveedor. Nunca guardar CVV ni loguear números de tarjeta.
7. **Conciliación diaria** contra el reporte o la API del proveedor: pagos sin pedido,
   pedidos pagados sin cumplir, montos distintos.
8. **Evidencia capturada al comprar**: cuenta, IP, id de dispositivo, dirección,
   descripción del producto, términos aceptados y la respuesta completa del
   proveedor, en una fila inmutable por pago; después, entrega o uso. Sin eso un
   contracargo no se puede defender ([disputes.md](references/disputes.md)).
9. **Lo legal va en el flujo, no en un PDF**: resumen con total en CLP antes de pagar,
   aviso de retracto, aceptación de términos con versión y fecha, confirmación por
   correo, documento tributario, cancelación tan fácil como la contratación.

Verificación antes de entregar: correr el checklist de pruebas de integration.md
(retorno sin pago, abandono, webhook duplicado, firma inválida, evento fuera de orden,
monto alterado, reembolso parcial) en el ambiente de integración y mostrar la salida.

## Modo contracargo

Cuando llega un contracargo o un desconocimiento, seguir
[disputes.md](references/disputes.md) §5: registrar el caso con su plazo, contener,
decidir si se defiende o se acepta, armar el expediente según el motivo y dejarlo
listo para una persona. El envío es único en Transbank, Mercado Pago y Fintoc: el
agente no lo envía sin confirmación, no inventa evidencia que el proyecto no guardó
y dice qué faltó para la próxima vez.

## Modo auditoría

1. Detectar proveedor(es), SDK y versión; ubicar creación de pago, retorno, webhook,
   reembolso y conciliación.
2. Recorrer las reglas de integration.md y el checklist de legal.md buscando evidencia
   en el código y en el flujo de compra. No modificar archivos ni llamar a producción.
   Lo que no está en el repo (checkout, términos, conciliación en otro servicio) va
   en "Sin verificar", no como hallazgo. La relectura por API se exige también en
   webhooks firmados. Un secreto en el código es CRÍTICO y se pide rotarlo. Revisar
   también si se guarda la evidencia de disputes.md §2 y quién vigila los
   contracargos.
3. Reportar por impacto, sin preámbulo:

   ```
   ## CRÍTICO
   src/app/pago/retorno/route.ts:31 — marca el pedido pagado con solo llegar al retorno → confirmar con commit y status AUTHORIZED
   src/app/api/webhooks/flow/route.ts:12 — confía en el POST sin releer payment/getStatus
   ## ALTO
   checkout: no muestra derecho a retracto antes del pago (Ley 19.496 art. 3 bis)
   ## Cumple
   ✓ monto desde la BD · ✓ evento único por índice
   ## Sin verificar
   comisión vigente del proveedor · alcance del art. 17 I a esta suscripción (abogado)
   ```

4. Cerrar con los tres arreglos de mejor relación costo ahora / costo después.

## Skills complementarias

- `international-payments`: empresas de EE. UU. o ventas fuera de Chile (Stripe,
  merchant of record, sales tax, IVA, leyes de suscripción). Un proyecto que cobra
  en Chile **y** fuera usa ambas.
- `project-starter-rules`: idempotencia de webhooks entrantes, contrato de errores y
  datos personales a nivel de proyecto. Esta skill baja esas reglas al caso de pagos.
- Skills de pagos de terceros: se auditaron varias (ver sources.md); ninguna se
  instala ni se descarga en tiempo de ejecución. Si el usuario quiere instalar una,
  volver a auditar el commit exacto.

## Versiones

- **v1.3** (2026-12-11): referencia de contracargos: evidencia por compra, modelo
  de datos, flujo de respuesta, canal y plazo por proveedor, evidencia por motivo.

- **v1.2** (tras correr los evals): el barrido de Webpay no aprueba solo con
  `status`; cobro confirmado sin transición local queda para revisión; efectos
  posteriores al pago como trabajo durable; eventos persistidos sin procesar se
  retoman; pago directo a vendedores en productos Mall marcado sin verificar.
- **v1.1**: enlace a la skill `international-payments` para ventas fuera de Chile.
- **v1.0** (2026-12-05): catálogo de proveedores, reglas de integración y mapa legal
  iniciales. Fuentes: documentación oficial de proveedores, textos de BCN, SII, CMF y
  Banco Central, y prácticas reescritas de ocho skills públicas auditadas.
