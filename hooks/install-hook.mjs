// Uso interno de install.sh: agrega el hook a settings.json sin tocar lo demás.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const [settingsPath, hookPath] = process.argv.slice(2)
const settings = existsSync(settingsPath) ? JSON.parse(readFileSync(settingsPath, 'utf8')) : {}
const command = `node "${hookPath}"`
const entries = ((settings.hooks ??= {}).PreToolUse ??= [])
if (entries.some((entry) => entry.hooks?.some((hook) => hook.command === command))) {
  console.log('ya estaba: hook que elige la versión por modelo')
} else {
  entries.push({ matcher: 'Skill', hooks: [{ type: 'command', command }] })
  writeFileSync(settingsPath, `${JSON.stringify(settings, null, 2)}\n`)
  console.log(`hook agregado en ${settingsPath}`)
}
