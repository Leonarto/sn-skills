# Operación

Elegir las secciones que apliquen al proyecto.

## Observabilidad

1. Id de correlación (`traceId`) por request: en el header `X-Request-Id`, en cada log y
   en las respuestas de error. Si hay OpenTelemetry, usar su trace id. No confundirlo
   con la clave de idempotencia (ver api-contracts).
2. Logs estructurados (JSON) con evento, recurso, método, estado, duración y
   `dbQueries`. Sin datos personales ni secretos.
3. Errores inesperados registrados con stack internamente y respuesta genérica.

## Configuración y secretos

1. `.env.example` completo y comentado; `.env` fuera del repo. La app valida su
   configuración al arrancar (zod o equivalente) y falla con un mensaje claro.
2. Sin credenciales de un servicio externo (correo, WhatsApp, pagos, storage), la app
   funciona en local registrando los envíos localmente, sin salir a internet.
3. Un comando para levantar todo en local (`npm run local`: BD + migraciones + dev).

## Trabajos en segundo plano y notificaciones

1. **Outbox:** el evento de negocio y sus envíos pendientes se guardan en la misma
   transacción que el cambio. Un worker los entrega con reintentos y backoff, sin
   duplicar, respetando el tenant.
2. Canales conectables (app, correo, luego otros); agregar uno no cambia a quien emite
   el evento. Plantillas por evento y canal.
3. Destinatarios por permiso y alcance, no por nombre. Preferencias por persona dentro
   de lo que el tenant permite. Solo datos que el destinatario puede ver, más un enlace.
4. Jobs idempotentes y reanudables; el worker se despliega como proceso aparte.

## Archivos

1. Validar tipo y tamaño en el servidor; tope por archivo y cuota por tenant.
2. Al inicio pueden guardarse en la BD. Las reglas del proyecto fijan el umbral de
   migración (por ejemplo, archivos > 5 MB o > 1 GB en total) a partir del cual pasan a
   almacenamiento de objetos con prefijo por tenant y URLs firmadas de corta duración.
   El acceso pasa por una interfaz única para que esa migración no toque los flujos.

## Tiempo y dinero

1. Instantes en UTC (`timestamptz`); se muestran en la zona del tenant o usuario. Las
   fechas de negocio sin hora (vencimientos, fecha de guía) se guardan como `date`.
2. Moneda explícita junto a cada monto; valores de conversión (por ejemplo UF) guardados
   con la fecha usada.
3. Formatos de número, fecha y moneda con `Intl` según el locale del proyecto.

## Seguridad base

1. Sesiones en cookies `HttpOnly`, `Secure`, `SameSite`; protección CSRF en
   mutaciones si aplica.
2. Rate limiting en login, recuperación de cuenta y endpoints públicos.
3. Headers de seguridad (CSP, `X-Content-Type-Options`, `Referrer-Policy`).
4. Dependencias con lockfile y actualización periódica.

## Despliegue

1. Desplegar solo desde el pipeline conectado a la rama principal; nada de subidas
   manuales salvo excepción explícita.
2. Migraciones antes de la nueva versión y compatibles con la anterior durante el
   despliegue.
3. Backups automáticos de la BD con restauración probada al menos una vez.
