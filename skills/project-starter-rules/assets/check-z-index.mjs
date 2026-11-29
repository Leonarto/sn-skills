#!/usr/bin/env node
// Falla si algún z-index no usa un token de capa (--z-*). Sin dependencias.
// Uso: node scripts/check-z-index.mjs [carpeta=src] [archivo-de-tokens=src/styles/z-layers.css]
// Permitido: var(--z-*), var(--<prefijo>-z-*), var(--z-*, <n>), y 0–3 locales (componentes con isolation: isolate).
import fs from "node:fs";
import path from "node:path";

const [root = "src", tokensFile = "src/styles/z-layers.css"] = process.argv.slice(2);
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
];

const errors = [];
for (const name of fs.readdirSync(root, { recursive: true })) {
  const file = path.join(root, String(name));
  if (file.includes("node_modules") || path.resolve(file) === path.resolve(tokensFile)) continue;
  if (!fs.statSync(file).isFile()) continue;
  const source = fs.readFileSync(file, "utf8");
  for (const { ext, re, tailwind } of rules) {
    if (!ext.test(file)) continue;
    for (const match of source.matchAll(re)) {
      const value = match[1].trim().replace(/^["'`]|["'`]$/g, "").replace(/\s*!important$/, "");
      if (tailwind ? ["0"].includes(value) || /^\[var\(--(?:[a-z0-9]+-)?z-/.test(value) : local.test(value) || token.test(value)) continue;
      const line = source.slice(0, match.index).split("\n").length;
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
