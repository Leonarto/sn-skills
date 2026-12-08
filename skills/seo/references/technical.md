# SEO técnico

Estado al **2026-12-08**, según la documentación de Google Search Central, web.dev y
RFC 9309. Cada regla dice cómo se verifica.

## Índice

1. [robots.txt](#1-robotstxt)
2. [Indexación: meta robots y canónicos](#2-indexación-meta-robots-y-canónicos)
3. [Estados HTTP y redirecciones](#3-estados-http-y-redirecciones)
4. [JavaScript y render](#4-javascript-y-render)
5. [Parámetros, paginación y filtros](#5-parámetros-paginación-y-filtros)
6. [Sitemaps](#6-sitemaps)
7. [Metadatos](#7-metadatos), [contenido y enlaces internos](#contenido-imágenes-y-enlaces-internos),
   [problemas por tipo de sitio](#problemas-frecuentes-por-tipo-de-sitio)
8. [Rendimiento](#8-rendimiento)
9. [Políticas de Google que condicionan el diseño](#9-políticas-de-google-que-condicionan-el-diseño)
10. [Lanzamientos y migraciones](#10-lanzamientos-y-migraciones)
11. [Consejos obsoletos](#11-consejos-obsoletos)

## 1. robots.txt

- Archivo UTF-8 en la raíz de cada host. Gana la regla más específica (la más
  larga); en empate gana `Allow`. Soporta `*` y `$`; las rutas distinguen mayúsculas.
- Google lee hasta 500 KiB, lo guarda en caché hasta 24 h y solo entiende
  `user-agent`, `allow`, `disallow` y `sitemap`. **`crawl-delay` y `noindex` en
  robots.txt no existen para Google.**
- Si responde 4xx (salvo 429), Google asume que no hay archivo y rastrea todo. Si
  responde 5xx o 429, deja de rastrear el sitio durante horas y luego usa la última
  copia buena. Un robots.txt caído puede sacar un sitio de circulación.
- Controla **rastreo**, no indexación: una URL bloqueada puede aparecer indexada sin
  contenido si recibe enlaces.
- El robots.txt de staging (`Disallow: /`) no debe llegar a producción: generarlo
  según el entorno y proteger staging con autenticación, no solo con robots.

Verificación: `curl -i https://dominio/robots.txt` en producción devuelve 200 y las
reglas esperadas.

## 2. Indexación: meta robots y canónicos

- Directivas vigentes (meta `robots` o header `X-Robots-Tag`): `noindex`,
  `nofollow`, `none`, `nosnippet`, `max-snippet`, `max-image-preview`,
  `max-video-preview`, `indexifembedded`, `notranslate`, `noimageindex`,
  `unavailable_after`. `nosnippet` y `max-snippet` también limitan el uso del texto
  en AI Overviews y AI Mode.
- **`noindex` requiere que la página se pueda rastrear.** Nunca combinarlo con
  `Disallow`.
- Un `noindex` en el HTML inicial puede impedir el render: JavaScript no puede
  "quitarlo" después.
- **Canónicos**: señales fuertes son las redirecciones y `rel="canonical"`; el
  sitemap es señal débil. Reglas: URL absoluta, autorreferente en cada página
  indexable, una sola por página, HTTPS, y coherente con los enlaces internos y el
  sitemap. No usar robots.txt ni `noindex` para resolver duplicados.
- No canonicalizar entre idiomas o países distintos (ver internacional).
- Páginas que no deben indexarse: resultados de búsqueda interna, carritos, cuentas,
  previsualizaciones, entornos de prueba, páginas de agradecimiento.
- El presupuesto de rastreo solo importa en sitios muy grandes (del orden de un
  millón de páginas, o decenas de miles que cambian a diario).

Verificación: para cada tipo de página, el canónico del HTML crudo coincide con la
URL final tras redirecciones; inspección de URL en Search Console.

## 3. Estados HTTP y redirecciones

- 301 y 308 son permanentes y trasladan la canonicidad; 302, 303 y 307 son
  temporales. Las redirecciones por JavaScript son el último recurso.
- Mantener las redirecciones de una migración **al menos un año**. Cadenas de un
  salto, máximo tres.
- 404 y 410 se tratan igual. Un 2xx con contenido de error es un *soft 404*.
- No usar 401 o 403 para frenar el rastreo. 5xx persistente saca URL del índice.
- Elegir y forzar una sola forma de URL: host (con o sin `www`), protocolo, barra
  final y mayúsculas.

Verificación: `curl -I` de variantes (`http://`, `www`, con y sin barra) termina en
la canónica con un solo 301/308; una URL inventada devuelve 404.

## 4. JavaScript y render

- Googlebot rastrea, pone la página en una cola de render (Chromium actualizado) y
  luego indexa. Funciona, pero con demora y con trampas:
  - las páginas que no responden 200 pueden no renderizarse;
  - los enlaces deben ser `<a href>`;
  - usar la History API, no rutas con `#`;
  - lo que carga solo tras una interacción (clic, scroll sin enlace) no se ve;
  - los archivos se cachean con fuerza: nombres con huella de contenido.
- Googlebot para Search lee solo los **primeros 2 MB** de un archivo HTML o de
  recurso (sin comprimir). HTML enorme por datos incrustados puede dejar contenido
  fuera.
- El *dynamic rendering* (servir una versión prerenderizada solo a bots) está
  desaconsejado: usar SSR, generación estática o hidratación.
- **Los rastreadores de IA en general no ejecutan JavaScript** (ver ai-seo.md): lo
  que importa debe estar en el HTML inicial.
- **HTML crudo y DOM renderizado deben coincidir** en título, canónico y robots. Si
  el canónico del servidor difiere del que inyecta JavaScript, Google puede usar
  cualquiera de los dos.

| Estrategia | Para |
| --- | --- |
| Generación estática | Contenido que cambia poco: marketing, blog, documentación |
| Render en servidor | Contenido público dinámico: catálogo, fichas, búsquedas indexables |
| Solo cliente | Únicamente lo que está tras inicio de sesión |

Verificación: `curl -s URL | grep "texto clave"` encuentra el contenido principal,
los enlaces internos y el JSON-LD.

## 5. Parámetros, paginación y filtros

- Parámetros `clave=valor` unidos con `&`; no enlazar internamente parámetros de
  sesión o de seguimiento; canónico hacia la URL limpia.
- **Paginación**: `rel="next/prev"` ya no se usa. Cada página con URL propia y su
  propio canónico (no todas apuntando a la página 1), enlazadas con `<a href>`. El
  scroll infinito necesita URL paginadas equivalentes.
- **Navegación por filtros**: es la fuente clásica de millones de URL inútiles. O se
  bloquean los parámetros de filtro en robots.txt, o los filtros viven en el
  fragmento. Si algunas combinaciones deben indexarse: orden estable de filtros y
  404 para combinaciones vacías o sin sentido.

## 6. Sitemaps

- Hasta 50.000 URL o 50 MB sin comprimir por archivo; sobre eso, índice de
  sitemaps. UTF-8 y URL absolutas.
- Solo URL canónicas, indexables y que responden 200.
- Google **ignora** `priority` y `changefreq`. Usa `lastmod` solo si es consistente
  y verdadero: cambiarlo únicamente cuando el contenido cambió de forma
  significativa, no en cada build.
- El endpoint de "ping" del sitemap ya no existe. Se declara con una línea
  `Sitemap:` en robots.txt y se envía en Search Console.
- hreflang puede declararse en el sitemap (`xhtml:link`).
- Sitios pequeños y bien enlazados no lo necesitan, pero cuesta poco.
- **IndexNow** avisa cambios a Bing, Yandex, Naver y otros (no a Google). Vale la
  pena si importa Bing o Copilot.

Verificación: cada URL del sitemap responde 200, es su propio canónico y no tiene
`noindex`.

## 7. Metadatos

- **`<title>`**: único por página, descriptivo, con la marca al final. Google lo
  reescribe si es genérico, repetido, desactualizado o no coincide con el contenido.
  No hay límite oficial de caracteres; se trunca según el ancho del dispositivo.
- **Meta descripción**: sin límite oficial; Google la usa solo si describe la página
  mejor que el texto visible. Una por página, escrita para la persona.
- **`<h1>`** y encabezados: estructura real del contenido. Las reglas de "un solo
  H1" o de densidad de palabras clave son convención, no requisito.
- **Meta keywords**: sin uso.
- **Open Graph y tarjetas**: `og:title`, `og:description`, `og:image` (1200×630 es
  la medida habitual), `og:url`, `og:type`, `og:site_name`, y `twitter:card`.
  Controlan cómo se ve el enlace al compartirlo, no el ranking.
- **Favicon**: cuadrado, de más de 48×48, enlazado desde la portada y rastreable.
- **Nombre del sitio**: JSON-LD `WebSite` en la portada con `name` y `url`.
- **Viewport** móvil y atributo `lang` correcto (accesibilidad; Google no lo usa
  para detectar idioma).
- Fragmentos: `nosnippet`, `max-snippet` y `data-nosnippet` (en `span`, `div` o
  `section`) controlan qué texto puede mostrarse.

### Contenido, imágenes y enlaces internos

- **Una intención de búsqueda por página.** Título, encabezado principal y URL
  alineados con ella. Dos páginas que compiten por la misma intención se
  canibalizan: fusionarlas o diferenciarlas.
- **Enlaces internos**: las páginas importantes se alcanzan en pocos clics desde la
  portada, con texto de enlace descriptivo (no "clic aquí"). Sin páginas huérfanas
  ni enlaces rotos. Los artículos enlazan a las páginas de producto relacionadas y
  viceversa.
- **Imágenes**: `alt` que describe la imagen (vacío si es decorativa), nombre de
  archivo descriptivo, formato moderno, tamaños adaptables, carga diferida salvo la
  imagen principal.
- Verificación: un rastreo de enlaces internos (o las rutas del código) no deja
  páginas indexables sin enlaces entrantes.

### Problemas frecuentes por tipo de sitio

| Tipo | Qué suele fallar |
| --- | --- |
| SaaS | Páginas de producto y de funciones con poco contenido; blog desconectado del producto; faltan páginas de comparación y de casos de uso; precios que no están en el HTML |
| E-commerce | Categorías sin texto propio; descripciones copiadas del proveedor; filtros que generan duplicados; productos agotados que responden 404 en vez de mantenerse o redirigir; falta marcado de producto |
| Contenido o blog | Artículos desactualizados; canibalización; sin páginas de autor; sin agrupación temática |
| Multilenguaje | hreflang sin reciprocidad; canónico entre idiomas; solo el menú traducido; redirección por IP |
| Negocio local | Sin página por sucursal; datos de contacto distintos a los del perfil de negocio; sin marcado local |

## 8. Rendimiento

- **Core Web Vitals** (percentil 75 de datos de campo, móvil y escritorio por
  separado): LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1. INP reemplazó a FID en 2024.
- Para el ranking cuentan los datos de campo (CrUX). Lighthouse y PageSpeed
  Insights en laboratorio son diagnóstico. Google lo trata como una señal entre
  muchas: desempata, no compensa contenido irrelevante. El motivo fuerte para
  optimizar es la conversión.
- No hay métrica nueva en 2026; hay datos experimentales de navegaciones suaves en
  SPA.
- Palancas, en orden de retorno habitual:
  1. imagen LCP en el HTML, con prioridad alta y sin carga diferida;
  2. HTML cacheado en CDN y respuesta rápida del servidor;
  3. dimensiones explícitas en imágenes, anuncios e incrustados;
  4. menos scripts de terceros y de gestor de etiquetas;
  5. tareas largas divididas;
  6. fuentes con `font-display` adecuado y precarga de la principal;
  7. elegibilidad para bfcache (sin `Cache-Control: no-store` ni `unload`).

Verificación: datos de campo en Search Console o PageSpeed Insights; si no hay, se
reporta "no medido" y el diagnóstico de laboratorio aparte.

## 9. Políticas de Google que condicionan el diseño

- El sistema de "contenido útil" es parte del ranking central: no hay un interruptor
  técnico que lo arregle.
- **Spam**: abuso de contenido a escala (páginas masivas sin valor, con cualquier
  método, incluida IA), abuso de reputación del sitio (contenido de terceros para
  aprovechar la autoridad del dominio), abuso de dominios expirados, manipulación de
  respuestas de IA generativa y secuestro del botón atrás (revisar scripts de
  anuncios y de terceros).
- El contenido generado con IA está permitido si aporta valor; revisar títulos,
  descripciones y datos estructurados generados.
- E-E-A-T es un concepto de evaluación de calidad, no un factor técnico concreto.
- **SEO programático** (muchas páginas desde una plantilla y datos): solo con datos
  propios o difíciles de replicar, cada página debe merecer existir por sí sola,
  revisión humana de una muestra, despliegue por tandas y sin páginas huérfanas.
- Hay actualizaciones centrales y de spam varias veces al año: ante una caída,
  primero revisar el panel de estado de Search y descartar fallas técnicas propias.

## 10. Lanzamientos y migraciones

```
- [ ] robots.txt de producción correcto y staging protegido con autenticación
- [ ] Sin noindex heredado de staging en plantillas o headers
- [ ] Mapa de redirecciones 301 de cada URL antigua a su equivalente (no todo a la portada)
- [ ] Canónicos, hreflang, sitemap y enlaces internos apuntan al dominio nuevo
- [ ] Search Console y Bing Webmaster Tools verificados en el dominio nuevo; sitemap enviado
- [ ] Cambio de dominio declarado en Search Console
- [ ] Analítica y eventos funcionando antes del cambio
- [ ] Redirecciones mantenidas al menos un año; monitoreo de 404 y cobertura las
      primeras semanas
```

## 11. Consejos obsoletos

| Consejo antiguo | Situación actual |
| --- | --- |
| Agregar schema FAQ o HowTo para resultados enriquecidos | Ya no existen |
| Hacer "ping" a Google con el sitemap | El endpoint no existe |
| Definir `priority` y `changefreq` | Google los ignora |
| `rel="next/prev"` en paginación | No se usa |
| `noindex` o `crawl-delay` en robots.txt | No soportados |
| Bloquear en robots.txt para desindexar | Usar `noindex` y dejar rastrear |
| Prerender solo para bots | Desaconsejado: SSR o estático |
| Optimizar FID | Es INP |
| Título ≤ 60 y descripción ≤ 155 caracteres | No hay límites oficiales |
| Densidad de palabras clave, "palabras LSI", meta keywords | Sin base |
| Googlebot lee 15 MB de HTML | 2 MB para Search |
| Etiquetas meta geográficas | Ignoradas |
| E-E-A-T como factor de ranking técnico | No es un factor específico |
