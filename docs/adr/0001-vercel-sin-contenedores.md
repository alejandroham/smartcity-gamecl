# ADR-0001 — Primera etapa 100% en Vercel, sin contenedores

- Estado: Aceptada
- Fecha: 2026-11-28
- Modifica: PRD §22.5 (Docker) y §27 Fase 1 ("Docker")

## Contexto

El proyecto no tiene presupuesto y la meta inmediata es una demo funcional y jugable para
postular a concursos. Mantener contenedores, un servidor y su monitoreo cuesta tiempo y dinero.

## Decisión

- `apps/web` se publica como sitio estático en Vercel.
- `apps/api` (NestJS) se publica como Vercel Function con soporte nativo de NestJS (Fluid compute).
- El sitio web reescribe `/api/*` hacia el proyecto de la API, así navegador y API comparten origen.
  Eso permite cookies `SameSite=Strict` y elimina CORS.
- Desarrollo local: `pnpm dev`, más una base Supabase de desarrollo o un PostgreSQL local instalado
  sin contenedor. **Precisado por ADR-0009:** la base local corre en Podman.
- Podman entra en una etapa posterior (ver "Salida").

## Consecuencias

- Sin procesos de larga duración: los trabajos asíncronos se resuelven como indica ADR-0006.
- Límites del plan Hobby: uso no comercial (sirve para demo y concurso), schedules como mínimo cada
  15 minutos y duración máxima por función. Si el proyecto gana tracción, se pasa a Pro o a
  contenedores.
- La API no guarda nada en disco ni en memoria entre peticiones: todo estado vive en Postgres o en
  Storage.

## Salida (cuando llegue Podman)

`apps/api` mantiene un `main.ts` estándar (`NestFactory.create` + `listen`), así que el mismo código
corre en un contenedor sin cambios. Solo se reemplazan `waitUntil` y el barrido programado por un
worker (ver ADR-0006).
