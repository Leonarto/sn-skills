#!/bin/sh
# Deja las skills de este repo disponibles para Claude en todo el equipo. Se puede correr
# de nuevo cuando haya una skill nueva: no reemplaza nada que ya exista.
set -eu

repo=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
claude="$HOME/.claude"
rule='Antes de empezar un trabajo, revisa si una skill de sn-skills calza y úsala.'
failed=0

mkdir -p "$claude/skills"
for dir in "$repo"/skills/*/; do
  dir=${dir%/}
  name=$(basename "$dir")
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
done

if ! grep -qsF "$rule" "$claude/CLAUDE.md"; then
  [ ! -s "$claude/CLAUDE.md" ] || echo >> "$claude/CLAUDE.md"
  printf '%s\n' "$rule" >> "$claude/CLAUDE.md"
  echo "regla agregada en $claude/CLAUDE.md"
fi
exit $failed
