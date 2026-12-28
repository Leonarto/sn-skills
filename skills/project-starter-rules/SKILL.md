---
name: project-starter-rules
description: >
  Genera y audita las reglas de ingeniería de un proyecto, adaptadas a su stack, para que
  escale sin volver atrás: verificación antes de entregar, pasada de simplificación,
  conteo de consultas a la BD por request (N+1), contratos comunes de errores y listados,
  jerarquía de capas z-index y overflow, sistema de interfaz, multiempresa y permisos,
  idempotencia, folios y envíos sin respuesta, custodia de certificados y llaves de firma,
  pruebas, operación y trampas para bots que buscan .env, .git o respaldos.
  Usar al iniciar un proyecto, al exponer o proteger un servidor público, al guardar
  certificados de clientes o reintentar un envío a una autoridad o banco, al crear o revisar su
  AGENTS.md / CLAUDE.md, cuando se pidan "reglas base", "starter rules", "convenciones" o
  "políticas del proyecto", al auditar un proyecto existente contra estas reglas, al
  sincronizar uno que tiene una versión anterior de ellas, o al empezar y al terminar una
  feature, para revisar qué corresponde antes y después.
---

# Project starter rules

Las reglas que **siempre** terminan haciéndose, escritas para el stack del proyecto y
verificables desde el primer commit. Arreglar un N+1, un z-index suelto o un formato de
error distinto por endpoint después de 40 pantallas es caro; dejarlo como regla el día 1
no cuesta nada.

