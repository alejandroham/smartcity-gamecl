import { describe, expect, it } from 'vitest';
import { levelFor } from './level';

describe('levelFor (PRD §17.6)', () => {
  it.each([
    [0, 1, 'Observador', 0, 100], [99, 1, 'Observador', 0, 100],
    [100, 2, 'Explorador', 100, 300], [299, 2, 'Explorador', 100, 300],
    [300, 3, 'Vigilante urbano', 300, 700], [699, 3, 'Vigilante urbano', 300, 700],
    [700, 4, 'Guardián ciudadano', 700, 1500], [1499, 4, 'Guardián ciudadano', 700, 1500],
    [1500, 5, 'Embajador urbano', 1500, 3000], [2999, 5, 'Embajador urbano', 1500, 3000],
    [3000, 6, 'Agente de cambio', 3000, null],
  ])('%i XP es nivel %i', (xp, number, name, minXp, nextLevelXp) => {
    expect(levelFor(xp)).toEqual({ number, name, minXp, nextLevelXp });
  });
});
