export interface Level {
  readonly number: number;
  readonly name: string;
  readonly minXp: number;
}

/** Niveles del PRD §17.6, de mayor a menor. */
const LEVELS: readonly Level[] = [
  { number: 6, name: 'Agente de cambio', minXp: 3000 },
  { number: 5, name: 'Embajador urbano', minXp: 1500 },
  { number: 4, name: 'Guardián ciudadano', minXp: 700 },
  { number: 3, name: 'Vigilante urbano', minXp: 300 },
  { number: 2, name: 'Explorador', minXp: 100 },
];
const FIRST_LEVEL: Level = { number: 1, name: 'Observador', minXp: 0 };

export function levelFor(xp: number): Level & { readonly nextLevelXp: number | null } {
  const level = LEVELS.find((l) => xp >= l.minXp) ?? FIRST_LEVEL;
  const next = LEVELS.find((l) => l.number === level.number + 1);
  return { ...level, nextLevelXp: next?.minXp ?? null };
}