Versión de la política: **v2.11** (cambios en [Versiones](#versiones)).

## Política común vs. del proyecto

- **Esta skill es la fuente de la política general.** Se mejora aquí, no en cada
  proyecto.
- **Cada proyecto guarda su versión concreta** (nombres reales, comandos, umbrales)
  dentro del repo, porque CI, otros agentes y personas la necesitan.
- **Lo propio del proyecto** (vista canónica, excepciones con motivo, deuda de
  migración, notas de features) vive fuera del bloque generado y nunca se sobrescribe.

## Qué se escribe en el proyecto

```
AGENTS.md                      ← raíz: lo que todo agente necesita en cada tarea
  <!-- BEGIN:starter-rules v2.11 -->
  reglas clave por área + comandos de verificación + enlaces a docs/rules/
  <!-- END:starter-rules -->
docs/rules/<módulo>.md         ← detalle adaptado al stack, uno por módulo elegido
<paquete>/AGENTS.md            ← solo en monorepos: reglas del paquete (UI en web/, datos en api/)
```

- **Tamaño de la raíz.** El bloque generado ocupa ≤ 100 líneas. El archivo completo
  apunta a ≤ 200 líneas, y la raíz más el `AGENTS.md` de cualquier paquete suman menos de
  32 KiB: Codex concatena esa cadena y por defecto deja de cargar al llegar a ese tope;
  Claude Code recomienda < 200 líneas por archivo porque la adherencia baja con el largo.
  Verificar con `wc -lc AGENTS.md <paquete>/AGENTS.md`.
- **Dominio del producto.** Si el `AGENTS.md` también define el producto, queda en la
  raíz lo que cambia decisiones en cualquier tarea (propósito, glosario, principios). Lo
  que se consulta por tarea (mapas de alcance, método de levantamiento, notas por
  flujo) va a `docs/` con un enlace que dice *cuándo* leerlo: "Antes de modelar
  recepciones, leer `docs/guias-y-recepcion.md`". Un enlace sin disparador se lee poco.
  Un `@docs/x.md` en `CLAUDE.md` carga el archivo completo en cada sesión: no ahorra
  contexto y otros agentes no lo expanden.
- Solo se edita lo que está entre los marcadores. Si el proyecto ya tiene reglas
  equivalentes fuera del bloque, se proponen moverlas, no se duplican.
- **Claude Code:** lee `AGENTS.md` solo cuando no hay `CLAUDE.md`. Si existe un
  `CLAUDE.md`, su primera línea debe ser `@AGENTS.md`; si no, las reglas se ignoran en
  silencio. Sin reglas exclusivas de Claude, basta `AGENTS.md`.

## Módulos

| Módulo | Cuándo | Impacto | Referencia |
| --- | --- | --- | --- |
| Flujo de trabajo y verificación | siempre | ALTO | [workflow.md](references/workflow.md) |
| Datos y rendimiento | hay BD o API | CRÍTICO | [data-performance.md](references/data-performance.md) |
| Contratos de API e idempotencia | hay API | CRÍTICO | [api-contracts.md](references/api-contracts.md) |
| Multiempresa y permisos | más de un tenant, roles o una instancia por cliente | CRÍTICO | [multitenancy.md](references/multitenancy.md) |
| Pruebas y datos de QA | siempre | ALTO | [testing.md](references/testing.md) |
| Capas: z-index y overflow | hay UI | ALTO | [z-layers.md](references/z-layers.md) |
| Sistema de interfaz | hay UI | MEDIO | [ui-system.md](references/ui-system.md) |
| Operación | siempre (por secciones) | MEDIO | [operations.md](references/operations.md) |
| Revisión de cada feature | siempre | ALTO | [feature-review.md](references/feature-review.md) |
| Custodia de llaves y firma | el servidor guarda o usa llaves, certificados o credenciales de una persona o empresa | CRÍTICO | [key-custody.md](references/key-custody.md) |
| Trampas para bots | hay un servidor expuesto a internet | MEDIO | [bot-traps.md](references/bot-traps.md) |

Impacto = costo de corregirlo tarde. CRÍTICO toca datos o seguridad y obliga a migrar;
ALTO obliga a recorrer todo el código; MEDIO se corrige por pantalla.

Traducir cada regla al stack con [stack-adapters.md](references/stack-adapters.md).

## Modo inicio

Copiar este checklist y marcarlo:

```
- [ ] 1. Detectar stack: manifiestos, CI, despliegue, ORM, UI kit, runner de pruebas
- [ ] 2. Preguntar solo lo no inferible: ¿UI? ¿BD propia? ¿multiempresa? ¿operaciones
        no duplicables? ¿clientes de verdad, o fecha del primero? idioma
- [ ] 3. Elegir módulos (tabla) y anotar los descartados con motivo
- [ ] 4. Escribir docs/rules/<módulo>.md con nombres, rutas y comandos reales
- [ ] 5. Escribir el bloque en AGENTS.md (bloque ≤ 100 líneas, archivo ≤ 200 y
        < 32 KiB) y revisar CLAUDE.md
- [ ] 6. Ofrecer el andamiaje de cada módulo; crear solo lo aprobado
- [ ] 7. Correr los checkers creados y mostrar su salida

Sin código todavía (solo docs o prototipos): las rutas y comandos se escriben como
**previstos** (obligatorios desde que exista el esqueleto) y se agrega una tabla de
**andamiaje diferido** con módulo, pieza y esfuerzo S/M/L. El paso 7 se cumple
corriendo los checkers de `assets/` en modo auditoría sobre lo que exista (por ejemplo
un prototipo HTML), sin instalarlos.
```

## Modo feature

Al empezar o terminar una feature en un proyecto que ya existe, leer solo
[feature-review.md](references/feature-review.md) y seguir la parte **Antes** o **Después**.
No se generan reglas ni se audita el proyecto completo. El bloque de `AGENTS.md` lleva las
dos partes resumidas con los comandos reales, o un enlace a `docs/rules/`.

## Modo auditoría

1. Leer `AGENTS.md`, `CLAUDE.md` y docs de reglas; detectar el stack.
2. Recorrer cada regla de los módulos que aplican y buscar evidencia en el código.
   Correr los checkers que existan; si no existen, usar los de `assets/` sin
   instalarlos.
3. Reportar, ordenado por impacto y sin preámbulo:

   ```
   ## CRÍTICO
   src/server/orders.ts:88 — consultas por fila en el listado (N+1) → cargar líneas en una consulta
   ## ALTO
   src/app/globals.css:390 — z-index literal 20 → var(--z-nav)
   ## Cumple
   ✓ contrato de errores · ✓ requestId en logs
   ```

4. Cerrar con los tres arreglos con mejor relación costo ahora / costo después.

## Modo sincronización

Leer la versión del marcador, listar las reglas nuevas o cambiadas desde esa versión
(ver [Versiones](#versiones)), proponer el diff del bloque y de `docs/rules/`, y
respetar las excepciones documentadas.

## Cómo escribir cada regla

- Dice **qué** hacer y **cómo se verifica**. Si no se puede verificar, reescribirla o
  descartarla. Preferir un checker en CI a una frase.
- Concreta y del proyecto: componentes, rutas, comandos, umbrales.
- No repetir lo que el framework ya hace ni consejos genéricos ("código limpio").
- En el idioma de la documentación técnica del proyecto (puede no ser el de la
  interfaz: UI en español con código y docs en inglés → reglas en inglés). Frases cortas.
- Lo incierto queda como decisión pendiente, no como regla inventada.
- Lo que agrega un gasto mensual espera a que haga falta. Las copias de seguridad no se
  implementan ni se proponen al inicio: se activan poco antes del primer cliente de verdad
  (ver [operations.md](references/operations.md#copias-de-seguridad)).

## Skills complementarias

No duplicar lo que otras skills cubren en profundidad; sugerirlas cuando apliquen y
el usuario decida instalarlas (revisar su contenido antes):

- Auditoría fina de interfaz y accesibilidad: `web-design-guidelines` (Vercel).
- Rendimiento de React / Next.js: `vercel-react-best-practices` (Vercel).
- TDD y depuración sistemática: `superpowers` (obra).

## Versiones

- **v2.11**
  - Módulo nuevo, custodia de llaves y firma: dónde vive la llave maestra y qué no evita, proceso
    que firma aparte, credenciales separadas, topes, registro encadenado y rotación.
  - Idempotencia: correlativos autorizados con un solo contador, y envíos salientes con resultado
    desconocido que bloquea la operación hasta comprobarla, también en el outbox.
  - Operación: ambientes que no se cruzan, credencial de migraciones fuera del proceso público,
    secretos fuera del chat, rate limiting detrás de un BFF y datos reales fuera del repo.
  - Revisión de cada feature: el presupuesto de consultas previo lleva un número por endpoint.

- **v2.10**
  - Módulo nuevo, revisión de cada feature: qué decidir antes (volumen, permisos,
    duplicados, contrato, presupuesto de consultas, skill del tema) y qué comprobar después,
    empezando por la prueba de consultas por request. `install.sh --recordatorio` lo recuerda
    en Claude Code al terminar.

- **v2.9**
  - Copias de seguridad solo con clientes de verdad: se activan unas dos semanas antes del
    primero, no al iniciar el proyecto. Reemplaza la regla que las pedía siempre. Al
    sincronizar, un proyecto sin clientes quita esa exigencia de sus reglas; las copias que
    ya existan no se apagan sin visto bueno.
  - Trampas para bots en un servidor que paga: al entregar se nombra cada control que falta.

- **v2.8**
  - Trampas para bots: se activan solo por la ruta (pasar el rate limit da `429`), sin
    demora en serverless ni con un worker por request, proceso aparte si el servidor
    mueve dinero, rate limit más bajo por un rato y arranque sin trampas si falta el
    secreto.

- **v2.7**
  - Módulo nuevo, trampas para bots: demora con cupo, claves falsas que avisan y árbol
    sin fin para quien pide `.env`, `.git` o respaldos; archivo que se expande solo con
    visto bueno. Incluye los controles previos de un servidor que mueve dinero y
    `assets/bot-traps.mjs`.

- **v2.6**
  - Sistema de interfaz: la capa de estilos (CSS global, módulos o utilidades como
    Tailwind) es elección del proyecto; lo verificable sigue siendo la fuente única
    de tokens y que el CSS de feature no redefina controles, colores ni tipografía.

- **v2.5** (desde buses-starter, implementado y probado)
  - Presupuesto de consultas: el caso de 1 con valor exacto (`0 === 0` ya no pasa) y
    pruebas propias del contador (paralelo con conexiones nuevas, consulta sin await,
    duración en cada forma del driver).
  - Trampas de `AsyncLocalStorage`: promesas diferidas, cola del pool y callbacks; el
    patrón Node espera dentro del contexto. Filas pg y Drizzle actualizadas.

- **v2.4** (desde el modo inicio de buses-starter)
  - Multiempresa: elegir el modelo de aislamiento; variante "una instancia por cliente"
    (núcleo limpio con checker, `tenant/` + env validado, módulos por flag, migraciones
    del cliente con prefijo).
  - Idempotencia: webhooks entrantes y reservas temporales con `expires_at`.
  - Operación: sección de datos personales; excepción de moneda única.
  - Next.js App Router: wrappers `route()`, `action()`, `loader()`. Drizzle se cuenta en
    el driver (su logger no da duración). Corregida la fila de Tailwind v4 (`z-(--token)`).
  - Modo inicio sin código: comandos previstos y andamiaje diferido.
  - Checker: revisa `<style>` y `style=""` en HTML/Vue/Svelte/Astro.

- **v2.3** (desde la auditoría de clockin)
  - Equivalencias aceptadas cuando cumplen lo mismo: listados por cursor de primera
    clase (`total` opcional), clave de idempotencia en header o cuerpo con unicidad en
    la BD, clase común + checker en vez de componente `Button`, cliente de peticiones
    propio que deduplica, invalida y limpia por tenant, posicionamiento propio como
    función pura probada, escala de capas con huecos (no necesariamente de 100).
  - El id de correlación se llama `traceId` (header `X-Request-Id`) y nunca comparte
    nombre con la clave de idempotencia.
  - En una transacción, `Promise.all` no paraleliza: reducir consultas con joins o `ANY`.
  - Logs por request en producción: siempre `5xx` y lentos; todos solo con el flag.
  - RLS en etapas: rol sin privilegios + tenant por transacción, luego `FORCE RLS`;
    riesgo residual documentado y modo explícito para rutas públicas y workers.
  - Archivos en la BD hasta un umbral de migración fijado por el proyecto.
  - Suites largas: tiempo documentado y pasos separados; antes de entregar, el `verify`
    completo o el pendiente informado.
  - Adaptador better-sqlite3. El checker detecta solo el archivo de tokens.

- **v2.2** (desde la auditoría de tributa-pste)
  - Errores: problem+json (RFC 9457) aceptado como equivalente; un `500` nunca devuelve
    códigos del driver o de la BD.
  - Listados: paginación por cursor para listados grandes que solo crecen; no filtrar
    leyendo payloads fila por fila.
  - CORS expone `X-Request-Id`, `X-DB-Queries` y `Server-Timing`.
  - Adaptador NestJS + Fastify y Kysely en stack-adapters.
  - Capas: definir la escala completa aunque aún no haya overlays.
  - Idioma de las reglas: el de la documentación técnica.
  - Checker: ignora salidas de build (`.next`, `.turbo`, `dist`, `coverage`…), importa
    `process` y acepta varias carpetas raíz.
- **v2.1**
  - El tope de 150 líneas pasa a: bloque ≤ 100, raíz ≤ 200 y < 32 KiB con los
    anidados. Agrega cómo separar el dominio del producto.
  - El presupuesto de consultas pide dos aserciones: igual con 1 y con N, y un techo.
  - El backdrop comparte la capa de su overlay. Los tokens intermedios solo se
    definen en el archivo de tokens. El checker rechaza tokens definidos fuera de él y
    ya no omite los `z-index` del archivo de tokens (puede ser el CSS global).
- **v2**: versión base.
