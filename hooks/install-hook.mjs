// Uso interno de install.sh: agrega un hook a settings.json sin tocar lo demás.
//   node install-hook.mjs <settings.json> <hook.mjs> <evento> <matcher o ''> <descripción>
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const [settingsPath, hookPath, event, matcher, description] = process.argv.slice(2)
const settings = existsSync(settingsPath) ? JSON.parse(readFileSync(settingsPath, 'utf8')) : {}
const command = `node "${hookPath}"`
const entries = ((settings.hooks ??= {})[event] ??= [])
if (entries.some((entry) => entry.hooks?.some((hook) => hook.command === command))) {
  console.log(`ya estaba: ${description}`)
} else {
  entries.push({ ...(matcher && { matcher }), hooks: [{ type: 'command', command, timeout: 20 }] })
  writeFileSync(settingsPath, `${JSON.stringify(settings, null, 2)}\n`)
  console.log(`agregado en ${settingsPath}: ${description}`)
}
