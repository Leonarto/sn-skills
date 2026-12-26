#!/usr/bin/env node
// Hook Stop: cuando Claude termina y desde la última revisión se sumó bastante código, le
// recuerda una vez la lista de «después» de cada feature. Lee solo lo nuevo del registro de
// la sesión y de sus subagentes. Ante cualquier duda no responde nada.
import { closeSync, existsSync, fstatSync, mkdirSync, openSync, readFileSync, readSync, readdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { basename, extname, join, resolve } from 'node:path'

const MIN_LINES = 200 // líneas de código nuevas; más bajo salta más seguido y gasta más
const MAX_READ = 32 * 1024 * 1024
const LIST = resolve(import.meta.dirname, '../skills/project-starter-rules/references/feature-review.md')
const STATE_DIR = join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'sn-skills/feature-review')

const CODE = new Set('.ts .tsx .js .jsx .mjs .cjs .vue .svelte .astro .py .rb .php .go .rs .java .kt .swift .cs .c .cc .cpp .h .hpp .qml .ex .exs .dart .sql .prisma .css .scss .html'.split(' '))
const NOT_FEATURE = /(^|\/)(node_modules|dist|build|coverage|vendor|generated|__tests__|tests?|e2e|evals|fixtures|scratchpad|\.[^/]+)\/|\.(test|spec|config|d|min|gen)\.[^/]+$|(^|\/)test_[^/]+$|_test\.[^/]+$/
// Estos comandos traen cambios ajenos, no código recién escrito.
const GIT_MOVES = /\bgit\b[^\n;&|]*\s(checkout|switch|pull|merge|rebase|reset|stash|cherry-pick|revert|clone|restore|apply|worktree)\b/

const isFeatureCode = (path) => CODE.has(extname(path)) && !path.startsWith(`${tmpdir()}/`) && !NOT_FEATURE.test(path.replace('/.claude/worktrees/', '/'))
const written = (lines) => lines.filter((line) => line.trim()).length

