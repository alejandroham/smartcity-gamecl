# Desarrollo local

Etapa actual: **todo corre en la máquina**. Supabase y Vercel se crean al pasar a la etapa de demo
(HU-003, sprint S11). El código ya es portable: la base es PostgreSQL + PostGIS puro y la API no
depende de nada propio de Supabase (ADR-0002).

## 1. Requisitos (macOS, una sola vez, sin Homebrew)

| Herramienta | Cómo se instala | Para qué |
|---|---|---|
| Podman | `podman-installer-macos-arm64.pkg` desde github.com/containers/podman/releases | La base de datos, en contenedor |
| pnpm | `curl -fsSL https://get.pnpm.io/install.sh \| sh -` | Dependencias y comandos; trae Node 24 (`devEngines`) |
| gh (opcional) | `.pkg` desde github.com/cli/cli/releases | PRs, issues y tablero |

El instalador de Podman no agrega `/opt/podman/bin` al PATH de las pestañas interactivas: agrega
`export PATH="/opt/podman/bin:$PATH"` a `~/.zshrc`. Luego, una sola vez, crea la máquina:

```bash
podman machine init --cpus 2 --memory 2048 --disk-size 20
podman machine start
```

`podman machine stop` libera la RAM cuando no estás trabajando. Nada más se instala en macOS (ADR-0009).

## 2. Base de datos local (Podman)

```bash
pnpm install
pnpm db:local setup
```

`setup` construye la primera vez la imagen `localhost/smartcity-postgis:17` desde
`database/Containerfile` (PostgreSQL 17 oficial + PostGIS 3, la misma versión mayor que Supabase) y
levanta el contenedor `smartcity-db` en `127.0.0.1:54329`. Los datos quedan en el volumen
`smartcity-pgdata`. Además crea las bases `smartcity` (desarrollo) y `smartcity_test` (pruebas),
aplica migraciones y seeds y crea el rol `app_api_local`, que tiene **los mismos permisos mínimos que
la API tendrá en producción**. Es idempotente: se puede repetir.

Al final crea `apps/api/.env` con las direcciones de la base y claves aleatorias, válidas solo en tu
máquina. El archivo nunca se commitea. Si ya existe, no lo toca: cambiar las claves dejaría ilegibles
los correos ya cifrados.

| Comando | Qué hace |
|---|---|
| `pnpm db:local start` / `stop` / `status` | Levanta, detiene o consulta el contenedor |
| `pnpm db:local reset` | Borra el contenedor y el volumen y vuelve a hacer `setup` |
| `pnpm db:migrate` / `pnpm db:seed` | Migraciones y seeds sobre `DATABASE_ADMIN_URL` |
| `podman exec -it smartcity-db psql -U postgres smartcity` | Consola SQL, sin instalar psql en macOS |

El contenedor usa autenticación `trust`: es aceptable únicamente porque solo escucha en `127.0.0.1`
y es de desarrollo. En Supabase la conexión irá con contraseña y TLS.

### Dejar el equipo limpio

```bash
podman rm -f smartcity-db && podman volume rm smartcity-pgdata   # solo la base
podman machine rm                                                 # toda la máquina de Podman
```

## 3. Levantar la app

```bash
pnpm dev          # api en http://localhost:3000, web en http://localhost:5173 (proxy /api → api)
pnpm docs:api     # genera el portal de especificaciones en http://localhost:5173/docs/api/
pnpm postman:build  # colección en postman/ (ver docs/POSTMAN.md, entorno "local")
```

## 4. Antes de abrir un PR

La misma secuencia que el CI (`docs/QUALITY.md` §4):

```bash
DATABASE_TEST_ADMIN_URL=postgres://postgres@localhost:54329/smartcity_test REQUIRE_DB=1 \
  sh -c 'pnpm typecheck && pnpm lint && pnpm contracts:lint && pnpm test:scripts && pnpm test:coverage && pnpm --filter @sc/database test && pnpm quality && pnpm test:e2e && pnpm build && pnpm secrets:bundle'
```

`pnpm test:e2e` recorre las pantallas en un teléfono de 360 × 800 con la API y la base reales, y revisa la
accesibilidad con axe. Usa su propia base (`smartcity_e2e_test`) y deja las capturas en
`apps/web/test-results/pantallas/`. La primera vez instala el navegador:

```bash
pnpm --filter @sc/web exec playwright install chromium
```

Las pruebas de `database/` **borran el esquema** de la base que reciben: úsalas solo con `smartcity_test`.
El escaneo de secretos (gitleaks) corre en el CI sobre todo el historial; no hace falta instalarlo.

## 5. Servicios externos en local

| Servicio | En local | Al pasar a demo |
|---|---|---|
| PostgreSQL + PostGIS | `pnpm db:local` (Podman) | Supabase (proyectos dev y prod) |
| Storage de fotos | pendiente (HU-2xx): carpeta local ignorada por git detrás de la misma interfaz | Supabase Storage, bucket privado |
| Correo OTP | el código se muestra en la consola de la API, nunca en la respuesta | proveedor de correo con cuota |
| IA | pendiente (HU-3xx): analizador falso determinista; el real solo con `AI_API_KEY` | modelo según ADR-0005 |
| Hosting | `pnpm dev` | Vercel (HU-003) |

Así se trabaja sin gastar un peso: nada externo se llama mientras no haya variables configuradas.
