# ADR-0009 — Desarrollo local con la base de datos en Podman

- Estado: Aceptada
- Fecha: 2026-11-29
- Modifica: ADR-0001 (punto "Desarrollo local")

## Contexto

ADR-0001 dejaba los contenedores para más adelante y proponía, para desarrollar, una base de Supabase
o un PostgreSQL instalado en la máquina. Se probó instalar PostgreSQL + PostGIS con Homebrew: arrastró
139 paquetes y cerca de 8 GB. El equipo de desarrollo no debe ensuciarse, y la decisión es trabajar
100 % en local hasta la etapa de demo (HU-003 pasa a S8).

## Decisión

- La base local corre en un contenedor **Podman**: `pnpm db:local <setup|start|stop|status|reset>`.
- La imagen se construye desde `database/Containerfile`: la imagen oficial `postgres:17` más
  PostGIS 3 desde el repositorio oficial de PostgreSQL (PGDG). La imagen `postgis/postgis` no
  publica una variante arm64, así que no sirve en Apple Silicon. La versión mayor (17) es la de Supabase.
- Los datos viven en el volumen `smartcity-pgdata`, dentro de la máquina de Podman. El puerto
  54329 solo se publica en `127.0.0.1`.
- La máquina de Podman es chica (2 CPU, 2 GB de RAM, 20 GB de disco) y se detiene cuando no se trabaja.
- La API, la web y las herramientas siguen corriendo en macOS con pnpm (que trae su propio Node 24).
  Solo la base va en contenedor.
- En CI no cambia nada: PostgreSQL + PostGIS se instalan por apt en el runner.

## Consecuencias

- Instalar en macOS se reduce a Podman y pnpm, sin Homebrew. Para limpiar el equipo basta con
  `podman machine rm` y borrar `~/Library/pnpm`.
- La base local queda en la misma versión mayor que la de producción.
- Las pruebas de `database/` usan la base `smartcity_test` del mismo contenedor.
- Las migraciones siguen siendo SQL estándar: nada depende de Podman.

## Salida

Si Podman molesta, el mismo `Containerfile` funciona con cualquier motor OCI. También sirve un
PostgreSQL 17 + PostGIS remoto apuntando `DATABASE_ADMIN_URL`/`DATABASE_TEST_ADMIN_URL` a otra base.
