# database

Migraciones SQL versionadas y seeds para PostgreSQL + PostGIS. Portables: corren igual en Supabase y en
PostgreSQL puro (ADR-0002). Skill de referencia: `.claude/skills/migracion-postgis`.

| Carpeta | Qué contiene |
|---|---|
| `migrations/` | `NNNN_descripcion.sql`. Nunca se editan una vez aplicadas: el runner guarda un checksum y se detiene si cambia. |
| `seeds/` | Datos de referencia idempotentes (`ON CONFLICT`). Nada de datos reales de personas. |
| `scripts/` | `migrate.mjs`, `seed.mjs` y `lib.mjs` (runner propio sobre `postgres`). |
| `test/` | Pruebas de integración contra una base real y desechable. |

## Comandos

```bash
DATABASE_ADMIN_URL=postgres://... pnpm db:migrate
DATABASE_ADMIN_URL=postgres://... pnpm db:seed
DATABASE_TEST_ADMIN_URL=postgres://.../sc_test pnpm --filter @sc/database test   # BORRA el esquema public
```

Sin `DATABASE_TEST_ADMIN_URL` las pruebas se omiten; en CI `REQUIRE_DB=1` convierte esa omisión en error.

## Seguridad

- RLS activado en todas las tablas y sin permisos para `anon`/`authenticated` (la Data API de Supabase no ve nada).
- La API usa el rol `app_api` con permisos mínimos; `audit_logs` es solo `SELECT` e `INSERT`.
- `DATABASE_ADMIN_URL` es solo para migrar. No se carga en el proyecto Vercel de la API.
