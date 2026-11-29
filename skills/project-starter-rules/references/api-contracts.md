# Contratos de API

Un contrato común desde el primer endpoint evita que cada pantalla interprete errores
y listados a su manera.

## Errores

1. Toda respuesta de error usa el mismo JSON:

   ```json
   {
     "error": {
       "code": "VALIDACION_FALLIDA",
       "message": "Revisa los campos indicados.",
       "requestId": "req_7f24",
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
   inesperado con `requestId`.
3. El detalle depende de los permisos efectivos. Los detalles técnicos van al log
   interno, correlacionados por `requestId`; nunca stack traces en la respuesta.
4. En la interfaz, cada error de campo se muestra junto a su control, los generales en
   el formulario, y los valores ingresados se conservan si falla el guardado.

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
6. En la interfaz: un solo hook y componentes de tabla (encabezados con `aria-sort`,
   búsqueda con debounce y cancelación, filtros, paginación). El estado vive en la URL.
   Las claves de caché incluyen tenant y parámetros.

## Idempotencia

Para operaciones que no se pueden duplicar (movimientos, pagos, emisiones,
importaciones):

1. Exigir `Idempotency-Key`. Una clave por intento lógico, reutilizada en reintentos
   del mismo envío; datos corregidos usan una clave nueva.
2. La clave se identifica por tenant + identidad + operación, con huella de la
   solicitud y referencia al resultado. Unicidad garantizada por la BD y confirmada en
   la misma transacción que el cambio de negocio.
3. Misma clave y datos → devolver el resultado guardado (tras revalidar permisos).
   Misma clave y datos distintos → `409`. Dos solicitudes simultáneas → un solo efecto.
4. Además, reglas de identidad del negocio (una orden externa con la misma referencia
   no se importa dos veces aunque llegue con otra clave).
5. Probar: reintento, concurrencia, clave reutilizada con otros datos, misma clave en
   otro tenant, reintento después de perder acceso. Definir el tiempo de retención.

## Andamiaje

- Clase `ApiError(status, code, message, fields)` y un único manejador que la serializa.
- Helper de listados que recibe la declaración del recurso y produce SQL seguro.
- Tabla `idempotency_keys` y middleware para las rutas marcadas.
