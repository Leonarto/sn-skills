---
name: continuous-improvement
description: >
  Guía de mejoramiento continuo de proyectos de software: un ciclo que mide, encuentra la
  mayor restricción, cambia una cosa, vuelve a medir y protege lo ganado. Primera
  sub-área: rendimiento (performance), con qué lugares analizar (base de datos, API, CPU,
  memoria, frontend, segundo plano, build), en qué etapa del desarrollo, cuándo sirve un
  flame graph y cuándo trazas o EXPLAIN, y herramientas por lenguaje. Usar cuando algo está
  lento o consume mucha CPU o memoria, al optimizar un proceso, endpoint o página, al
  comparar tiempos de antes y después o decidir si un cambio (caché, índice, refactor) de
  verdad mejoró, al generar o leer un flame graph, al preparar una prueba de carga o un
  lanzamiento, ante una regresión de rendimiento, al preguntar qué mejorar o analizar en un
  proyecto, o al montar una revisión periódica. Para reglas base (conteo de consultas,
  índices) usar project-starter-rules; para Core Web Vitals en Google, seo.
---

# Continuous improvement

Mejorar es un ciclo con evidencia, no una limpieza ocasional. Cada vuelta responde
cuatro preguntas: ¿cuánto mide hoy?, ¿qué lo limita?, ¿el cambio lo movió?, ¿qué impide
que vuelva atrás?

Versión: **v1.0** · Datos vistos el **2026-12-25**.

## Sub-áreas

| Sub-área | Leer cuando | Referencia |
| --- | --- | --- |
| Rendimiento | algo está lento, consume mucha CPU o memoria, o se prepara un lanzamiento | [performance.md](references/performance.md) |
| Rendimiento: herramientas | ya se sabe qué medir y falta el comando para el lenguaje | [performance-tools.md](references/performance-tools.md) |
| Fuentes | se necesita el origen de una práctica | [sources.md](references/sources.md) |

Rendimiento es la única sub-área escrita. Si piden mejorar otra cosa (calidad de código,
costos, confiabilidad, proceso de entrega), aplicar el ciclo de abajo, decir que esta
skill no tiene detalle de esa área y no presentar como regla de la skill lo que sale de
conocimiento general.

## El ciclo

```
- [ ] 1. Objetivo: qué nota el usuario o cuánto cuesta, con número y condición
- [ ] 2. Línea base: medir como se medirá después; guardar comando, datos y entorno
- [ ] 3. Restricción: encontrar con evidencia lo que más pesa; anotar lo descartado
- [ ] 4. Hipótesis: "si cambio X, la métrica baja de A a cerca de B, porque…"
- [ ] 5. Un cambio a la vez, el más pequeño que pruebe la hipótesis
- [ ] 6. Volver a medir igual que en 2 y correr las pruebas del proyecto
- [ ] 7. Decidir: conservar, o revertir si no mejoró más que el ruido
- [ ] 8. Proteger: prueba, presupuesto o alerta que falle si se retrocede. Si el proyecto
        tiene pruebas, va en el mismo cambio; si no, se propone nombrando qué comprueba
- [ ] 9. Registrar el resultado y elegir la siguiente restricción, o parar
```

## Reglas núcleo

1. **Sin línea base no hay mejora.** Si no se puede medir, el primer entregable es la
   medición. No optimizar por intuición ni afirmar una ganancia sin los dos números.
2. **Primero la restricción mayor.** Acelerar algo que ocupa el 5 % del total mejora
   como máximo un 5 %. Calcular ese techo antes de escribir código.
3. **Un cambio por medición.** Dos juntos no dicen cuál sirvió ni cuál estorbó.
4. **Comparar contra el ruido.** Repetir antes y después (al menos 5 veces cada uno) y
   mirar mediana y dispersión. Si los rangos se cruzan, el resultado es "sin diferencia
   demostrada", no una mejora.
5. **El comportamiento no cambia.** Las pruebas pasan antes y después. Lo que cambie la
   semántica (caché con datos viejos, menos precisión, otro orden) se consulta.
6. **Revertir es un resultado válido.** Complejidad que no pagó se saca y se anota.
7. **Parar cuando se cumple el objetivo.** Lo que sigue compite con otras prioridades.
8. **La métrica es una guía, no la meta.** Vigilar una métrica de contrapeso (errores,
   costo, memoria) para no mejorar un número empeorando el producto.
9. **Nada de cargar producción sin permiso.** Pruebas de carga, perfiladores que se
   conectan a un proceso vivo, reinicios y extensiones de la BD se proponen con su
   costo y se ejecutan con visto bueno.

## Registro

Una entrada por vuelta, en el lugar que el proyecto ya use (`docs/`, issues o PR). Si no
hay ninguno, proponer `docs/improvement-log.md`.

```
## AAAA-MM-DD — <qué se mejoró>
Objetivo: p95 de GET /orders < 300 ms con 20 líneas y 50 req/s
Antes → después: 820 ms → 210 ms (mediana de 5 corridas; rango 790–860 → 200–225)
Restricción: 21 consultas por request (evidencia: X-DB-Queries)
Cambio: carga de líneas en una consulta (PR/commit)
Protección: prueba de presupuesto de consultas
Descartado: serialización JSON, 3 % del tiempo
Siguiente: índice de búsqueda por cliente
```

Los intentos que no funcionaron también se registran: evitan repetirlos.

## Cadencia

- **En cada cambio:** solo las protecciones automáticas (presupuestos, pruebas).
- **Antes de lanzar algo grande:** una vuelta completa sobre los flujos críticos.
- **Periódica** (mensual sirve de partida; ajustar al tráfico): mirar las métricas,
  elegir **una** restricción, cerrar la vuelta.
- **Tras un incidente o una regresión:** vuelta dirigida, comparando con la versión
  anterior.

Crear una tarea recurrente solo si la persona la pide.

## Modo revisión

Cuando preguntan qué mejorar o qué analizar en un proyecto:

1. Detectar stack, flujos críticos, volumen de datos y qué mediciones existen.
2. Recorrer el mapa de la sub-área que aplique y buscar evidencia en el código.
3. Separar lo **medido** de lo **sospechado**: leer código da sospechas, no tiempos.
   No poner milisegundos ni porcentajes que nadie midió.
4. Reportar ordenado por impacto probable, sin preámbulo y sin modificar archivos:

   ```
   ## Medido
   GET /orders — 21 consultas con 20 líneas (X-DB-Queries) → cargar en una consulta
   ## Sospechas por medir
   src/jobs/import.ts:40 — búsqueda lineal dentro de un ciclo → perfilar con el archivo más grande
   ## Sin medición
   Sin latencia por ruta en producción → agregar duración por request al log
   ## Empezar por
   1. … (por qué, cómo se mide, esfuerzo S/M/L)
   ```

## Agregar una sub-área

Crear `references/<área>.md` con: qué mirar, en qué etapa, con qué se mide, cómo se
interpreta, arreglos habituales y protección. Sumarla a la tabla, a la descripción, a
`sources.md` y agregar al menos un eval. El ciclo no se repite en cada área.

## Skills complementarias

- `project-starter-rules`: las protecciones permanentes (conteo de consultas, índices,
  presupuesto de latencia). Una mejora que se repite en varios proyectos se propone allá.
- `seo`: Core Web Vitals y su efecto en buscadores.
- `marketing`: conversión y pruebas A/B.

## Versiones

- **v1.0** (2026-12-25): ciclo general y sub-área de rendimiento.
