# ADR-0005 — IA de visión desacoplada, con cuotas y presupuesto

- Estado: **Propuesta**. Falta que el responsable del producto elija el modelo.
- Fecha: 2026-11-28
- Implementa: PRD §11

## Decisión

- El análisis de reportes depende del puerto `ReportAnalyzer` (dominio). El adaptador inicial usa la
  API de Claude mediante el SDK oficial `@anthropic-ai/sdk`. Cambiar de proveedor es cambiar de
  adaptador.
- El modelo se define con la variable de entorno `AI_MODEL`, nunca en el código.
- Salida estructurada (`output_config.format` con JSON Schema) para recibir siempre
  `{ category, subcategory, gravity, risk, exposure, confidence, observations, flags }`.
  La criticidad se **calcula en el dominio**, nunca la calcula la IA.
- La clave `ANTHROPIC_API_KEY` vive solo en las variables de entorno de `apps/api` en Vercel.

## Opciones de modelo (precios de lista por millón de tokens, noviembre 2026)

Estimación por análisis: una imagen reducida a 1024 px (~1.000–1.400 tokens), más instrucciones
(~800), más una respuesta corta (~300 tokens).

| Modelo | Entrada / salida | Costo estimado por análisis | 1.000 análisis |
|---|---|---|---|
| `claude-haiku-5-5` | US$0,10 / US$0,50 | ~US$0,0004 | ~US$0,40 |
| `claude-sonnet-5-5` | US$2 / US$10 | ~US$0,007 | ~US$7 |
| `claude-opus-5-5` | US$4 / US$20 | ~US$0,014 | ~US$14 |

Recomendación a validar: partir con el modelo más económico que pase el set de evaluación
(`skills/analisis-ia-reporte`, 30 fotos etiquetadas), y subir de modelo solo si no lo pasa.
**La decisión es del responsable del producto.**

## Controles de costo (obligatorios, ver `docs/COSTOS.md`)

- La imagen se reduce en el cliente y otra vez en el servidor antes de enviarse a la IA.
- Caché por hash SHA-256 de la imagen: la misma foto nunca se analiza dos veces.
- Cuota por usuario y presupuesto global diario. Si se agota, el reporte queda en
  `pending_manual_review` y lo clasifica un moderador: la app sigue funcionando.
- Prompt de sistema estable con prompt caching.
- Corte de emergencia: `AI_ENABLED=false` apaga la IA sin redesplegar código.
