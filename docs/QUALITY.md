# Calidad: Clean Code, ub-mode y quality gates

## 1. ub-mode (Robert C. Martin)

[`unclebob/ub-mode`](https://github.com/unclebob/ub-mode) es un skill para agentes de código (licencia
MIT) que exige disciplina de ingeniería: TDD, corregir causas raíz, unidades de trabajo verificables,
probar comportamiento y no implementación, y quality gates numéricos.

### Instalación (en el proyecto, para que todo el equipo use la misma versión)

```bash
mkdir -p .claude/skills/ub-mode
```

```bash
curl -fsSL https://raw.githubusercontent.com/unclebob/ub-mode/master/SKILL.md -o .claude/skills/ub-mode/SKILL.md
```

Revisa el archivo descargado antes de commitearlo. Se invoca con `/ub-mode`.

### Adaptación a este proyecto (TypeScript)

Las herramientas que acompañan a ub-mode (crapper, dryer, mutator) no declaran soporte para
TypeScript, así que usamos equivalentes con los mismos umbrales:

| Gate de ub-mode | Herramienta aquí | Umbral | Dónde aplica |
|---|---|---|---|
| CRAP < 10 por función | ESLint `complexity` (máx. 10) + cobertura de Vitest; script `scripts/crap.ts` que calcula `CRAP = comp² × (1 − cov)³ + comp` desde `coverage-final.json` | < 10 | todo `src/` |
| Duplicación < 0.8 | `jscpd` | sin bloques duplicados ≥ 50 tokens | todo el repo |
| Mutation testing | Stryker | sin sobrevivientes sin justificar | `**/domain/**` y `**/application/**` |
| Cobertura | Vitest + v8 | ≥ 90% en `domain`, ≥ 80% en `application` | |

Diferencias deliberadas con ub-mode:
- ub-mode pide hacer push a `main` al final. Aquí se trabaja **en ramas y con PR**, y `main` está
  protegida.
- El "log de acciones" de ub-mode se deja en la descripción del PR.

## 2. Reglas de Clean Code del proyecto

- Funciones cortas que hacen una sola cosa. Nombres que dicen la intención; nada de `data`, `info`,
  `manager`.
- El dominio es TypeScript puro: sin Nest, sin Drizzle, sin `fetch`. Se prueba sin mocks de
  infraestructura.
- Errores de dominio tipados (`DuplicateAliasError`, `AiQuotaExceededError`) que el
  `ProblemDetailsFilter` traduce al catálogo de `docs/API.md`.
- Sin `any`. `strict: true`, `noUncheckedIndexedAccess: true`.
- Sin comentarios que repitan el código. Un comentario explica un **porqué** que el código no puede
  decir.
- Valores mágicos como constantes con nombre, o en `system_config` si deben poder ajustarse.

## 3. Pirámide de pruebas

| Nivel | Herramienta | Qué cubre |
|---|---|---|
| Unitarias | Vitest | Dominio: criticidad, niveles, duplicados, reglas de XP |
| Integración | Vitest + PostgreSQL de prueba (Supabase dev o local) | Repositorios, migraciones, consultas PostGIS |
| Contrato | Vitest + validador OpenAPI | Cada respuesta de la API cumple `openapi.yaml` |
| API paso a paso | Postman / Newman | Flujos completos en preview (`docs/POSTMAN.md`) |
| E2E | Playwright (móvil 360 px) | Los flujos de las historias con criterios Gherkin |
| Accesibilidad | axe + Playwright | WCAG 2.2 AA en cada pantalla |

## 4. CI (GitHub Actions)

Orden en cada PR; el primer fallo detiene el pipeline:

1. `gitleaks` (secretos).
2. `pnpm typecheck` y `pnpm lint`.
3. `pnpm contracts:lint` (Spectral sobre OpenAPI).
4. `pnpm test` (unitarias, integración y contrato).
5. `pnpm quality` (CRAP, jscpd, Stryker incremental).
6. Escaneo del bundle web en busca de secretos.
7. Newman contra el preview de Vercel.

## 5. Documentación del código

- Cada módulo de `apps/api/src/<modulo>/README.md` explica qué hace, sus casos de uso, sus tablas y
  sus decisiones.
- Toda decisión no obvia se registra en un ADR.
- `CHANGELOG.md` con Conventional Commits.
