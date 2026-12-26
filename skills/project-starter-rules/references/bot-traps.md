# Trampas para bots

Todo servidor público recibe robots que prueban miles de rutas buscando `.env`, `.git`,
respaldos y paneles de administración. La regla: además de no tener nada ahí, esas
rutas responden con una trampa que les hace perder tiempo y avisa si usan lo que se
llevaron. Aplica a todo servidor propio expuesto a internet.

Contenido: [Primero la defensa real](#primero-la-defensa-real) · [Reglas](#reglas) ·
[Archivo que se expande](#archivo-que-se-expande) ·
[Servidores que mueven dinero](#servidores-que-mueven-dinero) ·
[Implementación](#implementación) · [Verificación](#verificación)

## Primero la defensa real

La trampa es una capa adicional: no protege una clave real ni detiene a quien ataca una
ruta legítima. Antes de instalarla se cumple esto:

1. `.env`, `.git`, respaldos y volcados no están en la carpeta pública, en la imagen
   desplegada ni en el historial del repo. Los secretos viven en el gestor de la
   plataforma.
2. Los paneles reales exigen sesión y permisos, con rate limiting en el login.
3. Las dependencias están al día.

Si una de esas rutas entregó alguna vez un archivo real, se rotan sus claves: la trampa
no lo arregla.

## Reglas

1. **Solo rutas que nunca debieron existir.** La lista es explícita y se prueba contra
   las rutas reales del proyecto. `/admin` queda fuera porque suele ser real. Nunca se
   atrapa `/.well-known/` (certificados, `security.txt`), `robots.txt` ni el sitemap. Si
   el proyecto usa WordPress u otro producto de la lista, se quitan sus rutas.
2. **La decisión depende de la ruta, no de quién pide.** Nada de adivinar por user agent
   o IP: un visitante o un buscador que pide una página normal recibe la página normal.
   Pasar el rate limit tampoco activa la trampa: recibe un `429` normal, sin demora ni
   claves falsas, porque una oficina o una red móvil comparten IP y un sistema reintenta.
   Ninguna página, sitemap ni `robots.txt` menciona las trampas, y sus respuestas llevan
   `X-Robots-Tag: noindex, nofollow` y `Cache-Control: no-store`.
3. **La demora tiene cupo.** 12 s por respuesta, con tope de esperas simultáneas por IP
   (3) y por proceso (50). Sin cupo, `404` inmediato. La espera se cancela si el cliente
   se desconecta y no ocupa conexiones de BD ni workers. Sin cupo, un bot que abre miles
   de conexiones convierte la demora en una caída propia.
   - La espera es un temporizador del event loop (`await`), nunca un `sleep` bloqueante. No
     usa un hilo, pero sí una conexión y memoria, también en el proxy que esté delante:
     el cupo cabe holgado en el límite de conexiones de ambos.
   - En servidores con un worker por request (PHP-FPM, Gunicorn sync), sin demora:
     `delayMs: 0` o su equivalente.
   - En serverless (Vercel, Lambda), sin demora: cada espera puede ocupar una ejecución y
     cobrarse. `404` inmediato o bloqueo en el firewall de la plataforma.
4. **Claves falsas que avisan.** El `.env` falso trae claves distintas por visitante,
   generadas y verificables con HMAC, sin guardarlas. No dan acceso a nada, no usan
   el formato ni el dominio de un tercero y no revelan nombres internos reales.
   - El login y la autenticación de la API pasan lo recibido por `decoyVisitor()`. Si
     es una clave falsa: respuesta de error idéntica a la normal y **alerta inmediata**,
     porque alguien ya está usando lo robado.
   - Para enterarse si las prueban fuera del servidor, se agrega una clave de AWS de
     [Canarytokens](https://docs.canarytokens.org/guide/aws-keys-token) en `extraEnv`. La
     crea la persona dueña de la cuenta. Algunos escáneres las reconocen y las ignoran.
5. **Árbol de código sin fin.** `/.git/` devuelve carpetas calculadas desde la ruta: sin
   estado, sin leer disco, páginas de menos de 2 KB y rutas acotadas. Nunca muestra
   código ni nombres reales.
6. **Los paneles inexistentes responden un `404` lento.** No se muestra un login falso:
   puede marcar el dominio como phishing, y obliga a recibir credenciales ajenas.
7. **Avisar solo lo que importa.** Las visitas a trampas se cuentan agregadas (por
   trampa y día), sin una alerta por request. Se registra el visitante anónimo, no la IP
   ni el cuerpo del request. Solo el uso de una clave falsa despierta a alguien.
8. **Nada sale del servidor propio.** No se escanea, ataca ni contacta al origen. No se
   bloquean IP de forma permanente: son compartidas y de nubes públicas. A una IP que
   cayó en la trampa se le puede bajar el rate limit por un rato (una hora), en memoria y
   con vencimiento. Los webhooks firmados de bancos y proveedores quedan fuera de esa baja.
9. **Se puede apagar.** `BOT_TRAPS=off` desactiva todo sin cambiar código (en
   Vercel la variable rige desde el siguiente despliegue). Se apaga
   durante auditorías de seguridad autorizadas, porque los escáneres reportarán un `.env`
   expuesto que es falso. Conviene dejarlo escrito en `docs/rules/`.

Qué esperar: los bots piden en paralelo y muchos cortan antes de 12 s. La demora
molesta; el valor real está en la alerta de las claves falsas.

## Archivo que se expande

Un `.gz` de 1 MB que se descomprime en 1 GB para quien abre un respaldo inexistente.
**Viene apagado** y se activa por proyecto, con el visto bueno explícito del dueño,
porque es la única pieza que puede dañar un equipo ajeno:

- **Proveedor:** leer la política de uso vigente del hosting y del CDN. Muchas prohíben
  distribuir malware (por ejemplo, la de
  [Railway](https://railway.com/legal/acceptable-use)) y un antivirus puede clasificar
  así el archivo. Si hay duda, preguntar a soporte antes o dejarlo apagado.
- **Ley:** afectar el funcionamiento de un sistema ajeno puede ser delito (en Chile,
  [Ley 21.459](https://www.bcn.cl/leychile/navegar?idLey=21459), art. 1), y no está claro
  que baste con que el otro lo haya pedido. Lo define un abogado, no esta skill.
- **Terceros legítimos:** lo pueden abrir un escáner contratado, un investigador que
  quiere reportar una falla o el antivirus de un cliente.

Si se activa: se entrega como descarga `application/gzip`, **nunca** con
`Content-Encoding: gzip`, que haría que navegadores, proxies y monitores lo expandan
solos. Se genera una vez, con tope diario de descargas (200 ≈ 200 MB de salida). Apagado,
los respaldos inexistentes responden un `404` lento.

## Servidores que mueven dinero

En un servidor que ordena pagos o transferencias, un atacante no necesita el `.env` si
puede pedir un pago válido. Estos controles van antes que cualquier trampa. Al entregar se
dice cuáles faltan, uno por uno; los que más se olvidan son los topes en el banco (3) y los
destinatarios aprobados (4):

1. **Sin puerta pública.** El proceso que paga no recibe tráfico de internet: toma
   órdenes de una cola o por red privada. Si el proveedor exige webhooks, se expone solo
   esa ruta, con firma verificada. Las trampas van en un proceso o contenedor aparte,
   nunca en el que paga (ver [Proceso aparte](#proceso-aparte)): si se saturan, caen ellas
   y no los pagos.
2. **Claves con el mínimo permiso**, separadas por ambiente, solo en ese proceso, con
   lista de IP permitidas en el proveedor si la ofrece y rotación ensayada.
3. **Topes fuera del código:** límite por operación y por día en el proveedor o banco,
   además de los propios. Así una clave robada tiene un daño máximo conocido.
4. **Destinatarios aprobados.** Un destinatario nuevo o un cambio de cuenta exige
   aprobación de una segunda persona o por un segundo canal, y una espera antes del
   primer pago.
5. **Idempotencia y conciliación:** una orden no puede pagarse dos veces (ver
   [api-contracts.md](api-contracts.md)) y cada día se cuadra lo ordenado con lo pagado.
6. **Interruptor de pausa** que detiene los pagos sin desplegar, probado. El uso de una
   clave falsa avisa de inmediato a quien puede accionarlo. No pausa solo: un atacante
   podría usarlo para frenar los pagos a voluntad.
7. **Archivo que se expande: apagado.** No vale el riesgo con el proveedor de un servicio
   crítico.

## Implementación

[`assets/bot-traps.mjs`](../assets/bot-traps.mjs) se copia al proyecto (Node 20+, sin
dependencias). `BOT_TRAPS_SECRET` (`openssl rand -hex 32`) es propio de las trampas y el
mismo en todas las réplicas; cambiarlo invalida las claves falsas ya entregadas.

La IP sale del header que fija la plataforma (`X-Real-IP` en
[Railway](https://docs.railway.com/networking/public-networking/specs-and-limits)), no
del primer valor de `X-Forwarded-For`, que el cliente puede inventar.

Next.js 16 (`proxy.ts`, corre en Node):

```ts
function setUpTraps() {
  if (process.env.BOT_TRAPS === "off") return null;
  try {
    return createBotTraps({ secret: process.env.BOT_TRAPS_SECRET, onHit: countTrapHit });
  } catch (error) {
    console.error("Trampas para bots desactivadas", error); // nunca botar el servidor por esto
    return null;
  }
}
const traps = setUpTraps();

export async function proxy(request: NextRequest) {
  const ip = request.headers.get("x-real-ip") ?? "unknown";
  const trapped = await traps?.respond(request, ip);
  return trapped ?? NextResponse.next(); // o la lógica que ya tenga el proxy
}
export const config = { matcher: ["/((?!_next/static|_next/image).*)"] };
```

Sin `BOT_TRAPS_SECRET`, o con uno corto, el servidor arranca sin trampas y lo deja en el
log: una capa adicional no puede impedir que el servicio funcione.

Trampa habitual: un `matcher` que excluye rutas con punto (`.*\\..*`) deja fuera
`/.env` y `/backup.zip`.

Express o NestJS: `app.use(nodeMiddleware(traps, (req) => req.headers["x-real-ip"] ?? req.ip))`
antes de los archivos estáticos y del parser de cuerpo. En otros stacks se traducen las
mismas reglas; detrás de un CDN, comprobar que no responda ni guarde estas rutas antes.

### Proceso aparte

Obligatorio si el servidor mueve dinero; opcional en el resto. El proxy o balanceador
envía **solo** las rutas de la lista a un servicio con límite propio de memoria y
conexiones, sin acceso a la BD, a la red interna ni a otra variable que
`BOT_TRAPS_SECRET`:

```js
const traps = createBotTraps({ secret: process.env.BOT_TRAPS_SECRET, onHit: countTrapHit });
const trap = nodeMiddleware(traps, (req) => req.headers["x-real-ip"] ?? req.socket.remoteAddress);
http.createServer((req, res) =>
  trap(req, res, () => res.writeHead(404).end())
).listen(process.env.PORT);
```

El servicio con el login usa el mismo secreto para reconocer las claves falsas. Si la
plataforma no permite enviar rutas a otro servicio, las trampas van en el servicio
público que no paga, o no se instalan.

### Alertas y rate limit

`onHit` recibe `{ trap, visitor, waited, ip }`. La `ip` es solo para bajar el rate limit en
memoria: no se registra. En el login y la autenticación por token:

```ts
const visitor = traps?.decoyVisitor(password);
if (visitor) alertDecoyUsed({ visitor }); // y seguir hasta el mismo error de siempre
```

## Verificación

Pruebas del proyecto, con `delayMs` corto:

1. `matchTrap()` devuelve `null` para **todas** las rutas reales (generadas desde el
   router o el sitemap), `/.well-known/…`, `/robots.txt` y `/sitemap.xml`.
2. `/.env` y `/.git/config` responden con la trampa y `noindex`; la portada no cambia.
3. Con miles de pedidos simultáneos a `/.env` se respeta el cupo, el resto recibe `404`
   de inmediato y la portada sigue respondiendo en su tiempo normal.
4. Una IP que pasa el rate limit en una ruta normal recibe `429` sin demora ni trampa.
5. Una clave del `.env` falso usada en el login produce el error normal y una alerta.
6. Sin `BOT_TRAPS_SECRET` y con `BOT_TRAPS=off` el servidor funciona normal, sin trampas.
7. Tras desplegar, `curl -i https://<dominio>/.env` devuelve claves falsas: comparar sus
   nombres y valores con los reales antes de darlo por bueno.
