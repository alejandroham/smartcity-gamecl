# Desarrollo local

Etapa actual: **todo corre en la máquina**. Supabase y Vercel se crean al pasar a la etapa de demo
(HU-003, sprint S8). El código ya es portable: la base es PostgreSQL + PostGIS puro y la API no
depende de nada propio de Supabase (ADR-0002).

## 1. Requisitos (macOS, una sola vez)

```bash
brew install pnpm postgresql@18 postgis gitleaks
```

Node 24 lo descarga pnpm automáticamente (`devEngines` en `package.json`); no hace falta nvm.

## 2. Base de datos local

```bash
pnpm install
pnpm db:local setup
```

`setup` crea `.local/pgdata` (ignorado por git), levanta PostgreSQL en `localhost:54329`, crea las
bases `smartcity` (desarrollo) y `smartcity_test` (pruebas), aplica migraciones y seeds y crea el rol
`app_api_local`, que tiene **los mismos permisos mínimos que la API tendrá en producción**. Es
idempotente: se puede repetir.

Al final imprime las variables. Cópialas en `apps/api/.env` (nunca se commitea):

```bash
DATABASE_URL=postgres://app_api_local@localhost:54329/smartcity
DATABASE_ADMIN_URL=postgres://postgres@localhost:54329/smartcity
DATABASE_TEST_ADMIN_URL=postgres://postgres@localhost:54329/smartcity_test
```

| Comando | Qué hace |
|---|---|
| `pnpm db:local start` / `stop` / `status` | Levanta, detiene o consulta el servidor |
| `pnpm db:local reset` | Borra `.local/pgdata` y vuelve a hacer `setup` |
| `pnpm db:migrate` / `pnpm db:seed` | Migraciones y seeds sobre `DATABASE_ADMIN_URL` |

El servidor escucha solo en `localhost` y usa autenticación `trust`: es aceptable únicamente
porque es local. En Supabase la conexión irá con contraseña y TLS.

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
  sh -c 'pnpm typecheck && pnpm lint && pnpm contracts:lint && pnpm test:scripts && pnpm test:coverage && pnpm --filter @sc/database test && pnpm quality && pnpm build && pnpm secrets:bundle'
gitleaks git . --redact
```

Las pruebas de `database/` **borran el esquema** de la base que reciben: úsalas solo con `smartcity_test`.

## 5. Servicios externos en local

| Servicio | En local | Al pasar a demo |
|---|---|---|
| PostgreSQL + PostGIS | `pnpm db:local` | Supabase (proyectos dev y prod) |
| Storage de fotos | pendiente (HU-2xx): carpeta local ignorada por git detrás de la misma interfaz | Supabase Storage, bucket privado |
| Correo OTP | pendiente (HU-101): el código se muestra en la consola de la API, nunca en la respuesta | proveedor de correo con cuota |
| IA | pendiente (HU-3xx): analizador falso determinista; el real solo con `AI_API_KEY` | modelo según ADR-0005 |
| Hosting | `pnpm dev` | Vercel (HU-003) |

Así se trabaja sin gastar un peso: nada externo se llama mientras no haya variables configuradas.
