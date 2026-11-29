# ADR-0008 — Seguimiento ágil en GitHub Projects

- Estado: Propuesta
- Fecha: 2026-11-28

## Opciones

| Criterio | GitHub Projects | Trello |
|---|---|---|
| Costo | Gratis | Gratis con límites (power-ups y colaboradores) |
| Enlace con el código | Issue ↔ rama ↔ PR ↔ commit, nativo | Por power-up |
| Campos propios (puntos, sprint, épica) | Sí, nativo | Con power-up |
| Vistas tablero, tabla y roadmap | Sí | Tablero (otras vistas son de pago) |
| Automatización | GitHub Actions + `gh` CLI | Butler (con límites) |
| Fácil para jurados o externos | Requiere GitHub | Muy visual |

## Decisión propuesta

**GitHub Projects** como fuente de verdad del backlog, porque cada historia queda enlazada con su
rama, su PR y sus tests. Si se necesita mostrar avance a personas externas, se comparte la vista
de tablero pública del proyecto.

- Jerarquía: Épica (issue con etiqueta `epic`) → Feature (`feature`) → Historia (`story`) → Tarea
  (checklist dentro de la historia).
- Campos: `Puntos` (Fibonacci), `Sprint` (iteración de 1 semana), `Hito`, `Prioridad` (MoSCoW).
- Columnas: Backlog → Listo para tomar → En curso → En revisión → Hecho.
- Definition of Ready y Definition of Done en `docs/BACKLOG.md`.
- `docs/backlog.csv` contiene el backlog inicial, listo para importarlo con un script `gh` o
  cargarlo en Trello.
