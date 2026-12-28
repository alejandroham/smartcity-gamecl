# Seguridad, privacidad y protección de datos

Implementa PRD §21. Estas reglas valen para todo el código. El skill `revision-privacidad` las
convierte en un checklist que se aplica antes de cerrar cada cambio.

## 1. Secretos

| Regla | Cómo se verifica |
|---|---|
| Ningún secreto en el repositorio | `gitleaks` en pre-commit y en CI. `.env*` en `.gitignore`, salvo `.env.example` vacío |
| Ningún secreto en el frontend | El CI busca en el bundle de `apps/web` patrones de claves (`sk-`, `eyJ`, `service_role`, `SUPABASE`); si encuentra uno, falla el build |
| Secretos solo en las variables de entorno de Vercel del proyecto `apps/api` | Revisión del ADR y del checklist |
| Rotación | Toda clave tiene responsable y fecha de rotación en un registro privado (no en el repo) |
| Claves distintas por entorno | dev/preview y prod nunca comparten claves |

## 2. Autenticación y autorización (ADR-0003)

- **Default-deny:** `SessionGuard` global. Las únicas rutas públicas son:

  | Método | Ruta | Protección adicional |
  |---|---|---|
  | POST | `/api/v1/auth/otp/request` | Rate limit estricto por IP y por correo, respuesta idéntica, Vercel BotID |
  | POST | `/api/v1/auth/otp/verify` | Rate limit, 5 intentos por código, bloqueo progresivo |
  | GET | `/api/v1/health` | Sin datos: solo `{status}` |

  `/internal/*` no es pública: exige el header `Authorization: Bearer ${CRON_SECRET}` y rechaza
  cualquier otro origen. El mapa, los reportes y los perfiles **requieren sesión**.
- Un test de arquitectura recorre las rutas registradas en Nest y falla si aparece una ruta pública
  que no esté en esta tabla.
- **RBAC:** `citizen` < `moderator` < `admin`. Los cambios de rol se auditan.
- **Autorización por recurso:** un ciudadano solo puede editar sus propios borradores. Las
  comprobaciones se hacen en el caso de uso, no en el controller.

## 3. Protección de los datos de las personas

| Dato | Dónde vive | Protección |
|---|---|---|
| Correo | `private_user_data.email_encrypted` | AES-256-GCM con `PII_ENCRYPTION_KEY`; búsqueda por `email_hmac` (HMAC-SHA256) |
| Alias, nivel | `public_profiles` | Es lo único visible para otros usuarios |
| IP | En ningún lado en claro | Solo HMAC truncado, para rate limit, con vida de 24 h |
| Ubicación del usuario | No se guarda | Al confirmar un reporte se compara y se descarta (ADR-0010). En los reportes se guarda la ubicación del **incidente**, que el usuario puede mover en el mapa (PRD §10.3) |
| Precisión GPS | `reports.gps_accuracy_m` | No se expone públicamente |
| Fotos originales | Bucket `report-media-private` | Sin EXIF, re-codificadas, acceso por URL firmada de 60 s y solo para el autor y la moderación |
| Fotos públicas | Bucket `report-media-public` | Solo tras aprobación humana, en una copia separada (PRD §10.4) |
| Autor de un reporte | `reports.author_id` | Nunca se expone. Hacia afuera solo aparece el alias, y solo si el usuario lo permite |

Reglas de API:
- Los DTO de respuesta son **listas blancas** explícitas. Nunca se serializa una entidad completa.
- El test de reglas del contrato (`packages/contracts/scripts/contract-rules.test.mjs`) rechaza cualquier campo de respuesta llamado `email`, `fullName`, `ip`, `phone`, `rut`,
  `userId` o `authorId` dentro de las respuestas públicas.
- Los errores nunca incluyen datos de entrada ni trazas de pila.

Reglas de logs:
- `PiiRedactingLogger` enmascara correos, tokens, cookies, coordenadas exactas y headers de
  autorización.
- No se registran cuerpos de peticiones de `/auth/*`.

## 4. Fotografías (PRD §10.4, §21.3)

1. El cliente reduce la imagen (máximo 1024 px en el lado mayor, WebP o JPEG, alrededor de 300 KB).
2. El servidor valida el tamaño (≤ 2 MB) y el **tipo real por firma de bytes** (no por extensión ni
   por `Content-Type`). Acepta JPEG, PNG, WebP y HEIC.
3. Re-codifica con `sharp`: elimina EXIF y GPS, normaliza la orientación y calcula el SHA-256.
4. Guarda en el bucket privado con un nombre aleatorio (UUID), nunca con el nombre original.
5. Moderación humana antes de cualquier publicación (en el MVP no hay difuminado automático).

## 5. Rate limiting

Ver `docs/COSTOS.md` §2. Hay dos capas: reglas del Firewall de Vercel en el borde y
`RateLimitGuard` en la API, con contadores atómicos en Postgres.

## 6. Cabeceras y transporte

- HTTPS obligatorio (Vercel), con HSTS.
- CSP estricta: `default-src 'self'`; `img-src 'self' blob: data:` más el dominio de las teselas;
  `connect-src 'self'` más las teselas; sin `unsafe-inline` en scripts.
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin`,
  `Permissions-Policy: camera=(self), geolocation=(self)`.
- Sin CORS: todo es del mismo origen. La API rechaza cualquier `Origin` que no sea el propio.

## 7. Integridad y auditoría (PRD §21.4)

- `report_events`, `experience_transactions`, `moderation_actions` y `audit_logs` son
  **append-only**: el usuario `app_api` no tiene permisos `UPDATE` ni `DELETE` sobre ellas.
- Las acciones sensibles (cambio de rol, moderación, borrado de cuenta, exportación) quedan en
  `audit_logs` con actor, acción, objetivo, fecha y motivo.
- Idempotencia: los `POST` que crean recursos aceptan el header `Idempotency-Key`.

## 8. Derechos de las personas (Ley 19.628 / Ley 21.719)

- Consentimiento explícito al registrarse, con la versión de la política guardada.
- Solo mayores de 18 años en la demo (declaración al registrarse). El tratamiento de datos de menores
  se aborda después, con revisión jurídica.
- `GET /users/me/export`: exportación de los datos propios en JSON.
- `DELETE /users/me`: borra los datos personales y anonimiza los reportes publicados (se conservan
  sin autor, porque son información de la ciudad).
- Retención: los OTP se borran a las 24 h, las sesiones vencidas a los 30 días y los buckets de rate
  limit a las 24 h.
- La política (borrador) está en `/privacidad`, `apps/web/src/screens/privacy.tsx`. Describe solo lo que la
  app hace hoy: si cambia qué datos se guardan, se actualiza el texto y se sube `POLICY_VERSION`
  (`packages/validation/src/rules.ts`), lo que vuelve a pedir el consentimiento.
- **Antes de abrir la demo al público:** revisión jurídica de la política de privacidad y de los
  términos de uso.

## 9. Respaldos y continuidad

- `pg_dump` nocturno desde GitHub Actions, cifrado con `age`, guardado en un bucket privado y
  conservado 14 días.
- Prueba de restauración una vez por hito.
