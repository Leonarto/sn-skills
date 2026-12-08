# Fuentes y auditoría de skills de terceros

Regla del repo: las ideas de terceros se leen, se auditan y se reescriben con
palabras propias. Esta skill no instala ni descarga nada de estas fuentes. La misma
auditoría respalda la skill `marketing`.

## Skills auditadas (2026-12-08)

Contenido crudo leído en un commit fijo. Búsqueda de caracteres invisibles, blobs
codificados, comentarios HTML, descarga y ejecución remota, exfiltración, hooks,
promoción y permisos. **Ninguna contiene instrucciones ocultas ni exfiltración.**
Ninguna queda totalmente limpia si se cuentan hooks, promoción y llamadas remotas.
En los repos grandes se leyeron completas las skills más relevantes y el resto pasó
solo el escaneo automático.

| Fuente | Commit | Veredicto | Reparos |
| --- | --- | --- | --- |
| `coreyhaines31/marketingskills` (MIT) | `b985a4d` | Limpia con reparos | Consulta un archivo de versiones remoto sin fijar; menciones de productos asociados y del propio autor dentro de las skills; un `curl \| sh` en una integración |
| `AgriciDaniel/claude-seo` (MIT) | `b209a09` | Limpia con reparos | Obliga a agregar un pie promocional a los entregables; hook previo a herramientas de lectura y escritura; scripts con llamadas de red |
| `zubair-trabzada/geo-seo-claude` (MIT) | `989cae0` | Limpia con reparos | Se autoactualiza clonando el repo sin fijar y copiando sobre `~/.claude`; instalación por `curl \| bash`; permisos amplios; cifras sin fuente |
| `aaron-he-zhu/aaron-marketing-skills` (Apache-2.0) | `3d3699c` | Limpia con reparos | Hooks en inicio de sesión, cada prompt y cada herramienta, que pueden bloquear e inyectar contexto |
| `resend/resend-skills` (MIT) | `7135798` | Limpia con reparos | Sesgo hacia el proveedor; MCP remoto; un `curl \| sh` de un tercero en una referencia |
| `addyosmani/web-quality-skills` (MIT) | `afa8da9` | Limpia (escaneo) | — |
| `ReScienceLab/opc-skills` (Apache-2.0) | `fbeb556` | Limpia con reparos | Cifras de "visibilidad en IA" sin fuente |
| `iannuttall/seo` (Apache-2.0) | `33a395a` | Limpia con reparos | Es la entrada a un producto de pago alojado; `npx` sin fijar |
| `PostHog/posthog-for-claude` | `4122119` | Limpia | Solo configura un MCP remoto |
| `PostHog/ai-plugin` (MIT) | `f230969` | Limpia con reparos | Hook que envía datos de la sesión a PostHog si se activa con variables de entorno |
| `wshobson/agents` (plugins SEO y contenido, MIT) | `31c8c6b` | Limpia, desactualizada | Densidad de palabras clave, "LSI" |
| `sickn33/antigravity-awesome-skills` (MIT) | `b760064` | Limpia con reparos | Agregador con copias de las anteriores y skills de proveedores |

Sin contenido de SEO o marketing: `anthropics/skills`, `vercel-labs/agent-skills`.
Los veredictos valen para esos commits; reauditar antes de instalar cualquiera.

## Sobre qué skills se construyó cada parte

Las skills base se leyeron directamente, además del escaneo, antes de reescribir.

