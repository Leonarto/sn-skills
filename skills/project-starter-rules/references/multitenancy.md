# Multiempresa y permisos

Agregar tenant después es de las migraciones más caras. Si existe la posibilidad de un
segundo cliente, modelarlo desde el inicio aunque haya uno solo.

Primero decidir el modelo de aislamiento y escribirlo:

- **Tenant en la BD** (SaaS, o SaaS + instancias dedicadas con el mismo código): reglas
  1–7.
- **Una instancia por cliente** (fork o despliegue propio, sin `tenant_id`): se
  descartan `tenant_id`, RLS y pruebas entre tenants, con motivo, y aplican las reglas
  de la variante por instancia más las 4 y 5.

## Reglas

1. **Tenant resuelto en el servidor** en cada operación: membresía vigente de la
   persona, o identidad de servicio con tenant y permisos propios. Un id de tenant
   recibido se valida contra esa identidad, nunca se confía en él.
2. **Todo dato de negocio lleva su tenant.** Consultas, relaciones y claves únicas de
   negocio lo incluyen (dos empresas pueden repetir un folio). Lo mismo para archivos,
   caché, exportaciones, jobs y la caché del cliente al cambiar de tenant.
3. **Defensa en la BD**, en etapas explícitas:
   1. rol de runtime sin privilegios (`NOSUPERUSER NOBYPASSRLS`, no dueño de las
      tablas) y tenant fijado por transacción (`set_config('app.tenant_id', $1, true)`);
   2. RLS con `FORCE ROW LEVEL SECURITY`, primero en las tablas de mayor riesgo y luego
      en todas las operativas.
   Mientras falte la etapa 2, documentar el riesgo residual (un `WHERE tenant_id`
   omitido expone datos) y cubrirlo con las pruebas de aislamiento. Las rutas públicas
   y los workers declaran su modo: fijan el tenant de cada trabajo o usan un rol propio
   con acceso explícito, nunca el bypass del rol de migraciones.
4. **Permisos por acción** (`recurso.accion`: `stock.consultar`, `ajuste.aprobar`). Un
   rol agrupa permisos dentro de un tenant. El servidor verifica acción, recurso y
   alcance; por defecto se deniega. La UI usa los permisos solo para orientar.
5. **Permisos de plataforma separados** de los del producto. El acceso de soporte a
   datos de un tenant requiere autorización explícita y deja registro.
6. **Instancia dedicada = mismo código**, un solo tenant configurado, mismas
   validaciones. Script probado para copiar un tenant a otra instancia.
7. **Pruebas de aislamiento** con dos tenants y folios repetidos: lectura, escritura,
   archivos y jobs.

## Variante: una instancia por cliente

1. **Núcleo limpio.** Un checker falla si aparece el nombre o dato de un cliente
   (lista en un archivo) fuera de `tenant/` y de la documentación de ese cliente.
2. **Todo lo del cliente en `tenant/` + variables de entorno**, validado al arrancar
   (zod o equivalente) con las combinaciones inválidas explícitas.
3. **Módulos opcionales por flag.** Un módulo apagado responde `404` y no aparece en la
   UI.
4. **Migraciones del cliente** con prefijo propio; nunca alteran tablas del núcleo.
   Lo que sirva a otros clientes vuelve al núcleo como migración común.
5. Permisos por acción (regla 4) y soporte de plataforma con identidad propia y
   registro (regla 5) siguen aplicando.

## Andamiaje

- `resolveScope(request)` que devuelve tenant, identidad y permisos, usado por todo
  handler; y `SET LOCAL app.tenant_id` (o equivalente) dentro de la transacción para RLS.
- Fixture de pruebas con dos tenants.
