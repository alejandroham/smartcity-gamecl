---
name: ledger-xp
description: Otorgar o ajustar XP, niveles y progreso de misiones con un ledger inmutable, idempotente y conciliable. Usar en cualquier cambio que toque experience_transactions, niveles, misiones o recompensas.
---

# Ledger de XP

Referencias: PRD §17 y §21.4.

## Reglas

- `experience_transactions` es **append-only**. Nunca `UPDATE` ni `DELETE`. Una corrección es una
  nueva transacción negativa con `reason = 'reversal'` y una referencia a la original.
- Cada transacción tiene `idempotency_key` **única**, derivada del hecho que la origina:
  `report_published:<reportId>`, `duplicate_confirmed:<reportId>:<userId>`,
  `mission_completed:<missionId>:<userId>`. Si el evento se procesa dos veces, el segundo `INSERT`
  choca con la restricción y se ignora (`ON CONFLICT DO NOTHING`).
- El XP total **se deriva** con `SUM(amount)`. Si se guarda un acumulado en `public_profiles` por
  rendimiento, se actualiza en la misma transacción y existe un job de conciliación que lo compara
  con la suma.
- Solo se otorga XP por hechos **validados** (reporte publicado tras moderación), nunca por crear un
  borrador (PRD §15.4).
- Los montos vienen de `system_config` (valores iniciales del PRD §17.5): reporte nuevo validado
  +50, confirmación aceptada +5, foto complementaria útil +10.

## Niveles (PRD §17.6)

| Nivel | Nombre | XP mínimo |
|---|---|---|
| 1 | Observador | 0 |
| 2 | Explorador | 100 |
| 3 | Vigilante urbano | 300 |
| 4 | Guardián ciudadano | 700 |
| 5 | Embajador urbano | 1500 |
| 6 | Agente de cambio | 3000 |

`levelFor(xp)` es una función pura del dominio, con tests en los bordes (99, 100, 2999, 3000).

## Tests obligatorios

- Procesar el mismo evento dos veces no cambia el XP.
- Una reversión deja el saldo correcto.
- Dos peticiones concurrentes por el mismo hecho generan una sola transacción (test de integración
  con `Promise.all`).
- Mutation testing (Stryker) sin sobrevivientes en `game/domain`.
