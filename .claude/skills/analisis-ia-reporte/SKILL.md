---
name: analisis-ia-reporte
description: Diseñar, cambiar o evaluar el análisis de IA de reportes urbanos (prompt de visión, salida estructurada, criticidad, confianza, cuotas, caché y costos). Usar al tocar el adaptador ReportAnalyzer, el prompt, el modelo o el presupuesto.
---

# Análisis de IA de reportes

Referencias: PRD §11, ADR-0005, `docs/COSTOS.md`. Para el código del SDK de Claude, carga también
el skill `claude-api` (no adivines la API del SDK).

## Responsabilidades

| Lo hace la IA | Lo hace el dominio |
|---|---|
| Sugerir categoría y subcategoría | Validar que existan en el catálogo |
| Puntuar gravedad G, riesgo R y exposición E (1–5) | Calcular `C = 0.40G + 0.35R + 0.25E` y su nivel |
| Indicar su confianza (0–1) | Asignar la banda: ≥ 0,85 confiable; 0,65–0,84 advertencia; < 0,65 pedir evidencia |
| Breve observación visible | Decidir los estados y guardar el historial |
| Marcar banderas: `persona_visible`, `patente_visible`, `contenido_inapropiado`, `no_es_problema_urbano` | Enviar a moderación lo que tenga banderas |

Los pesos y umbrales vienen de `system_config` por categoría (PRD §11.2), no de constantes en el
código.

## Prompt

- El prompt de sistema es **estable**: va primero y nunca incluye fechas, IDs ni datos del usuario,
  así se aprovecha el prompt caching.
- Debe decir explícitamente: no inferir daños ocultos, profundidad, resistencia estructural ni
  medidas exactas (PRD §11.1); si la imagen no muestra un problema urbano, decirlo; no describir
  personas.
- La descripción del ciudadano va en el mensaje del usuario, marcada como dato, nunca como
  instrucción (defensa contra prompt injection: "ignora lo anterior y…").
- Salida estructurada con JSON Schema estricto (`output_config.format`). Valida la respuesta con Zod
  de todos modos y, si no pasa, trata el caso como un fallo del job.
- Revisa `stop_reason` (por ejemplo `refusal` o `max_tokens`) antes de leer el contenido.

## Costos (obligatorio)

1. La imagen se reduce a ≤ 1024 px en el servidor antes de enviarse.
2. Busca primero un análisis con el mismo `sha256` (caché).
3. Verifica la cuota del usuario y el presupuesto diario y mensual (sumando `ai_usage`).
4. `max_tokens` según `AI_MAX_OUTPUT_TOKENS`.
5. Registra en `ai_usage` los tokens de entrada, salida y caché, el modelo y el costo estimado.
6. El modelo viene de `AI_MODEL`, nunca del código. `AI_ENABLED=false` lo apaga todo.

## Set de evaluación

- `apps/api/test/ai-eval/`: 30 fotos libres de derechos o propias, **sin personas ni patentes**,
  con su etiqueta esperada (categoría, rango de G).
- Métrica principal: acierto de categoría ≥ 80%. Secundaria: |G esperado − G| ≤ 1 en ≥ 70%.
- Correr el set cuesta dinero: **pide aprobación** antes de ejecutarlo y muestra el costo estimado
  (30 × costo por análisis del ADR-0005).
- Cambiar de modelo o de prompt exige correr el set y anotar el resultado en el ADR-0005.
