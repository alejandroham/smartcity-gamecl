---
name: migracion-postgis
description: Crear migraciones SQL versionadas y seeds para PostgreSQL + PostGIS en Supabase, portables a Postgres puro, con RLS deny-all y permisos mínimos. Usar ante cualquier cambio de esquema, índice, seed o consulta espacial.
---

# Migraciones y seeds (Supabase como Postgres)

## Reglas

- Migraciones en `database/migrations/NNNN_descripcion.sql`, generadas o revisadas con Drizzle.
  Nunca se edita una migración ya aplicada: se crea una nueva.
- **SQL estándar de PostgreSQL.** Sin funciones, esquemas (`auth`, `storage`) ni extensiones
  propias de Supabase. Extensiones permitidas: `postgis`, `pgcrypto`, `citext`.
- Cada tabla nueva lleva:
  ```sql
  ALTER TABLE <t> ENABLE ROW LEVEL SECURITY;   -- sin políticas para anon/authenticated
  REVOKE ALL ON <t> FROM anon, authenticated;
  GRANT SELECT, INSERT, UPDATE ON <t> TO app_api;   -- solo lo necesario
  ```
- Las tablas append-only (`report_events`, `experience_transactions`, `moderation_actions`,
  `audit_logs`, `ai_usage`) solo tienen `GRANT SELECT, INSERT` para `app_api`.
- Claves: `uuid` (v7 generado en la aplicación). `created_at timestamptz NOT NULL DEFAULT now()`.
- Geometrías: `geography(Point, 4326)` para puntos, `geography(MultiPolygon, 4326)` para áreas, cada
  una con índice `USING GIST`.
- Datos personales: solo en `private_user_data`, como `bytea` cifrado más un `bytea` HMAC con
  índice único. Nunca correo en texto plano en ninguna otra tabla.
- Toda columna de estado lleva un `CHECK` con sus valores válidos.

## Consultas espaciales de referencia

```sql
-- posibles duplicados: misma categoría, menos de 40 m, últimos 90 días
SELECT id, ST_Distance(location, $1::geography) AS distance_m
FROM reports
WHERE category_id = $2
  AND status IN ('confirmed','published')
  AND created_at > now() - interval '90 days'
  AND ST_DWithin(location, $1::geography, 40)
ORDER BY distance_m
LIMIT 5;

-- dentro de la cobertura
SELECT id FROM communes WHERE enabled AND ST_Covers(boundary, $1::geography);
```

## Seeds

- `database/seeds/territory/`: límites de la comuna y sus sectores desde fuentes abiertas, con una
  fila en `data_sources` (nombre, organismo, URL, licencia, fecha de consulta), como exige el PRD §6.3.
- `database/seeds/catalog/`: las 8 categorías del PRD §10.2, los niveles y la temporada inicial.
- `database/seeds/demo/`: solo datos ficticios con `is_demo = true`. Nunca correos reales.

## Verificación

1. `pnpm db:migrate` en una base limpia y otra vez (debe ser idempotente en CI).
2. Test de integración: con el rol `anon` no se puede leer ninguna tabla.
3. `EXPLAIN` de las consultas espaciales: deben usar el índice GIST.
