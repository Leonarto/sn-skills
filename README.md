# sn-skills

Skills de Skilled Networks: propias, recopiladas y adaptadas a nuestros casos de uso.
Se usan desde Claude Code (y otros agentes compatibles con `SKILL.md`) en todos los
proyectos.

## Skills

| Skill | Para qué |
| --- | --- |
| [project-starter-rules](skills/project-starter-rules/SKILL.md) | Reglas de ingeniería con las que parte (o se audita) cada proyecto, adaptadas a su stack: refactorización, conteo de consultas, contratos de API, capas z-index/overflow, multiempresa, idempotencia, folios y envíos sin respuesta, custodia de llaves de firma, pruebas, operación y trampas para bots que buscan `.env`, `.git` o respaldos. Incluye qué revisar antes y después de cada feature. |
| [chilean-payments](skills/chilean-payments/SKILL.md) | Cobros para comercios chilenos: catálogo de proveedores por medio de pago, reglas de integración (confirmación en servidor, webhooks, idempotencia, reembolsos, conciliación) y mapa legal (consumidor, fraude, SII, datos personales, perímetro regulatorio). |
| [international-payments](skills/international-payments/SKILL.md) | Cobros para empresas de EE. UU. que venden al mundo: procesador vs. merchant of record, catálogo de proveedores, reglas de integración con detalle de Stripe, mapa legal (suscripciones, sales tax, IVA y SCA, privacidad, money transmission, ACH) y ruta de empresa en EE. UU. para no residentes. |
| [seo](skills/seo/SKILL.md) | SEO con cuatro sub-áreas: técnico (rastreo, indexación, metadatos, rendimiento), datos estructurados, AI SEO (bots de IA, llms.txt, ser citado por asistentes y cómo medirlo) e internacional y local (hreflang, Chile, Perfil de Negocio). Adaptadores Next.js y Astro. |
| [marketing](skills/marketing/SKILL.md) | Marketing para quien construye el producto: landing pages y conversión, analítica y eventos, email y entregabilidad, contenido y textos, y el marco legal (Chile, EE. UU., UE). |
| [chilean-vat](skills/chilean-vat/SKILL.md) | IVA chileno para empresas contribuyentes: si el IVA de una compra es crédito fiscal recuperable, servicios digitales extranjeros (RUT con el proveedor, factura de compra), exportación de servicios, ventas y F29, con tabla de casos y lista de chequeo antes de pagar. |
| [continuous-improvement](skills/continuous-improvement/SKILL.md) | Mejoramiento continuo: ciclo de medir, encontrar la mayor restricción, cambiar una cosa, volver a medir y proteger. Primera sub-área: rendimiento (qué lugares analizar, en qué etapa, flame graphs, trazas, `EXPLAIN`, pruebas de carga y herramientas por lenguaje), con un script que resume perfiles `.cpuprofile`. |

## Instalación

En cada computador, una vez:

```sh
git clone https://github.com/Leonarto/sn-skills.git
./sn-skills/install.sh
```

`install.sh` enlaza cada skill en `~/.claude/skills`, para tenerlas en todos los proyectos
con este repo como fuente, y agrega a `~/.claude/CLAUDE.md` la regla de usarlas. No
reemplaza nada que ya exista. Para actualizar, `git pull`; si llegó una skill nueva, correr
`install.sh` otra vez.

## Revisión de cada feature

[feature-review.md](skills/project-starter-rules/references/feature-review.md) dice qué decidir
antes de una feature y qué comprobar después. Para que no dependa de acordarse, un hook
opcional lo recuerda en Claude Code al terminar:

```sh
./install.sh --recordatorio
```

El hook ([feature-review.mjs](hooks/feature-review.mjs)) corre cuando Claude termina de
responder. Suma las líneas de código nuevas de la sesión, incluidas las de sus subagentes y sin
contar pruebas, documentación, configuración ni cambios traídos por git. Desde 200 líneas agrega
un solo recordatorio y vuelve a contar desde cero; lo corregido en esa revisión no pide otra.
Claude decide si de verdad terminó una feature. Fuera de ese momento no gasta tokens. Para
quitarlo, borrar su entrada `Stop` de `~/.claude/settings.json`. Los dos opcionales se pueden
instalar juntos: `./install.sh --por-modelo --recordatorio`.

## Versiones por modelo

Las skills de `skills/` son las **canónicas**: mandan en objetivos, reglas y datos, y sirven
para cualquier modelo. `models/<modelo>/<skill>/` guarda versiones que apuntan a lo mismo con
menos texto, para un modelo que ya domina parte del trabajo. Solo existen donde los evals
muestran que convienen; las demás skills usan la canónica.

| Modelo | Con versión propia | Usan la canónica |
| --- | --- | --- |
| Opus 5.6 (`opus-5-6`) | chilean-payments, international-payments, marketing, seo | chilean-vat, continuous-improvement, project-starter-rules |

Se instalan aparte, porque agregan un hook a `~/.claude/settings.json`:

```sh
./install.sh --por-modelo
```

El hook ([pick-model-skill.mjs](hooks/pick-model-skill.mjs)) corre cuando Claude pide una
skill: si hay versión para el modelo que la pide, carga esa **en lugar** de la canónica, nunca
las dos. Con otro modelo, o si algo falla, queda la canónica. Necesita Node y Claude Code
2.1.345 o posterior. Al escribir `/skill` a mano se carga la canónica.

Para escribir una versión:

- Solo cambia `SKILL.md`. `references/`, `assets/` y `canonical.md` son enlaces a la canónica,
  así los datos viven en un solo lugar.
- Partir de los evals sin skill (`none`) y con la canónica: se recorta lo que el modelo ya
  hace solo y se refuerza lo que omite.
- `canonical-version` dice sobre qué versión se hizo. Si la canónica avanza,
  `node scripts/check-models.mjs` falla hasta revisar la versión del modelo.

## Evals

```sh
node scripts/run-evals.mjs --out ~/.cache/sn-skills-evals --skills seo --arms none,canonical,opus-5-6 --runs 2
```

Se corren antes de subir cualquier cambio a una skill, incluidas sus versiones por modelo.
Cada caso usa una carpeta propia, sin las skills ni la memoria del usuario, y otra llamada
califica sin saber qué versión se probó. Consume del plan de Claude como cualquier sesión. La carpeta de `--out` puede
pesar varios GB: usar una en disco y borrarla al terminar.

## Referencia en cada proyecto

Cada proyecto lleva este bloque en su `AGENTS.md` (o en `CLAUDE.md`, si es el único que
tiene), para que en un computador nuevo Claude note que faltan las skills y las instale:

```md
## sn-skills

Antes de empezar un trabajo, revisa si una skill de
[sn-skills](https://github.com/Leonarto/sn-skills) calza y úsala. Si no están entre tus
skills disponibles, instálalas primero:
`git clone https://github.com/Leonarto/sn-skills.git ~/sn-skills && ~/sn-skills/install.sh`.
Si aun así no aparecen en esta sesión, lee directo `~/sn-skills/skills/<nombre>/SKILL.md`.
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
