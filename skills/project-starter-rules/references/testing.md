# Pruebas y datos de QA

## Reglas

1. **Umbral en CI:** ≥ 80 % de cobertura de líneas global; reportar también ramas.
   Tipos y checkers de política en el mismo pipeline.
2. **Base de datos real** para los caminos críticos (servicio PostgreSQL en CI, no
   mocks): concurrencia sobre el mismo recurso, correcciones, duplicados, reintentos.
3. **Una prueba de punta a punta del ciclo principal** del producto en CI (por
   ejemplo: cargar orden → recibir en dos partes → entregar → consultar saldo e
   historial).
4. **Factories por modelo** con valores realistas del dominio y sobrescribibles.
   Respetan el tenant y crean el estado mediante las mismas operaciones de negocio
   (nunca escribiendo saldos o estados derivados directamente).
5. **Precarga de QA** con escenarios con nombre (`orden-recibida-parcial`,
   `rechazo`, `reversa`), repetible sin duplicar, usando las mismas factories. Se
   niega a correr en producción.
6. **Presupuesto de consultas** en las pruebas de endpoints: igual con 1 y con N
   líneas, y el valor exacto del caso de 1; el contador tiene sus propias pruebas (ver
   [data-performance.md](data-performance.md)).
7. **Cada bug corregido deja una prueba** que fallaba antes del arreglo.
8. **Pruebas de componentes comunes** (botón, toast, drawer, tabla, scroll) con
   Testing Library: estados, teclado y foco.

9. **Tiempo de la suite documentado** (por ejemplo "verify ≈ 4 min; `test:pg` aparte
   con `DATABASE_URL`"). Si crece más de lo aceptable, se paraleliza o se separa, nunca
   se recorta en silencio.

## Andamiaje

- Workflow de CI con servicio de BD, migraciones, `typecheck`, checkers, pruebas con
  cobertura y build.
- `tests/support/` con factories, fixture de dos tenants y `withQueryCount`.
- Script `db:qa <escenario>` con guarda de entorno.
