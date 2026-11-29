---
name: historia-agil
description: Escribir, refinar o dividir historias de usuario del backlog (épica, feature, historia) con criterios Gherkin, estimación Fibonacci, prioridad MoSCoW y Definition of Ready. Usar al agregar trabajo nuevo al backlog o antes de tomar una historia.
---

# Historias de usuario

Referencias: `docs/BACKLOG.md` (DoR y DoD), `docs/backlog.csv`, ADR-0008.

## Formato

```markdown
- **HU-<épica><nn>** (<M|S|C>, <puntos>) Como <rol> quiero <capacidad>, para <beneficio>.
  ```gherkin
  Escenario: <caso feliz>
    Dado <contexto>
    Cuando <acción>
    Entonces <resultado observable>

  Escenario: <caso de error o borde>
    ...
  ```
```

## Checklist al escribirla

1. ¿Aporta valor que una persona puede ver o probar? Si es solo técnica, redáctala desde el rol
   "desarrollador" o "responsable" y explica el beneficio.
2. ¿Cabe en un sprint? Si pasa de 8 puntos, divídela (por flujo, por regla o por caso de error).
3. Al menos un escenario de error o borde, y uno de **privacidad o seguridad** si toca datos.
4. Lista los endpoints que usa. Si no existen en `openapi.yaml`, la historia no está lista (DoR).
5. Indica el hito (H0–H6) y la dependencia con otras historias.
6. Agrégala en `docs/BACKLOG.md` **y** en `docs/backlog.csv` con el mismo ID.

## Al tomarla

- Crea la rama `hu-<id>-<slug>`.
- Copia los escenarios Gherkin como tests antes de implementar (TDD).
- El PR cita la historia y adjunta el checklist de `revision-privacidad`.
