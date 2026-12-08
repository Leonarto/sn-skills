# Analítica y eventos

Estado al **2026-12-08**. Construido sobre la skill `analytics` de marketingskills
(plan de medición, nombres, UTM, cálculo riguroso), con consentimiento por
jurisdicción, eventos de ingreso desde el servidor y los límites actuales de los
navegadores. Antes de escribir código de un SDK, confirmar su API en la documentación
de la versión instalada.

## Índice

1. [Principios](#1-principios)
2. [Plan de medición](#2-plan-de-medición)
3. [Nombres y propiedades](#3-nombres-y-propiedades)
4. [Eventos esenciales](#4-eventos-esenciales)
5. [Identidad](#5-identidad)
6. [Eventos desde el servidor](#6-eventos-desde-el-servidor)
7. [UTM y canales](#7-utm-y-canales)
8. [Herramientas](#8-herramientas)
9. [Consentimiento y privacidad](#9-consentimiento-y-privacidad)
10. [Límites de la medición](#10-límites-de-la-medición)
11. [Calcular sin engañarse](#11-calcular-sin-engañarse)
12. [Validación](#12-validación)

## 1. Principios

1. **Medir para decidir.** Cada evento responde una pregunta que cambia una
   decisión. Partir de las preguntas y retroceder hasta los eventos.
2. **Pocos eventos, bien definidos**, antes que muchos sin dueño.
3. **Nombres consistentes**, decididos antes de implementar y documentados.
4. **Datos limpios antes que más datos**: validar al implementar y vigilar después.
5. **Sin datos personales** en nombres, propiedades, URL ni UTM.

## 2. Plan de medición

Un archivo versionado en el repo (`docs/marketing/tracking-plan.md`), que es la
fuente de verdad; el código lo implementa.

```
# Plan de medición — [producto]
Herramientas: … · Actualizado: AAAA-MM-DD

## Preguntas que responde
1. ¿Qué fuente trae usuarios que pagan?
2. ¿En qué paso del registro se abandona?

## Eventos
| Evento | Descripción | Propiedades | Se dispara cuando | Origen | Notas |
| signup_completed | Cuenta creada | method, plan | el servidor confirma la cuenta | servidor | |

## Conversiones
| Conversión | Evento | Conteo |
| Registro | signup_completed | una vez por usuario |

## Propiedades de usuario
| Nombre | Valores | Se fija cuando |
```

Agregar un evento es un cambio al plan, revisado como cualquier otro.

## 3. Nombres y propiedades

- **Objeto + acción en pasado**, minúsculas con guion bajo: `signup_completed`,
  `checkout_started`, `plan_upgraded`, `invoice_paid`.
- Específico en el nombre, contexto en propiedades: `cta_clicked` con
  `location: "hero"`, no un evento por botón.
- **Conservar los nombres que define el proveedor** cuando existen (en GA4:
  `sign_up`, `purchase`, `generate_lead`, `begin_checkout`), porque alimentan sus
  informes. El plan mapea el nombre interno al del proveedor.
- Propiedades con nombre y tipo consistentes en todos los eventos (`plan`,
  `value`, `currency`, `source`).
- Montos como número más `currency`; CLP sin decimales.
- No duplicar lo que la herramienta ya recoge sola (página, referente, dispositivo).

## 4. Eventos esenciales

**Sitio de marketing**

| Evento | Propiedades |
| --- | --- |
| `cta_clicked` | `text`, `location` |
| `form_started` / `form_submitted` | `form_type` |
| `demo_requested` | — |
| `pricing_viewed` | `plan_highlighted` |

**Producto**

| Evento | Propiedades | Origen |
| --- | --- | --- |
| `signup_completed` | `method`, `plan` | servidor |
| `onboarding_step_completed` | `step_name`, `step_number` | cliente |
| `activation_reached` (la primera acción de valor, definida por producto) | — | servidor |
| `feature_used` | `feature_name` | cliente |
| `checkout_started` | `plan`, `value`, `currency` | cliente |
| `purchase_completed` | `plan`, `value`, `currency`, `payment_id` | **servidor** |
| `subscription_renewed` / `subscription_cancelled` | `plan`, `reason` | **servidor** |
| `refund_issued` | `value`, `currency`, `payment_id` | **servidor** |

El embudo mínimo de un SaaS: visita → registro → activación → pago → retención.

## 5. Identidad

- Antes del registro: un id anónimo. Al registrarse o iniciar sesión: **identificar**
  con el id interno del usuario para unir la historia anónima.
- El identificador es el **id interno**, nunca el correo ni el RUT.
- Al cerrar sesión, reiniciar la identidad para no mezclar personas en un
  dispositivo compartido.
- B2B: asociar además el usuario a su cuenta u organización.
- Guardar la fuente de adquisición (primer contacto) en el registro del usuario en
  la base de datos propia, para no depender de la herramienta.

## 6. Eventos desde el servidor

- **Ingresos, suscripciones y reembolsos se emiten desde el servidor**, a partir
  del webhook de pago ya verificado. Los eventos del navegador se pierden con
  bloqueadores, pestañas cerradas y restricciones de cookies, y no cuadran con los
  pagos.
- **Clave de deduplicación por evento**, no por pago: un pago puede tener varios
  reembolsos parciales. La misma clave en cliente y servidor.
- El envío a la herramienta de analítica se hace desde una cola con reintentos: si
  se guarda la fila y el envío falla, se reintenta, no se da por hecho.
- El evento del servidor lleva el id del usuario y, si existe, el id anónimo para
  unir con la sesión.
- **APIs de conversiones** de plataformas publicitarias (Meta, Google): envían
  datos personales cifrados desde el servidor. Requieren el mismo consentimiento o
  respeto de exclusión que un píxel: **no son una forma de evitarlo**.
- La fuente de verdad de los ingresos es la base de datos y el proveedor de pago;
  la analítica se concilia contra ellos.

## 7. UTM y canales

| Parámetro | Para qué | Ejemplo |
| --- | --- | --- |
| `utm_source` | Quién envía el tráfico | `google`, `newsletter-x` |
| `utm_medium` | Tipo de canal | `cpc`, `email`, `social`, `creator`, `podcast` |
| `utm_campaign` | Campaña | `lanzamiento-2027-03` |
| `utm_content` | Variante o ubicación | `hero-cta` |
| `utm_term` | Palabra clave de pago | — |

- **Todo en minúsculas**, un solo separador (guion) y **una sola forma de escribir
  cada fuente**; los valores permitidos viven en una hoja compartida.
- Sin datos personales en los parámetros.
- **Nunca en enlaces internos**: sobrescriben la fuente real de la visita.
- Fijar el patrón por tipo de socio una sola vez: el `medium` nombra el tipo de
  acuerdo y el `source` quién envió el tráfico. Un enlace por ubicación o fecha.
- Probar la URL final: acortadores y redirecciones pueden perder parámetros.
- En GA4, crear un grupo de canales propio para los `medium` que no son estándar
  (si no, caen en "sin asignar").
- **Asistentes de IA**: no se pueden etiquetar sus enlaces. Parte de esas visitas
  llega con referente o con una fuente agregada por el asistente; el resto aparece
  como directo. Crear un canal con los referentes conocidos y tratarlo como un
  piso.
- Enlaces no clicables (podcast, video, impresos): código promocional o URL corta
  propia además del UTM.

## 8. Herramientas

| Necesidad | Opciones | Nota |
| --- | --- | --- |
| Analítica web general | GA4 | Gratis; modelo de eventos; integra con Google Ads; retención de datos detallados de 2 o 14 meses; exportación a BigQuery |
| Analítica de producto, embudos, retención | PostHog, Amplitude, Mixpanel | PostHog es de código abierto e incluye grabación de sesiones, banderas y experimentos |
| Analítica web simple y respetuosa de la privacidad | Plausible, Fathom, Umami, Vercel Analytics | Sin cookies; menos detalle |
| Gestor de etiquetas | Google Tag Manager (web y servidor) | Cada etiqueta de terceros cuesta rendimiento |

- Una herramienta bien implementada es mejor que tres a medias. Para un SaaS nuevo
  suele bastar una de producto más la consola de búsqueda.
- GA4: marcar los eventos clave, configurar el modo de consentimiento, revisar la
  retención. "Conversiones" se llaman ahora "eventos clave".
- **La grabación de sesiones** captura lo que el usuario escribe y ve: enmascarar
  campos por defecto, excluir páginas con datos sensibles o de pago, y exigir
  consentimiento donde corresponda. En California hay litigios activos por
  grabación y píxeles; datos de salud con píxeles publicitarios son de alto riesgo.

## 9. Consentimiento y privacidad

| Dónde está el visitante | Regla |
| --- | --- |
| UE y Reino Unido | Consentimiento **previo** para todo almacenamiento o lectura no esencial en el dispositivo (no solo cookies). Rechazar debe ser tan fácil como aceptar. Para funciones publicitarias de Google se exige el modo de consentimiento v2 |
| EE. UU. | Modelo de exclusión: derecho a rechazar la venta o el uso compartido para publicidad; varios estados obligan a respetar la señal Global Privacy Control |
| Chile | Sin ley específica de cookies. Rige la Ley 19.628 y, desde el 15 de octubre de 2027, la Ley 21.719 con consentimiento libre, informado, específico y revocable |

- **"Sin cookies" no significa "sin consentimiento"** en la UE: la regla cubre
  cualquier acceso al dispositivo. Solo la medición de audiencia estrictamente
  propia y limitada puede quedar exenta bajo condiciones que fija cada autoridad;
  que un proveedor diga que no hace falta es su posición, no un fallo regulatorio.
- **Rastrear desde el servidor tampoco evita el consentimiento.**
- **Quien rechaza no se atribuye**: en la UE, leer referente y UTM para atribuir a
  un usuario que rechazó el consentimiento es, por defecto, no permitido. Tratarlo
  como excepción solo con revisión legal.
- La señal Global Privacy Control prevalece sobre una aceptación guardada.
- Si el plan dice "sin datos personales", desactivar la captura automática o
  limpiar las URL y los campos antes de enviarlos.
- Implementación: nada no esencial se carga hasta conocer la decisión; la decisión
  se guarda con fecha y versión del aviso; se puede cambiar en cualquier momento;
  los scripts respetan la decisión también en visitas siguientes.
- Minimizar: recoger solo lo que el plan de medición usa; definir plazos de
  retención; poder borrar los datos de un usuario a pedido.
- Diseñar para la regla más estricta de los mercados del proyecto; el detalle por
  jurisdicción está en legal.md.

## 10. Límites de la medición

- **Chrome mantiene las cookies de terceros** (el plan de eliminarlas se abandonó),
  pero Safari y Firefox las bloquean, y Safari borra a los 7 días las cookies
  creadas por JavaScript (24 horas si la visita llegó con parámetros de
  seguimiento). Los usuarios recurrentes de Safari se cuentan como nuevos.
- Bloqueadores, apps que quitan el referente y la navegación privada inflan
  "directo".
- Cada plataforma publicitaria se atribuye más conversiones de las que hubo: la
  suma de lo que reportan supera las ventas reales.
- Con consentimiento exigido, los números cubren solo a quienes aceptaron.
- Conclusión: usar la analítica para **tendencias y comparaciones**, y la base de
  datos propia para totales.

## 11. Calcular sin engañarse

- **Calcular, no estimar a ojo**: totales, tasas y diferencias salen de los datos
  fila por fila con una consulta o planilla, y cada cifra principal se comprueba de
  una segunda forma independiente.
- **Ventanas equivalentes**: numerador y denominador cubren el mismo período
  cerrado. No dividir el gasto de un mes completo por las ventas de medio mes.
- **Cohortes cerradas**: una prueba gratis que aún no termina está pendiente, no
  perdida; queda fuera del denominador.
- **Un segmento se reporta con sus propios números**, no con el total del grupo.
- **Ingreso por visitante por fuente**, junto a la tasa de conversión: una fuente
  puede convertir menos y dejar más dinero. Mismo criterio de identidad y de
  fuente, misma ventana de seguimiento, reembolsos descontados.
- Decir siempre el tamaño de la muestra; con pocos casos, no sacar conclusiones.
- La recomendación se argumenta desde el objetivo declarado del negocio, no desde
  lo más fácil de medir.

## 12. Validación

```
- [ ] Cada evento del plan se dispara en su disparador, una sola vez
- [ ] Propiedades con valores y tipos correctos
- [ ] Sin datos personales en eventos, URL ni UTM
- [ ] Identificación al registrarse e iniciar sesión; reinicio al cerrar sesión
- [ ] El evento de compra del servidor coincide con los pagos reales de prueba
- [ ] Sin consentimiento (donde se exige) no se carga nada no esencial
- [ ] Funciona en móvil, Safari y con bloqueador (los eventos de servidor llegan)
- [ ] Tráfico interno y de pruebas excluido o etiquetado
- [ ] Entornos separados: desarrollo no escribe en el proyecto de producción
```

Usar la vista de depuración de la herramienta y revisar las solicitudes de red.
