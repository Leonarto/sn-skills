# Medición de SEO

Estado al **2026-12-08**. Sin medición no hay auditoría: lo que no se puede medir se
reporta como "no medido".

## Herramientas propias (gratuitas)

| Herramienta | Qué entrega |
| --- | --- |
| **Google Search Console** | Rendimiento (clics, impresiones, CTR, posición por consulta, página, país, dispositivo), indexación de páginas, inspección de URL, Core Web Vitals de campo, mejoras de datos estructurados, acciones manuales, enlaces. Incluye filtro de consultas de marca, grupos de consultas y un informe de IA generativa (AI Overviews y AI Mode) |
| **Bing Webmaster Tools** | Lo equivalente para Bing, envío por IndexNow, e informe de rendimiento en IA (citas en Copilot y Bing; vista previa) |
| **PageSpeed Insights / CrUX** | Core Web Vitals de campo por URL u origen, y diagnóstico de laboratorio |
| **Rich Results Test** | Elegibilidad de datos estructurados |
| **Registros del servidor** | Qué bots piden qué URL, con qué estado y frecuencia; única fuente para bots de IA |

- Verificar la propiedad por DNS (propiedad de dominio) para cubrir todos los
  subdominios y protocolos. La cuenta es **del dueño del sitio**; el desarrollador
  recibe acceso delegado.
- Search Console tiene API (analítica de búsqueda e inspección de URL) con cuotas
  por sitio; sirve para reportes automáticos y para revisar indexación tras un
  despliegue.
- Los datos de Search Console tardan uno o dos días y no incluyen todas las
  consultas (las poco frecuentes se omiten por privacidad).

## Qué mirar y cuándo

**Después de cada lanzamiento o migración** (diario, dos semanas):

- páginas indexadas frente a enviadas en el sitemap;
- errores de rastreo, 404 nuevos y redirecciones;
- páginas "descubiertas, no indexadas" o "rastreadas, no indexadas";
- Core Web Vitals de las plantillas principales.

**Mensual**:

- clics e impresiones de consultas **sin marca** (las de marca miden reconocimiento,
  no SEO);
- páginas que ganan o pierden más;
- consultas con muchas impresiones y CTR bajo (título y descripción por mejorar);
- cobertura de indexación y mejoras de datos estructurados;
- informes de IA de Search Console y Bing, y tráfico de asistentes en analítica;
- conversiones atribuidas a búsqueda orgánica (el objetivo final).

**Ante una caída**:

1. ¿Coincide con un despliegue? Revisar robots.txt, `noindex`, canónicos y estados.
2. ¿Coincide con una actualización de Google? Panel de estado de Search.
3. ¿Es de una página, una plantilla o todo el sitio? ¿De un país o dispositivo?
4. ¿Bajaron las impresiones (visibilidad) o solo el CTR (cambió la página de
   resultados, por ejemplo con respuestas de IA)?
5. ¿Hay una acción manual o un problema de seguridad en Search Console?

## Reportar con honestidad

- Comparar períodos equivalentes (mismo largo, misma estacionalidad).
- La posición promedio es un promedio de consultas muy distintas: usarla por
  consulta o grupo, no global.
- Separar correlación de causa: un cambio seguido de una subida no prueba que el
  cambio la causó.
- Tráfico de asistentes de IA medido por referente es un piso.
- Indicar siempre la fuente, el período y lo que no se pudo medir.
