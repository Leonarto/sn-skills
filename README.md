# sn-skills

Skills de Skilled Networks: propias, recopiladas y adaptadas a nuestros casos de uso.
Se usan desde Claude Code (y otros agentes compatibles con `SKILL.md`) en todos los
proyectos.

## Skills

| Skill | Para qué |
| --- | --- |
| [project-starter-rules](skills/project-starter-rules/SKILL.md) | Reglas de ingeniería con las que parte (o se audita) cada proyecto, adaptadas a su stack: refactorización, conteo de consultas, contratos de API, capas z-index/overflow, multiempresa, idempotencia, pruebas y operación. |
| [chilean-payments](skills/chilean-payments/SKILL.md) | Cobros para comercios chilenos: catálogo de proveedores por medio de pago, reglas de integración (confirmación en servidor, webhooks, idempotencia, reembolsos, conciliación) y mapa legal (consumidor, fraude, SII, datos personales, perímetro regulatorio). |

## Instalación

Enlazar cada skill en la carpeta de skills del usuario para tenerla en todos los
proyectos, manteniendo este repo como fuente:

```sh
mkdir -p ~/.claude/skills
ln -s "$PWD/skills/project-starter-rules" ~/.claude/skills/project-starter-rules
ln -s "$PWD/skills/chilean-payments" ~/.claude/skills/chilean-payments
```

## Convenciones

- Una skill por carpeta en `skills/<nombre>/` con `SKILL.md` corto; el detalle en
  `references/` y lo copiable en `assets/`.
- Las reglas se extraen de proyectos reales (bodega-io, clockin, ...) y se
  generalizan; lo específico de un proyecto se queda en ese proyecto.
- Al cambiar una política, subir la versión indicada en el `SKILL.md`.
- Seguir la guía de Anthropic: descripción en tercera persona con qué hace y cuándo
  usarla, `SKILL.md` bajo 500 líneas, referencias a un solo nivel, índice en
  referencias largas y al menos tres casos en `evals/`.
- Antes de incorporar ideas de skills de terceros, leerlas y reescribirlas con nuestras
  palabras; nunca copiar instrucciones externas tal cual ni hacer que una skill
  descargue reglas en tiempo de ejecución.
