# Herramientas de rendimiento

Elegir la fila del stack. Confirmar opciones con `--help` en la versión instalada.
Instalar algo nuevo o conectarse a un proceso de producción se consulta antes.

## Contenido

1. [Node.js](#1-nodejs)
2. [Python](#2-python)
3. [Go](#3-go)
4. [Rust, C, C++ y sistema (Linux)](#4-rust-c-c-y-sistema-linux)
5. [PostgreSQL](#5-postgresql)
6. [Navegador, React y Next.js](#6-navegador-react-y-nextjs)
7. [Carga](#7-carga)
8. [Trazas y perfilado continuo](#8-trazas-y-perfilado-continuo)

## 1. Node.js

```sh
node --cpu-prof --cpu-prof-dir=./profiles script.js   # estable desde v20.16 / v22.4
node <skill>/assets/cpuprofile-summary.mjs profiles/*.cpuprofile
node --heap-prof --heap-prof-dir=./profiles script.js
```

- El perfil se escribe **al salir** del proceso: un servidor debe terminar limpio
  (`process.exit` o cierre tras `SIGTERM`), no con `kill -9`. Para una ventana en un
  servidor vivo: `Profiler.start` y `Profiler.stop` del módulo `inspector`, tras una ruta
  interna protegida.
- El `.cpuprofile` se abre en Chrome DevTools (panel Performance, cargar perfil) o en un
  visor local. `0x` genera el flame graph en un paso.
- Con `perf` en Linux: `--perf-basic-prof-only-functions --interpreted-frames-native-stack`
  para ver nombres de JavaScript.
- Event loop: `perf_hooks.monitorEventLoopDelay()` (retraso; valores en nanosegundos) y
  `eventLoopUtilization()` (fracción ocupada). Uso cercano a 1 = hilo saturado.
- ¿Trabaja o espera?: `process.cpuUsage()` contra `performance.now()` en el tramo, o
  `time node script.js` (user + sys contra real).

## 2. Python

- **3.15 o superior**: perfilador de muestreo incluido.
  `python -m profiling.sampling run --flamegraph -o perfil.html script.py`, o
  `attach --flamegraph -d 30 -o perfil.html <pid>` en un proceso vivo. Modos
  `--mode=wall` (incluye espera), `cpu` y `gil`: si `wall` y `cpu` difieren mucho,
  espera. Perfilador y proceso deben usar la misma versión menor.
- **Versiones anteriores**: `py-spy record -o perfil.svg --pid <pid>` (o
  `-- python script.py`). `--subprocesses` para workers; conectarse a un PID suele pedir
  root.
- `cProfile` instrumenta cada llamada y encarece las funciones pequeñas: sirve para
  contar llamadas, no para repartir tiempos finos.

## 3. Go

- CPU: `go test -bench=. -cpuprofile cpu.out`, o el paquete `net/http/pprof` en un puerto
  **interno**; `go tool pprof -http=: cpu.out` muestra el flame graph.
- Espera: perfiles `block` y `mutex` (apagados por defecto) y `go tool trace`.
- Comparar benchmarks con repeticiones (`-count=10`) y `benchstat`.
- PGO: guardar un perfil representativo como `default.pgo` junto al paquete `main`; el
  equipo de Go informa entre 2 y 14 % en su conjunto de pruebas.
- Perfilar de a uno: el perfil de memoria distorsiona el de CPU.

## 4. Rust, C, C++ y sistema (Linux)

```sh
perf record -F 99 -g -p <pid> -- sleep 30
perf script > out.perf   # plegar y dibujar con las herramientas FlameGraph
```

- 99 Hz y no 100: evita muestrear en fase con tareas periódicas.
- Torres faltantes: compilar con frame pointers (`-fno-omit-frame-pointer`, o
  `-C force-frame-pointers=yes` en Rust) y símbolos de depuración en el build optimizado.
- eBPF (`profile`, `offcputime` de bcc) resume en el kernel y cuesta menos que volcar
  eventos; `offcputime` puede ser caro con muchos cambios de contexto.
- En contenedores, `perf` y eBPF suelen requerir permisos del host: en plataformas
  administradas usar el perfilador del lenguaje.

## 5. PostgreSQL

```sql
-- qué consultas suman más tiempo (no solo cuál es la más lenta)
SELECT calls, round(total_exec_time) AS total_ms, round(mean_exec_time::numeric, 1) AS mean_ms,
       rows, left(query, 100) AS query
FROM pg_stat_statements ORDER BY total_exec_time DESC LIMIT 20;

EXPLAIN (ANALYZE, BUFFERS) SELECT …;
```

- `pg_stat_statements` requiere `shared_preload_libraries` y reinicio: en producción se
  programa. Mirar desde cuándo acumula (`stats_since`, PG 17+).
- En PG 18 `ANALYZE` ya incluye `BUFFERS`; pedirlo explícito funciona en todas.
- Leer el plan: el nodo con más tiempo propio (tiempo × `loops`), filas estimadas contra
  reales, `Rows Removed by Filter` alto, `Sort Method: external merge`.
- `auto_explain` registra planes lentos con `log_min_duration`. Dejar `log_analyze`
  apagado en producción: mide todas las consultas, incluso las que no registra.
- Una consulta rápida con muchas llamadas suele ser un N+1: se arregla en la aplicación.
- Un recorrido secuencial no es malo por sí mismo: en tablas pequeñas o al leer gran
  parte de la tabla es lo correcto.

## 6. Navegador, React y Next.js

- **Primero el campo**: LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 en el percentil 75, móvil y
  escritorio aparte. El laboratorio explica; no aprueba.
- Panel Performance con CPU limitada. INP se divide en retraso de entrada, proceso y
  presentación: cada parte tiene un arreglo distinto. Dividir tareas largas y ceder con
  `scheduler.yield()` donde exista, con alternativa.
- React: Profiler de las DevTools. En el build de producción viene desactivado; para
  medir ahí hace falta el build con perfilado.
- Next.js: con Turbopack, `next analyze` (en 16.1 y 16.2 se llamaba
  `next experimental-analyze`); con Webpack, `@next/bundle-analyzer`.

## 7. Carga

k6 con ejecutor de **tasa de llegada**, contra staging:

```js
export const options = {
  scenarios: { api: { executor: "constant-arrival-rate", rate: 50, timeUnit: "1s",
    duration: "3m", preAllocatedVUs: 100 } },
  thresholds: { http_req_duration: ["p(95)<300"], http_req_failed: ["rate<0.01"],
    dropped_iterations: ["count<10"] },
};
```

- Repartir las rutas según el tráfico real y variar los parámetros; repetir el mismo id
  mide la caché.
- No golpear APIs de terceros ni pasarelas: usar dobles con latencia realista.
- Subir por escalones hasta que el p95 se dispare: ese punto es la capacidad.

## 8. Trazas y perfilado continuo

- **OpenTelemetry**: trazas para repartir el tiempo entre servicios, BD y APIs. Muestrear
  y no guardar datos personales en atributos.
- **Perfiles de OpenTelemetry**: en alfa pública desde marzo de 2026; el proyecto pide no
  usarlos en cargas críticas. Confirmar el estado antes de recomendarlo.
- **Perfilado continuo** (Pyroscope, Parca o el del proveedor de observabilidad): vale la
  pena con varios servicios o costo de CPU relevante. En un proyecto pequeño bastan
  latencia por ruta y perfiles puntuales.
