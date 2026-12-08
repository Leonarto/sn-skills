---
name: marketing
description: >
  Guía de marketing para quien construye el producto, con cuatro sub-áreas: landing
  pages y conversión (propuesta de valor, estructura, formularios, precios, pruebas
  A/B), analítica y eventos (plan de medición, nombres de eventos, identidad, UTM,
  consentimiento de cookies, GA4, PostHog), email (transaccional, ciclo de vida y
  boletines; entregabilidad con SPF, DKIM y DMARC, baja en un clic, supresión) y
  contenido y textos (redacción clara, afirmaciones comprobables, promociones). Incluye
  el marco legal: publicidad y correo comercial en Chile (Ley 19.496, No Molestar, datos
  personales), CAN-SPAM, GDPR, patrones oscuros y reseñas falsas. Usar al crear o
  revisar una landing, página de precios, registro u onboarding, al definir qué eventos
  medir o instalar analítica, al configurar correos o diagnosticar que caen en spam, al
  escribir textos de producto, correos o anuncios, al plantear una prueba A/B, o al
  auditar un embudo. Para buscadores y asistentes de IA usar seo.
---

# Marketing

El marketing que un desarrollador puede dejar bien desde el primer commit es
concreto: una página que dice qué es el producto y para quién, un embudo medido de
punta a punta, correos que llegan a la bandeja de entrada y textos que no prometen
lo que no se puede probar. Esta skill cubre eso, separa evidencia de folclore y pone
la ley dentro del flujo.

Versión: **v1.1** · Datos vistos el **2026-12-08**.

## Antes de usar cualquier dato de esta skill

- **Casi todo en conversión es heurística, no ley.** Las pocas cosas con evidencia
  sólida están marcadas; el resto se propone como hipótesis a probar. No citar
  porcentajes de mejora sin fuente.
- **Nunca inventar prueba social ni datos**: testimonios, logos de clientes,
  cifras, reseñas, premios, "usado por N empresas", urgencia o escasez. Lo que falta
  se marca `[FALTA: …]` y se le pide al usuario.
- **Sin patrones oscuros** aunque se pidan: casillas premarcadas, costos que
  aparecen al final, cuentas regresivas falsas, vergüenza al rechazar, cancelación
  escondida. Varios son ilegales (legal.md); todos dañan la confianza.
- **Normas y requisitos de proveedores cambian**: confirmar en la fuente oficial
  antes de implementar. No es asesoría legal.
- **Nunca enviar correos reales ni publicar campañas sin confirmación explícita.**
  Las pruebas van a direcciones propias o al modo de prueba del proveedor.

## Contexto del producto

Antes de escribir una página, un correo o un plan de eventos, leer (o crear con el
usuario) `docs/marketing/context.md` en el proyecto. Sin él, los textos salen
genéricos.

```
# Contexto de marketing
- Producto: qué es, en una frase, sin adjetivos
- Para quién: segmento y situación en que lo necesita
- Problema y alternativa actual: qué hace hoy la persona en vez de usarlo
- Por qué este: 2–3 diferencias comprobables
- Prueba disponible: clientes, cifras, testimonios reales (con permiso de uso)
- Objeción principal y respuesta
- Acción principal que se busca (registro, demo, compra) y la secundaria
- Voz: tú/usted, tono, palabras que se usan y que se evitan
- Mercados e idiomas; restricciones legales del rubro
- Aprendizajes: qué se probó y qué pasó (con fecha)
```

Preguntar solo lo que no se puede inferir del repo, del sitio o de este archivo.

## Sub-áreas

| Referencia | Leer cuando |
| --- | --- |
| [landing-cro.md](references/landing-cro.md) | landing, portada, página de precios, registro, onboarding, checkout, pruebas A/B |
| [analytics.md](references/analytics.md) | qué medir, eventos, identidad, UTM, herramientas, cookies y consentimiento |
| [email.md](references/email.md) | envío transaccional o comercial, secuencias, entregabilidad, bajas |
| [content.md](references/content.md) | textos de producto, artículos, anuncios, promociones |
| [legal.md](references/legal.md) | correo comercial, consentimiento, publicidad, promociones, reseñas, patrones oscuros, por jurisdicción |

