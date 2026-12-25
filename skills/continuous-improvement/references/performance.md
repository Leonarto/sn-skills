# Rendimiento

## Contenido

1. [Primero: ¿trabaja o espera?](#1-primero-trabaja-o-espera)
2. [Qué hacer en cada etapa](#2-qué-hacer-en-cada-etapa)
3. [Mapa: qué lugares analizar](#3-mapa-qué-lugares-analizar)
4. [Flame graphs: leerlos bien](#4-flame-graphs-leerlos-bien)
5. [Medir sin engañarse](#5-medir-sin-engañarse)
6. [Arreglos, en orden de retorno](#6-arreglos-en-orden-de-retorno)
7. [Protección contra regresiones](#7-protección-contra-regresiones)

Comandos por lenguaje en [performance-tools.md](performance-tools.md).

## 1. Primero: ¿trabaja o espera?

Partir de la latencia que ve el usuario (p50, p95 y p99 por ruta o proceso, con los
errores aparte: un 500 rápido baja el promedio). Luego comparar **tiempo de CPU** con
**tiempo total** de esa operación:

| Señal | Qué significa | Herramienta |
| --- | --- | --- |
| CPU ≈ tiempo total | El proceso trabaja | Flame graph de CPU |
| CPU muy por debajo del total | Espera: BD, red, disco, locks, pool | Trazas, `EXPLAIN`, conteo de consultas, off-CPU |
| Memoria que sube y no baja | Retención o fuga | Perfil de heap, comparar snapshots |
| CPU alta en recolección de basura | Exceso de asignaciones | Perfil de asignaciones |
| Lento solo con carga | Saturación: colas, pool, límite de CPU del contenedor | Prueba de carga + uso, saturación y errores por recurso |
| Lento solo en el navegador | Red, JavaScript o render | Panel Performance, datos de campo |

Si domina la CPU, **sacar un perfil antes de editar, aunque la causa parezca obvia al
leer el código**. Cronometrar tramos elegidos a mano solo revisa lo que ya se sospechaba;
el perfil también muestra lo que nadie sospechó. Los cronómetros quedan para el antes y
después.

En servicios web con BD la espera suele dominar, pero se comprueba. Un flame graph de
CPU de un proceso que espera no miente: muestra poco porque hay poca CPU. No sirve para
encontrar la consulta lenta.

Promedios que esconden: un uso de CPU "de 80 %" en promedios de 5 minutos puede tener
segundos al 100 %. En Node, un solo hilo saturado en una máquina de 8 núcleos se ve como
12 % de CPU: mirar el uso del event loop, no solo el de la máquina.

Una máquina ocupada por otros procesos, o un contenedor con la CPU limitada, también deja
la CPU por debajo del tiempo total sin que el código espere nada. Distinguirlo con el
porcentaje `(idle)` del perfil o repitiendo con la máquina libre.

**Por recurso** (CPU, memoria, disco, red, y también pool de conexiones, workers y
colas), revisar tres cosas: uso, saturación (trabajo esperando) y errores.

## 2. Qué hacer en cada etapa

| Etapa | Qué hacer | Flame graph |
| --- | --- | --- |
| Diseño | Fijar objetivo (p95, volumen, tamaño máximo), estimar datos a 1–2 años, evitar decisiones caras de revertir | No: no hay nada que medir |
| Prototipo | Nada fino. Solo medir si la viabilidad depende de la velocidad | Solo si esa es la pregunta |
| Desarrollo | Presupuesto de consultas, datos de prueba con volumen, sin cascadas | Si algo ya se siente lento o es cálculo pesado o masivo |
| Revisión / CI | Presupuestos automáticos: consultas, bundle, benchmark de lo crítico | Como evidencia de un PR que optimiza CPU |
| Antes de lanzar (staging) | Prueba de carga con datos y tráfico parecidos a los reales; corregir la restricción mayor; repetir | **Sí, durante la carga**, si la CPU es la restricción |
| Producción | Latencia por ruta, saturación y errores; perfilado por muestreo en ventanas cortas o continuo | Sí, con muestreo |
| Regresión o incidente | Comparar con la versión anterior bajo la misma carga | Sí, diferencial |

## 3. Mapa: qué lugares analizar

Recorrer de arriba a abajo; saltar lo que el proyecto no tiene. Elegir primero por
**frecuencia × costo × importancia para el usuario**: algo de 20 ms llamado un millón de
veces pesa más que un reporte mensual de 10 s.

| Lugar | Qué buscar | Evidencia |
| --- | --- | --- |
| **Base de datos** | Consultas que crecen con las filas (N+1); recorridos completos en tablas grandes; estimación de filas muy distinta de la real; ordenar en disco; `OFFSET` grande; transacciones largas y locks | Conteo por request, `pg_stat_statements` por tiempo **total**, `EXPLAIN (ANALYZE, BUFFERS)` |
| **Pool de conexiones** | Espera por conexión; pool × instancias sobre el máximo de la BD; conexión retenida mientras se llama a una API | Tiempo de espera del pool aparte del de la consulta |
| **API y servidor** | Llamadas en serie que podrían ir en paralelo; respuestas enormes; listados sin límite; validación o serialización de cargas grandes | Trazas por tramo, tamaño de respuesta |
| **Servicios externos** | Sin timeout; reintentos que multiplican la espera; llamada síncrona que podría ir a una cola | Trazas, p95 por proveedor |
| **CPU de la aplicación** | Búsqueda lineal dentro de un ciclo; mismo cálculo repetido; regex costosas; parseo, compresión, cifrado, PDF, imágenes; trabajo síncrono que bloquea el event loop | Flame graph, retraso del event loop |
| **Memoria** | Cargar todo un archivo o tabla; cachés sin tope; listeners que no se quitan | Perfil de heap, RSS en el tiempo |
| **Procesos en segundo plano** | Lotes de uno en uno; colas que crecen; procesos que se pisan; memoria según el archivo más grande | Duración por lote, antigüedad del trabajo más viejo |
| **Caché** | Tasa de acierto baja; clave sin tenant (es un problema de seguridad); estampida al expirar | Aciertos y fallos, latencia con caché fría |
| **Frontend: carga** | JavaScript inicial grande; imagen principal tardía; terceros; peticiones en cascada | Datos de campo, analizador del bundle, pestaña Network |
| **Frontend: interacción** | Tareas de más de 50 ms; renders repetidos; listas largas sin virtualizar; leer y escribir layout en un ciclo | Panel Performance, INP de campo |
| **Infraestructura** | Límite de CPU del contenedor; arranque en frío; región lejos de la BD; compresión o CDN ausentes | CPU limitada por el orquestador, latencia de red entre servicio y BD |
| **Build, pruebas y CI** | Pasos en serie; caché que no acierta; pruebas que preparan datos de más | Duración por paso |

## 4. Flame graphs: leerlos bien

- **Ancho = muestras en las que apareció la función**, propia o de lo que llamó. No es
  el número de llamadas: puede ser lenta o llamarse mucho.
- **El eje X no es el tiempo.** Se ordena alfabéticamente para juntar pilas iguales. Si
  el eje sí es el tiempo, es un *flame chart* (el panel Performance de Chrome).
- **El color no significa nada** en el gráfico clásico; sí en uno diferencial.
- **Buscar mesetas**: cajas anchas en el borde donde termina la pila (arriba en el
  clásico, abajo en el invertido o "icicle"). Eso es tiempo **propio**. Una caja ancha
  llena de hijos solo dice que por ahí pasa el trabajo.
- **Bajar por la pila hasta el código propio.** La meseta puede estar en el motor o en
  una librería; el arreglo suele estar en quién la llama y cuántas veces.
- **Una función repartida en muchas torres** no se ve ancha: ordenar por tiempo propio
  o usar la búsqueda del gráfico.
- **Pilas cortadas o `[unknown]`** indican símbolos o frame pointers ausentes: arreglar
  la captura antes de concluir.
- **Diferencial**: rojo crece, azul baja. Normalizar si la carga no fue idéntica. El
  código que desapareció no se ve en el "después": generar también el inverso.

Los agentes no ven bien un gráfico interactivo: analizar los datos, no la imagen. Para
Node y Chrome, `node assets/cpuprofile-summary.mjs <archivo>.cpuprofile` imprime el
porcentaje en espera, el tiempo propio y el total por función. A la persona se le
entrega el archivo para abrirlo en un visor.

**CPU no es off-CPU.** El tiempo bloqueado (E/S, locks) necesita un gráfico off-CPU, que
rastrea el planificador: puede costar varios puntos de rendimiento en sistemas cargados.
Capturas cortas y primero fuera de producción. Con trazas suele bastar.

## 5. Medir sin engañarse

- **Build de producción**, datos con volumen y distribución reales (anonimizados), misma
  máquina, sin otros procesos pesados. Una BD con 100 filas no muestra nada.
- **Calentar** antes de medir (JIT, cachés, pool) y medir el arranque en frío aparte si
  importa.
- **Percentiles, no promedios.** Los percentiles no se promedian entre instancias: se
  calculan sobre todas las muestras o con histogramas.
- **Carga a tasa fija.** Con usuarios virtuales que esperan la respuesta, un servidor
  lento recibe menos pedidos y la prueba lo favorece (*coordinated omission*). Usar un
  ejecutor de tasa de llegada y revisar las iteraciones no enviadas: si hay muchas, el
  p99 está incompleto.
- **El perfilador también cuesta.** Los tiempos del antes y después se toman **sin**
  perfilador; el perfil sirve para ubicar. Una herramienta a la vez.
- **Perfilar bajo la carga que duele.** Un perfil en reposo muestra el arranque.
- **`EXPLAIN ANALYZE` ejecuta la consulta.** Con `INSERT`, `UPDATE` o `DELETE`, dentro
  de una transacción con `ROLLBACK`, y no contra producción.
- **Los perfiles y trazas pueden traer rutas, consultas y datos personales.** Un
  snapshot de heap contiene la memoria: secretos incluidos. No se suben a repositorios
  ni a visores en línea.

## 6. Arreglos, en orden de retorno

1. **No hacerlo**: borrar trabajo que nadie usa.
2. **Hacerlo menos veces**: agrupar consultas, sacar del ciclo lo que no cambia.
3. **Mejor algoritmo o índice**: `Set` o `Map` en vez de búsqueda lineal; índice que
   calce con filtro y orden.
4. **Hacerlo después**: cola o segundo plano si el usuario no necesita el resultado.
5. **Hacerlo en paralelo**, solo si son independientes y con tope de concurrencia.
6. **Guardarlo (caché)**: después de lo anterior; exige invalidación, tope y tenant en
   la clave.
7. **Más máquina**: válido si es más barato que el arreglo; no corrige lo que crece con
   los datos.
8. **Microoptimizar**: solo en una meseta demostrada.

Un paso síncrono pesado en Node se mueve a un worker o proceso aparte: `async` no lo
saca del event loop.

## 7. Protección contra regresiones

Preferir lo que no depende del reloj, porque los tiempos en CI varían:

| Mejora | Protección |
| --- | --- |
| Consultas | Prueba que cuenta con 1 fila y con muchas (20): el mismo número en ambos casos, y exacto. Un tope con un solo tamaño no detecta el N+1 (ver `project-starter-rules`) |
| Algoritmo | Contar operaciones o comparar N con 10N con margen amplio |
| Bundle | Tamaño máximo por ruta en CI |
| Latencia | Umbral de p95 en la prueba de carga y alerta en producción |
| Memoria | Proceso de un archivo grande con tope de memoria fijo |
| CPU general | Perfil de referencia por versión para comparar después |

Con un objetivo de servicio (SLO), el presupuesto de error decide cuándo la mejora tiene
prioridad sobre funciones nuevas: si se agota, primero se arregla.
