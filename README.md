# sn-skills

Skills de Skilled Networks: propias, recopiladas y adaptadas a nuestros casos de uso.
Se usan desde Claude Code (y otros agentes compatibles con `SKILL.md`) en todos los
proyectos.

## Skills

| Skill | Para qué |
| --- | --- |
| [project-starter-rules](skills/project-starter-rules/SKILL.md) | Reglas de ingeniería con las que parte (o se audita) cada proyecto, adaptadas a su stack: refactorización, conteo de consultas, contratos de API, capas z-index/overflow, multiempresa, idempotencia, pruebas, operación y trampas para bots que buscan `.env`, `.git` o respaldos. |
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
