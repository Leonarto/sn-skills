# Contratos de API

Un contrato común desde el primer endpoint evita que cada pantalla interprete errores
y listados a su manera.

Contenido: errores (formato, estados, detalle, problem+json, headers CORS) · listados
(contrato, campos permitidos, orden, búsqueda, paginación por página o cursor) ·
idempotencia (clave, unicidad, reintentos, webhooks, reservas temporales, correlativos,
envíos salientes) · andamiaje.

## Errores

1. Toda respuesta de error usa el mismo JSON:

   ```json
   {
     "error": {
       "code": "VALIDACION_FALLIDA",
       "message": "Revisa los campos indicados.",
       "traceId": "req_7f24",
       "fields": {
         "lineas.0.cantidad": [
           { "code": "CANTIDAD_NO_POSITIVA", "message": "Ingresa una cantidad mayor que cero." }
         ]
       }
     }
   }
   ```

   - `code` estable para la lógica del cliente; `message` en el idioma del usuario y
     diciendo cómo corregir.
   - `fields` indexado por la ruta del campo enviado (puntos, posiciones desde 0); cada
     campo lleva un arreglo de errores independientes. Error general: `fields: {}`.
2. Estados HTTP con significado fijo: `400` JSON ilegible, `401` sin sesión, `403` sin
   permiso para la acción, `404` no existe *o no es visible* (no revelar existencia),
   `409` conflicto de estado o de idempotencia, `422` datos por corregir, `500`
   inesperado con `traceId`.
3. El detalle depende de los permisos efectivos. Los detalles técnicos van al log
   interno, correlacionados por `traceId`; nunca stack traces en la respuesta. Un `500`
   responde siempre con un código propio genérico (`ERROR_INTERNO`), nunca con el código
   del driver o de la BD (un SQLSTATE como `42703` filtra el esquema).
   - Probar: forzar un error de BD en un endpoint y verificar que el `code` de la
     respuesta es el genérico.
4. **problem+json es equivalente.** Un proyecto que ya publica `application/problem+json`
   (RFC 9457) no migra; mantiene la misma información: `code` (extensión) estable,
   `title`/`detail` en el papel de `message`, `traceId` (extensión) y `errors` como
   extensión indexada por ruta de campo con el mismo arreglo `[{ code, message }]`. Un
   proyecto usa un solo formato en todos sus endpoints.
5. En la interfaz, cada error de campo se muestra junto a su control, los generales en
   el formulario, y los valores ingresados se conservan si falla el guardado.
6. **Headers expuestos.** Si el front está en otro origen, CORS incluye
   `X-Request-Id`, `X-DB-Queries` y `Server-Timing` en `exposedHeaders` (y
   `Timing-Allow-Origin` para `Server-Timing`); si no, el navegador no los ve.

## Listados

1. Todo listado usa el mismo contrato:
   `GET /api/<recurso>?q=&sort=campo,-campo&<filtro>=valor&page=&pageSize=` →
   `{ items, total, page, pageSize, sort }`.
2. Cada recurso declara en el servidor sus campos ordenables, buscables y filtrables.
   Solo esos se aceptan, nunca se interpolan nombres recibidos en SQL; uno no permitido
   responde con el contrato de errores en `sort`, `q` o el nombre del filtro.
3. Orden por defecto explícito y estable, terminado en un desempate único (id).
4. Búsqueda que ignora mayúsculas y tildes, sobre al menos dos campos relevantes, con
   índice que la sostenga (por ejemplo `pg_trgm` + `unaccent`).
5. Paginación en la BD con `pageSize` máximo (100). El número de consultas no depende
   de la página ni del tamaño.
   - **Por cursor**, alternativa de primera clase: `?cursor=&limit=` →
     `{ items, nextCursor }` (con `LIMIT n+1` para saber si hay más; `total` es opcional).
     Preferido en listados grandes que solo crecen (folios, documentos emitidos, eventos)
     y en APIs consumidas por agentes o CLI, porque es estable mientras llegan filas
     nuevas. El cursor es opaco y codifica un orden de negocio estable y único (fecha,
     id), nunca un UUID aleatorio. Mismo límite máximo y mismas reglas de campos
     permitidos. Un proyecto elige un estilo por recurso y lo declara.
   - Nunca filtrar ni ordenar leyendo payloads XML o JSON fila por fila: el campo que se
     filtra pasa a una columna tipada con índice (o a un índice de expresión).
6. En la interfaz: un solo hook y componentes de tabla (encabezados con `aria-sort`,
   búsqueda con debounce y cancelación, filtros, paginación). El estado vive en la URL.
   Las claves de caché incluyen tenant y parámetros.

## Idempotencia

Para operaciones que no se pueden duplicar (movimientos, pagos, emisiones,
importaciones):

