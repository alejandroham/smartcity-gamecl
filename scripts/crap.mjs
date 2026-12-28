// Gate CRAP (ub-mode "crapper", docs/QUALITY.md).
// CRAP(f) = comp(f)² · (1 − cov(f))³ + comp(f). Falla si alguna función llega a CRAP_MAX.
// comp: complejidad ciclomática que reporta ESLint. cov: fracción de sentencias cubiertas de la función.
// Requiere haber corrido antes `pnpm -r test:coverage` (genera coverage/coverage-final.json).
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { relative } from 'node:path';
import { ESLint } from 'eslint';

const CRAP_MAX = 10;
const PACKAGES = ['apps/api', 'apps/web', 'packages/validation'];

export function crap(complexity, coverage) {
  return complexity ** 2 * (1 - coverage) ** 3 + complexity;
}

function loadCoverage() {
  const files = new Map();
  for (const pkg of PACKAGES) {
    const path = `${pkg}/coverage/coverage-final.json`;
    if (!existsSync(path)) throw new Error(`Falta ${path}: corre "pnpm -r test:coverage" antes.`);
    for (const [file, data] of Object.entries(JSON.parse(readFileSync(path, 'utf8')))) files.set(file, data);
  }
  return files;
}

/** Fracción de sentencias cubiertas entre las líneas [start, end]. Sin sentencias cuenta como cubierta. */
export function coverageBetween(data, start, end) {
  const inside = Object.entries(data.statementMap).filter(([, loc]) => loc.start.line >= start && loc.end.line <= end);
  if (inside.length === 0) return 1;
  return inside.filter(([id]) => data.s[id] > 0).length / inside.length;
}

/** Rango [inicio, fin] de la función más interna que contiene la línea donde ESLint la reporta. */
export function functionRange(data, line) {
  const spans = Object.values(data.fnMap)
    .map((fn) => [fn.loc.start.line, fn.loc.end.line])
    .filter(([start, end]) => start <= line && line <= end)
    .sort((a, b) => a[1] - a[0] - (b[1] - b[0]));
  return spans[0] ?? [line, line];
}

async function complexities(files) {
  const eslint = new ESLint({ overrideConfig: { rules: { complexity: ['warn', 0] } } });
  const results = await eslint.lintFiles(files);
  return results.flatMap((r) =>
    r.messages
      .filter((m) => m.ruleId === 'complexity')
      .map((m) => ({ file: r.filePath, line: m.line, complexity: Number(/complexity of (\d+)/.exec(m.message)?.[1]) })),
  );
}

async function main() {
  const coverage = loadCoverage();
  const rows = (await complexities([...coverage.keys()])).map((f) => {
    const data = coverage.get(f.file);
    const cov = coverageBetween(data, ...functionRange(data, f.line));
    return { ...f, cov, score: crap(f.complexity, cov) };
  });
  const failing = rows.filter((r) => r.score >= CRAP_MAX);
  for (const r of failing) {
    console.error(`CRAP ${r.score.toFixed(1)} ≥ ${CRAP_MAX}  ${relative(process.cwd(), r.file)}:${r.line} (complejidad ${r.complexity}, cobertura ${(r.cov * 100).toFixed(0)}%)`);
  }
  const worst = rows.reduce((max, r) => Math.max(max, r.score), 0);
  console.log(`CRAP: ${rows.length} funciones analizadas, máximo ${worst.toFixed(1)} (límite < ${CRAP_MAX}).`);
  if (failing.length) process.exit(1);
}

if (import.meta.filename === realpathSync(process.argv[1])) await main();
