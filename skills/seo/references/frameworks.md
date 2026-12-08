# Adaptadores por framework

API vistas el **2026-12-08** (Next.js 16.5 es la última versión estable). **Antes de
escribir código, confirmar la API en la documentación de la versión instalada** del
proyecto (por ejemplo con Context7): estas notas indican qué buscar, no reemplazan la
doc.

## Next.js App Router

| Necesidad | Mecanismo |
| --- | --- |
| Título, descripción, Open Graph | `export const metadata` o `generateMetadata` por ruta |
| Base de URL para metadatos | `metadataBase` en el layout raíz |
| Canónico | `alternates.canonical` **por ruta** (no uno global en el layout) |
| hreflang | `alternates.languages`, incluido `x-default` |
| Robots por página | campo `robots` de metadata (con variante `googleBot`) |
| robots.txt | `app/robots.ts` |
| Sitemap | `app/sitemap.ts`; `generateSitemaps` para dividirlo |
| Imagen social | `opengraph-image` y `twitter-image` (archivo o generada) |
| Iconos y manifiesto | `icon`, `apple-icon`, `manifest` |
| JSON-LD | `<script type="application/ld+json">` nativo en la página o layout |
| Imágenes | `next/image` |
| Fuentes | `next/font` |

Puntos que suelen fallar:

- **Canónico heredado**: definir `alternates.canonical` en el layout raíz hace que
  todas las páginas apunten a la portada. Va en cada página o se calcula desde la
  ruta.
- **`robots.ts` por entorno**: devolver `Disallow: /` fuera de producción y las
  reglas reales en producción, decidiendo por una variable de entorno del
  despliegue, no por `NODE_ENV` (los previews también corren en modo producción).
- **Metadatos en streaming**: desde la versión 15.2 los metadatos pueden llegar
  después del inicio del HTML para bots que ejecutan JavaScript; los bots "limitados
  a HTML" reciben metadatos bloqueantes en `<head>`. La lista se ajusta con
  `htmlLimitedBots`. Si las vistas previas en redes o los bots de IA no ven los
  metadatos, revisar esta opción.
- **Sitemap**: Next.js no genera un índice de sitemaps automáticamente al usar
  `generateSitemaps`. `lastModified` debe venir de la fecha real del contenido, no
  de `new Date()` (además vuelve dinámica la ruta con Cache Components).
- **JSON-LD**: serializar con `JSON.stringify` y escapar `<` (`<`). No usar
  `next/script` para esto. Debe renderizarse en el servidor.
- **Imagen LCP**: en la versión 16 la propiedad `priority` de `next/image` está
  obsoleta; usar `preload`, o `loading="eager"` con `fetchPriority="high"`.
- **Componentes cliente**: el contenido principal de una página indexable no debe
  depender de `useEffect` ni de datos pedidos en el cliente.
- **Páginas de error**: `notFound()` para devolver 404 real; no renderizar un
  mensaje de "no encontrado" con estado 200.
- **Rutas de API, previsualizaciones y áreas privadas**: fuera del sitemap y con
  `noindex` (header `X-Robots-Tag` donde no hay HTML).
- **Internacionalización**: una ruta por idioma (`/es`, `/en`); el middleware puede
  sugerir idioma pero no debe redirigir a los bots por IP o `Accept-Language`.

Verificación: `curl -s URL` sobre el build de producción y revisar `<title>`,
canónico, robots, hreflang, JSON-LD y el contenido principal; `curl -I` de una ruta
inexistente devuelve 404.

## Astro

- Estático por defecto: el HTML ya trae el contenido. Cuidar las islas con
  `client:only`, cuyo contenido no está en el HTML.
- `@astrojs/sitemap` requiere `site` en la configuración; genera
  `sitemap-index.xml` y admite `i18n` para hreflang. No incluye rutas dinámicas de
  SSR: hay que agregarlas. La línea `Sitemap:` de robots.txt y el
  `<link rel="sitemap">` se agregan a mano.
- Metadatos, canónico y JSON-LD se escriben en el layout o en un componente de
  `<head>`; construir el canónico con `Astro.url` y `Astro.site`.
- Decidir `trailingSlash` y mantenerlo coherente con canónicos, enlaces y sitemap.
- Imágenes con `astro:assets` para dimensiones y formatos.

## HTML o cualquier otro stack

El mínimo por página:

```html
<title>Título único de la página | Marca</title>
<meta name="description" content="Descripción escrita para la persona.">
<link rel="canonical" href="https://ejemplo.cl/ruta">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta property="og:title" content="…">
<meta property="og:description" content="…">
<meta property="og:image" content="https://ejemplo.cl/og/ruta.png">
<meta property="og:url" content="https://ejemplo.cl/ruta">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
```

Más `robots.txt` con la línea `Sitemap:`, `sitemap.xml`, 404 real, redirecciones 301
hacia una sola forma de URL, y `<html lang="es-CL">` (o el idioma que corresponda).