Origen de las prácticas y auditoría de skills de terceros: `seo/references/sources.md`.

## Reglas núcleo

1. **Una página, una acción principal**, visible sin desplazarse y repetida al
   final. El titular dice qué es y para quién, en palabras del cliente.
2. **El mensaje continúa** el anuncio, correo o búsqueda que trajo la visita.
3. **Toda afirmación es comprobable** y toda prueba social es real y con permiso.
4. **El precio total se muestra desde el principio**, con todo cargo obligatorio.
5. **Primero el plan de medición, después el código**: cada evento responde una
   decisión. Nombres consistentes, sin datos personales en propiedades ni en UTM.
6. **Los ingresos y las conversiones se registran desde el servidor**, a partir del
   webhook de pago, no desde el navegador.
7. **Consentimiento antes de rastrear** donde la ley lo exige, y respeto de las
   señales de exclusión. Rastrear desde el servidor no evita el consentimiento.
8. **Correo: SPF, DKIM y DMARC alineados; subdominios separados** para
   transaccional y comercial; baja en un clic; rebotes y quejas a una lista de
   supresión que nunca se vuelve a contactar.
9. **El correo comercial se envía solo a quien corresponde según la ley del
   destinatario**, y cada envío permite darse de baja sin fricción.
10. **Las decisiones se toman con conversiones, no con aperturas** ni con métricas
    de vanidad.
11. **No hacer pruebas A/B sin tráfico suficiente**; tamaño de muestra definido
    antes de empezar y sin mirar resultados a mitad de camino.

## Modo implementar

```
- [ ] 1. Leer o crear docs/marketing/context.md
- [ ] 2. Identificar la sub-área y leer su referencia; si hay correo, cookies,
        promociones o testimonios, leer también legal.md
- [ ] 3. Preguntar solo lo no inferible (mercados, prueba social disponible, acción
        principal, herramienta ya contratada)
- [ ] 4. Implementar; marcar con [FALTA: …] lo que requiere datos reales
- [ ] 5. Verificar: página en móvil, evento recibido en la herramienta, correo de
        prueba con autenticación aprobada, enlaces de baja funcionando
- [ ] 6. Anotar en context.md lo decidido y lo que queda por probar
```

## Modo auditoría

Recorrer el embudo como un visitante nuevo, desde la fuente de tráfico hasta el
pago y el primer uso, y reportar por impacto con evidencia:

```
## CRÍTICO
envío de boletín desde el dominio raíz sin DMARC ni baja en un clic → Gmail y Outlook rechazan a remitentes masivos sin esto
src/components/Signup.tsx:40 — casilla de marketing premarcada (inválida como consentimiento en la UE; riesgo en Chile desde 2027)
## ALTO
/precios — el plan anual muestra el precio sin IVA y el cargo aparece en el checkout
evento purchase solo en el navegador: se pierde con bloqueadores y no cuadra con los pagos
## MEDIO
titular de la portada describe la tecnología, no el resultado para el cliente
## Cumple
✓ una acción principal por página · ✓ supresión de rebotes por webhook
## No medido
tasa de conversión por fuente (sin acceso a analítica)
```

Cerrar con los tres arreglos de mejor relación costo ahora / costo después, y las
hipótesis que vale la pena probar. No modificar archivos del proyecto auditado ni
enviar correos.

## Skills complementarias

- `seo`: que el sitio se encuentre en buscadores y asistentes de IA.
- `chilean-payments` e `international-payments`: checkout, suscripciones, pruebas
  gratis, cancelación y sus leyes.
- `frontend-design` (plugin de Anthropic): dirección visual de la página.
- `project-starter-rules`: rendimiento, datos personales y sistema de interfaz.

## Versiones

- **v1.1** (tras correr los evals): inactividad de lista definida sin aperturas;
  verificación de la ruta de retorno; deduplicación por evento y reintentos en
  eventos de servidor; no atribuir a quien rechaza el consentimiento; afirmaciones
  de rapidez y funciones supuestas requieren respaldo; color del botón.
- **v1.0** (2026-12-08): landing y conversión, analítica y eventos, email y
  entregabilidad, contenido y textos, marco legal (Chile, EE. UU., UE y Reino
  Unido).