1. Exigir una clave de idempotencia, en el header `Idempotency-Key` o en el cuerpo
   (`idempotencyKey`) si así lo pide el contrato (CLI, MCP). Lo que importa es que la BD
   garantice su unicidad. Una clave por intento lógico, reutilizada en reintentos del
   mismo envío; datos corregidos usan una clave nueva.
   - **Nombres distintos:** la clave de idempotencia y el id de correlación de logs
     (`traceId`, header `X-Request-Id`) nunca comparten nombre. Un proyecto que ya usa
     `requestId` para uno de los dos lo documenta y no lo usa para el otro.
2. La clave se identifica por tenant + identidad + operación, con huella de la
   solicitud y referencia al resultado. Unicidad garantizada por la BD y confirmada en
   la misma transacción que el cambio de negocio.
3. Misma clave y datos → devolver el resultado guardado (tras revalidar permisos).
   Misma clave y datos distintos → `409`. Dos solicitudes simultáneas → un solo efecto.
4. Además, reglas de identidad del negocio (una orden externa con la misma referencia
   no se importa dos veces aunque llegue con otra clave).
5. Probar: reintento, concurrencia, clave reutilizada con otros datos, misma clave en
   otro tenant, reintento después de perder acceso. Definir el tiempo de retención.
6. **Webhooks entrantes** (pasarelas de pago, proveedores): no confiar en el cuerpo
   (verificar la firma y confirmar el estado contra la API del proveedor); deduplicar
   por (proveedor, referencia del proveedor) con unicidad en la BD; tolerar repetidos y
   fuera de orden (un estado final no retrocede); responder rápido y procesar vía
   outbox. Probar duplicado y fuera de orden.
7. **Reservas temporales** (asientos, cupos, stock en checkout): una fila con
   `expires_at`; la disponibilidad se calcula con `expires_at > now()` para no depender
   de que corra un job (el job solo limpia). La exclusividad la garantiza la BD (índice
   único parcial o restricción de exclusión), nunca un `SELECT` previo. Probar dos
   compras simultáneas del último cupo y un pago confirmado después de vencida la
   reserva (se define si se honra o se reembolsa).
8. **Correlativos autorizados** (folios, números de factura, cupos entregados por una autoridad):
   - Un número no se repite por emisor, ambiente y tipo. Lo garantiza la BD, y los rangos
     cargados no se traslapan.
   - **Un solo contador por rango**, compartido por todo lo que emite: aplicación, comandos
     manuales y scripts. Un contador por carpeta o por herramienta termina repitiendo números.
   - Todo lo que puede fallar se valida antes de tomar el número. El número, el documento y la
     clave de idempotencia se confirman en la misma transacción.
   - Firmar o enviar va después de esa transacción: si se deshace, liberaría un número que ya
     salió. Lo pendiente se termina con el mismo número, no con otro.
   - Un número usado en un intento de envío queda gastado, aunque lo hayan rechazado, salvo que
     la autoridad permita expresamente reutilizarlo.
   - Si se pierde el contador, se pregunta a la autoridad cuál fue el último. Nunca se parte
     desde el primero del rango.
   - Probar: dos emisiones a la vez, corte entre tomar el número y firmar, y dos herramientas
     sobre el mismo rango.
9. **Envíos salientes que no se pueden deshacer** (documento a una autoridad, orden a un banco):
   - El intento se guarda **antes** de la llamada, con la huella del archivo y la referencia del
     negocio.
   - Hay tres resultados: recibido (con el id del tercero), rechazado (respuesta explícita) y
     **desconocido**. Tiempo agotado, conexión cortada, `5xx` o respuesta que no se entiende son
     desconocido, no rechazo.
   - Un desconocido no se reintenta solo, tampoco desde el outbox. Bloquea cualquier otro envío
     de **la misma operación de negocio**, aunque cambie el archivo o el número, hasta comprobar
     si llegó. Comparar solo la huella del archivo no basta: al prepararlo de nuevo cambia.
   - Se comprueba con el id, la consulta de estado o el aviso del tercero. Un historial vacío no
     prueba que no llegó, porque puede tener atraso.
   - Recibido no es aceptado. Los pasos siguientes, como mandarlo al cliente, esperan la
     aceptación.
   - Única excepción: si el tercero garantiza idempotencia por clave, se reintenta el **mismo**
     contenido con la **misma** clave, dentro del plazo en que la conserva.
   - Probar: corte después de enviar, `500` y respuesta ilegible quedan en desconocido; volver a
     preparar la misma operación no permite un segundo envío.

## Andamiaje

- Clase `ApiError(status, code, message, fields)` y un único manejador que la serializa.
- Helper de listados que recibe la declaración del recurso y produce SQL seguro.
- Tabla `idempotency_keys` y middleware para las rutas marcadas.
