# Capas: z-index y overflow

Contenido: jerarquía · reglas (tokens, aislamiento, portales, contextos de
apilamiento, top layer, posicionamiento, sticky, modales, foco, mobile) · andamiaje ·
señales en auditoría.

## Jerarquía (de abajo hacia arriba)

Cada capa es un token. Ningún componente usa un número suelto.

| # | Token | Elementos | Por qué ahí |
| --- | --- | --- | --- |
| 0 | `--z-base` | contenido normal | — |
| 1 | `--z-raised` | tarjeta en hover/arrastre dentro de una lista, sombras de scroll, columna o encabezado fijo de tabla | solo compite con su vecino; va dentro de un contexto aislado (ver reglas) |
| 2 | `--z-sticky` | encabezados de sección pegajosos, barra de herramientas de la vista, pie fijo de un formulario en la página | debe pasar sobre el contenido que se desplaza, nunca sobre la navegación |
| 3 | `--z-floating` | botón flotante (FAB), barra de acciones masivas ("3 seleccionados"), chat widget | flota sobre el contenido; la nav lo puede tapar en mobile si se cruzan |
| 4 | `--z-nav` | header, sidebar, bottom nav, menú mobile desplegado | marco de la app |
| 5 | `--z-banner` | banner de sistema, sin conexión, cookies, modo soporte/impersonación, barra de progreso de navegación | avisos globales que no deben quedar bajo la nav |
| 6 | `--z-drawer` | backdrop + drawer / sheet lateral o inferior | tapa la app; un modal puede abrirse desde un drawer |
| 7 | `--z-modal` | backdrop + modal, diálogo de confirmación, command palette, lightbox | un confirmar sobre un drawer debe quedar encima |
| 8 | `--z-popover` | dropdown, menú, select, combobox, date picker, popover, menú contextual | se abren *desde* drawers y modales: si estuvieran debajo, quedarían ocultos |
| 9 | `--z-tour` | onboarding, coachmarks, spotlight | señala cualquier cosa, incluido un popover |
| 10 | `--z-toast` | toasts / notificaciones | el resultado de una acción en un modal debe verse |
| 11 | `--z-tooltip` | tooltips | el texto de ayuda siempre gana; es efímero y no bloquea |
| 12 | `--z-drag` | elemento arrastrado (drag preview) | sigue al puntero sobre todo |
| 13 | `--z-max` | skip link enfocado, devtools (React Query, etc.) | accesibilidad y desarrollo |

Resumen: `drag > tooltip > toast > tour > popover > modal > drawer > banner > nav > floating > sticky > raised > content`.

Casos que la tabla no resuelve sola:

- **Modal sobre modal / confirm sobre drawer**: no se agregan capas; se ordena por
  apertura (el último abierto queda arriba). Un gestor de overlays o el *top layer* del
  navegador lo hacen; los números no.
- **Tooltip sobre un toast**: correcto que quede encima.
- **Popover dentro de un popover** (submenú): misma capa, orden por DOM.
- **Backdrop de un overlay** (drawer, modal, menú mobile de la nav): usa el token de su
  overlay y se monta justo antes de él, en el mismo contenedor; el orden del DOM lo deja
  debajo. Así el backdrop de la nav mobile tapa lo flotante sin tapar la nav. En el top
  layer se usa `::backdrop` y no lleva z-index.
- **Capa intermedia que el DOM no resuelve** (backdrop y overlay en contenedores
  distintos): se intercala un token en el archivo de tokens, nombrado por la capa a la
  que sirve, a mitad del salto (`--z-nav-backdrop: 350`). Nunca `calc(var(--z-nav) - 1)`
  ni un `--z-*` definido en un componente; el checker rechaza ambos.
- **Bottom nav vs toaster en mobile**: el toaster se ubica arriba o sobre la bottom nav
  con `safe-area-inset-bottom`; no taparla.

## Reglas

1. **Tokens, no números.** Definir la escala una vez (CSS variables o tema de Tailwind)
   con huecos entre capas para poder intercalar sin renumerar (por defecto saltos de
   100, `--z-nav: 400`; una escala existente con huecos, como 1, 2, 10, 20…, vale). Prohibir
   `z-index` literal en todo el código, incluido el CSS global que contiene los tokens;
   los únicos números permitidos son 1–3 *dentro* de un componente aislado.
   Los tokens (`--z-*: <n>`) solo se definen en ese archivo.
   - Verificar: `check-z-index.mjs` (ver Andamiaje) pasa sin errores.
