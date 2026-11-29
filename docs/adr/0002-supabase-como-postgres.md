# ADR-0002 — Supabase solo como PostgreSQL + PostGIS + Storage

- Estado: Aceptada
- Fecha: 2026-11-28

## Contexto

Queremos PostgreSQL con PostGIS gratis ahora, y poder migrar a PostgreSQL propio después sin
reescribir nada. Supabase ofrece mucho más (Auth, Data API, Realtime), pero cada una de esas piezas
amarra el proyecto al proveedor y abre superficies de ataque desde el navegador.

## Decisión

1. **Solo usamos tres cosas:** la base PostgreSQL (con la extensión PostGIS), el pooler de conexiones
   y Storage (buckets privados).
2. **No usamos** Supabase Auth, la Data API (PostgREST), Realtime ni Edge Functions.
3. **El navegador nunca habla con Supabase.** No hay `anon key` en el frontend. `apps/api` se conecta
   con un usuario de base de datos propio, de privilegios mínimos (`app_api`), a través del pooler
   en modo transacción.
4. **Defensa en profundidad:** RLS activado en todas las tablas y sin políticas para `anon` ni
   `authenticated`. Aunque alguien obtuviera la anon key, no podría leer nada. El esquema `public`
   no se expone en la Data API.
5. **Portabilidad:** migraciones SQL estándar (Drizzle), sin funciones ni extensiones propias de
   Supabase. Storage se usa mediante su API compatible con S3, así el adaptador cambia a cualquier
   S3 (MinIO, R2) sin tocar el dominio.

## Entornos

- Proyecto Supabase `dev`: desarrollo y previews de Vercel.
- Proyecto Supabase `prod`: demo pública. Ningún dato real de prueba se copia entre entornos.

## Riesgos conocidos del plan gratuito

- El proyecto se pausa tras un periodo sin actividad. El barrido programado de ADR-0006 hace una
  consulta liviana, lo que mantiene la base activa durante la demo.
- Sin respaldos automáticos suficientes. Se agrega un `pg_dump` nocturno cifrado mediante GitHub
  Actions (Hito 0).

## Salida a PostgreSQL puro

`pg_dump` desde Supabase, restauración en PostgreSQL + PostGIS, cambio de `DATABASE_URL` y de las
credenciales S3. Sin cambios de código.
