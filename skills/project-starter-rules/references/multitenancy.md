# Multiempresa y permisos

Agregar tenant después es de las migraciones más caras. Si existe la posibilidad de un
segundo cliente, modelarlo desde el inicio aunque haya uno solo.

## Reglas

1. **Tenant resuelto en el servidor** en cada operación: membresía vigente de la
   persona, o identidad de servicio con tenant y permisos propios. Un id de tenant
   recibido se valida contra esa identidad, nunca se confía en él.
2. **Todo dato de negocio lleva su tenant.** Consultas, relaciones y claves únicas de
   negocio lo incluyen (dos empresas pueden repetir un folio). Lo mismo para archivos,
   caché, exportaciones, jobs y la caché del cliente al cambiar de tenant.
3. **Defensa en la BD:** políticas por fila (RLS en PostgreSQL) en tablas operativas,
   rol de aplicación sin privilegios administrativos, pruebas con ese rol.
4. **Permisos por acción** (`recurso.accion`: `stock.consultar`, `ajuste.aprobar`). Un
   rol agrupa permisos dentro de un tenant. El servidor verifica acción, recurso y
   alcance; por defecto se deniega. La UI usa los permisos solo para orientar.
5. **Permisos de plataforma separados** de los del producto. El acceso de soporte a
   datos de un tenant requiere autorización explícita y deja registro.
6. **Instancia dedicada = mismo código**, un solo tenant configurado, mismas
   validaciones. Script probado para copiar un tenant a otra instancia.
7. **Pruebas de aislamiento** con dos tenants y folios repetidos: lectura, escritura,
   archivos y jobs.

## Andamiaje

- `resolveScope(request)` que devuelve tenant, identidad y permisos, usado por todo
  handler; y `SET LOCAL app.tenant_id` (o equivalente) dentro de la transacción para RLS.
- Fixture de pruebas con dos tenants.
