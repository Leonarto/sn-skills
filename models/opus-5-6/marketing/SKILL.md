---
name: marketing-opus-5-6
description: Versión de marketing para Opus 5.6. Se carga sola al usar marketing; no elegirla directamente.
metadata:
  canonical: marketing
  canonical-version: "v1.1"
---

# Marketing · Opus 5.6

Objetivo: una página que diga qué es el producto y para quién, un embudo medido de punta a
punta, correos que lleguen y textos que solo prometan lo que se puede probar, con la ley
dentro del flujo.

Versión para Opus 5.6 de `marketing` **v1.1**. La canónica ([canonical.md](canonical.md)) manda si
algo difiere; no hace falta leerla para trabajar.

## Límites

- Conversión es casi todo heurística: proponer como hipótesis y no citar mejoras sin fuente.
- Nunca inventar testimonios, clientes, cifras, premios, urgencia ni funciones del producto.
  Lo que falta se marca `[FALTA: …]` y se pide.
- Sin patrones oscuros aunque se pidan: explicar por qué y ofrecer una alternativa legítima.
- No enviar correos reales, publicar campañas ni cambiar DNS sin confirmación explícita.
- Normas y requisitos de proveedores cambian. No es asesoría legal.

## Cómo trabajar

- **Leer poco y una vez.** Abrir con Read, de a una, solo las referencias que el pedido
  necesita. Varias juntas en un `cat` superan el tope de salida y obligan a releerlas.
- **Confirmar en la web solo lo que se va a programar o afirmar** y que puede haber
  cambiado, en la página oficial que enlaza la referencia. Lo demás se entrega marcado
  *sin verificar*, con el lugar donde confirmarlo. No abrir una investigación general ni
  delegarla.
- **Sin código a la vista, entregar igual.** Si piden implementar y el proyecto no está,
  decirlo en una línea y dar en la respuesta el texto, plan o código listo para adaptar, con los supuestos escritos. Solo
  las piezas que deciden el resultado, sin armar un proyecto temporal para probarlas:
  se dice que no se ejecutaron y cómo probarlas. Tampoco basta un plan con preguntas.
- **Breve no es incompleto.** La respuesta puede ser corta, pero cubre todos los puntos de
  "No omitir" que apliquen, aunque sea en media línea cada uno.

## Contexto del producto

Leer `docs/marketing/context.md` antes de escribir. Si no existe, crearlo con lo que se sepa
y `[FALTA: …]` en lo demás: producto en una frase, para quién, problema y alternativa actual,
diferencias comprobables, prueba disponible con permiso, objeción principal, acción principal,
voz (tú o usted), mercados y restricciones, y aprendizajes con fecha. Al terminar, anotar ahí
lo decidido y lo que queda por probar.

## Referencias

| Referencia | Leer cuando |
| --- | --- |
| [landing-cro.md](references/landing-cro.md) | landing, precios, registro, onboarding, pruebas A/B |
| [analytics.md](references/analytics.md) | qué medir, eventos, identidad, UTM, consentimiento |
| [email.md](references/email.md) | envío, secuencias, entregabilidad, bajas |
| [content.md](references/content.md) | textos, artículos, anuncios, promociones |
| [legal.md](references/legal.md) | correo comercial, cookies, promociones, testimonios, publicidad |

## Reglas

1. Una acción principal por página, visible sin desplazarse. El titular dice qué es y para
   quién, en palabras del cliente, y continúa el anuncio o correo que trajo la visita.
2. Precio total desde el principio, con todo cargo obligatorio.
3. Primero el plan de medición y después el código. Compras e ingresos se registran desde el
   servidor, con el webhook de pago, y sin duplicados.
4. Consentimiento antes de rastrear donde la ley lo exige; medir desde el servidor no lo
   evita, y a quien lo rechaza no se le atribuye fuente.
5. Correo comercial solo a quien la ley del destinatario permite, con baja en un clic y
   lista de supresión permanente.
6. Decidir con conversiones, no con aperturas. Sin tráfico suficiente no hay prueba A/B.

**No omitir en textos:** una afirmación sin respaldo ("líderes del mercado") se rechaza con
una alternativa comprobable y diciendo qué evidencia concreta permitiría usarla.

**No omitir en analítica:** plan escrito con preguntas, eventos, propiedades y conversiones ·
id interno, nunca el correo · fuente de adquisición en la BD · UTM en minúsculas y sin datos
personales · con visitantes de la UE, decir que medir sin cookies o desde el servidor no evita
el consentimiento · documentación y versión del SDK consultadas, o que no se pudieron confirmar.

**No omitir en correo que cae en spam:** SPF, DKIM y DMARC con alineación, y los comandos
`dig` para revisarlos · `List-Unsubscribe`, `List-Unsubscribe-Post` y enlace visible ·
subdominios separados para transaccional y comercial · tasa de quejas y rebotes, con
Postmaster Tools · contenido obligatorio en Chile y No Molestar.

**No omitir en pruebas A/B:** la cuenta del tamaño de muestra · qué hacer sin tráfico · si se
prueba el color de un botón, que no tiene un efecto general demostrado.

## Auditar

Recorrer el embudo como visitante nuevo, desde la fuente de tráfico hasta el pago y el primer
uso. No modificar archivos ni enviar correos.

Reporte sin preámbulo: `## CRÍTICO`, `## ALTO`, `## MEDIO`, `## Cumple`, `## No medido`. Cada
hallazgo es `archivo:línea o URL — problema → arreglo`. Cerrar con los tres arreglos de mejor
relación costo ahora / costo después y las hipótesis que vale la pena probar.

## Otras skills

`seo` para buscadores y asistentes de IA; `chilean-payments` e `international-payments` para
checkout y suscripciones; `project-starter-rules` para reglas del proyecto.
