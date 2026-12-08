# AI SEO: que los asistentes encuentren y citen el sitio

Estado al **2026-12-08**. Este campo (también GEO, AEO, LLMO) está lleno de cifras sin
fuente. Aquí cada afirmación lleva su nivel de respaldo:

- **[Doc]** documentado por el proveedor.
- **[Estudio]** medido en un estudio; casi todos son de empresas del rubro y
  correlacionales.
- **[Folclore]** circula sin respaldo: no afirmarlo ni cobrarlo.

## Índice

1. [Qué se puede afirmar con honestidad](#1-qué-se-puede-afirmar-con-honestidad)
2. [Rastreadores y robots.txt](#2-rastreadores-y-robotstxt)
3. [Render](#3-render)
4. [Cómo elige fuentes cada motor](#4-cómo-elige-fuentes-cada-motor)
5. [Prácticas y su respaldo](#5-prácticas-y-su-respaldo)
6. [llms.txt, markdown y estándares emergentes](#6-llmstxt-markdown-y-estándares-emergentes)
7. [Medición](#7-medición)
8. [Riesgos](#8-riesgos)
9. [Afirmaciones falsas o sin respaldo](#9-afirmaciones-falsas-o-sin-respaldo)

## 1. Qué se puede afirmar con honestidad

1. Para aparecer en las respuestas de Google y de Copilot hay que estar **indexado
   y ser elegible para fragmentos** en Google y Bing. El SEO clásico es el
   requisito previo. [Doc]
2. El contenido debe estar en el **HTML inicial**: casi ningún rastreador de IA
   ejecuta JavaScript. [Estudio]
3. **Permitir los bots de búsqueda** de cada asistente es condición para que lo
   citen. [Doc]
4. Los asistentes citan mucho a **terceros** (foros, video, medios, reseñas): que
   otros hablen de la marca pesa más que lo que la marca dice de sí misma.
   [Estudio, correlacional]
5. Pasajes autosuficientes, con datos propios y fuentes, se usan más una vez
   recuperados. [Estudio, en entorno simulado]
6. **Nadie puede garantizar una cita**, y las respuestas varían entre ejecuciones y
   usuarios.

## 2. Rastreadores y robots.txt

Tres propósitos distintos, que se controlan por separado: [Doc]

| Propósito | Bots | Bloquearlos implica |
| --- | --- | --- |
| **Entrenamiento** | `GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`, `CCBot`, `Amazonbot`, `MistralAI-Training`, `meta-externalagent` (mezcla entrenamiento e indexación) | No afecta la aparición en búsqueda |
| **Índice de búsqueda del asistente** | `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `Googlebot`, `bingbot`, `Applebot`, `meta-webindexer`, `Amzn-SearchBot`, `DuckAssistBot`, `MistralAI-Index` | El sitio deja de aparecer en las respuestas |
| **Consulta en vivo pedida por un usuario** | `ChatGPT-User`, `Claude-User`, `Perplexity-User`, `meta-externalfetcher`, `Amzn-User`, `MistralAI-User` | Varios declaran que pueden no respetar robots.txt |

Puntos que se confunden:

- `Google-Extended` y `Applebot-Extended` son solo señales de control, no bots.
  `Google-Extended` gobierna el entrenamiento y uso en Gemini; **no saca al sitio
  de AI Overviews ni afecta el ranking**.
- Para **salir de AI Overviews y AI Mode** existe desde 2026 un ajuste por
  propiedad en Search Console; por página, `nosnippet` o `max-snippet`.
- Bloquear `GPTBot` no saca de ChatGPT search: eso lo gobierna `OAI-SearchBot`.
- Copilot se apoya en el índice de Bing; sus controles son metaetiquetas de Bing
  (`noarchive`, `nocache`), con cambios anunciados para 2027 (*sin verificar*).
- Bloquear por IP impide al bot leer robots.txt. Verificar bots por los rangos de
  IP publicados cuando existan; el user-agent se puede falsificar.
- Bots sin documentación oficial encontrada: Bytespider, xAI, You.com, Cohere.

**Plantilla: permitir búsqueda y consulta de usuarios, excluir entrenamiento.** Es
una decisión del dueño del sitio; confirmar la lista vigente antes de publicarla.

```
# Regla general: todo permitido (buscadores, asistentes y agentes nuevos)
User-agent: *
Allow: /
Disallow: /api/
Disallow: /cuenta/

# Excepción deliberada: bots de entrenamiento
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: CCBot
User-agent: Amazonbot
User-agent: Bytespider
User-agent: MistralAI-Training
Disallow: /

Sitemap: https://ejemplo.cl/sitemap.xml
```

- **Regla general con comodín y grupos con nombre solo para las excepciones.** Una
  lista blanca de bots conocidos deja fuera, sin aviso, a los buscadores y agentes
  que aparezcan después.
- **Un grupo con nombre reemplaza las reglas de `*` para ese bot**: si el grupo de
  un bot solo dice `Allow: /`, ese bot ya no respeta los `Disallow` generales.
- `meta-externalagent` queda fuera del bloqueo a propósito: cortarlo detiene el
  entrenamiento pero puede costar visibilidad en Meta AI. Decidirlo caso a caso.
- **Revisar también el firewall y el CDN**: muchos bloquean bots de IA por defecto
  con una regla que no aparece en robots.txt.

Otras posturas válidas: permitir todo (máxima presencia, también en modelos
futuros) o bloquear todo (contenido de pago o con licencia). Lo incorrecto es no
decidir, o bloquear `*` y preguntarse luego por qué el sitio no aparece.

## 3. Render

- Un análisis de tráfico real (Vercel y MERJ, fines de 2024) encontró que GPTBot,
  OAI-SearchBot, ChatGPT-User, ClaudeBot, PerplexityBot y el bot de Meta **no
  ejecutan JavaScript**; Googlebot (y por tanto Gemini) y Applebot sí. No se
  encontró una réplica grande más reciente. [Estudio]
- Consecuencia: texto, enlaces, precios, tablas y JSON-LD en el HTML del servidor.
  El contenido escondido tras pestañas o acordeones que cargan al hacer clic puede
  no verse.

Verificación: `curl -A "GPTBot" URL` devuelve 200 y el contenido principal.

## 4. Cómo elige fuentes cada motor

- **Google (AI Overviews, AI Mode)**: descompone la consulta en varias búsquedas
  relacionadas y usa páginas indexadas y elegibles para fragmento. Dice
  expresamente que no hace falta marcado especial, archivos para IA ni markdown, y
  que crear páginas para cada consulta derivada es abuso de contenido a escala.
  [Doc]
- **Bing / Copilot**: se apoya en el índice de Bing. Su guía recomienda pasajes
  autosuficientes, encabezados como preguntas, listas y tablas, IndexNow y datos
  estructurados. [Doc, leído vía cobertura]
- **ChatGPT search**: permitir `OAI-SearchBot`; `noindex` para excluir. No publica
  factores de ranking. [Doc]
- **Perplexity**: permitir `PerplexityBot`. [Doc]

## 5. Prácticas y su respaldo

| Práctica | Respaldo |
| --- | --- |
| Posicionar en búsqueda clásica | [Doc] + [Estudio]: requisito previo en Google y Bing |
| Respuesta directa al inicio de cada sección; pasajes que se entienden solos | [Doc] de Microsoft; coherente con estudios. Barato y además mejora la lectura |
| Datos propios, estadísticas con fuente y citas textuales | [Estudio]: el mejor respaldo experimental, medido después de la recuperación |
| Menciones en terceros (foros, video, medios, sitios de reseñas, Wikipedia) | [Estudio]: correlación consistente entre estudios |
| Contenido actualizado de verdad | [Estudio]: correlacional. Cambiar la fecha sin cambiar el contenido es [Folclore] y engañoso |
| Tablas comparativas, listas, encabezados descriptivos | [Doc] de Microsoft; plausible |
| Nombres consistentes de marca y producto; página "sobre nosotros" y de autores | Sin evidencia directa; inofensivo |
| Feeds de producto y datos de comercio | [Doc]: requisito para las superficies de compra |
| JSON-LD "para los modelos" | Mixto: las pruebas indican que, a lo más, se lee como texto. No requerido |
| Secciones de preguntas frecuentes | Bien como contenido; el efecto del schema FAQ es [Folclore] |
| Largo ideal de pasaje (40–60 o 134–167 palabras) | [Folclore]: nadie midió un óptimo |
| Texto oculto o instrucciones dirigidas a modelos | Spam para Google y Bing; no se implementa |
| Relleno de palabras clave, páginas masivas generadas | Spam; ineficaz en los estudios |

Lo que más rinde por hora de desarrollo: HTML renderizado en servidor, bots de
búsqueda permitidos, sitio bien indexado en Google **y Bing**, y páginas que
responden la pregunta con datos concretos.

Lo que Google pide expresamente **no** hacer:

- escribir una versión del contenido "para la IA" distinta de la de las personas;
- partir las páginas en fragmentos mínimos para que la IA los "entienda mejor":
  párrafos y encabezados normales;
- fabricar menciones: reseñas propias disfrazadas de independientes, premios
  inventados, spam en foros o en Wikipedia.

Además, lo que un agente no puede leer no existe para él: precios solo tras
"contactar a ventas" o dentro de un componente que carga en el cliente, y contenido
tras un formulario. El precio y las condiciones van como texto en el HTML.

### Auditoría de visibilidad

1. Armar la lista de preguntas con el dueño del producto, repartidas por etapa y
   escritas como se le pregunta a un chat: el problema ("¿cómo hago X?"), la
   categoría ("mejor herramienta para Y"), la marca frente a competidores, y datos
   concretos de la marca (precio, integraciones). Solo preguntas que mueven
   ingresos; agrupar las variantes de una misma intención.
2. Ejecutar cada una varias veces por motor y registrar: ¿aparece la marca?, ¿qué
   página se cita?, ¿qué competidores y qué fuentes de terceros aparecen?
3. Convertir hallazgos en trabajo:
   - el asistente dice algo **incorrecto o vago** sobre la marca → la página que
     debería afirmar ese dato no lo dice con claridad: arreglar esa página primero;
   - la marca **no aparece** → las fuentes que sí se citan para esa pregunta son la
     lista de objetivos para relaciones públicas, sitios de reseñas y directorios;
   - se cita una **página antigua o equivocada** → canónicos, redirecciones y
     enlaces internos hacia la correcta.

## 6. llms.txt, markdown y estándares emergentes

- **llms.txt** es una propuesta comunitaria (un índice en markdown en `/llms.txt`),
  no un estándar. Google declara que **no lo usa**; no se encontró declaración de
  OpenAI, Anthropic ni Perplexity de que sus buscadores lo consuman. Un estudio de
  registros sobre más de cien mil dominios halló que casi ningún archivo recibió
  solicitudes. [Doc] + [Estudio]
- **Uso demostrado**: agentes de programación y herramientas de documentación. Para
  un producto con documentación técnica o API, publicarlo es razonable y barato.
  Para un sitio comercial, no promete nada: implementarlo solo si se pide, sin
  venderlo como mejora de visibilidad.
- **Versiones en markdown** de las páginas (`.md` o negociación con
  `Accept: text/markdown`): útiles para agentes; sin evidencia de más citas.
- **Señales de preferencia y licencias** (Content Signals en robots.txt, el grupo
  de trabajo de la IETF sobre preferencias de IA, RSL, TDMRep, pago por rastreo):
  en borrador o beta, sin cumplimiento garantizado. Seguirlas, no depender de
  ellas.
- **Comercio por agentes** (feeds de producto para compras dentro de asistentes):
  en movimiento rápido; verificar el estado antes de implementarlo.

## 7. Medición

Fuentes propias, en orden de confiabilidad:

1. **Search Console**: informe de rendimiento de IA generativa (AI Overviews y AI
   Mode) con clics, impresiones y CTR por página, país y dispositivo. [Doc]
2. **Bing Webmaster Tools**: informe de rendimiento en IA con citas, consultas de
   fundamentación y páginas citadas (vista previa pública; son citas, no clics).
   [Doc]
3. **Analítica**: GA4 tiene un canal "AI Assistant"; ChatGPT agrega
   `utm_source=chatgpt.com`. Las apps móviles suelen quitar el referente, así que
   el tráfico medido es un **piso**, no el total.
4. **Registros del servidor**: solicitudes de `ChatGPT-User`, `Claude-User` y
   `Perplexity-User` por URL, verificadas por IP. Indican recuperación, no cita.
5. **Prueba manual**: una lista fija de 30–50 preguntas reales de clientes,
   ejecutadas varias veces por motor una vez al mes, registrando si la marca
   aparece y qué fuentes se citan. Reportar como tasa con su tamaño de muestra.

Los rastreadores de "visibilidad en IA" de pago ejecutan preguntas sintéticas: son
una muestra, no la realidad de los usuarios. Medir conversiones atribuibles, no
solo menciones.

## 8. Riesgos

- Bloquear bots de entrenamiento no cuesta visibilidad en búsqueda; bloquear los de
  búsqueda saca al sitio de las respuestas.
- Las respuestas con IA reducen los clics hacia los sitios en las búsquedas
  informativas: planificar con ese supuesto.
- Manipular respuestas de IA está en las políticas de spam de Google y de Bing.
- Derechos de autor y minería de datos: en la UE la reserva de derechos debe ser
  legible por máquina (robots.txt sirve); en Chile no hay regla vigente sobre
  rastreo de IA. Asuntos de licencia → abogado.

## 9. Afirmaciones falsas o sin respaldo

- "llms.txt mejora el posicionamiento en buscadores de IA."
- "El schema es obligatorio o aumenta las citas un X %."
- "Bloquear Google-Extended saca de AI Overviews."
- "Bloquear GPTBot saca de ChatGPT."
- "GEO da +40 % de visibilidad" (medido solo dentro de un conjunto ya recuperado).
- "Los rastreadores de IA renderizan JavaScript como Google."
- "No se puede salir de AI Overviews sin salir de Google."
- "Reddit es siempre la fuente más citada" (las cuotas cambian por motor y por mes).
- "El puntaje de la herramienta X es la visibilidad real."
