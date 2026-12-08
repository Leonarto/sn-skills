# Email: transaccional, ciclo de vida y boletines

Estado al **2026-12-08**. Construido sobre `email-best-practices` de Resend
(arquitectura de envío, autenticación, supresión) y `emails` de marketingskills
(secuencias, estructura de cada correo), con los requisitos vigentes de los
proveedores de correo, sin sesgo de proveedor y con la ley chilena. Antes de escribir
código de un SDK de envío, confirmar su API en la documentación vigente.

## Índice

1. [Arquitectura](#1-arquitectura)
2. [Transaccional o comercial](#2-transaccional-o-comercial)
3. [Autenticación y dominios](#3-autenticación-y-dominios)
4. [Requisitos de los proveedores de correo](#4-requisitos-de-los-proveedores-de-correo)
5. [Captura y consentimiento](#5-captura-y-consentimiento)
6. [Bajas, rebotes y supresión](#6-bajas-rebotes-y-supresión)
7. [Envío confiable](#7-envío-confiable)
8. [Qué correos necesita un producto](#8-qué-correos-necesita-un-producto)
9. [Secuencias](#9-secuencias)
10. [Redacción de cada correo](#10-redacción-de-cada-correo)
11. [Medición](#11-medición)
12. [Diagnóstico: cae en spam](#12-diagnóstico-cae-en-spam)
13. [Elegir proveedor](#13-elegir-proveedor)

## 1. Arquitectura

```
[Formulario] → validación → confirmación (doble opt-in) → consentimiento registrado
                                                              ↓
              lista de supresión ← consulta antes de cada envío
                                                              ↓
                    envío idempotente con reintentos → API del proveedor
                                                              ↓
                                                     eventos por webhook
                         entregado · rebotado · queja · baja
                                         ↓
                          lista de supresión actualizada
```

Tablas mínimas: `email_consents` (quién, a qué, cuándo, cómo, texto y versión, IP),
`email_suppressions` (dirección, motivo, fecha) y `email_events` (id del proveedor
único, tipo, fecha).

## 2. Transaccional o comercial

| | Transaccional | Comercial |
| --- | --- | --- |
| Qué es | Lo provoca una acción del usuario o es necesario para el servicio: verificación, restablecer clave, recibo, aviso de seguridad, cobro fallido | Promueve: boletín, oferta, novedades, reactivación |
| Consentimiento | No requiere el de marketing | Según la ley del destinatario (legal.md) |
| Baja | No lleva (sí preferencias de avisos opcionales) | Obligatoria, en un clic |

- Un correo transaccional con una promoción agregada pasa a ser comercial.
- La bienvenida y la incorporación de un producto son zona gris: tratarlas como
  comerciales (con baja) salvo las estrictamente necesarias.
- **Se envían desde subdominios distintos** para que la reputación de uno no dañe
  al otro: una baja masiva de un boletín no debe afectar la entrega de un código
  de verificación.

## 3. Autenticación y dominios

- **SPF**: registro TXT que lista los servidores autorizados (el `include` que
  indique el proveedor). Un solo registro SPF por dominio.
- **DKIM**: firma criptográfica; el proveedor entrega los registros. Clave de 2048
  bits.
- **DMARC**: política ante fallos y reportes. Empezar con
  `v=DMARC1; p=none; rua=mailto:…` para observar, pasar a `quarantine` y luego a
  `reject` cuando los reportes muestren que todo el correo legítimo pasa.
- **Alineación**: el dominio del remitente visible (From) coincide con el dominio
  de SPF o de DKIM. Configurar el dominio propio en el proveedor, no enviar desde
  el dominio compartido del proveedor.
- Subdominios dedicados (por ejemplo, uno para transaccional y otro para
  comercial), cada uno autenticado.
- El dominio raíz también lleva DMARC, aunque no envíe.
- Dominio o IP nuevos: **subir el volumen de a poco**, empezando por los
  destinatarios más activos, con envíos regulares.
- Remitente con nombre reconocible y una dirección que recibe respuestas (evitar
  `no-reply` en correos comerciales).

Verificación (con varios proveedores, la alineación de SPF depende del subdominio de
retorno que entregan como CNAME; revisar el TXT de la raíz no basta):

```sh
dig TXT ejemplo.cl +short                       # SPF
dig TXT <selector>._domainkey.ejemplo.cl +short # DKIM
dig TXT _dmarc.ejemplo.cl +short                # DMARC
dig CNAME <subdominio-de-retorno>.ejemplo.cl +short  # ruta de retorno del proveedor
```

Y un correo de prueba a una cuenta de Gmail: "Mostrar original" debe indicar SPF,
DKIM y DMARC aprobados.

## 4. Requisitos de los proveedores de correo

**Gmail** (todos los remitentes): SPF o DKIM, registro PTR válido, TLS, formato
estándar y tasa de spam bajo 0,3 %. **Remitentes masivos** (desde unos 5.000
mensajes al día a cuentas personales; la clasificación es permanente): SPF **y**
DKIM **y** DMARC, con el dominio del From alineado, y en correo comercial **baja en
un clic**:

```
List-Unsubscribe: <https://ejemplo.cl/baja?t=TOKEN>, <mailto:baja@ejemplo.cl>
List-Unsubscribe-Post: List-Unsubscribe=One-Click
```

más un enlace de baja visible en el cuerpo. Mantener la tasa de spam bajo 0,1 % y
nunca llegar a 0,3 %. Desde fines de 2025 el incumplimiento produce rechazos.

**Yahoo**: lo mismo en estructura; procesar las bajas en dos días.
**Outlook.com**: desde 2025 exige SPF, DKIM y DMARC a dominios de alto volumen.
**iCloud**: SPF, DKIM, DMARC publicado, solo destinatarios con opt-in explícito y
retiro de direcciones inactivas.

Conviene cumplirlo todo desde el primer envío, aunque el volumen sea bajo.

- El endpoint de baja en un clic responde a un **POST sin sesión ni confirmación**
  y da de baja de inmediato; el token identifica al destinatario y la lista.
- Gmail muestra una vista para gestionar suscripciones y ordena las promociones
  por relevancia: enviar a quien no interactúa perjudica a toda la lista.

## 5. Captura y consentimiento

- Casilla **sin marcar** y separada de los términos, con texto que dice qué se
  enviará y con qué frecuencia.
- **Doble opt-in** (correo de confirmación): no es obligatorio por ley en EE. UU.,
  la UE ni Chile, pero es la mejor prueba del consentimiento y limpia direcciones
  falsas. Recomendado para boletines.
- Guardar la evidencia: qué aceptó, cuándo, desde dónde, texto y versión.
- Validar formato y dominio; proteger el formulario contra bots (límite de
  intentos, campo trampa o captcha): los formularios abiertos se usan para
  bombardear direcciones ajenas.
- **Nunca listas compradas ni direcciones recolectadas.**
- Los clientes existentes no quedan automáticamente suscritos al boletín: depende
  de la jurisdicción (legal.md).

## 6. Bajas, rebotes y supresión

- **Baja** efectiva de inmediato; un clic, sin iniciar sesión, sin encuesta
  obligatoria. Ofrecer preferencias (menos frecuencia, otros temas) es opcional y
  va después de la baja, no en su lugar.
- **Rebote permanente**: suprimir de inmediato. **Rebote temporal**: reintentar
  con espera creciente y suprimir tras varios fallos seguidos.
- **Queja de spam**: suprimir de inmediato y para siempre.
- Todo llega por **webhook** del proveedor (verificar su firma, procesar de forma
  idempotente) y alimenta `email_suppressions`.
- La lista de supresión se consulta **antes de cada envío**, también en correos
  comerciales disparados por código.
- En Chile, consultar además la plataforma **No Molestar** de SERNAC antes de
  campañas (legal.md).
- Higiene: reactivar o retirar a los inactivos, definidos por **clics, inicios de
  sesión o compras**, no por aperturas (están infladas).
- Referencias de salud: rebotes bajo 1 %, quejas bajo 0,1 %.

## 7. Envío confiable

- Enviar desde una **cola**, no dentro del request del usuario.
- **Clave de idempotencia por correo lógico** (por ejemplo
  `tipo + usuario + evento`), para que un reintento no envíe dos veces.
- Reintentos con espera creciente solo ante errores temporales (límite de tasa,
  5xx); un error permanente no se reintenta.
- Correos críticos (verificación, clave): caducidad corta del enlace o código, uso
  único, y un mensaje que no revele si la cuenta existe.
- Plantillas en código, versionadas, con versión de texto plano.
- HTML de correo: tablas y estilos en línea, ancho de unos 600 px, legible sin
  imágenes, `alt` en imágenes, contraste suficiente, atributo `lang`, enlaces con
  texto descriptivo y botón grande para móvil.
- Entornos: desarrollo y pruebas **no envían a direcciones reales**; usar el modo
  de prueba del proveedor o una lista de destinatarios permitidos.
- Zona horaria del destinatario para los envíos programados.

## 8. Qué correos necesita un producto

| Categoría | Correos |
| --- | --- |
| Cuenta (transaccional) | Verificación de correo, restablecer clave, cambio de correo o clave, aviso de nuevo inicio de sesión, invitación a un equipo |
| Pagos (transaccional) | Recibo, cobro fallido y recuperación, aviso de renovación, fin de prueba, cambio de plan, cancelación confirmada, reembolso, cambio de precio |
| Incorporación | Bienvenida y primer paso, recordatorio de pasos clave, ayuda para empezar |
| Retención | Resumen de uso, hitos, novedades del producto, pedir reseña o recomendación, subir de plan |
| Recuperación | Prueba vencida, cliente que canceló, usuario inactivo |
| Campañas | Boletín, promoción, anuncio |

Los de pagos tienen además requisitos legales (avisos antes del cobro, de cambio de
precio y de fin de prueba): ver las skills de pagos.

## 9. Secuencias

Principios: **un correo, un objetivo y una acción**; valor antes de pedir;
relevancia antes que volumen; cada correo lleva a algún lado.

Definir por secuencia, antes de escribir:

```
Secuencia: [nombre]
Disparador: [qué la inicia]
Objetivo: [conversión principal]
Público y exclusiones: [quién entra y quién no]
Condiciones de salida: [cuándo se detiene: ya convirtió, se dio de baja, canceló]
Largo y ritmo: [n correos en x días]
```

Esqueletos de partida (ajustar al producto; los largos y ritmos son convención, no
evidencia):

- **Bienvenida tras el registro** (5–7 correos en dos semanas): bienvenida y lo
  prometido → primer logro rápido → por qué existe el producto → prueba social →
  objeción principal → función central → invitación a convertir.
- **Incorporación de usuarios** (5–7 en dos semanas): primer paso → ayuda para
  empezar → función destacada → caso de un cliente → consulta de avance → consejo
  avanzado → subir de plan. Coordinada con los avisos dentro del producto y
  condicionada al comportamiento: no pedir un paso que el usuario ya hizo.
- **Nutrición antes de la venta** (6–8 en tres semanas): entrega del recurso →
  ampliar el tema → el problema a fondo → marco de solución → caso → diferencias →
  objeción → oferta directa.
- **Reactivación** (3–4 en dos semanas, tras 30–60 días sin actividad): consulta
  genuina → qué hay de nuevo → incentivo → última oportunidad de quedarse o salir
  de la lista.
- **Cobro fallido**: aviso inmediato con enlace para actualizar el medio de pago →
  recordatorios antes de cada reintento → aviso final antes de suspender.

Una condición de salida olvidada es el error más común: seguir vendiendo a quien ya
compró.

## 10. Redacción de cada correo

- **Asunto**: claro antes que ingenioso; debe sostenerse si es lo único que se lee.
  Sin "Re:" o "Fwd:" falsos, sin cebos. El texto de vista previa completa la idea,
  no la repite.
- **Estructura**: primera línea con el motivo del correo → por qué le importa →
  el contenido útil → una acción → despedida humana.
- Párrafos de una a tres frases; pensado para el teléfono; un botón para la acción
  principal con texto de acción y resultado.
- Tono de persona, no de comunicado. Leerlo en voz alta.
- Sin aperturas ni cierres de relleno ("Espero que te encuentres bien", "No dudes
  en contactarnos"). Las muletillas de texto generado de content.md aplican igual.
- Personalización solo con datos que se tienen y con un valor por defecto si
  faltan: nunca "Hola ,".
- Contenido obligatorio de un correo comercial: quién envía, dirección postal
  donde la ley la exige, enlace de baja visible, y en Chile la indicación de la
  materia en el asunto y una dirección para pedir la suspensión (legal.md).

Formato de entrega por correo:

```
Correo [n]: [objetivo]
Envío: [cuándo y bajo qué condición]
Asunto: …
Vista previa: …
Cuerpo: …
Botón: [texto] → [destino]
```

## 11. Medición

- **Las aperturas no son confiables**: Apple Mail precarga los píxeles y las infla.
  No decidir ni automatizar con base en aperturas.
- Los filtros de seguridad hacen clic en los enlaces: no disparar una automatización
  con un solo clic; filtrar clics de bots.
- Medir lo que importa: **conversiones** atribuidas al correo (UTM y eventos del
  producto), bajas, quejas y rebotes por envío.
- Los "mejores horarios de envío" publicados son promedios de la base de clientes
  de cada proveedor, sin valor causal: probar con la propia lista.
- Entregabilidad: Google Postmaster Tools para reputación y tasa de spam del
  dominio.

## 12. Diagnóstico: cae en spam

Revisar en este orden:

1. Autenticación: SPF, DKIM y DMARC aprobados y alineados en el correo recibido.
2. Encabezados de baja en un clic y enlace de baja visible (correo comercial).
3. Reputación: tasa de quejas y de rebotes, listas de bloqueo, Postmaster Tools.
4. Lista: ¿destinatarios que pidieron el correo?, ¿inactivos sin retirar?
5. Patrón de envío: ¿salto brusco de volumen?, ¿dominio nuevo sin subida gradual?
6. Contenido: enlaces a dominios de mala reputación, acortadores públicos, solo
   imagen sin texto, asunto engañoso.
7. Transaccional y comercial compartiendo dominio o subdominio.

El contenido es casi siempre lo último; la causa habitual es autenticación o lista.

## 13. Elegir proveedor

| Necesidad | Opciones |
| --- | --- |
| Transaccional desde código | Resend, Postmark, Amazon SES (el más barato y el que más trabajo propio exige), SendGrid, Mailgun |
| Ciclo de vida y automatización para SaaS | Loops, Customer.io |
| Boletines y pymes | Brevo, Mailchimp, Kit |

Criterios: dominio propio con DKIM, webhooks firmados de entrega, rebote y queja,
gestión de supresiones, ambiente de prueba, soporte de encabezados de baja en un
clic, ubicación de los datos y acuerdo de tratamiento de datos. La cuenta es del
cliente, no del desarrollador.
