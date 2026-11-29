---
name: modulo-api
description: Crear o extender un módulo NestJS de apps/api respetando capas (domain/application/infrastructure/http), default-deny, rate limit, errores RFC 9457 y TDD. Usar al agregar casos de uso, controllers, repositorios o adaptadores.
---

# Crear o extender un módulo de la API

## Antes de escribir código

1. El endpoint ya debe estar en `packages/contracts/openapi.yaml`. Si no está, aplica primero el
   skill `contrato-api`.
2. Ubica la historia (HU-xxx) en `docs/BACKLOG.md` y copia sus escenarios Gherkin como tests.

## Estructura obligatoria

```
apps/api/src/<modulo>/
  domain/           entidades, value objects, reglas puras, puertos (interfaces), errores de dominio
  application/      un archivo por caso de uso: <verbo>-<sustantivo>.use-case.ts
  infrastructure/   repositorios Drizzle y adaptadores (IA, storage, correo) que implementan puertos
  http/             controller, DTO de entrada (Zod), mapeadores de salida (listas blancas)
  <modulo>.module.ts
  README.md         qué hace, casos de uso, tablas, decisiones
```

Reglas de dependencia: `http → application → domain`, e `infrastructure → domain`. El dominio no
importa `@nestjs/*`, `drizzle-orm` ni nada de I/O.

## Pasos (TDD, siguiendo ub-mode)

1. **Test del dominio que falla** (Vitest, sin mocks de infraestructura). Verifica que falle por la
   razón esperada.
2. Implementación mínima en `domain/`.
3. Test del caso de uso con puertos falsos en memoria (fakes, no mocks de librerías).
4. Repositorio o adaptador en `infrastructure/` con su test de integración contra la base de prueba.
5. Controller:
   - Sin `@Public()`. La ruta queda protegida por el `SessionGuard` global.
   - `@Roles(...)` si exige un rol distinto de `citizen`.
   - `@RateLimit({ key: 'user', limit, windowSec })` con los valores de `docs/COSTOS.md`.
   - Validación de entrada con el esquema Zod de `packages/validation`.
   - La respuesta pasa por un mapeador explícito: **nunca** se devuelve la entidad ni la fila.
6. Errores: lanza errores de dominio tipados. `ProblemDetailsFilter` los traduce a un `code` del
   catálogo de `docs/API.md`. Si el código no existe, agrégalo al catálogo y al enum `Problem.code`
   del contrato.
7. Test de contrato: la respuesta real cumple el esquema de `openapi.yaml`.
8. Acciones sensibles → `AuditService.record(actor, action, target, reason)`.
9. `pnpm test && pnpm quality` en verde (CRAP < 10, sin duplicación, Stryker sin sobrevivientes en
   `domain/`).
10. Aplica el skill `revision-privacidad` antes de cerrar.

## Prohibido

- Lógica de negocio en controllers o repositorios.
- `process.env` fuera de `ConfigModule` (que valida las variables con Zod al arrancar).
- Estado en memoria entre peticiones (corremos en serverless).
- `console.log`: usa el logger, que enmascara datos personales.
