#!/usr/bin/env node
// Hook PreToolUse para la herramienta Skill: si la skill pedida tiene una versión para el
// modelo que la pide, carga esa en vez de la canónica. Ante cualquier duda no responde
// nada y Claude Code sigue con la canónica.
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

try {
  const { model, cwd, tool_input: input } = JSON.parse(readFileSync(0, 'utf8'))
  // "claude-opus-5-6[1m]" y "claude-opus-5-6-20261101" → "opus-5-6"
  const version = /^claude-([a-z]+-\d+(?:-\d{1,2})?)(?![\d])/.exec(model ?? '')?.[1]
  const skill = input?.skill
  if (version && /^[\w-]+$/.test(skill ?? '')) {
    const variant = `${skill}-${version}`
    const roots = [join(homedir(), '.claude/skills'), join(cwd ?? '.', '.claude/skills')]
    if (roots.some((root) => existsSync(join(root, variant, 'SKILL.md')))) {
      console.log(JSON.stringify({
        hookSpecificOutput: { hookEventName: 'PreToolUse', updatedInput: { ...input, skill: variant } },
      }))
    }
  }
} catch {}
