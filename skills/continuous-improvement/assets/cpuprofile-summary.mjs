#!/usr/bin/env node
// Resume perfiles .cpuprofile (Node --cpu-prof o Chrome DevTools) en texto.
// Uso: node cpuprofile-summary.mjs <archivo.cpuprofile> [...más] [--top=15]
// Propio = la función estaba ejecutándose. Total = ella o algo que llamó.
import { readFileSync } from "node:fs";
import { basename } from "node:path";

const args = process.argv.slice(2);
const topArg = args.find((a) => a.startsWith("--top="));
const top = topArg ? Number(topArg.slice(6)) : 15;
const files = args.filter((a) => !a.startsWith("--"));
if (files.length === 0 || !Number.isInteger(top) || top < 1) {
  console.error("Uso: node cpuprofile-summary.mjs <archivo.cpuprofile> [...más] [--top=15]");
  process.exit(2);
}

const label = ({ functionName, url, lineNumber }) => {
  const name = functionName || "(anónima)";
  if (!url) return name;
  const short = url.replace(/^file:\/\//, "").split("/").slice(-3).join("/");
  return `${name}  ${short}:${lineNumber + 1}`;
};

const add = (map, key, value) => map.set(key, (map.get(key) ?? 0) + value);

function summarize(file) {
  const { nodes, samples, timeDeltas } = JSON.parse(readFileSync(file, "utf8"));
  if (!nodes || !samples?.length || !timeDeltas) {
    throw new Error("no es un .cpuprofile con muestras");
  }
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const parent = new Map();
  for (const n of nodes) for (const child of n.children ?? []) parent.set(child, n.id);

  // timeDeltas[i] separa la muestra i-1 de la i: el intervalo se atribuye a la i-1.
  const selfByNode = new Map();
  for (let i = 0; i < samples.length - 1; i++) {
    add(selfByNode, samples[i], Math.max(0, timeDeltas[i + 1]));
  }

  const self = new Map();
  const total = new Map();
  let all = 0;
  let idle = 0;
  for (const [id, time] of selfByNode) {
    all += time;
    const fn = byId.get(id).callFrame;
    if (fn.functionName === "(idle)") {
      idle += time;
      continue;
    }
    add(self, label(fn), time);
    // Cada función cuenta una vez por pila, aunque sea recursiva.
    const seen = new Set();
    for (let n = id; n !== undefined; n = parent.get(n)) {
      const frame = byId.get(n).callFrame;
      if (frame.functionName !== "(root)") seen.add(label(frame));
    }
    for (const key of seen) add(total, key, time);
  }

  const busy = all - idle;
  const ms = (us) => `${(us / 1000).toFixed(1)} ms`;
  const pct = (part, whole) => `${(whole ? (part / whole) * 100 : 0).toFixed(1)}%`;
  const table = (title, map) => {
    console.log(`\n${title}`);
    for (const [key, time] of [...map].sort((a, b) => b[1] - a[1]).slice(0, top)) {
      console.log(`${pct(time, busy).padStart(7)} ${ms(time).padStart(12)}  ${key}`);
    }
  };

  console.log(`# ${basename(file)}`);
  console.log(`Duración ${ms(all)} · activo ${ms(busy)} (${pct(busy, all)}) · en espera ${ms(idle)} (${pct(idle, all)})`);
  if (all && idle / all > 0.5) {
    console.log("Más de la mitad es espera: buscar en BD, red o locks con trazas, no en la CPU.");
  }
  table("Tiempo propio (% del activo)", self);
  table("Tiempo total, con lo que llamó (% del activo)", total);
}

let failed = false;
for (const file of files) {
  try {
    summarize(file);
  } catch (error) {
    failed = true;
    console.error(`${file}: ${error.message}`);
  }
}
process.exitCode = failed ? 1 : 0;
