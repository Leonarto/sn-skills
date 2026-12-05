# Sistema de interfaz

Componentes comunes definidos antes de la segunda pantalla: cada uno es la única forma
de resolver su problema en el proyecto, así una regla se arregla una vez. Capas y
overflow: [z-layers.md](z-layers.md). Para una auditoría fina de UI y accesibilidad,
complementar con la skill `web-design-guidelines`.

## Contenido

- Fuente de estilo y componentes comunes (1–9)
- Formularios (10–15)
- Carga, feedback y movimiento (16–20)
- Navegación, contenido y locale (21–26)
- Accesibilidad y mobile (27–31)

## Fuente de estilo y componentes comunes

1. **Fuente única de estilo.** Tokens (color, tipografía, espaciado, radios, sombras,
   foco, capas) y primitivas en un solo archivo o tema. El CSS de una feature es solo
   layout: no redefine controles, colores ni tipografía. Una vista canónica sirve de
   referencia; las nuevas se comparan con ella. La capa de estilos (CSS global,
   módulos o utilidades como Tailwind) es elección del proyecto; lo verificable es
   la fuente única y la feature sin redefiniciones.
2. **`Button` común** con variantes `primary` (una por vista o diálogo), `secondary`,
   `text` y `danger`, mismos tamaños, radio y estados de foco, deshabilitado y carga.
   Icono + texto; la misma acción usa siempre el mismo icono. Botón solo-icono con
   `aria-label`. Las poco frecuentes en «Más acciones». Sin librería de componentes,
   una clase común única por variante (`.btn-primary`…) más un checker de estilos que
   impide redefinirla es equivalente.
3. **Carga con forma.** Cada componente tiene su variante desde un `Skeleton` base que
   reproduce el tamaño final (sin saltos de layout).
4. **Formularios en drawer o página, con pie fijo** (cancelar y confirmar siempre
   visibles, principal a la derecha).
5. **Área desplazable común** para todo scroll, con sombra gradual donde queda
   contenido. Sin barras de scroll innecesarias (probar con barras siempre visibles).
6. **`StatusBadge` + un mapa por entidad** (`estado → etiqueta + tono`) con tonos
   cerrados. Nunca solo color: siempre texto.
7. **Toasts comunes** (éxito, error, advertencia, info): se cierran solos (errores más
   tiempo), se pausan con hover, se cierran a mano, anuncian con `aria-live="polite"` y
   muestran identificadores legibles (folio, no id interno).
8. **Selectores tolerantes**: ignoran mayúsculas y tildes y ordenan por similitud. Al
   crear un registro, mostrar antes los parecidos.
9. **Tabla editable común** para líneas de documentos; **estados vacío, error y sin
   permiso** diseñados en cada vista.

## Formularios

10. Cada control tiene label visible y clickeable; el placeholder es un ejemplo, no el
    label.
11. `type`, `inputmode`, `autocomplete` y `name` correctos; sin corrector en correos,
    códigos y usuarios; permitir pegar códigos.
12. El botón de enviar queda habilitado hasta que se envía; durante el envío se
    deshabilita, muestra carga y conserva su texto. La mutación lleva clave de
    idempotencia si aplica.
13. Los errores van junto a su campo; al fallar el envío, el foco va al primer error y
    los valores ingresados se conservan.
14. Advertir antes de salir con cambios sin guardar.
15. Acciones destructivas con confirmación o ventana de deshacer, nunca inmediatas.

## Carga, feedback y movimiento

16. Indicadores de carga con retraso corto antes de aparecer (~150–300 ms) y duración
    mínima una vez visibles (~300–500 ms), para evitar parpadeos.
17. Actualizaciones optimistas solo con reversión y aviso si el servidor falla.
18. Peticiones con una sola librería (TanStack Query, SWR o la del framework); tras
    una mutación, invalidar lo afectado. Claves de caché con tenant; limpiar al cambiar
    de tenant o sesión. En un stack mínimo vale un cliente propio único si cumple lo
    mismo: deduplica, cancela, invalida tras mutar y descarta el estado al cambiar de
    tenant (por ejemplo remontando con `key={tenantId:userId}`).
19. Animar solo `transform` y `opacity`, listar las propiedades (nunca `transition:
    all`), que el usuario pueda interrumpirlas y respetar `prefers-reduced-motion`.
20. Imágenes con `width` y `height` (o `aspect-ratio`); las de abajo del pliegue,
    diferidas.

## Navegación, contenido y locale

21. **La URL es el estado:** filtros, pestañas, paginación y paneles abiertos se pueden
    compartir, recargar y navegar con atrás/adelante.
22. **Los enlaces son enlaces** (`<a>`/`Link`), para que funcionen abrir en pestaña
    nueva y clic medio. Un `<button>` no navega.
23. El contenido largo no rompe el layout: truncar o ajustar, `min-width: 0` en hijos
    flex, probar con textos muy cortos y muy largos.
24. Listas grandes virtualizadas o con `content-visibility: auto`.
25. Fechas, números y monedas con `Intl` según el locale; columnas numéricas con
    `font-variant-numeric: tabular-nums`.
26. Tema oscuro (si existe): `color-scheme` en `<html>`, `meta theme-color` y colores
    explícitos en `<select>` nativos.

## Accesibilidad y mobile

27. HTML semántico antes que ARIA; títulos jerárquicos y enlace "saltar al contenido".
28. Foco visible con `:focus-visible`; nunca quitar el outline sin reemplazo.
29. Todo lo que tiene puntero tiene teclado; los gestos (arrastrar, deslizar) tienen
    alternativa por clic y teclado.
30. Sin overflow horizontal a 390 px; objetivos táctiles ≥ 44 px en mobile (≥ 24 px en
    desktop); `touch-action: manipulation` en controles.
31. Inputs de ≥ 16 px en mobile para evitar el zoom automático, y nunca bloquear el zoom
    (`maximum-scale=1`).

## Andamiaje

- Checker de estilo en CI (`assets/check-z-index.mjs`; extender a colores crudos y
  estilos de controles en CSS de feature cuando el proyecto lo justifique).
- Página interna de componentes con todas las variantes y sus esqueletos.
