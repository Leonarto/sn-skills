#!/usr/bin/env node
// Revisa que cada versión de models/ siga atada a su canónica: nombre, versión y enlaces.
import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const problems = []
let count = 0
for (const model of readdirSync(join(ROOT, 'models'))) {
  for (const skill of readdirSync(join(ROOT, 'models', model))) {
    count++
    const dir = join(ROOT, 'models', model, skill)
    const canonicalDir = join(ROOT, 'skills', skill)
    const fail = (text) => problems.push(`models/${model}/${skill}: ${text}`)
    const text = readFileSync(join(dir, 'SKILL.md'), 'utf8')
    if (!existsSync(join(canonicalDir, 'SKILL.md'))) {
      fail('no existe la canónica')
      continue
    }
    if (!text.includes(`\nname: ${skill}-${model}\n`)) fail(`el nombre debe ser ${skill}-${model}`)
    const current = /^Versión[^\n]*?\*\*(v[\d.]+)\*\*/m.exec(readFileSync(join(canonicalDir, 'SKILL.md'), 'utf8'))?.[1]
    const based = /canonical-version: "(v[\d.]+)"/.exec(text)?.[1]
    if (!current || current !== based) fail(`basada en ${based}, la canónica va en ${current}: revisar el cambio, correr los evals y subir canonical-version`)
    // Datos en un solo lugar: lo que no es SKILL.md son enlaces a la canónica.
    for (const [link, target] of [['canonical.md', 'SKILL.md'], ['references', 'references'], ['assets', 'assets']]) {
      if (!existsSync(join(canonicalDir, target))) continue
      if (!existsSync(join(dir, link)) || realpathSync(join(dir, link)) !== realpathSync(join(canonicalDir, target))) fail(`${link} debe enlazar a skills/${skill}/${target}`)
    }
    for (const [, path] of text.matchAll(/\]\(([^)#]+)\)/g)) if (!existsSync(join(dir, path))) fail(`enlace roto: ${path}`)
  }
}
console.log(problems.length ? problems.join('\n') : `${count} versiones por modelo al día con su canónica`)
process.exit(problems.length ? 1 : 0)
