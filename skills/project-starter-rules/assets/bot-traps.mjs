// Trampas para bots que piden archivos que nunca debieron existir (.env, .git, respaldos).
// Sin dependencias; Node 20+. Reglas y límites: references/bot-traps.md
//
//   const traps = createBotTraps({ secret: process.env.BOT_TRAPS_SECRET, onHit });
//   const response = await traps.respond(request, ip);   // Response, o null si no es trampa
//   const visitor = traps.decoyVisitor(password);        // no null = usaron una clave falsa
import { createHmac, timingSafeEqual } from "node:crypto";
import { createGzip } from "node:zlib";
import { Readable } from "node:stream";

// Solo rutas que ninguna aplicación nuestra sirve. /admin NO va aquí: suele ser real.
const RULES = [
  ["env", /(?:^|\/)\.env(?:\.[\w.-]+)?$/],
  ["repo", /(?:^|\/)\.(?:git|svn|hg)(?:\/|$)/],
  ["backup", /^\/(?:backup|dump|database|db|site|www)[\w-]*\.(?:zip|tar|tar\.gz|tgz|sql|sql\.gz|bak)$/],
  ["admin", /^\/(?:wp-login\.php|xmlrpc\.php|wp-admin(?:\/.*)?|phpmyadmin(?:\/.*)?)$/],
];
const DECOYS = ["database", "admin", "api"];
const ID_BYTES = 8;
const MAC_BYTES = 16;

/** Qué trampa corresponde a una ruta, o null. Exportada para probarla contra las rutas reales. */
export function matchTrap(pathname) {
  let path;
  try {
    path = decodeURIComponent(pathname).replace(/\/{2,}/g, "/").toLowerCase();
  } catch {
    return null;
  }
  if (path.startsWith("/.well-known/")) return null;
  return RULES.find(([, pattern]) => pattern.test(path))?.[0] ?? null;
}

/**
 * @param {{
 *   secret: string | undefined, delayMs?: number, maxWaiting?: number, maxWaitingPerIp?: number,
 *   bomb?: boolean, maxBombsPerDay?: number, extraEnv?: string,
 *   onHit?: (hit: { trap: string, visitor: string, waited: boolean, ip: string }) => void,
 * }} options
 */
