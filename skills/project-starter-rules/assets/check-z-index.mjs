#!/usr/bin/env node
// Falla si algún z-index no usa un token de capa (--z-*) o si un token se define fuera
// del archivo de tokens. Sin dependencias.
// Uso: node scripts/check-z-index.mjs [carpeta...=src] [archivo-de-tokens=src/styles/z-layers.css]
//   Las carpetas son raíces a revisar (varias en monorepos); el argumento que es archivo es el de tokens.
// Permitido: var(--z-*), var(--<prefijo>-z-*), var(--z-*, <n>), y 0–3 locales (componentes con isolation: isolate).
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const args = process.argv.slice(2);
const isFile = (arg) => fs.existsSync(arg) && fs.statSync(arg).isFile();
const tokensFile = args.find(isFile) ?? "src/styles/z-layers.css";
const roots = args.filter((arg) => !isFile(arg));
if (!roots.length) roots.push("src");
// Dependencias y salida de build: no son código del proyecto.
const ignored = /(^|[\\/])(node_modules|\.next|\.turbo|\.svelte-kit|\.nuxt|dist|build|coverage)([\\/]|$)/;
const local = /^(?:-?[0-3]|auto|inherit|initial|unset)$/;
// Acepta un prefijo de proyecto: --z-modal, --ws-z-modal.
const token = /^var\(--(?:[a-z0-9]+-)?z-[a-z-]+(?:,\s*-?\d+)?\)$/;
const rules = [
  // CSS / SCSS: z-index: <valor>;
  { ext: /\.(css|scss|sass|less)$/, re: /z-index\s*:\s*([^;}]+)/g },
  // JS/TS: zIndex: 50 | zIndex: "50"
  { ext: /\.(jsx?|tsx?|vue|svelte)$/, re: /zIndex\s*:\s*([^,}\n]+)/g },
  // Tailwind: z-50, z-[999], -z-10 (z-0 y z-auto se permiten)
  { ext: /\.(jsx?|tsx?|vue|svelte|html)$/, re: /(?<![\w-])-?z-(\[[^\]]+\]|\d+)(?![\w-])/g, tailwind: true },
  // Token definido fuera del archivo de tokens: --z-hack: 9999 | "--z-hack": 9999
  { ext: /\.(css|scss|sass|less|jsx?|tsx?|vue|svelte|html)$/, re: /(--(?:[a-z0-9]+-)?z-[a-z-]+)["']?\s*:/g, definition: true },
];

const errors = [];
const files = roots.flatMap((root) => fs.readdirSync(root, { recursive: true }).map((name) => path.join(root, String(name))));
for (const file of files) {
  if (ignored.test(file) || !fs.statSync(file).isFile()) continue;
  // El archivo de tokens puede ser el CSS global: se revisan sus z-index, no sus definiciones.
  const isTokensFile = path.resolve(file) === path.resolve(tokensFile);
  const source = fs.readFileSync(file, "utf8");
  for (const { ext, re, tailwind, definition } of rules) {
    if (!ext.test(file) || (definition && isTokensFile)) continue;
    for (const match of source.matchAll(re)) {
      const line = source.slice(0, match.index).split("\n").length;
      if (definition) {
        errors.push(`${file}:${line}: el token ${match[1]} se define fuera de ${tokensFile}`);
        continue;
      }
      const value = match[1].trim().replace(/^["'`]|["'`]$/g, "").replace(/\s*!important$/, "");
      if (tailwind ? ["0"].includes(value) || /^\[var\(--(?:[a-z0-9]+-)?z-/.test(value) : local.test(value) || token.test(value)) continue;
      errors.push(`${file}:${line}: z-index "${match[0].trim()}" debe usar un token --z-* (ver ${tokensFile})`);
    }
  }
}

if (errors.length) {
  process.stderr.write(`${errors.join("\n")}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write("Capas verificadas: todos los z-index usan tokens\n");
}
