# API: convenciones, autenticación y errores

Contrato completo: [`packages/contracts/openapi.yaml`](../packages/contracts/openapi.yaml).
Portal de especificaciones: `/docs/api` (Scalar, generado desde el contrato).

## Convenciones

- Base: `https://<dominio>/api/v1`, del mismo origen que la PWA.
- JSON en `camelCase`. Fechas ISO 8601 en UTC. Coordenadas WGS84 (`lat`, `lng`).
- IDs: UUID v7.
- Paginación por cursor: `?limit=20&cursor=<opaco>` → `{ items, nextCursor }`. `limit` máximo 50.
- `Idempotency-Key` (UUID) recomendado en todos los `POST` que crean recursos. Repetir la misma
  clave devuelve la respuesta original.
- Operaciones largas: `202 Accepted` con `{ jobId }`, y se consulta `GET /jobs/{jobId}`.
- Versionado: `/v1` en la ruta. Un cambio incompatible crea `/v2`.

## Autenticación

1. `POST /auth/otp/request { email }` → `202`.
2. `POST /auth/otp/verify { email, code }` → `200` + `Set-Cookie: __Host-session=…`.
3. Todas las demás llamadas envían esa cookie (el navegador lo hace solo; en Postman se guarda
   automáticamente en el cookie jar).
4. `POST /auth/logout` revoca la sesión.

Sin cookie válida, cualquier ruta (salvo las 3 públicas) responde `401 AUTH_REQUIRED`.

## Formato de error (RFC 9457)

```json
{
  "type": "https://<dominio>/docs/api/errors#RATE_LIMITED",
  "title": "Demasiadas solicitudes",
  "status": 429,
  "code": "RATE_LIMITED",
  "detail": "Intenta de nuevo en 60 segundos.",
  "requestId": "01JD…",
  "errors": [{ "field": "location.lat", "message": "Debe estar entre -90 y 90" }]
}
```

`Content-Type: application/problem+json`. `errors[]` aparece solo en las validaciones. **Nunca**
incluye trazas de pila, SQL ni datos personales.

## Catálogo de errores

| HTTP | `code` | Cuándo |
|---|---|---|
| 400 | `VALIDATION_FAILED` | El cuerpo o los parámetros no cumplen el esquema |
| 400 | `INVALID_IMAGE` | El archivo no es una imagen permitida o está dañado |
| 401 | `AUTH_REQUIRED` | Falta la sesión o venció |
| 401 | `OTP_INVALID` | Código incorrecto o vencido (mensaje genérico) |
| 403 | `FORBIDDEN` | La sesión es válida, pero el rol o el recurso no lo permiten |
| 403 | `ORIGIN_REJECTED` | El header `Origin` no es el del sitio |
| 404 | `NOT_FOUND` | El recurso no existe o no es visible para quien pregunta |
| 409 | `ALIAS_TAKEN` | El alias ya está en uso |
| 409 | `INVALID_STATE` | La transición no se permite (por ejemplo, analizar un reporte ya confirmado) |
| 409 | `IDEMPOTENCY_CONFLICT` | La misma `Idempotency-Key` se usó con otro cuerpo |
| 413 | `PAYLOAD_TOO_LARGE` | La imagen supera 2 MB |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | Tipo de archivo no permitido |
| 422 | `OUT_OF_COVERAGE` | La ubicación está fuera de las comunas habilitadas |
| 422 | `MEDIA_REQUIRED` | Se pidió el análisis de un reporte sin foto |
| 429 | `RATE_LIMITED` | Se superó el rate limit (incluye `Retry-After`) |
| 429 | `AI_QUOTA_EXCEEDED` | El usuario agotó su cuota diaria de IA. El reporte queda guardado |
| 429 | `OTP_LOCKED` | Demasiados intentos fallidos de OTP |
| 500 | `INTERNAL_ERROR` | Error no previsto (se registra con su `requestId`) |
| 503 | `EMAIL_CAPACITY_REACHED` | Se alcanzó el tope diario de correos |
| 503 | `SERVICE_DEGRADED` | Una dependencia externa no responde |

Regla: `404` en vez de `403` cuando revelar que el recurso existe filtraría información (por
ejemplo, el borrador de otra persona).

## Endpoints del MVP

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| POST | `/auth/otp/request` | público | Pide un código OTP |
| POST | `/auth/otp/verify` | público | Verifica el código y crea la sesión |
| POST | `/auth/logout` | citizen | Revoca la sesión |
| GET | `/health` | público | Estado del servicio |
| GET | `/users/me` | citizen | Perfil propio (alias, nivel, XP, si falta completar el registro) |
| PATCH | `/users/me` | citizen | Cambiar el alias |
| POST | `/users/me/consent` | citizen | Aceptar la política de privacidad (versión) |
| GET | `/users/me/export` | citizen | Exportar los datos propios |
| DELETE | `/users/me` | citizen | Borrar la cuenta |
| GET | `/territory/communes` | citizen | Comunas habilitadas, con sus límites |
| GET | `/categories` | citizen | Categorías y subcategorías |
| POST | `/reports` | citizen | Crear un borrador de reporte (devuelve posibles duplicados) |
| POST | `/reports/{id}/media` | citizen (autor) | Subir la foto |
| POST | `/reports/{id}/analyze` | citizen (autor) | Pedir el análisis de IA (202) |
| POST | `/reports/{id}/confirm` | citizen (autor) | Aceptar o corregir el análisis |
| POST | `/reports/{id}/duplicate-of` | citizen (autor) | Marcar el borrador como duplicado de un reporte existente |
| GET | `/reports` | citizen | Reportes publicados (bbox, categoría, criticidad, cursor) |
| GET | `/reports/nearby` | citizen | Reportes publicados cerca de un punto |
| GET | `/reports/{id}` | citizen | Detalle público de un reporte |
| GET | `/users/me/reports` | citizen | Mis reportes, en cualquier estado |
| GET | `/jobs/{id}` | citizen (dueño) | Estado de un job |
| GET | `/seasons/current` | citizen | Temporada activa y sus misiones |
| GET | `/users/me/progress` | citizen | XP, nivel, misiones y transacciones |
| GET | `/moderation/queue` | moderator | Cola de moderación |
| POST | `/moderation/reports/{id}/decision` | moderator | Publicar u ocultar, con motivo |
| POST | `/moderation/reports/{id}/classify` | moderator | Clasificación manual |
| GET | `/admin/usage` | admin | Uso y costos |
| POST | `/internal/jobs/sweep` | cron (secreto) | Reintenta jobs atascados |
