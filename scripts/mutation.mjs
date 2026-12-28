// Gate de mutación (ub-mode "mutator", docs/QUALITY.md): Stryker solo sobre domain/ y application/.
// Mientras no exista ninguna de esas carpetas no hay nada que mutar y el gate pasa explicando por qué.
import { execFileSync } from 'node:child_process';
import { globSync, realpathSync } from 'node:fs';

export const TARGETS = ['apps/api/src/**/domain/**/*.ts', 'apps/api/src/**/application/**/*.ts'];

export function mutationTargets(glob = globSync) {
  return TARGETS.flatMap((pattern) => glob(pattern)).filter((f) => !/\.test(-support)?\.ts$/.test(f));
}

function main() {
  const files = mutationTargets();
  if (files.length === 0) {
    console.log('Mutación: aún no hay código en domain/ ni application/. Nada que mutar.');
    return;
  }
  // Stryker se instala con el primer módulo de dominio (Sprint 2); si falta, el gate falla de forma explícita.
  execFileSync('pnpm', ['--filter', '@sc/api', 'exec', 'stryker', 'run'], { stdio: 'inherit' });
}

if (import.meta.filename === realpathSync(process.argv[1])) main();
