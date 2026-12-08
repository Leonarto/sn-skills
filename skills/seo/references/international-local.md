# SEO internacional y local (Chile)

Estado al **2026-12-08**, según la documentación de Google.

## Internacional

### Estructura de URL

| Opción | A favor | En contra |
| --- | --- | --- |
| Dominio de país (`ejemplo.cl`) | Señal geográfica clara, confianza local | Sirve a un solo país; cada dominio parte de cero |
| Subdirectorio (`ejemplo.com/cl/`) | Menor mantenimiento, una sola autoridad de dominio | Señal geográfica más débil |
| Subdominio (`cl.ejemplo.com`) | Separación de infraestructura | Más trabajo, autoridad dividida |
| Parámetros (`?pais=cl`) | — | No recomendado |

Regla práctica: negocio que vende solo en Chile → `.cl`. Producto que venderá en
varios países → `.com` con subdirectorios por idioma o país. Un `.cl` puede
registrarlo cualquier persona natural o jurídica, chilena o extranjera, en NIC
Chile.

### hreflang

- Tres formas equivalentes: etiquetas HTML, header HTTP o sitemap. Elegir una.
- **Bidireccional y autorreferente**: cada versión lista todas las demás y a sí
  misma, con URL absolutas. Si A apunta a B y B no a A, se ignora.
- Códigos: idioma ISO 639-1 y, opcional, región ISO 3166-1 alfa-2: `es`, `es-CL`,
  `en`, `en-US`.
- **`es-419` no es válido para Google.** Para español latinoamericano genérico usar
  `es`, y `es-CL` solo si existe una versión específica para Chile.
- `x-default` señala la versión de respaldo (selector de idioma o versión global).
- Cada destino responde 200 y es su propio canónico. **No canonicalizar entre
  idiomas o países.**
- hreflang no decide el idioma detectado ni mejora el ranking: solo intercambia
  qué versión se muestra.

Verificación: para cada par de versiones, la referencia existe en ambos sentidos y
los destinos responden 200.

### Adaptación por ubicación

- Googlebot rastrea sobre todo desde IP de EE. UU. y no envía `Accept-Language`.
  **No redirigir automáticamente por IP o idioma del navegador**: versiones en URL
  distintas, hreflang y un selector visible. Se puede sugerir la versión con un
  aviso, sin forzarla.
- Las etiquetas meta geográficas se ignoran.

### Moneda y contenido

- Una URL por moneda; la moneda del envío coincide con la de la oferta.
- Traducir de verdad: precios, medios de pago, unidades, ejemplos y datos legales
  del país. Traducción automática sin revisión a escala entra en la política de
  contenido masivo.
- Español de Chile o neutro es una decisión editorial; no hay norma que lo defina.
  Lo que sí importa es usar los términos con que la gente busca en cada país
  (verificar en Search Console por país).

## Local

### Qué dice Google

- El ranking local depende de **relevancia, distancia y prominencia** (esta última
  incluye enlaces, cantidad y nota de reseñas). No se puede pagar ni solicitar una
  mejor posición.
- La herramienta central es el **Perfil de Negocio de Google**, que gestiona el
  dueño. El desarrollador prepara el sitio y deja instrucciones.

### Perfil de Negocio: reglas que suelen romperse

- Solo negocios con atención presencial a clientes (en un local o a domicilio).
- Nombre real del negocio, sin palabras clave ni ciudad añadidas.
- Sin casillas postales; oficinas virtuales solo si tienen personal propio.
- Un perfil por negocio; las categorías, pocas y específicas.
- **Negocios de zona de servicio** (sin local): hasta 20 zonas por ciudad o código
  postal, sin radio; ocultar la dirección.
- **Reseñas**: prohibido pagar o incentivar, filtrar para pedirlas solo a clientes
  contentos, y las de empleados o competidores. Las sanciones incluyen quitar
  reseñas, bloquear nuevas y un aviso público. Pedir reseñas a todos los clientes
  por igual sí está permitido.

### Qué hace el sitio

- Datos de contacto idénticos a los del perfil: nombre, dirección, teléfono,
  horario. En el pie y en una página de contacto, como texto.
- JSON-LD `LocalBusiness` con el subtipo más específico (ver structured-data.md):
  comuna en `addressLocality`, región en `addressRegion`, `CL` en `addressCountry`,
  teléfono en formato internacional (`+56…`, validado en el código, sin inventar
  números), coordenadas y horarios.
- Con varias sucursales: una página por sucursal con contenido propio (dirección,
  horario, equipo, cómo llegar), no la misma plantilla con el nombre de la comuna
  cambiado.
- Páginas por comuna o ciudad sin presencia ni contenido real son páginas puerta:
  no crearlas.
- Mapa incrustado y enlace "cómo llegar"; botón de llamada y de WhatsApp en móvil.
- En Chile las búsquedas locales usan comuna y barrio ("dentista Ñuñoa"): nombrar
  la comuna en títulos y texto donde corresponda de verdad.

### Otras plataformas

- **Apple Business** (Apple Maps): disponible en Chile.
- **Bing Places**: disponibilidad en Chile *sin verificar*.
- Directorios chilenos: ninguna fuente autorizada los jerarquiza. Conviene estar en
  los que los clientes del rubro realmente usan, por las visitas que traen.

### Folclore local

Sin fuente de Google: la "consistencia NAP en directorios" como factor de ranking,
el número de citas en directorios y las fotos con geoetiqueta. Lo documentado es
tener el perfil completo, preciso y actualizado, y reseñas reales.

### Lista para el dueño del negocio

```
- [ ] Reclamar y verificar el Perfil de Negocio de Google
- [ ] Nombre real, categoría principal específica, horario (incluye feriados)
- [ ] Dirección o zonas de servicio según corresponda
- [ ] Teléfono, sitio web, fotos reales, servicios o productos
- [ ] Pedir reseñas a todos los clientes por igual y responderlas
- [ ] Reclamar la ficha en Apple Business
- [ ] Verificar el sitio en Search Console y Bing Webmaster Tools
```
