# ADR-0006 — Trabajos asíncronos en Postgres sobre serverless

- Estado: Aceptada
- Fecha: 2026-11-28
- Implementa: PRD §22.6 ("inicialmente podrá utilizarse PostgreSQL para gestionar trabajos")

## Contexto

En Vercel no hay workers permanentes, y en el plan Hobby las tareas programadas corren como mínimo
cada 15 minutos.

## Decisión

1. Tabla `jobs` (id, type, payload, status, attempts, run_after, locked_until, last_error,
   idempotency_key).
2. `POST /reports/{id}/analyze` crea el job y responde **202** con `jobId`. Después de responder, la
   misma función procesa el job con `waitUntil` (de `@vercel/functions`).
3. El cliente consulta `GET /jobs/{id}` con backoff (1 s, 2 s, 4 s… hasta 30 s).
4. Un **schedule de Vercel cada 15 minutos** llama a `POST /internal/jobs/sweep` (protegido con un
   secreto de cron, nunca público) para reintentar los jobs atascados o fallidos. Así también se
   mantiene activa la base del ADR-0002.
5. Los jobs se toman con `SELECT … FOR UPDATE SKIP LOCKED`. Máximo 3 intentos con backoff, y
   después pasan a `failed` y el reporte a `pending_manual_review`.

## Salida

Cuando haya contenedores: un worker con el mismo `JobProcessor` lee la misma tabla, o se cambia a
BullMQ + Redis cuando el volumen lo justifique (PRD §22.6).
