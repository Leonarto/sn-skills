#!/bin/sh
# Deja las skills de este repo disponibles para Claude en todo el equipo. Se puede correr
# de nuevo cuando haya una skill nueva: no reemplaza nada que ya exista.
#
# Con --por-modelo instala además las versiones de models/ y el hook que las elige.
# Con --recordatorio instala además el hook que recuerda la revisión al terminar una feature.
set -eu

repo=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
claude="$HOME/.claude"
rule='Antes de empezar un trabajo, revisa si una skill de sn-skills calza y úsala.'
failed=0
by_model=0
reminder=0
for arg in "$@"; do
  case "$arg" in
    --por-modelo) by_model=1 ;;
    --recordatorio) reminder=1 ;;
    *) echo "uso: $0 [--por-modelo] [--recordatorio]" >&2; exit 2 ;;
  esac
done

link_skill() {
  dir=$1
  name=$2
  link="$claude/skills/$name"
  if [ "$link" -ef "$dir" ]; then
    echo "ya estaba: $name"
  elif [ -e "$link" ] || [ -L "$link" ]; then
    echo "sin enlazar: $name (ya existe otra cosa en $link)" >&2
    failed=1
  else
    ln -s "$dir" "$link"
    echo "enlazada: $name"
  fi
}

mkdir -p "$claude/skills"
for dir in "$repo"/skills/*/; do
  link_skill "${dir%/}" "$(basename "$dir")"
done

if [ "$by_model" = 1 ]; then
  for dir in "$repo"/models/*/*/; do
    dir=${dir%/}
    link_skill "$dir" "$(basename "$dir")-$(basename "$(dirname "$dir")")"
  done
  node "$repo/hooks/install-hook.mjs" "$claude/settings.json" "$repo/hooks/pick-model-skill.mjs" \
    PreToolUse Skill 'hook que elige la versión por modelo'
fi

if [ "$reminder" = 1 ]; then
  node "$repo/hooks/install-hook.mjs" "$claude/settings.json" "$repo/hooks/feature-review.mjs" \
    Stop '' 'recordatorio al terminar una feature'
fi

if ! grep -qsF "$rule" "$claude/CLAUDE.md"; then
  [ ! -s "$claude/CLAUDE.md" ] || echo >> "$claude/CLAUDE.md"
  printf '%s\n' "$rule" >> "$claude/CLAUDE.md"
  echo "regla agregada en $claude/CLAUDE.md"
fi
exit $failed
