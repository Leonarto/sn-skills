#!/usr/bin/env node
// Falla si algún z-index no usa un token de capa (--z-*) o si un token se define fuera
// del archivo de tokens. Sin dependencias.
// Uso: node scripts/check-z-index.mjs [carpeta...=src] [archivo-de-tokens]
//   Las carpetas son raíces a revisar (varias en monorepos); el argumento que es archivo es el de tokens.
//   Sin él, se detecta el único CSS que define tokens --*z-*.
// Permitido: var(--z-*), var(--<prefijo>-z-*), var(--z-*, <n>), y 0–3 locales (componentes con isolation: isolate).
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const args = process.argv.slice(2);
const isFile = (arg) => fs.existsSync(arg) && fs.statSync(arg).isFile();
const roots = args.filter((arg) => !isFile(arg));
if (!roots.length) roots.push("src");
const cssFile = /\.(css|scss|sass|less)$/;
const tokenDefinition = /--(?:[a-z0-9]+-)?z-[a-z-]+\s*:/;
// Dependencias y salida de build: no son código del proyecto.
const ignored = /(^|[\\/])(node_modules|\.next|\.turbo|\.svelte-kit|\.nuxt|dist|build|coverage)([\\/]|$)/;
const local = /^(?:-?[0-3]|auto|inherit|initial|unset)$/;
// Acepta un prefijo de proyecto: --z-modal, --ws-z-modal.
const token = /^var\(--(?:[a-z0-9]+-)?z-[a-z-]+(?:,\s*-?\d+)?\)$/;
const rules = [
  // CSS / SCSS: z-index: <valor>;
  { ext: /\.(css|scss|sass|less)$/, re: /z-index\s*:\s*([^;}]+)/g },
  // HTML/Vue/Svelte/Astro: <style> y style="z-index: 5" (el valor termina en ; } comillas o <)
  { ext: /\.(html|vue|svelte|astro)$/, re: /z-index\s*:\s*([^;}"'<\n]+)/g },
  // JS/TS: zIndex: 50 | zIndex: "50"
  { ext: /\.(jsx?|tsx?|vue|svelte|astro)$/, re: /zIndex\s*:\s*([^,}\n]+)/g },
  // Tailwind: z-50, z-[999], -z-10 (se permiten z-0, z-auto y z-(--token), que v4 traduce a var(--token))
  { ext: /\.(jsx?|tsx?|vue|svelte|astro|html)$/, re: /(?<![\w-])-?z-(\[[^\]]+\]|\d+)(?![\w-])/g, tailwind: true },
  // Token definido fuera del archivo de tokens: --z-hack: 9999 | "--z-hack": 9999
  { ext: /\.(css|scss|sass|less|jsx?|tsx?|vue|svelte|astro|html)$/, re: /(--(?:[a-z0-9]+-)?z-[a-z-]+)["']?\s*:/g, definition: true },
];

const errors = [];
const files = roots.flatMap((root) => fs.readdirSync(root, { recursive: true }).map((name) => path.join(root, String(name))));
// Sin archivo de tokens explícito, se usa el único CSS que define tokens --*z-*.
let tokensFile = args.find(isFile);
if (!tokensFile) {
  const candidates = files.filter((file) => cssFile.test(file) && !ignored.test(file) && fs.statSync(file).isFile() && tokenDefinition.test(fs.readFileSync(file, "utf8")));
  if (candidates.length > 1) {
    process.stderr.write(`Varios archivos definen tokens de capa (${candidates.join(", ")}). Indica el de tokens: node check-z-index.mjs <carpeta...> <archivo-de-tokens>\n`);
    process.exit(1);
  }
  tokensFile = candidates[0] ?? "src/styles/z-layers.css";
}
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
