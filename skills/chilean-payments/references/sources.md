# Fuentes y auditoría de skills de terceros

Regla del repo: las ideas de terceros se leen, se auditan y se reescriben con
palabras propias. Esta skill **no instala ni descarga** nada de estas fuentes.

## Skills de pagos auditadas (2026-12-05)

Se leyó el contenido crudo en un commit fijo (91 archivos). Búsqueda de caracteres
invisibles (ancho cero, bidi, bloque de etiquetas), blobs codificados, comentarios
HTML, instrucciones de descarga y ejecución, exfiltración de secretos y permisos de
herramientas. **Ninguna contiene inyección de instrucciones.** Los reparos son de
calidad o de comportamiento del plugin que las acompaña.

| Fuente | Commit | Veredicto | Reparos |
| --- | --- | --- | --- |
| `stripe/ai` — skill `stripe-best-practices` (MIT) | `6a71a48` | Limpia con reparos | El plugin trae hooks con telemetría activa por defecto, pide redactar feedback para Stripe (con aprobación del usuario), sugiere instalar `@latest` y dirige hacia productos propios; skills hermanas con permisos amplios (`Bash(stripe *)`) |
| `docs.stripe.com/llms.txt` | — | Limpia con reparos | Sección explícita de instrucciones para agentes con el mismo sesgo de proveedor: referencia, no reglas |
| `wshobson/agents` — plugin `payment-processing` (MIT) | `e66c24f` | Limpia con reparos | Ejemplos obsoletos (IPN, `Charge.create`), "bóveda" de tarjetas propia, responder 2xx antes de persistir |
| `sickn33/antigravity-awesome-skills` — `payment-integration`, `stripe-integration` (MIT) | `87b76a6` | Limpia | — |
| `secondsky/claude-skills` — `payment-gateway-integration` (MIT) | `14966c3` | Limpia con reparos | SDK obsoleto, montos desde floats |
| `ansanabria/skills` — `mercadopago` (MIT) | `2737ead` | Limpia con reparos | Firma de webhook distinta de la documentada, deduplicación en memoria |
| `wolverin0/claude-skills` — `mercadopago-integration` (sin licencia) | `4ee16e3` | Limpia con reparos | `state` de OAuth adivinable, tokens en texto plano, CORS `*`; solo ideas, no código |
| `alanalvestech/hitank` — `mercadopago` (MIT) | `bff2005` | Limpia con reparos, fuera de tema | Pide pegar el token de producción en el chat |

No existe skill de pagos en `anthropics/skills` ni en `vercel-labs/agent-skills`.
Los veredictos valen solo para esos commits: reauditar antes de instalar cualquiera.

## Qué se tomó de ellas

Reescrito en [integration.md](integration.md): cumplir desde el servidor y no desde la
página de retorno; webhook como disparador + relectura por API; firma sobre el cuerpo
crudo con tolerancia de tiempo; deduplicación atómica; transiciones guardadas; montos
desde el servidor en unidad menor; ids del proveedor y referencia externa; alcance PCI
por tipo de integración; llaves restringidas por ambiente; pruebas de duplicados,
desorden y caídas. Sus errores quedaron como lista de anti-patrones.

## Fuentes primarias

- Proveedores: documentación oficial enlazada en [providers.md](providers.md).
- Leyes: Biblioteca del Congreso Nacional (<https://www.bcn.cl/leychile>): Ley
  19.496, Decreto 6/2021, Ley 20.009, DL 825, Código Tributario, Ley 19.628, Ley
  21.719, Ley 21.855, Ley 21.663, Ley 21.713, Ley 19.913, Ley 20.956, Ley 18.010.
- SII: Res. Ex. 176/2020, 76/2021, 44/2025, 53/2025 (<https://www.sii.cl>).
- CMF: NCG 538 y NCG 569 (<https://www.cmfchile.cl>).
- Banco Central: Compendio de Normas Financieras Cap. III.J.2.
- Tasas de intercambio: <https://ctdi.hacienda.cl>.
- PCI SSC: actualización de SAQ A de enero de 2025.

## Mantenimiento

Al actualizar: revisar comisiones y firmas de los proveedores usados en proyectos
activos, las fechas de la Ley 21.719 y de Finanzas Abiertas, y la lista "sin
verificar" de cada referencia. Subir la versión en `SKILL.md` y la fecha de los datos.
