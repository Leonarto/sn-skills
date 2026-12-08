# Landing pages y conversión

Estado al **2026-12-08**. Construido sobre la skill `cro` de marketingskills (orden de
análisis, formularios, formato de salida), con la evidencia separada de la heurística
y los límites legales incorporados.

- **[Evidencia]** respaldado por un estudio con muestra identificada.
- **[Heurística]** práctica extendida y razonable, sin prueba general: se propone
  como hipótesis.

## Índice

1. [Antes de tocar la página](#1-antes-de-tocar-la-página)
2. [Análisis en orden de impacto](#2-análisis-en-orden-de-impacto)
3. [Estructura de la página](#3-estructura-de-la-página)
4. [Por tipo de página](#4-por-tipo-de-página)
5. [Formularios](#5-formularios)
6. [Registro y primeros pasos](#6-registro-y-primeros-pasos)
7. [Pruebas A/B](#7-pruebas-ab)
8. [Sin tráfico para probar](#8-sin-tráfico-para-probar)
9. [Qué no hacer](#9-qué-no-hacer)
10. [Formato de entrega](#10-formato-de-entrega)

## 1. Antes de tocar la página

Identificar, desde `docs/marketing/context.md` o preguntando:

1. **Tipo de página**: portada, landing de campaña, precios, función, artículo.
2. **Acción principal**: registrarse, pedir demo, comprar, suscribirse, contactar.
3. **Origen del tráfico**: búsqueda, anuncio, correo, redes, recomendación. Define
   qué sabe el visitante al llegar y qué promesa hay que continuar.
4. **Datos disponibles**: tasa de conversión actual, grabaciones o mapas de calor,
   entrevistas, lo ya probado.

## 2. Análisis en orden de impacto

| # | Dimensión | Qué revisar | Fallas típicas |
| --- | --- | --- | --- |
| 1 | **Propuesta de valor** | ¿En cinco segundos se entiende qué es, para quién y por qué importa? ¿En palabras del cliente? | Describe la tecnología y no el resultado; ingeniosa pero vaga; quiere decirlo todo |
| 2 | **Titular** | ¿Comunica la propuesta? ¿Es específico? ¿Continúa el mensaje de la fuente? | Genérico; podría estar en el sitio de un competidor |
| 3 | **Llamada a la acción** | ¿Hay una principal, visible sin desplazarse? ¿El botón dice lo que pasa al pulsarlo? ¿Se repite en los puntos de decisión? | "Enviar", "Saber más"; tres botones de igual peso |
| 4 | **Jerarquía visual** | ¿Quien solo escanea capta el mensaje? ¿Lo importante destaca? | Muro de texto; imágenes de stock que no muestran el producto |
| 5 | **Prueba y confianza** | Clientes, testimonios con nombre y cargo, cifras reales, reseñas, sellos pertinentes; cerca de la acción | Prueba al fondo de la página; testimonios anónimos |
| 6 | **Objeciones** | Precio, "¿sirve para mi caso?", dificultad de adopción, "¿y si no funciona?" | Sin preguntas frecuentes, garantía ni comparación |
| 7 | **Fricción** | Campos del formulario, pasos, navegación, experiencia móvil, velocidad | Cuenta obligatoria; campos innecesarios; página lenta |

Respaldo disponible:

- **Velocidad** [Evidencia, observacional y encargada por Google]: en un estudio de
  37 marcas y unos 30 millones de sesiones, mejoras de 0,1 s en móvil se asociaron
  con más conversiones. Es la palanca técnica con mejor respaldo.
- **Checkout** [Evidencia, Baymard]: el abandono promedio de carrito ronda el 70 %.
  Las razones más citadas: costos extra que aparecen al final, entrega lenta,
  desconfianza al dar la tarjeta, cuenta obligatoria y un proceso largo. El
  checkout promedio tiene casi el doble de campos de lo necesario.
- **Lectura** [Evidencia, Nielsen Norman Group]: la gente escanea; el texto
  conciso, escaneable y objetivo mejora la usabilidad medida.
- Todo lo demás (un solo botón, prueba social, largo del formulario, continuidad
  del mensaje) es [Heurística]. La evidencia sobre el largo de formularios es
  mixta: menos campos suele ayudar, no siempre.
- El **color del botón** no tiene un efecto generalizable demostrado: importan el
  contraste con el fondo y la jerarquía, no un color en particular.

## 3. Estructura de la página

**Primera pantalla**: titular (qué es y para quién, con el resultado), subtítulo de
una o dos frases que agrega lo específico, acción principal, y una muestra real del
producto.

| Sección | Para qué |
| --- | --- |
| Prueba | Credibilidad temprana: clientes, cifras, testimonios |
| Problema | Mostrar que se entiende la situación del visitante |
| Solución y beneficios | Tres a cinco resultados, cada uno ligado a una función |
| Cómo funciona | Reducir la complejidad percibida: tres o cuatro pasos reales |
| Objeciones | Preguntas frecuentes, comparación, garantía |
| Cierre | Recordar el valor, repetir la acción, reducir el riesgo |

No todas las páginas necesitan todas las secciones. Cada sección avanza un solo
argumento.

**Botones**: verbo + lo que se obtiene ("Crear mi cuenta gratis", "Ver precios para
mi equipo", "Agendar una demo"). El mismo nombre de acción en toda la ruta.

## 4. Por tipo de página

- **Portada**: posicionamiento claro para quien no conoce la marca; ruta rápida a
  la conversión más común; sirve tanto al que viene a comprar como al que
  investiga.
- **Landing de campaña**: el titular repite la promesa del anuncio o correo; una
  sola acción; el argumento completo en la página; considerar quitar la navegación.
- **Precios**: comparación clara de planes; plan recomendado indicado; resolver
  "¿cuál me corresponde?"; **precio total con impuestos y cargos obligatorios
  desde el inicio**; qué pasa al terminar la prueba y cómo se cancela; moneda del
  visitante. Leer la skill de pagos correspondiente.
- **Función**: función → beneficio → resultado, con casos de uso y una ruta para
  probar.
- **Artículo**: llamada a la acción relacionada con el tema, en un punto natural
  de pausa, no una ventana encima del texto.

## 5. Formularios

- **Cada campo tiene un costo**: pedir solo lo que se usará en el siguiente paso.
  Lo demás se pide después o se infiere.
- Teléfono, empresa y cargo son los que más abandono provocan; si son necesarios,
  explicar para qué.
- Etiquetas visibles sobre el campo (no solo texto de ejemplo dentro), una columna,
  orden de lo fácil a lo difícil.
- Tipos de campo y `autocomplete` correctos para teclado móvil y autorrelleno.
- Validación en línea al salir del campo; mensajes que dicen qué corregir; no
  borrar lo escrito ante un error.
- Formularios largos: varios pasos con indicador de avance, empezando por lo más
  fácil.
- Botón que dice lo que ocurre; estado de carga; confirmación clara con el paso
  siguiente.
- Cerca del formulario: qué pasa después, cuánto tarda la respuesta y cómo se usan
  los datos, con enlace a la política de privacidad.
- **Casillas de consentimiento sin marcar** y separadas: una para comunicaciones
  comerciales, distinta de la aceptación de términos (legal.md).
- Medir: vistas, inicios, envíos y campo de abandono (analytics.md).

## 6. Registro y primeros pasos

- Mostrar el valor antes de pedir datos cuando se pueda (demo, modo de prueba,
  plantilla).
- Registro con el mínimo de campos; inicio de sesión social si el público lo usa;
  verificación de correo que no bloquee el primer uso salvo que sea necesario.
- Definir el **momento de activación** (la primera acción que entrega valor) y
  diseñar los primeros pasos para llegar a él; medirlo como evento.
- Los correos de bienvenida apoyan ese recorrido, no lo duplican (email.md).
- Pedir la tarjeta al inicio de una prueba gratis aumenta la conversión a pago de
  quienes se registran y reduce los registros: es una decisión de negocio con
  consecuencias legales (ver skills de pagos).

## 7. Pruebas A/B

Reglas que evitan conclusiones falsas:

1. **Hipótesis escrita antes**: "cambiar X para el público Y aumentará la métrica Z
   porque W".
2. **Una métrica principal** y, si acaso, métricas de resguardo (ingresos,
   reembolsos, bajas).
3. **Tamaño de muestra calculado antes**, con el efecto mínimo que interesa
   detectar, potencia de 80 % y significancia de 5 %. Con una conversión base de
   2–3 %, detectar una mejora relativa de 10 % exige decenas de miles de visitantes
   por variante.
4. **No mirar y detener** cuando "ya ganó": con pruebas de horizonte fijo eso
   infla los falsos positivos. Si hay que monitorear, usar un método secuencial.
5. **Ciclos semanales completos**, mínimo una o dos semanas.
6. **Revisar el desbalance de asignación** (la proporción real de visitantes por
   variante frente a la configurada); si no cuadra, la prueba está rota.
7. Asignación estable por usuario; el mismo usuario ve siempre la misma variante.
8. Un resultado "significativo al 95 %" no significa 95 % de probabilidad de que la
   variante sea mejor.
9. Registrar cada prueba y su resultado en `context.md`, también las que no
   mostraron diferencia.

**Sin dañar el SEO**: no mostrar contenido distinto a los bots, `rel="canonical"`
en las variantes con URL propia, redirecciones 302 (no 301) y terminar la prueba
cuando concluye.

Herramientas vigentes: PostHog, GrowthBook, Statsig, VWO, Optimizely, banderas de
Vercel. Google Optimize ya no existe.

## 8. Sin tráfico para probar

La mayoría de los proyectos nuevos no tiene tráfico para una prueba A/B válida.
En su lugar:

- cinco pruebas de usabilidad con personas del público objetivo;
- revisión de grabaciones de sesión y del embudo paso a paso;
- entrevistas a clientes recientes y a quienes no compraron;
- corregir lo evidente (velocidad, móvil, claridad, errores de formulario) sin
  probar;
- comparación antes y después, con cautela y períodos equivalentes.

## 9. Qué no hacer

Dañan la confianza y varios son ilegales (legal.md):

- cuentas regresivas o "quedan 2" que no son reales;
- costos obligatorios que aparecen en el último paso;
- casillas premarcadas; aceptar por omisión;
- hacer sentir culpa al rechazar ("No, prefiero perder dinero");
- cancelar más difícil que contratar;
- testimonios, reseñas, logos o cifras inventados o sin permiso;
- "gratis" que no lo es; "garantizado" sin explicar las condiciones;
- ventanas emergentes que tapan el contenido al llegar, sobre todo en móvil.

## 10. Formato de entrega

```
## Arreglos rápidos
Cambios fáciles con impacto probable. Cada uno: qué, dónde, por qué.
## Cambios de alto impacto
Requieren más trabajo; ordenados por impacto esperado.
## Hipótesis para probar
Lo que no es evidente: hipótesis, métrica y si hay tráfico para probarlo.
## Alternativas de texto
Dos o tres opciones para titular y botón, con su razón.
## Falta
[FALTA: …] datos o pruebas que el usuario debe aportar.
```
