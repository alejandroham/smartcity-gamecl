# Probar la integración paso a paso con Postman

La colección se **genera desde el contrato** (`packages/contracts/openapi.yaml`), así que nunca queda
desactualizada. Encima se agrega una carpeta de flujos con scripts que encadenan las llamadas.

## Archivos

| Archivo | Qué es |
|---|---|
| `postman/smartcity-gamecl.collection.json` | Generado por `pnpm postman:build` (no editar a mano) |
| `postman/flows/*.json` | Flujos paso a paso con tests (se editan a mano) |
| `postman/env.local.json` | `baseUrl=http://localhost:5173/api/v1` |
| `postman/env.preview.json` | `baseUrl=https://<preview>.vercel.app/api/v1` |

Los entornos **no contienen secretos**. El correo de prueba y el OTP se escriben en variables
*current value* de tu Postman local, que no se sincronizan ni se commitean.

## Flujo 1 — Login

| Paso | Petición | Verifica | Guarda |
|---|---|---|---|
| 1 | `POST /auth/otp/request` | 202 y mensaje genérico | — |
| 2 | (local) leer el código en la consola de `pnpm dev`; en preview, en el buzón de prueba | — | `otp` |
| 3 | `POST /auth/otp/verify` | 200, cookie `__Host-session` presente | cookie (automático) |
| 4 | `GET /users/me` | 200, `needsOnboarding=true` en el primer ingreso | — |
| 5 | `POST /users/me/consent` | 204 | — |
| 6 | `PATCH /users/me {alias}` | 200, alias aplicado | — |
| 7 | `GET /users/me` sin cookie | **401 `AUTH_REQUIRED`** (prueba de default-deny) | — |

## Flujo 2 — Reporte con IA

| Paso | Petición | Verifica | Guarda |
|---|---|---|---|
| 1 | `POST /reports` | 201, `possibleDuplicates` es un arreglo | `reportId` |
| 2 | `POST /reports/{{reportId}}/media` con `fixtures/bache.jpg` | 201 | `mediaId` |
| 3 | `POST /reports/{{reportId}}/analyze` | 202 | `jobId` |
| 4 | `GET /jobs/{{jobId}}` (repetir hasta `done`) | `status=done`, `criticality = 0.40G+0.35R+0.25E` | — |
| 5 | `POST /reports/{{reportId}}/confirm {accepted:true}` | 200, `status=confirmed` | — |
| 6 | `GET /reports/{{reportId}}` | 404 mientras no se modere (no es público todavía) | — |

## Flujo 3 — Casos de error (cada uno es un test)

- Foto de 3 MB → `413 PAYLOAD_TOO_LARGE`.
- Un `.txt` renombrado como `.jpg` → `415 UNSUPPORTED_MEDIA_TYPE`.
- Una ubicación en Santiago → `422 OUT_OF_COVERAGE`.
- Seis análisis en el mismo día → `429 AI_QUOTA_EXCEEDED` en el sexto.
- Un OTP equivocado cinco veces → `429 OTP_LOCKED`.
- Un ciudadano que llama a `/moderation/...` → `403 FORBIDDEN`.
- Cada respuesta de error valida el esquema `Problem` y que **no** contenga `@`, `stack` ni `sql`.

## Automatización

`pnpm postman:test` ejecuta los flujos con Newman contra el preview. CI lo corre en cada PR
(`docs/QUALITY.md` §4).

## Importar en Postman

File → Import → `postman/smartcity-gamecl.collection.json`, luego los entornos. También se puede importar
`openapi.yaml` directamente, aunque eso no trae los scripts de los flujos.
