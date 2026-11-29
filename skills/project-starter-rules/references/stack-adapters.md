# Adaptadores por stack

Cómo se implementa cada regla verificable en los stacks más comunes. Si el stack no
está aquí, buscar el equivalente en la documentación actual (context7) y agregarlo.

## Conteo de consultas por request

| Stack | Cómo contar | Aserción en pruebas |
| --- | --- | --- |
| `pg` (node-postgres) | Envolver `client.query` / `pool.query`; acumular en `AsyncLocalStorage` | helper propio `withQueryCount` |
| Prisma | `$extends({ query: { $allOperations } })` o `$on('query')` con `log: [{ emit: 'event', level: 'query' }]` | helper propio |
| Drizzle | `logger: { logQuery }` en `drizzle(...)` + `AsyncLocalStorage` | helper propio |
| Kysely | opción `log: (e) => recordQuery(e.queryDurationMillis)` del constructor | helper propio |
| better-sqlite3 | Síncrono: `Proxy` sobre `db.prepare` que envuelve `get`, `all`, `run` e `iterate` del statement (más `db.exec`), respetando `this` | helper propio |
| NestJS + Fastify | hook `onRequest` con `als.run(metrics, done)`; ver nota abajo | helper propio |
| Supabase (cliente) | Cada llamada es un request HTTP: contar requests por vista; preferir RPC/vistas para evitar cascadas | contar `fetch` en pruebas |
| Django | `connection.execute_wrapper` en middleware | `assertNumQueries(n)` con el mismo `n` para 1 y N filas (cubre ambas aserciones); `django-debug-toolbar` en dev |
| SQLAlchemy | evento `before_cursor_execute` + `contextvars` | fixture que cuenta eventos |
| Rails | `ActiveSupport::Notifications.subscribe("sql.active_record")` | gem `bullet`, `assert_queries_count` (Rails 7.2+) |
| Laravel | `DB::listen` en middleware; `Model::preventLazyLoading()` en dev | `DB::getQueryLog()` |

Patrón Node (independiente del ORM):

```ts
import { AsyncLocalStorage } from "node:async_hooks";
type Metrics = { count: number; databaseMs: number };
export const requestMetrics = new AsyncLocalStorage<Metrics>();

export function recordQuery(ms: number) {
  const metrics = requestMetrics.getStore();
  if (metrics) { metrics.count++; metrics.databaseMs += ms; }
}

// En el handler raíz:
const metrics = { count: 0, databaseMs: 0 };
const response = await requestMetrics.run(metrics, () => handle(request));
if (process.env.TRACE_QUERY_COUNTS === "true") {
  response.headers.set("X-DB-Queries", String(metrics.count));
  response.headers.set("Server-Timing", `db;dur=${metrics.databaseMs.toFixed(1)}`);
}
```

NestJS + Fastify. Nest trae su propia versión de `fastify`; si la app depende directo de
otra, los tipos de `FastifyInstance` chocan. Patrón que funciona:

- En `onRequest`, `als.run(metrics, done)`; guardar las métricas en un
  `WeakMap<request, Metrics>` en vez de extender tipos con `declare module "fastify"`
  (la extensión cae en la otra versión).
- Tipo de la instancia: `FastifyAdapter extends FastifyAdapter<any, any, any, any, any, infer I> ? I : never`.
- Request id: `new FastifyAdapter({ genReqId })`, aceptando el `X-Request-Id` del cliente
  solo si cumple `/^[A-Za-z0-9._-]{8,128}$/`; si no, generar uno.
- Silenciar la línea de log por request cuando corre la suite (`process.env.VITEST`).

## Capas

| Stack | Tokens | Overlays |
| --- | --- | --- |
| CSS / CSS modules | `assets/z-layers.css` en `:root` | `<dialog>` + Popover API, o portal propio |
| Tailwind v4 | `@theme { --z-index-modal: 700; ... }` → `z-modal` | ídem; prohibir `z-[n]` con el checker |
| Tailwind v3 | `theme.extend.zIndex` con los nombres de capa | ídem |
| Radix / shadcn | mapear `z-50` de sus primitivas a los tokens | `Portal` en todo overlay |
| MUI | `createTheme({ zIndex: { appBar, drawer, modal, snackbar, tooltip } })` con la misma escala | sus portales por defecto |
| React Native | `zIndex` + `elevation` en Android; modales con `Modal` | capas en un archivo de constantes |

## Peticiones del cliente

| Stack | Librería | Invalidación |
| --- | --- | --- |
| React (Next/Vite) | TanStack Query | `invalidateQueries` por clave con tenant |
| Next App Router (server) | llamar la lógica de aplicación directo, sin pasar por HTTP | `revalidatePath` / `revalidateTag` |
| Vue | TanStack Query Vue / Pinia Colada | ídem |
| SvelteKit | `load` + `invalidate` | `invalidate(url)` |

## Búsqueda tolerante

| BD | Implementación |
| --- | --- |
| PostgreSQL | `unaccent` + `pg_trgm`, índice GIN sobre `immutable_unaccent(lower(col))`, orden por `similarity` |
| SQLite | FTS5 con `remove_diacritics` |
| MySQL | collation `utf8mb4_0900_ai_ci` + FULLTEXT |
