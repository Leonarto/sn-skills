# Datos estructurados

Estado al **2026-12-08**. La galería de Google cambia: antes de prometer un resultado
enriquecido, confirmar que el tipo sigue en
<https://developers.google.com/search/docs/appearance/structured-data/search-gallery>.

## Principios

- **Válido en schema.org no significa útil.** Preguntar primero qué consumidor usa
  el marcado: un resultado enriquecido de Google, Merchant Center, Bing, o ninguno.
- **Solo hechos visibles y verdaderos.** El marcado debe coincidir con lo que ve el
  usuario. Lo que no se sabe (precio, horario, valoración) no se inventa: se lista
  como "por confirmar" y queda fuera del JSON-LD publicado.
- **Nunca se garantiza** que el resultado enriquecido aparezca.
- Formato JSON-LD, en `<head>` o `<body>`, idealmente en el HTML del servidor.
  Varias entidades de una página se combinan con `@graph` y se enlazan por `@id`.
- **Los datos estructurados no son un requisito para aparecer en respuestas de IA**
  (ver ai-seo.md). Se mantienen por los resultados enriquecidos y los listados de
  comercio.
- Marcado sobrante de tipos retirados es inofensivo; no hace falta borrarlo, pero no
  se agrega ni se promete.

## Qué existe y qué se retiró

Las fechas de retiro vienen de los anuncios de Google vistos en esta revisión; antes
de citar una fecha al usuario, confirmarla en la galería o en el registro de cambios.

**Con resultado en Google hoy**: Article, Breadcrumb, Carousel, Course list,
Discussion forum, Education Q&A, Employer aggregate rating, Event, Image metadata,
Job posting, Local business, Math solver, Movie, Organization, Product, Profile
page, Q&A, Recipe, Review snippet, Software app, Speakable, contenido de pago
(paywall), Vacation rental, Video. Dataset solo alimenta Dataset Search.

**Retirados o restringidos**:

| Tipo | Situación |
| --- | --- |
| HowTo | Retirado en 2023 |
| FAQ | Restringido en 2023; **retirado para todos en junio de 2026** |
| Cuadro de búsqueda de sitelinks | Retirado en 2024 |
| Course Info, Claim Review, Estimated Salary, Learning Video, Special Announcement, Vehicle Listing, Book Actions | Retirados en 2025 |
| Practice Problems | Retirado a inicios de 2026 |

## Propiedades por tipo de uso frecuente

| Tipo | Requerido | Recomendado y notas |
| --- | --- | --- |
| **Organization** (solo en la portada) | — | `name`, `url`, `logo` (≥ 112×112), `sameAs`, `address`, `contactPoint`, identificador tributario; políticas de devolución y envío del comercio |
| **WebSite** (portada) | `name`, `url` | `alternateName`; define el nombre del sitio |
| **LocalBusiness** (subtipo más específico) | `name`, `address` | `geo`, `openingHoursSpecification`, `telephone` con código de país, `url`, `priceRange` |
| **Product** (fragmento) | `name` + uno de `review`, `aggregateRating`, `offers` | — |
| **Product** (listado de comercio) | `name`, `image`, `offers` como `Offer` con `price` > 0 y `priceCurrency` ISO 4217 | `availability`, `itemCondition`, `priceValidUntil` (una fecha pasada puede suprimir el listado), `shippingDetails`, `hasMerchantReturnPolicy`, `gtin`, `brand`. Una URL por moneda |
| **Article** | — | `headline`, `image`, `datePublished`, `dateModified`, `author` con `name` y `url` |
| **BreadcrumbList** | ≥ 2 `ListItem` con `position`, `name`, `item` | El último `item` es opcional |
| **SoftwareApplication** | `name`, `offers.price`, y `aggregateRating` o `review` | — |
| **Event** | `name`, `startDate`, `location.address` | Los eventos solo virtuales no tienen resultado |
| **VideoObject** | `name`, `thumbnailUrl`, `uploadDate` | Debe estar en una página cuyo contenido principal es el video |
| **ProfilePage** | `mainEntity` (Person u Organization) con `name` | — |

Reglas transversales:

- **Reseñas propias**: las valoraciones que un negocio publica sobre sí mismo
  (LocalBusiness u Organization) no generan estrellas. Las de producto deben ser
  reseñas reales y visibles en la página.
- **Precios**: `CLP` sin decimales; el precio del marcado es el que ve el usuario,
  con impuestos según lo que muestra la página.
- **Fechas**: ISO 8601 con zona horaria. `dateModified` cambia solo con ediciones
  sustantivas.
- **Direcciones en Chile**: comuna en `addressLocality`, región en `addressRegion`,
  `CL` en `addressCountry`. En datos de envío usar el nivel país.

## Verificación

1. Rich Results Test de Google (elegibilidad) sobre la URL publicada o el HTML.
2. Schema Markup Validator (sintaxis general).
3. Search Console → informes de mejoras, después de desplegar.
4. Prueba automatizada: el JSON-LD de cada plantilla parsea como JSON y sus campos
   obligatorios no están vacíos.

Escapar `<` al serializar JSON-LD dentro de HTML para evitar inyección cuando hay
contenido de usuarios.