2. **Aislar componentes.** Todo componente que use z-index interno declara
   `isolation: isolate` en su raíz. Así sus capas locales no compiten con las globales.
3. **Los overlays se montan en un portal** (al final del `body` o en un contenedor de
   overlays) o en el *top layer*. Nunca dentro del árbol donde se abren: un ancestro con
   `overflow: hidden|auto`, `transform`, `filter` o `contain` los recorta o les crea un
   contexto de apilamiento y ningún z-index los rescata.
4. **Saber qué crea un contexto de apilamiento**: `position` + `z-index`, `position:
   fixed|sticky`, `opacity < 1`, `transform`, `filter`, `backdrop-filter`,
   `perspective`, `clip-path`, `mask`, `mix-blend-mode`, `isolation`, `will-change`
   de esas propiedades, `contain: layout|paint`, y los hijos flex/grid con `z-index`.
   Ante "tengo z-index 9999 y queda debajo", buscar primero un ancestro de esta lista.
5. **Top layer: preferido, y todo o nada.** `<dialog>.showModal()` y la API `popover`
   van al top layer: quedan sobre cualquier z-index, ningún `overflow` los recorta y se
   apilan por orden de apertura. Es la opción por defecto en proyectos nuevos. Si los
   modales usan top layer, los toasts y tooltips también, o quedarán debajo del modal:
   - toast: `popover="manual"`; al publicar uno nuevo, `hidePopover()` + `showPopover()`
     para volver a quedar arriba de un modal que se abrió después;
   - tooltip: popover que se abre siempre al final, así gana a todo;
   - los tokens siguen existiendo para lo que no está en el top layer (nav, sticky,
     drawers `position: fixed` heredados) y como respaldo.
   Si el kit de UI usa portales con z-index (Radix, MUI, Headless UI), usar sus portales
   en todos los overlays y mapear sus z-index a los tokens. No mezclar los dos mecanismos
   sin documentarlo.
6. **Posicionar flotantes con colisión.** Popovers, menús y tooltips usan una librería
   de posicionamiento (Floating UI o la del kit de UI) con `flip` y `shift`, o CSS anchor
   positioning con `position-try`. En apps sin dependencias de UI vale una función pura
   propia (medir con `getBoundingClientRect`, voltear y ajustar al viewport) con pruebas
   de los bordes. No calcular `top/left` a mano en cada componente.
7. **Overflow y sticky.** `position: sticky` deja de funcionar si un ancestro entre el
   elemento y el contenedor de scroll tiene `overflow` distinto de `visible`. Elegir el
   contenedor de scroll a propósito (el área desplazable común) y no poner `overflow:
   hidden` "por si acaso" en wrappers. Usar `overflow: clip` cuando solo se quiere
   recortar sin crear contenedor de scroll.
8. **Un modal o drawer abierto** bloquea el scroll del fondo (sin saltar el layout:
   `scrollbar-gutter: stable`), contiene su propio scroll (`overscroll-behavior:
   contain`), deja el fondo `inert`, atrapa el foco y lo devuelve al cerrarse. `Escape`
   cierra solo el overlay superior.
9. **Lo fijo no tapa el foco.** Headers, pies y barras sticky o fijas no ocultan el
   elemento enfocado ni el destino de un ancla: `scroll-padding-top` /
   `scroll-margin-top` con la altura de la nav.
10. **Mobile**: considerar teclado virtual (`dvh`/`svh`, `interactive-widget`), safe areas
   y que en pantallas chicas un drawer suele ser una sheet inferior en la misma capa.

## Andamiaje

- Copiar [../assets/z-layers.css](../assets/z-layers.css) al CSS global (o traducirlo
  al tema de Tailwind / tokens del kit de UI). Definir la escala completa aunque el proyecto
  aún no tenga overlays: así el primer modal usa un token en vez de inventar un número.
  Omitir solo una capa que el proyecto descarta de forma explícita (por ejemplo
  `--z-drag` si el arrastre es el nativo) y dejarlo escrito.
- Agregar [../assets/check-z-index.mjs](../assets/check-z-index.mjs) como script
  (`check:styles`) que corre en `build` y en CI. Revisa CSS, `zIndex` en TSX/JSX,
  clases `z-[n]` / `z-10` de Tailwind y tokens `--z-*` definidos fuera del archivo de
  tokens.

## Señales en auditoría

- Números sueltos (1, 5, 20, 50, 9999) repartidos en varios archivos.
- La nav por encima del backdrop de un drawer o modal.
- Tooltip o toast por debajo del modal.
- Popovers renderizados dentro de contenedores con `overflow` o `transform`.
- `!important` en z-index.