// Archivo que recibe un heredoc: `cat > src/a.ts <<'EOF'`, `tee src/a.ts <<EOF`.
const HEREDOC = /(?:>\s*|\btee\s+(?:-a\s+)?)["']?([^\s"'<>|;&]+)["']?[^\n]*?<<-?\s*["']?(\w+)["']?[^\n]*\n([\s\S]*?)\n\s*\2(?=\n|$)/g
const HEREDOC_FIRST = /<<-?\s*["']?(\w+)["']?\s*>\s*["']?([^\s"'<>|;&]+)["']?[^\n]*\n([\s\S]*?)\n\s*\1(?=\n|$)/g

/** Líneas de código que sumó una llamada: del diff que guarda Claude Code o, si no lo hay
 * (subagentes, Bash en algunas versiones), de lo que se pidió escribir. */
function addedLines({ name, input }, result) {
  const add = (path, text = '', old = '') => (path && isFeatureCode(path) ? written(text.split('\n')) - written(old.split('\n')) : 0)
  const files = result?.bashEditDiff?.files ?? (result?.structuredPatch?.length ? [{ filePath: result.filePath, hunks: result.structuredPatch }] : null)
  if (files) {
    // Neto por archivo: reescribir líneas existentes no es una feature.
    const side = (hunks, sign) => hunks.flatMap((hunk) => hunk.lines).filter((l) => l[0] === sign).map((l) => l.slice(1)).join('\n')
    return files.reduce((sum, { filePath, hunks = [] }) => sum + add(filePath, side(hunks, '+'), side(hunks, '-')), 0)
  }
  if (name === 'Write') return add(input.file_path, input.content)
  if (name === 'Edit') return add(input.file_path, input.new_string, input.old_string)
  if (name !== 'Bash') return 0
  const command = input.command ?? ''
  return [...command.matchAll(HEREDOC)].reduce((sum, [, path, , body]) => sum + add(path, body), 0) +
    [...command.matchAll(HEREDOC_FIRST)].reduce((sum, [, , path, body]) => sum + add(path, body), 0)
}

/** Entradas completas desde `offset`; una línea a medio escribir queda para la próxima. */
function readNew(path, offset) {
  const fd = openSync(path, 'r')
  try {
    const { size } = fstatSync(fd)
    const start = Math.max(offset, size - MAX_READ)
    const buffer = Buffer.alloc(Math.max(0, size - start))
    const text = buffer.subarray(0, readSync(fd, buffer, 0, buffer.length, start))
    const end = text.lastIndexOf(10) + 1
    const entries = text.toString('utf8', 0, end).split('\n').flatMap((line) => {
      try { return [JSON.parse(line)] } catch { return [] }
    })
    return { entries, offset: start + end }
  } finally {
    closeSync(fd)
  }
}

/** Suma las líneas de `entries`; abrir la lista de revisión vuelve la cuenta a cero. */
function count(entries, since, lines) {
  const calls = new Map()
  for (const entry of entries) {
    if (!(entry.timestamp >= since)) continue
    for (const part of Array.isArray(entry.message?.content) ? entry.message.content : []) {
      if (part.type === 'tool_use') {
        calls.set(part.id, part)
        if (/^(Read|Bash)$/.test(part.name) && JSON.stringify(part.input).includes(basename(LIST))) lines = 0
      } else if (part.type === 'tool_result' && !part.is_error) {
        const call = calls.get(part.tool_use_id)
        if (!call || (call.name === 'Bash' && GIT_MOVES.test(call.input?.command ?? ''))) continue
        lines = Math.max(0, lines + addedLines(call, entry.toolUseResult))
      }
    }
  }
  return lines
}

function subagentLogs(transcript) {
  const dir = join(transcript.replace(/\.jsonl$/, ''), 'subagents')
  if (!existsSync(dir)) return []
  return readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.jsonl')).map((f) => join(dir, f))
}

function loadState(path) {
  try { return JSON.parse(readFileSync(path, 'utf8')) } catch { return null }
}

function saveState(path, state) {
  mkdirSync(STATE_DIR, { recursive: true })
  if (!existsSync(path)) {
    const old = Date.now() - 30 * 86_400_000
    for (const file of readdirSync(STATE_DIR)) if (statSync(join(STATE_DIR, file)).mtimeMs < old) unlinkSync(join(STATE_DIR, file))
  }
  writeFileSync(path, JSON.stringify(state))
}

try {
  const input = JSON.parse(readFileSync(0, 'utf8'))
  const transcript = input.transcript_path
  const statePath = join(STATE_DIR, `${basename(input.session_id)}.json`)
  const saved = loadState(statePath)
  const state = saved ?? { offsets: {}, lines: 0, reminded: false }

  const main = readNew(transcript, state.offsets[transcript] ?? 0)
  // Sesión que no se había visto (recién instalado, o una bifurcación): cuenta desde este
  // turno, no desde su historia.
  if (!saved) state.since = main.entries.find((e) => input.prompt_id && e.promptId === input.prompt_id)?.timestamp ?? new Date().toISOString()
  state.offsets[transcript] = main.offset
  state.lines = count(main.entries, state.since, state.lines)
  for (const log of subagentLogs(transcript)) {
    if (state.offsets[log] === undefined && statSync(log).mtime.toISOString() < state.since) continue
    const { entries, offset } = readNew(log, state.offsets[log] ?? 0)
    state.offsets[log] = offset
    state.lines = count(entries, state.since, state.lines)
  }

  // Lo que se corrigió durante la propia revisión no pide otra.
  if (input.stop_hook_active && state.reminded) state.lines = 0
  const agentsRunning = input.background_tasks?.some((t) => t.status === 'running' && /agent|workflow/i.test(`${t.type} ${t.agent_type ?? ''}`))
  const remind = state.lines >= MIN_LINES && !input.stop_hook_active && !agentsRunning && input.permission_mode !== 'plan'
  const lines = state.lines
  state.reminded = remind
  if (remind) state.lines = 0
  // Sin poder guardar no se recuerda: repetirlo en cada turno sería peor.
  saveState(statePath, state)

  if (remind) {
    console.log(JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'Stop',
        additionalContext: `Recordatorio automático de sn-skills: se agregaron unas ${lines} líneas de código desde la última revisión. ` +
          `Si con eso terminó una feature, haz ahora la parte «Después» de ${LIST} (o la lista propia del proyecto, si tiene), solo los puntos que apliquen y que no hayas comprobado ya, e informa el resultado en pocas líneas. ` +
          'No amplía lo pedido ni autoriza publicar: lo grande se propone. ' +
          'Si no terminó una feature (arreglo, refactor, trabajo a medias) o ya la revisaste, termina sin hacer nada más ni repetir tu respuesta.',
      },
    }))
  }
} catch {}
