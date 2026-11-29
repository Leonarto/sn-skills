# Flujo de trabajo y verificación

## Verificación antes de entregar

```
NADA SE DA POR TERMINADO SIN LA SALIDA DE LA VERIFICACIÓN EN ESTE MISMO TURNO
```

1. **Para cada afirmación, su evidencia.** Antes de decir "listo", "arreglado" o "pasa":
   identificar el comando que lo prueba, correrlo completo, leer la salida y el código
   de salida, y afirmar solo lo que la salida muestra.

   | Afirmación | Evidencia necesaria | No basta |
   | --- | --- | --- |
   | Las pruebas pasan | suite completa con 0 fallos | correr solo el archivo tocado |
   | Compila / tipos ok | `typecheck` y `build` con exit 0 | que el linter pase |
   | Bug arreglado | prueba que reproduce el síntoma, roja antes y verde después | "ya no debería pasar" |
   | La UI funciona | revisada en desktop y a 390 px, sin overflow horizontal ni errores de consola | que compile |
   | Un subagente terminó | el diff real revisado | su reporte |

2. **Suite completa antes de entregar.** El alcance de la tarea limita lo que se cambia,
   no lo que se verifica. Un fallo que no se causó se reporta por nombre, no se oculta.
   Si la suite es larga, las reglas del proyecto documentan su tiempo esperado y pueden
   separarla en pasos (rápida local; integración con la BD real activada por variable
   de entorno). Mientras se itera se corre lo afectado; antes de decir "listo", el
   `verify` documentado completo, o se informa qué paso quedó pendiente para CI.
3. **Lo no verificado se dice.** Si un chequeo no se pudo correr, se informa como
   pendiente con el motivo.
4. **Señales de alerta** que obligan a parar y verificar: "debería funcionar", "es un
   cambio chico", "lo pruebo después", "se ve bien", celebrar antes de ver la salida.

## Calidad de código

5. **Pasada de simplificación como paso propio.** Después de verificar el cambio,
   revisar lo tocado para eliminar duplicación, código muerto, abstracciones sin segundo
   uso y ramas imposibles; volver a verificar. Un arreglo de bug no mezcla refactors no
   relacionados en el mismo commit. En Claude Code: `/simplify` sobre el diff.
6. **Leer antes de proponer.** `AGENTS.md`, la doc del módulo y el código existente.
   Buscar si ya existe un componente, helper o patrón antes de crear uno.
7. **Causa raíz antes que arreglo.** Reproducir, entender por qué ocurre y recién
   después cambiar código. Tras tres intentos fallidos, parar y revisar el diseño en vez
   de seguir parchando.
8. **Revisar el flujo completo, no la pantalla.** Seguir los efectos del cambio en datos,
   permisos, auditoría, notificaciones, informes y pruebas.
9. **Compartido vs. local.** Lo compartido en `components/` (o equivalente). Lo propio
   de un flujo vive con él hasta tener un segundo uso concreto; entonces se mueve, no se
   copia.

## Producto y diseño

10. **Prototipo antes que framework.** Una interfaz nueva se revisa primero como HTML con
    datos realistas del dominio; se pasa al framework después de validar el flujo.
11. **Pedir solo los datos que respaldan una decisión o control**; completar con lo ya
    conocido.
12. **Incertidumbre explícita.** No inventar reglas de negocio, legales, contables ni
    tributarias: se escriben como preguntas o decisiones pendientes. "TBD" o "manejar
    casos borde" en un plan son defectos del plan.
13. **Núcleo vs. configurable vs. cliente** en productos con varios clientes. Una
    personalización no se vuelve comportamiento general por accidente.

## Documentación

14. **Las políticas contienen reglas, no bitácora.** Las notas de cada feature van en
    `docs/<feature>.md`; la política solo enlaza. Si un archivo de política pasa de ~500
    líneas, separarlo.

## Andamiaje

- Script `check` que encadena tipos, checkers de política, pruebas y build, igual en
  local y en CI.
