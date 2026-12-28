# Revisión de cada feature

Qué mirar antes de empezar una feature y qué revisar al terminarla. Aquí solo está el
**cuándo**; el detalle está en cada enlace, que se lee solo si ese punto aplica.

- Si el proyecto tiene su propia lista (en `AGENTS.md` o `docs/rules/`), manda esa.
- Se aplican solo los puntos que calzan. Un arreglo chico, un texto o una prueba suelta no
  necesitan esta revisión.
- La revisión no amplía lo pedido: lo chico y dentro de la feature se corrige; lo grande o
  ajeno se propone. Tampoco autoriza publicar.

## Antes

Son las decisiones que después cuesta cambiar. Se resuelven en el plan, en pocas líneas.

1. **Lo que ya existe:** documentación del módulo, endpoints y componentes parecidos.
2. **Volumen:** cuántas filas tendrá en un cliente grande. De ahí salen la paginación, los
   filtros en el servidor y los índices ([data-performance.md](data-performance.md)).
3. **Quién puede:** empresa, rol y permiso de cada operación ([multitenancy.md](multitenancy.md)).
4. **Qué pasa si llega dos veces:** clave de idempotencia y transacción de cada operación
   que no se puede duplicar ([api-contracts.md](api-contracts.md#idempotencia)).
5. **Contrato:** forma de los errores y de los listados ([api-contracts.md](api-contracts.md)).
6. **Presupuesto de consultas:** un número máximo por cada endpoint, escrito en el plan aunque sea
   estimado (por ejemplo, listado 3 y registro 5). Su prueba se escribe junto con el endpoint:
   mismo conteo con 1 fila y con muchas, y dentro de ese máximo.
7. **La skill del tema:**

   | Si la feature… | Skill |
   | --- | --- |
   | cobra, reembolsa o recibe avisos de pago | `chilean-payments` o `international-payments` |
   | emite documentos o calcula IVA en Chile | `chilean-vat` |
   | agrega o cambia una página pública | `seo` y `marketing` |
   | manda correos o mide eventos | `marketing` |
   | procesa mucho o parte de algo lento | `continuous-improvement`: medir antes de tocar |

8. **Lo que no se puede deshacer:** si firma, gasta un correlativo o envía algo a un tercero,
   dónde vive la llave ([key-custody.md](key-custody.md)) y qué pasa si no hay respuesta
   ([api-contracts.md](api-contracts.md#idempotencia), puntos 8 y 9).

## Después

Se revisa el diff de la feature, no todo el proyecto. Cada punto termina en evidencia.

1. **Consultas por request.** Cada endpoint, página o trabajo nuevo o modificado que lee la
   BD tiene su prueba: mismo conteo con 1 fila y con muchas, y valor exacto del caso de 1
   ([data-performance.md](data-performance.md), reglas 1 a 3). Si falta, se escribe ahora; si
   el proyecto no tiene contador, se propone.
2. **Índices:** `EXPLAIN` de las consultas nuevas que filtran, ordenan o buscan en tablas que
   crecen.
3. **Permisos y reintento:** pruebas de otra empresa, de cada rol sin permiso y de la misma
   operación enviada dos veces. Si envía algo a un tercero que no se puede deshacer, también la
   de un corte después de enviar.
4. **Pantalla** en escritorio y a 390 px: carga, vacío, error y cómo salir de él; capas con
   tokens ([z-layers.md](z-layers.md)).
5. **La skill del tema** que se usó antes: su lista de pruebas o de validación.
6. **Simplificación** de lo tocado y verificación completa otra vez
   ([workflow.md](workflow.md)).

## Cómo se informa

Pocas líneas al final de la entrega, sin copiar la lista:

```
Revisión: consultas 4 con 1 y con 20 filas (prueba nueva) · índice agregado en orders(company_id, created_at)
Sin revisar: pantalla a 390 px, no pude abrir el navegador
Propongo: paginar el informe antiguo
```

Si no hubo nada que corregir, basta decir qué se comprobó.
