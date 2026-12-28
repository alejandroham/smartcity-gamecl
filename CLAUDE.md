# CLAUDE.md — Plataforma de Inteligencia Territorial (MVP)

Guía obligatoria para cualquier agente o persona que escriba código en este repositorio.
El documento rector es el PRD v3.0 (`docs/PRD-v3.md`). Si algo aquí lo contradice, gana el PRD
salvo que exista un ADR en `docs/adr/` que registre el cambio.

## Qué estamos construyendo

Una PWA ciudadana para San Pedro de la Paz: el ciudadano reporta un problema urbano con foto y
ubicación, la IA lo clasifica, el ciudadano confirma, el reporte aparece en el mapa y gana XP.
Alcance exacto: `docs/MVP.md`. Arquitectura: `docs/ARCHITECTURE.md`.

## Stack (hoy: todo en local; después Vercel + Supabase, sin contenedores)

Etapa actual: desarrollo 100 % local (`docs/DESARROLLO-LOCAL.md`). Vercel y Supabase se crean en la
etapa de demo (HU-003, S11).

- `apps/web`: React + TypeScript + Vite + Tailwind, PWA, MapLibre GL.
- `apps/api`: NestJS + TypeScript desplegado como Vercel Function (Fluid compute).
- Base de datos: **Supabase usado solo como PostgreSQL + PostGIS + Storage**. Nada de supabase-js
  en el frontend, nada de Data API. Todo pasa por `apps/api`. Ver ADR-0002.
- ORM/migraciones: Drizzle con migraciones SQL versionadas en `database/migrations` (portables a
  PostgreSQL puro).
- Contratos: `packages/contracts/openapi.yaml` es la fuente de verdad (contract-first). Ver ADR-0004.
- En local, la base corre en Podman (`pnpm db:local`, ADR-0009); el resto corre en macOS con pnpm.
  Desplegar con contenedores queda para una etapa posterior (ADR-0001).

## Reglas que no se negocian

1. **Cero secretos en el código y cero secretos en el frontend.** Las claves viven solo en variables
   de entorno de Vercel (`apps/api`). El bundle de `apps/web` no contiene ninguna clave, ni siquiera
   la `anon key` de Supabase. `.env*` nunca se commitea (solo `.env.example` con valores vacíos).
2. **Default-deny.** Todo endpoint exige sesión válida. Las únicas excepciones, marcadas con
   `@Public()` y listadas en `docs/SECURITY.md`, son: `POST /auth/otp/request`,
   `POST /auth/otp/verify` y `GET /health`. Agregar otra excepción requiere un ADR.
3. **Rate limit en todo**, y cuotas duras para todo lo que cuesta dinero (IA, correo, almacenamiento).
   Ver `docs/COSTOS.md`.
4. **Datos de usuarios invisibles.** Ningún endpoint, log, error ni respuesta expone correo, nombre,
   IP o ubicación personal. Hacia afuera solo existen `alias`, `nivel` y contribuciones publicadas.
   Correo cifrado (AES-256-GCM) más un hash HMAC para buscarlo. Fotos sin EXIF y en bucket privado.
5. **La IA nunca inventa.** Sugiere, el ciudadano confirma. El resultado de la IA se guarda tal cual
   y las correcciones quedan como eventos, nunca sobrescritas.
6. **Movimientos inmutables.** XP y eventos de reporte son append-only, con clave de idempotencia.
7. **Ningún dato real en seeds.** Las cuentas y reportes de demo son ficticios y van marcados `is_demo`.

## Forma de trabajar (Clean Code / ub-mode)

Usamos el skill `ub-mode` de Robert C. Martin (instalación en `docs/QUALITY.md`), adaptado a
TypeScript:

- **TDD:** test que falla, verificar que falla por la razón correcta, cambio mínimo, refactor.
- **Quality gates** (los corre CI y no se mergea sin pasarlos):
  - complejidad / CRAP < 10 por función,
  - duplicación estructural < 0.8 (jscpd),
  - mutation testing con Stryker en `domain/`: los mutantes sobrevivientes se matan o se justifican,
  - `tsc --noEmit`, lint y tests en verde,
  - escaneo de secretos (gitleaks).
- Cuando ub-mode nombra sus herramientas, aquí equivalen a: **crapper** → `scripts/crap.mjs`
  (complejidad + cobertura), **dryer** → `jscpd`, **mutator** → Stryker. Detalle en `docs/QUALITY.md`.
- Glosario del dominio (lo pide ub-mode): `docs/GLOSARIO.md`. Todo término nuevo se agrega ahí.
- Commits pequeños y ordenados. El mensaje dice por qué, qué cambió y cómo se verificó.
  Se trabaja en ramas y PR, nunca push directo a `main` (adaptación local de ub-mode).
- Arquitectura por capas dentro de cada módulo: `domain` (reglas puras, sin Nest ni DB) →
  `application` (casos de uso) → `infrastructure` (DB, IA, storage, correo) → `http` (controllers).
  El dominio no importa nada de infraestructura.

## Skills del proyecto (`.claude/skills/`)

| Skill | Cuándo usarlo |
|---|---|
| `modulo-api` | Crear o extender un módulo NestJS |
| `migracion-postgis` | Cualquier cambio de esquema o seed |
| `contrato-api` | Agregar o cambiar un endpoint (OpenAPI → código → Postman) |
| `analisis-ia-reporte` | Tocar el prompt, el esquema o los costos del análisis de IA |
| `ledger-xp` | Cualquier cosa que otorgue o descuente XP |
| `revision-privacidad` | Antes de cerrar CUALQUIER cambio que toque datos o endpoints |
| `pantalla-pwa` | Crear o modificar pantallas del frontend |
| `historia-agil` | Escribir o refinar una historia de usuario del backlog |

## Comandos (se completan en el Hito 0)

```bash
pnpm install
pnpm dev            # web + api en local
pnpm test           # unit + integración
pnpm quality        # complejidad, duplicación, mutación, secretos
pnpm db:local setup # PostgreSQL + PostGIS local (docs/DESARROLLO-LOCAL.md)
pnpm db:migrate     # aplica migraciones
pnpm contracts:lint # valida openapi.yaml
pnpm postman:build  # regenera la colección Postman desde OpenAPI
```

## Idioma

Código, nombres de tablas y endpoints en inglés. Documentación, mensajes de UI y commits en español.