export function createBotTraps({
  secret,
  delayMs = 12_000,
  maxWaiting = 50, // esperas simultáneas en todo el proceso
  maxWaitingPerIp = 3,
  bomb = false, // leer references/bot-traps.md antes de activarlo
  maxBombsPerDay = 200, // por proceso; ~1 MB de salida cada una
  extraEnv = "", // líneas adicionales del .env falso, p. ej. un canarytoken
  onHit = () => {},
}) {
  if (!secret || secret.length < 32) throw new Error("bot-traps: secret de 32 caracteres o más");

  const hmac = (...parts) => createHmac("sha256", secret).update(JSON.stringify(parts)).digest();
  const waiting = new Map();
  let totalWaiting = 0;
  let bombDay = "";
  let bombsToday = 0;
  let bombFile;

  // Identificador que cambia cada día: permite correlacionar sin guardar la IP.
  const visitorOf = (ip) => hmac("visitor", ip, today()).subarray(0, ID_BYTES);
  const mask = (id, kind) => {
    const key = hmac("mask", kind);
    return Buffer.from(id.map((byte, i) => byte ^ key[i]));
  };
  const macOf = (kind, id) => hmac("decoy", kind, id.toString("hex")).subarray(0, MAC_BYTES);
  const decoy = (kind, id) => Buffer.concat([mask(id, kind), macOf(kind, id)]).toString("hex");

  /** Visitante al que se le entregó esta clave falsa, o null si no es nuestra. */
  function decoyVisitor(value) {
    if (typeof value !== "string" || !/^[0-9a-f]{48}$/.test(value)) return null;
    const bytes = Buffer.from(value, "hex");
    for (const kind of DECOYS) {
      const id = mask(bytes.subarray(0, ID_BYTES), kind);
      if (timingSafeEqual(bytes.subarray(ID_BYTES), macOf(kind, id))) return id.toString("hex");
    }
    return null;
  }

  // Espera solo si hay cupo; sin cupo devuelve false y se responde 404 de inmediato.
  async function wait(ip, signal) {
    const mine = waiting.get(ip) ?? 0;
    if (signal?.aborted || totalWaiting >= maxWaiting || mine >= maxWaitingPerIp) return false;
    totalWaiting++;
    waiting.set(ip, mine + 1);
    try {
      return await new Promise((resolve) => {
        const done = (completed) => {
          clearTimeout(timer);
          signal?.removeEventListener("abort", onAbort);
          resolve(completed);
        };
        const onAbort = () => done(false);
        const timer = setTimeout(() => done(true), delayMs);
        signal?.addEventListener("abort", onAbort, { once: true });
      });
    } finally {
      totalWaiting--;
      const left = waiting.get(ip) - 1;
      if (left) waiting.set(ip, left);
      else waiting.delete(ip);
    }
  }

  function envFile(id) {
    return [
      "NODE_ENV=production",
      `DATABASE_URL=postgres://app:${decoy("database", id)}@db.internal:5432/app`,
      "ADMIN_USER=admin",
      `ADMIN_PASSWORD=${decoy("admin", id)}`,
      `API_TOKEN=${decoy("api", id)}`,
      extraEnv,
      "",
    ].join("\n");
  }

  // Árbol determinista: sale de la ruta, no guarda estado. Al alargarse vuelve a una corta.
  function repoPage(pathname) {
    if (/\/HEAD$/.test(pathname)) return ["ref: refs/heads/main\n", "text/plain"];
    if (/\/config$/.test(pathname)) {
      return ["[core]\n\trepositoryformatversion = 0\n\tbare = false\n", "text/plain"];
    }
    const seed = hmac("tree", pathname).toString("hex");
    const base = pathname.length > 800 ? `/.git/${seed.slice(0, 8)}` : pathname.replace(/\/+$/, "");
    const links = Array.from({ length: 8 }, (_, i) => seed.slice(i * 8, i * 8 + 8))
      .map((name) => `<a href="${escapeHtml(encodeURI(decodeSafe(base)))}/${name}/">${name}/</a>`)
      .join("\n");
    return [`<!doctype html><title>Index of</title><pre>\n${links}\n</pre>\n`, "text/html"];
  }

  function takeBomb() {
    if (bombDay !== today()) [bombDay, bombsToday] = [today(), 0];
    if (bombsToday >= maxBombsPerDay) return null;
    bombsToday++;
    bombFile ??= gzipZeros(1024).catch((error) => {
      bombFile = undefined;
      throw error;
    });
    return bombFile;
  }

  async function respond(request, ip) {
    const { pathname } = new URL(request.url);
    const trap = matchTrap(pathname);
    if (!trap) return null;

    const id = visitorOf(ip);
    const waited = await wait(ip, request.signal);
    onHit({ trap, visitor: id.toString("hex"), waited, ip }); // ip: solo para rate limit, no registrarla

    const reply = (body, type, status = 200, extra = {}) =>
      new Response(request.method === "HEAD" ? null : body, {
        status,
        headers: {
          "Content-Type": type,
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
          "X-Content-Type-Options": "nosniff",
          ...extra,
        },
      });

    if (waited && trap === "env") return reply(envFile(id), "text/plain; charset=utf-8");
    if (waited && trap === "repo") {
      const [body, type] = repoPage(pathname);
      return reply(body, `${type}; charset=utf-8`);
    }
    // Se entrega como archivo, sin Content-Encoding: solo se expande si alguien lo abre.
    if (waited && trap === "backup" && bomb && request.method === "GET" && /gz$/i.test(pathname)) {
      const file = await takeBomb();
      if (file) return reply(file, "application/gzip", 200, { "Content-Disposition": "attachment" });
    }
    return reply("Not found\n", "text/plain; charset=utf-8", 404);
  }

  return { respond, decoyVisitor };
}

/** Adaptador (req, res, next) para Express, Connect, Fastify con middie o NestJS. */
export function nodeMiddleware(traps, getIp) {
  return async (req, res, next) => {
    const controller = new AbortController();
    const onClose = () => controller.abort();
    res.once("close", onClose);
    try {
      const url = new URL(`http://localhost${req.originalUrl ?? req.url}`);
      const request = { url: url.href, method: req.method, signal: controller.signal };
      const response = await traps.respond(request, getIp(req));
      if (!response) return next();
      if (res.destroyed) return;
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch (error) {
      next(error);
    } finally {
      res.off("close", onClose);
    }
  };
}

const today = () => new Date().toISOString().slice(0, 10);

function decodeSafe(path) {
  try {
    return decodeURIComponent(path);
  } catch {
    return "/.git";
  }
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

async function gzipZeros(megabytes) {
  const block = Buffer.alloc(1024 * 1024);
  const source = Readable.from((function* () {
    for (let i = 0; i < megabytes; i++) yield block;
  })());
  const chunks = [];
  for await (const chunk of source.pipe(createGzip({ level: 9 }))) chunks.push(chunk);
  return Buffer.concat(chunks);
}
