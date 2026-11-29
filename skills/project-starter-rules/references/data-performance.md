# Datos y rendimiento

## Reglas

1. **Contar las consultas por request.** Todas, incluidas las que genera el ORM. Cada
   request acumula conteo y duración de BD en un contexto propio (AsyncLocalStorage,
   `contextvars`, middleware). Se exponen:
   - en un log estructurado por request (`dbQueries`, `dbMs`, `durationMs`, `traceId`).
     En producción, si el volumen lo encarece: siempre los `5xx` y los lentos (umbral
     definido, por ejemplo ≥ 1 s), y todos solo con el flag de trazas;
   - en headers solo cuando una variable lo activa (`TRACE_QUERY_COUNTS=true`):
     `X-DB-Queries: 7` y `Server-Timing: db;dur=12.3`. Activa en CI y pruebas.
2. **Presupuesto en pruebas.** Al crear o modificar un endpoint, una prueba de
   integración mide el conteo con 1 línea y con muchas (20) y fija dos aserciones, no
   comentarios:
   - **no crece con N** (detecta el N+1 sin depender de un número):
     `expect(many.queries).toBe(one.queries)`;
   - **techo absoluto** con poco margen sobre el valor actual (detecta consultas
     sobrantes que no dependen de N): `expect(one.queries).toBeLessThanOrEqual(12)`.
     Si el endpoint mejora, bajar el techo en el mismo cambio.
   Si el conteo crece por lotes legítimos (inserciones en bloques de 1000), el caso
   grande queda bajo el tamaño de lote. Registrar ambos conteos en la salida de la
   prueba.
3. **Eliminar redundancias** (relecturas de la misma fila, consultas por fila, lecturas
   que el `RETURNING` ya trajo) preservando transacciones y consistencia.
4. **Sin cascadas (waterfalls)**, en cliente y servidor. Una vista no encadena
   peticiones que pueden ir en paralelo o en un solo endpoint. En el servidor, dentro de
   una transacción (una sola conexión) las consultas van en serie aunque se lancen con
   `Promise.all`: ahí se reducen con joins, `= ANY($1)` o `RETURNING`. Paralelizar solo
   trabajo sobre conexiones o servicios independientes (iniciar temprano, esperar tarde).
   Revisar la pestaña Network al entregar una vista nueva.
5. **Presupuesto de latencia:** las mutaciones habituales responden en < 500 ms en el
   caso de prueba con muchas líneas; si no, se mide dónde se va el tiempo antes de
   optimizar.
6. **Bundle:** importar módulos directo (sin barrels en código de app), cargar con
   import dinámico lo pesado o poco usado y diferir scripts de terceros. En React /
   Next.js, complementar con la skill `vercel-react-best-practices`.
7. **Índices con la consulta.** Cada filtro, orden, búsqueda o FK nueva se acompaña del
   índice que la sostiene al crecer. Revisar con `EXPLAIN` las consultas de listados.
8. **Transacciones explícitas.** Un cambio de negocio y todo lo que depende de él
   (vínculos, auditoría, outbox, registro idempotente) se confirma en una sola
   transacción.
9. **Validar en el servidor.** Permisos, cantidades, unidades y estados se validan en el
   backend aunque la interfaz también lo haga.
10. **Números exactos.** Dinero y cantidades con `numeric`/decimal o enteros en la unidad
   mínima; nunca `float`. Conversiones de unidad explícitas y guardadas.
11. **Historia antes que edición.** Un registro confirmado no se edita ni borra en
   silencio: se corrige con una nueva versión, reversa o ajuste con quién, cuándo y por
   qué.
12. **Migraciones** versionadas, solo hacia adelante, revisadas en el PR; un cambio
    destructivo se hace en dos pasos (expandir, migrar datos, contraer).
13. **Rol de aplicación sin privilegios** de dueño o superusuario; las migraciones usan
    otro rol.

## Andamiaje

- Wrapper del cliente de BD con el contador (ver [stack-adapters.md](stack-adapters.md)).
- Helper de prueba `withQueryCount(fn)` que devuelve resultado y conteo.
- `TRACE_QUERY_COUNTS=true` en el entorno de CI.
