# Mapa legal para software que cobra desde EE. UU.

**No es asesoría legal ni tributaria.** Estado al **2026-12-05**. Traduce normas a
comportamiento del software y marca cuándo llamar a un abogado o contador. Varias
reglas de larga data se anotan de conocimiento general sin releer el texto: verificar
antes de citarlas. Lo marcado *sin verificar* no se afirma como hecho.

Principio: **manda la jurisdicción del comprador** en impuestos y protección al
consumidor. Un SaaS de Delaware con clientes en California, Alemania y Reino Unido
cumple las tres.

## Índice

1. [Checklist: norma → qué hace el software](#checklist-norma--qué-hace-el-software)
2. [Cuándo llamar a un abogado o contador](#cuándo-llamar-a-un-abogado-o-contador)
3. [Suscripciones en EE. UU.](#suscripciones-en-ee-uu)
4. [Reglas de las marcas de tarjeta](#reglas-de-las-marcas-de-tarjeta)
5. [PCI DSS](#pci-dss)
6. [Sales tax y 1099-K](#sales-tax-y-1099-k)
7. [UE y Reino Unido](#ue-y-reino-unido)
8. [Privacidad](#privacidad)
9. [Perímetro: money transmission y OFAC](#perímetro-money-transmission-y-ofac)
10. [ACH](#ach)
11. [Disputas, reembolsos, precios y accesibilidad](#disputas-reembolsos-precios-y-accesibilidad)
12. [Canadá y Australia](#canadá-y-australia)
13. [Retención de registros](#retención-de-registros)
14. [Lo que cambió en 2024–2026](#lo-que-cambió-en-20242026)
15. [Sin verificar](#sin-verificar)

## Checklist: norma → qué hace el software

| Norma | El software debe |
| --- | --- |
| ROSCA y leyes estatales de renovación automática | Mostrar términos junto al botón antes de pedir la tarjeta; consentimiento separado sin premarcar; registrar consentimiento (texto, versión, fecha, IP); correo de confirmación; cancelación en línea autoservicio; recordatorios de fin de prueba, renovación anual y cambio de precio |
| Reglas de Visa / Mastercard | Recordatorio de prueba ≥ 7 días antes con enlace de cancelación; recibo por cobro; marcar bien transacciones con credencial guardada; alertar la tasa de disputas y fraude |
| PCI DSS | Checkout alojado o campos del proveedor; inventario, CSP e integridad de scripts en la página que los carga |
| Sales tax | Capturar dirección validada; motor de impuestos en el checkout; código de impuesto por producto; seguimiento de nexus; certificados de exención B2B; impuesto como línea separada |
| IVA UE / Reino Unido | Dos evidencias de ubicación del comprador; IVA según su país; reportes OSS; registro en Reino Unido desde la primera venta |
| SCA (UE / Reino Unido) | 3DS en pagos iniciados por el cliente; cobros posteriores marcados como iniciados por el comercio |
| Derecho de consumo UE | Botón "pedido con obligación de pago"; casilla de renuncia para contenido digital; función de desistimiento; precio anterior = el más bajo de 30 días |
| OFAC | Bloquear regiones embargadas por IP y por país de facturación y envío; revisar nombres contra la lista SDN |
| Nacha / Reg E | Autorización guardada; validación de cuenta en el primer uso; monitoreo de devoluciones; procedimientos antifraude escritos |
| Precio todo incluido (California, Massachusetts) | Mostrar el precio con todo cargo obligatorio desde la primera vista |
| Accesibilidad | Checkout conforme a WCAG 2.1 AA |

## Cuándo llamar a un abogado o contador

- El proyecto recibe fondos de compradores y paga a terceros fuera de un producto
  de marketplace de un proveedor licenciado, o guarda saldos de usuarios.
- Se quiere cobrar recargo por pagar con tarjeta.
- Hay ventas relevantes en varios estados (nexus) o a consumidores de la UE o
  Reino Unido sin un merchant of record.
- Renovación automática, pruebas gratis que convierten a pago o cambios de precio a
  suscriptores existentes: revisar los textos.
- Clientes, vendedores o usuarios en o cerca de regiones sancionadas.
- Débitos ACH a consumidores a escala.
- Redacción de términos, política de reembolso y texto de consentimiento.
- Estructura y obligaciones tributarias de una empresa de EE. UU. con dueño
  extranjero (us-company.md).

## Suscripciones en EE. UU.

- **ROSCA** (15 U.S.C. 8403): divulgar todos los términos materiales con claridad
  antes de obtener los datos de pago; consentimiento informado expreso antes de
  cobrar; mecanismo simple para detener los cobros.
- **Regla federal "click-to-cancel"**: **no está vigente.** Un tribunal la anuló en
  julio de 2025 antes de regir; la FTC reinició el proceso en marzo de 2026 y no se
  encontró regla nueva.
- **La fiscalización sigue** bajo ROSCA y la Sección 5: el acuerdo de Amazon Prime
  (2025, USD 2.500 millones) exigió botón claro para rechazar, divulgación de
  precio y renovación al inscribirse, y cancelación por el mismo método del alta.
- **California** (ARL, con la reforma AB 2863 para contratos desde 2025-07-01):
  consentimiento expreso a los términos de renovación, conservado 3 años o 1 año
  tras el término (lo que sea más largo); recordatorio anual; aviso de cambio de
  precio 7–30 días antes con instrucciones de cancelación; cancelación en el mismo
  medio del alta; ofertas de retención solo si la cancelación sigue siendo
  inmediata.
- **Otros estados con reglas propias**: Nueva York (y una regla de la ciudad de
  Nueva York desde 2026), Colorado, Minnesota, Massachusetts (reglamento de 2025
  que además exige precio total), Virginia, Illinois. Detalles *sin verificar* en
  texto primario.
- **Diseñar para la más estricta** (integration.md §9): es más barato que
  segmentar por estado.

## Reglas de las marcas de tarjeta

Obligan por contrato con el adquirente, no por ley.

- **Pruebas gratis (Visa)**: consentimiento expreso; recibo con duración, precio
  posterior y cómo cancelar; recordatorio con enlace de cancelación al menos 7
  días antes del primer cobro; cancelación en línea fácil.
- **Suscripciones (Mastercard)**: divulgación en el checkout, correo de
  confirmación, recibo tras cada cobro con instrucciones de cancelación, aviso
  antes de convertir la prueba, confirmación escrita de la cancelación.
- **Credenciales guardadas**: consentimiento para guardar la tarjeta; la primera
  transacción es iniciada por el cliente y las siguientes por el comercio,
  referenciando la original. Las API de suscripción del proveedor lo marcan solas.
- **Visa VAMP** (desde 2025-06): razón = (fraudes reportados + disputas) ÷
  transacciones sin tarjeta presente liquidadas. Umbral "excesivo" para comercios:
  150 puntos base desde 2026-04-01 en EE. UU., Canadá, UE y Asia-Pacífico, con al
  menos 1.500 casos al mes. Reemplaza los programas anteriores; el viejo "0,9 % de
  disputas" está obsoleto.
- **Mastercard**: umbrales clásicos de contracargos excesivos de 1,5 %; cambios
  reportados para 2027 *sin verificar*.
- **Recargos**: solo crédito, con tope (Visa: el menor entre el costo y 3 %);
  prohibidos en débito y prepago; varios estados los prohíben o limitan y las
  fuentes no coinciden en la lista → abogado. El acuerdo judicial sobre tasas de
  intercambio puede cambiar estas reglas y aún no es definitivo.

## PCI DSS

- Contractual (v4.0.1). Tipo de integración → cuestionario: página de pago
  totalmente externalizada por redirección o iframe del proveedor (SAQ A); página
  propia que afecta cómo viajan los datos (SAQ A-EP); tocar o guardar números de
  tarjeta (SAQ D). Elegir siempre lo primero.
- Desde 2025-03-31 rigen los requisitos de control e integridad de scripts de la
  página de pago (6.4.3 y 11.6.1). SAQ A quedó exento de ellos, pero exige
  confirmar que el sitio no es susceptible a ataques por scripts: CSP, inventario
  de scripts y nada de terceros innecesarios en la página que aloja el pago.
- Nunca guardar el CVV; nunca números de tarjeta en logs.

## Sales tax y 1099-K

- **Nexus económico**: vender sobre un umbral en un estado obliga a registrarse y
  cobrar ahí, sin presencia física. Típico: USD 100.000 al año; algunos estados
  más alto. Varios eliminaron el umbral por número de transacciones.
- **Lo que se grava varía por estado**: el SaaS se grava en unos 20–25 estados
  (Texas, Nueva York, Washington, Pensilvania, entre otros) y no en otros.
  California lo gravaría desde 2027-01-01 según una fuente secundaria: *sin
  verificar* en el texto de la ley; confirmarlo antes de afirmarlo.
- **Marketplaces**: en todos los estados con sales tax, quien cobra y entera el
  impuesto es el marketplace, no el vendedor.
- El software necesita lo de la fila "Sales tax" del checklist; el contador decide
  dónde registrarse. Un merchant of record elimina esta carga.
- **Formulario 1099-K**: las plataformas de pago reportan a un beneficiario solo
  sobre USD 20.000 **y** 200 transacciones (umbral restablecido en 2025; el de
  USD 600 nunca llegó a aplicarse). Algunos estados tienen umbrales menores.

## UE y Reino Unido

Aplican al vender a consumidores de allá, aunque la empresa sea de EE. UU.

- **IVA en servicios digitales B2C**: se paga donde está el cliente, sin umbral
  para vendedores de fuera de la UE; un solo registro por el régimen OSS; dos
  evidencias no contradictorias de ubicación (dirección, IP, país de la tarjeta);
  registros por 10 años. **Reino Unido**: registro desde la primera venta.
- **SCA (PSD2)**: autenticación reforzada (3DS2) en pagos con tarjeta iniciados por
  el cliente; exenciones por monto bajo, análisis de riesgo y recurrencia de monto
  fijo; los cobros iniciados por el comercio quedan fuera tras un alta autenticada.
  PSD3 está acordada políticamente; aplicación esperada hacia 2028 (*sin
  verificar*).
- **Directiva de derechos de los consumidores**: 14 días de desistimiento. En
  contenido digital se pierde solo con consentimiento expreso a la ejecución
  inmediata y reconocimiento de la pérdida, confirmado en soporte duradero. El
  botón de compra debe decir "pedido con obligación de pago" o equivalente.
- **Función de desistimiento** (Directiva 2023/2673, aplicable desde 2026-06-19):
  función permanente y claramente rotulada para desistir en línea, con
  confirmación en dos pasos y acuse en soporte duradero. Transposición nacional
  dispar.
- **Rebajas**: el precio "anterior" debe ser el más bajo de los 30 días previos.
- **Geobloqueo**: no bloquear ni redirigir por nacionalidad o residencia dentro de
  la UE, ni discriminar por medio de pago.
- **Reino Unido, régimen de suscripciones** (DMCC Act): aún no vigente; previsto
  para 2027-01-01 según el borrador de reglamento.
- **Accesibilidad** (European Accessibility Act, desde 2025-06-28): aplica al
  comercio electrónico a consumidores, también a vendedores de fuera de la UE;
  exentas las microempresas de servicios. Objetivo práctico: WCAG 2.1 AA.

## Privacidad

- **GDPR / UK GDPR** alcanzan a un vendedor de EE. UU. que se dirige a residentes
  de la UE o Reino Unido. Bases: contrato para el pago, obligación legal para
  registros tributarios, interés legítimo para antifraude. Acuerdo de tratamiento
  de datos con cada proveedor que actúe como encargado. Aviso de brechas a la
  autoridad en 72 horas.
- **Transferencias UE → EE. UU.**: el marco de privacidad de datos sigue válido,
  con apelación pendiente; mantener cláusulas contractuales tipo como respaldo.
- **EE. UU.**: CCPA sobre ciertos umbrales, y unas 20 leyes estatales generales.
  Implicancias de diseño: endpoints para solicitudes de los titulares, respetar la
  señal Global Privacy Control, minimizar datos y pedir opt-in para datos
  sensibles.
- Minimizar: ids del proveedor, marca, últimos 4 y evidencia; nada de tarjeta en
  logs ni analítica.

## Perímetro: money transmission y OFAC

- **Recibir y transmitir fondos de otros puede constituir transmisión de dinero**,
  que exige registro federal (FinCEN) y licencias estado por estado. Existen la
  exención de procesador de pagos y la de agente del beneficiario, con condiciones
  estrictas y distintas por estado: si aplican a un caso lo decide un abogado.
- **Cómo quedar fuera**: usar el producto de marketplace de un proveedor
  licenciado (Stripe Connect, Adyen for Platforms) de modo que los fondos nunca
  toquen la cuenta bancaria de la plataforma. Cualquier flujo de fondos a medida →
  abogado antes de construir.
- Lo mismo aplica al desarrollador: no cobrar en una cuenta propia por cuenta del
  cliente.
- **OFAC**: responsabilidad objetiva para toda persona o empresa de EE. UU.
  Embargos integrales: Cuba, Irán, Corea del Norte y las regiones de Crimea,
  Donetsk y Lugansk. El programa de Siria terminó en 2025 (quedan designaciones
  individuales). Consultar la lista vigente antes de configurar bloqueos:
  <https://ofac.treasury.gov/sanctions-programs-and-country-information>. El
  filtrado del proveedor de pagos no reemplaza la obligación propia.

## ACH

- **Nacha, débitos WEB**: autorización autenticada; sistema antifraude
  comercialmente razonable con validación de cuenta en el primer uso; tasas de
  devolución bajo 0,5 % (no autorizadas), 3 % (administrativas) y 15 % (total);
  conservar la autorización 2 años tras su término.
- **Monitoreo de fraude (2026)**: todos los originadores no consumidores deben
  tener procesos documentados, basados en riesgo, revisados anualmente.
- **Reg E** (débitos preautorizados a consumidores): autorización escrita o
  autenticada con copia al consumidor; aviso 10 días antes si el monto varía (o un
  rango acordado); el consumidor puede detener el pago avisando 3 días hábiles
  antes.

## Disputas, reembolsos, precios y accesibilidad

- **Disputas**: el titular tiene 60 días desde el estado de cuenta por ley, y las
  marcas suelen dar 120 días desde la transacción o la entrega esperada.
- **Evidencia que ayuda en disputas por fraude (Visa)**: dos transacciones previas
  no disputadas, de entre 120 y 365 días, que coincidan en al menos dos de IP, id
  de dispositivo, dirección de envío o id de usuario (una debe ser IP o
  dispositivo). Guardar esos datos por compra.
- **Envíos** (regla federal de pedidos por correo, internet o teléfono): despachar
  en el plazo anunciado o en 30 días; si no, avisar el retraso con opción de
  cancelar y reembolsar con prontitud.
- **Política de reembolso**: publicarla de forma visible (California presume 30
  días de reembolso total si no está publicada).
- **Precio todo incluido**: la regla federal de cargos ocultos es acotada (entradas
  a eventos y alojamiento), pero California (desde 2024-07-01) y Massachusetts
  exigen que el precio anunciado incluya todo cargo obligatorio salvo impuestos y
  envío razonable.
- **Accesibilidad en EE. UU.**: no hay regla web formal para privados, pero sí
  mucho litigio bajo la ADA; objetivo WCAG 2.1 AA.

## Canadá y Australia

- **Canadá**: vendedores digitales no residentes se registran para GST/HST sobre
  CAD 30.000 en ventas a consumidores en 12 meses; Quebec tiene régimen paralelo y
  reglas propias de suscripciones (*sin verificar*). Recargos de tarjeta
  permitidos con tope, salvo en Quebec.
- **Australia**: GST de 10 % en ventas digitales a consumidores; registro sobre
  AUD 75.000.

## Retención de registros

| Registro | Plazo |
| --- | --- |
| Registros tributarios federales (IRS) | 3 años en general; 6 si hubo subdeclaración sustancial |
| Sales tax estatal | Típicamente 3–4 años |
| Consentimiento de renovación (California) | 3 años o 1 año tras el término, lo mayor |
| Autorización ACH | 2 años tras su término o revocación |
| Registros OSS de la UE | 10 años |
| Evidencia de disputas | Al menos 18 meses |

Compatibilizar con la minimización de datos: conservar lo necesario, no todo.

## Lo que cambió en 2024–2026

- La regla federal "click-to-cancel" no rige; las leyes estatales sí.
- 1099-K: USD 20.000 y 200 transacciones, no USD 600.
- VAMP reemplazó los programas de disputas y fraude de Visa.
- SAQ A cambió en 2025; los controles de scripts de la página de pago son
  obligatorios.
- California: nuevas obligaciones de renovación automática vigentes; SaaS gravado
  desde 2027.
- Varios estados eliminaron el umbral de 200 transacciones para nexus.
- Siria ya no está bajo embargo integral.
- UE: función de desistimiento desde 2026-06 y accesibilidad desde 2025-06.
- Reino Unido: el régimen de suscripciones se movió a 2027.
- Nacha: el monitoreo de fraude alcanza a todos los originadores.
- Lemon Squeezy cierra; los tipos de cuenta de Stripe Connect cambiaron de nombre.

## Sin verificar

- Si la FTC publicó una propuesta de regla después de mayo de 2026.
- Texto legal de AB 2863 y detalles de Nueva York, Colorado, Virginia, Minnesota,
  Massachusetts y la ciudad de Nueva York.
- Lista exacta de estados que prohíben recargos; resolución final del acuerdo de
  tasas de intercambio.
- Umbrales vigentes de Mastercard y ventana de su recordatorio de prueba.
- Texto de la ley de California sobre SaaS; número de estados que gravan SaaS.
- Publicación y fechas de PSD3; transposición nacional de la función de
  desistimiento; si el reglamento británico de suscripciones fue dictado.
- Estado de la apelación del marco de privacidad UE–EE. UU.
- Reglas de Quebec.
- Las reglas de larga data (ROSCA, Reg E, Reg Z, Nacha, GDPR, directiva de
  consumidores, umbrales de nexus) no se releyeron en esta revisión.