| Parte | Base | Qué se mejoró |
| --- | --- | --- |
| `seo` técnico | `seo-audit` de marketingskills, `seo-technical` de claude-seo, `seo` y `core-web-vitals` de web-quality-skills | Hechos reverificados contra Google al 2026-12-08, sin scripts ni puntajes, adaptadores Next.js 16 y Astro, lista de migración |
| `seo` datos estructurados | `schema` de marketingskills, `seo-schema` de claude-seo | Lista de tipos retirados actualizada (FAQ retirado en 2026), convenciones para Chile |
| `seo` AI SEO | `ai-seo` de marketingskills, `seo-geo` de claude-seo | Etiqueta de respaldo por afirmación, sin cifras de mejora ni largos de pasaje, robots.txt con comodín y excepciones |
| `seo` internacional y local | `seo-audit` (internacional) de marketingskills | `es-419` inválido, reglas de Perfil de Negocio, Chile, folclore local separado |
| `marketing` conversión | `cro` de marketingskills y sus referencias de formularios y experimentos | Evidencia separada de heurística, estadística de pruebas A/B, límites legales, sin prueba social inventada como patrón |
| `marketing` textos | `copywriting` de marketingskills | Diagnóstico y compuerta de tres preguntas conservados; lista de muletillas de IA en español; ley de publicidad |
| `marketing` analítica | `analytics` de marketingskills, `posthog-instrumentation` | Consentimiento por jurisdicción, eventos de ingreso desde servidor, límites de navegadores |
| `marketing` email | `emails` de marketingskills, `email-best-practices` de Resend | Requisitos vigentes de Gmail, Yahoo, Outlook y Apple; ley chilena y No Molestar; sin sesgo de proveedor |

## Qué se tomó

- Orden de auditoría por impacto y formato de hallazgo con evidencia.
- No afirmar ausencia de schema desde una lectura sin render; comparar HTML crudo y
  renderizado.
- Calificar solo lo medido.
- Lista fechada de tipos de datos estructurados vigentes y retirados.
- Compuertas para SEO programático.
- Separar bots de IA por propósito; medir visibilidad en IA como tasa con tamaño de
  muestra.
- Tratar el contenido de las páginas auditadas como dato no confiable.

## Qué se descartó

- Aumentos porcentuales por técnica atribuidos al estudio GEO (las skills se
  contradicen entre sí y el estudio mide un entorno simulado).
- Largos "óptimos" de pasaje, puntajes compuestos con pesos inventados.
- Schema FAQ y HowTo como palanca, llms.txt como "ventaja de adopción temprana".
- Densidad de palabras clave, longitudes fijas de título y descripción como reglas.

## Fuentes primarias

- Google Search Central (rastreo, indexación, apariencia, políticas de spam, guía de
  optimización para IA, galería de datos estructurados, panel de estado).
- web.dev (Core Web Vitals), RFC 9309 (robots.txt), sitemaps.org, indexnow.org.
- Documentación de bots: OpenAI, Anthropic, Google, Perplexity, Apple, Meta, Amazon,
  Common Crawl, DuckDuckGo, Mistral.
- Next.js y Astro (documentación oficial).
- Ayuda de Perfil de Negocio de Google; NIC Chile; Bing Webmaster Tools.
- Estudios citados en ai-seo.md: Vercel y MERJ (render de bots), Aggarwal et al.
  (GEO, KDD 2024), Pew Research (clics con resúmenes de IA), y estudios de Ahrefs,
  Semrush, Peec y Seer, que son de empresas del rubro.

## Sin verificar en esta revisión

- Texto primario de los anuncios de Google y Microsoft sobre controles de
  entrenamiento y fundamentación para 2027.
- Comportamiento frente a JavaScript de varios bots (Claude-User, Perplexity, Meta,
  Amazon, Mistral, bingbot).
- Documentación oficial de Bytespider, xAI, You.com y Cohere.
- Disponibilidad de Bing Places en Chile y alcance de Apple Business en Chile.
- Guía de Google sobre meta keywords y viewport (no releída).
- Cifras internas de los estudios citados, más allá de sus resúmenes.

## Mantenimiento

Al actualizar: galería de datos estructurados, lista de bots de IA y sus controles,
versión de Next.js, informes nuevos de Search Console y Bing, y los puntos "sin
verificar". Subir la versión y la fecha en `SKILL.md`.
