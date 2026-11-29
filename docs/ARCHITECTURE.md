# Arquitectura

Monolito modular (PRD §22.1), desplegado en Vercel (ADR-0001) sobre Supabase usado como PostgreSQL
(ADR-0002). Todos los diagramas están en Mermaid y se ven directamente en GitHub.

## 1. Contexto (C4 nivel 1)

```mermaid
flowchart TB
  ciudadano([Ciudadano<br/>PWA en el teléfono])
  moderador([Moderador / Admin])
  plataforma[[Plataforma de Inteligencia Territorial]]
  ia[(API de Claude<br/>análisis de imágenes)]
  correo[(Proveedor de correo<br/>OTP)]
  teselas[(Teselas OSM<br/>mapa base)]

  ciudadano -- reporta, consulta el mapa, juega --> plataforma
  moderador -- modera y clasifica --> plataforma
  plataforma -- foto reducida + instrucciones --> ia
  plataforma -- código OTP --> correo
  ciudadano -- descarga teselas --> teselas
```

## 2. Contenedores (C4 nivel 2)

```mermaid
flowchart LR
  subgraph Navegador
    pwa[apps/web<br/>React + Vite PWA<br/>sin secretos]
  end

  subgraph Vercel
    cdn[CDN / Firewall<br/>reglas de rate limit]
    static[Sitio estático<br/>apps/web]
    api[apps/api<br/>NestJS en Vercel Function]
    sched[Schedule cada 15 min]
    docs[Portal de especificaciones<br/>Scalar /docs/api]
  end

  subgraph Supabase
    db[(PostgreSQL + PostGIS<br/>RLS deny-all)]
    st[(Storage<br/>buckets privados)]
  end

  pwa -->|HTTPS mismo origen /api/*<br/>cookie __Host-session| cdn
  cdn --> static
  cdn -->|rewrite /api/*| api
  sched -->|/internal/jobs/sweep<br/>secreto de cron| api
  api -->|pooler, usuario app_api| db
  api -->|S3 API, URLs firmadas 60 s| st
  api -->|ANTHROPIC_API_KEY<br/>solo en el servidor| ia[(Claude API)]
  api --> mail[(Correo OTP)]
```

## 3. Componentes de `apps/api` (C4 nivel 3)

Cada módulo sigue la misma estructura en capas. Las dependencias apuntan siempre hacia adentro.

```mermaid
flowchart TB
  subgraph modulo["Módulo (ej. reports)"]
    http[http/<br/>controllers, DTO, guards]
    app[application/<br/>casos de uso]
    dom[domain/<br/>entidades, reglas, puertos]
    infra[infrastructure/<br/>repositorios Drizzle, adaptadores]
  end
  http --> app --> dom
  infra -. implementa puertos .-> dom
```

| Módulo | Responsabilidad | Tablas principales |
|---|---|---|
| `identity` | OTP, sesiones, alias, cuenta privada | users, private_user_data, public_profiles, otp_codes, sessions |
| `territory` | Comunas, sectores, categorías | regions, provinces, communes, sectors, categories, subcategories |
| `reports` | Crear reporte, media, duplicados, mapa | reports, report_media, report_events, report_relationships |
| `analysis` | Análisis de IA, cuotas, caché | ai_analyses, ai_usage |
| `jobs` | Cola en Postgres | jobs |
| `game` | Temporadas, misiones, XP, niveles | seasons, missions, mission_participations, experience_transactions |
| `moderation` | Cola, decisiones | moderation_actions |
| `platform` | Auditoría, rate limit, configuración, salud | audit_logs, rate_limit_buckets, system_config |

Elementos transversales: `SessionGuard` global, `RolesGuard`, `RateLimitGuard`,
`ProblemDetailsFilter` (errores RFC 9457), `PiiRedactingLogger` y `AuditInterceptor`.

## 4. Secuencia: login con OTP

```mermaid
sequenceDiagram
  autonumber
  participant U as PWA
  participant A as API
  participant DB as Postgres
  participant M as Correo
  U->>A: POST /auth/otp/request {email}
  A->>A: rate limit (IP hash + email hash)
  A->>DB: guarda hash(OTP), vence en 5 min
  A->>M: envía código
  A-->>U: 202 (misma respuesta exista o no la cuenta)
  U->>A: POST /auth/otp/verify {email, code}
  A->>DB: compara hash, intentos ≤ 5, invalida el código
  A->>DB: crea sesión (hash del token)
  A-->>U: 200 + Set-Cookie __Host-session (HttpOnly, Secure, Strict)
```

## 5. Secuencia: reporte con análisis de IA

```mermaid
sequenceDiagram
  autonumber
  participant U as PWA
  participant A as API
  participant DB as Postgres
  participant S as Storage
  participant IA as Claude
  U->>U: reduce la foto a 1024 px, WebP
  U->>A: POST /reports {category?, description, location, accuracy}
  A->>DB: reporte en estado draft + evento
  A-->>U: 201 {id, possibleDuplicates[]}
  U->>A: POST /reports/{id}/media (multipart)
  A->>A: valida MIME por firma, tamaño ≤ 2 MB, re-codifica sin EXIF, sha256
  A->>S: guarda en bucket privado
  U->>A: POST /reports/{id}/analyze
  A->>DB: verifica cuota del usuario y presupuesto global
  A->>DB: crea job (clave de idempotencia = reportId)
  A-->>U: 202 {jobId}
  Note over A: waitUntil: procesa después de responder
  A->>DB: ¿ya existe un análisis con este sha256?
  alt caché
    A->>DB: reutiliza el análisis
  else nuevo
    A->>IA: imagen + prompt (salida estructurada)
    IA-->>A: {category, G, R, E, confidence...}
    A->>DB: guarda ai_analyses + ai_usage (tokens y costo)
  end
  A->>A: criticidad = 0.40G + 0.35R + 0.25E (dominio)
  loop backoff
    U->>A: GET /jobs/{jobId}
  end
  A-->>U: {status: done, analysis}
  U->>A: POST /reports/{id}/confirm {accepted | corrections}
  A->>DB: evento confirmed → cola de moderación
```

## 6. Estados del reporte (MVP)

```mermaid
stateDiagram-v2
  [*] --> draft
  draft --> analyzing: analyze
  analyzing --> analyzed: IA ok
  analyzing --> pending_manual_review: sin cuota / IA falla
  analyzed --> confirmed: ciudadano confirma o corrige
  pending_manual_review --> confirmed: moderador clasifica
  confirmed --> published: moderación aprueba
  confirmed --> hidden: moderación rechaza (con motivo)
  published --> hidden: moderación (con motivo)
  published --> [*]
```

Cada transición crea una fila en `report_events`, que es append-only. Ningún estado se modifica
sin su evento.

## 7. Modelo de datos del MVP

```mermaid
erDiagram
  users ||--|| private_user_data : "datos privados (cifrados)"
  users ||--|| public_profiles : "alias, nivel"
  users ||--o{ sessions : ""
  users ||--o{ reports : "autor (interno)"
  communes ||--o{ sectors : ""
  communes ||--o{ reports : ""
  categories ||--o{ subcategories : ""
  categories ||--o{ reports : ""
  reports ||--o{ report_media : ""
  reports ||--o{ report_events : "append-only"
  reports ||--o{ ai_analyses : ""
  reports ||--o{ report_relationships : "posibles duplicados"
  users ||--o{ experience_transactions : "append-only"
  seasons ||--o{ missions : ""
  missions ||--o{ mission_participations : ""
  reports ||--o{ moderation_actions : ""

  users {
    uuid id PK
    text status
    text role
    timestamptz created_at
  }
  private_user_data {
    uuid user_id PK
    bytea email_encrypted
    bytea email_hmac UK
    timestamptz consent_at
    timestamptz adult_confirmed_at
  }
  public_profiles {
    uuid user_id PK
    text alias UK
    int level
  }
  reports {
    uuid id PK
    uuid author_id FK
    geography location "Point 4326, GIST"
    real gps_accuracy_m
    text category_id
    text status
    numeric criticality
    boolean is_demo
  }
  experience_transactions {
    uuid id PK
    uuid user_id FK
    int amount
    text reason
    text idempotency_key UK
  }
```

Convenciones: UUID v7 como clave primaria, `geography(Point, 4326)` con índice GIST, `created_at` y
`updated_at` en todas las tablas, soft delete solo donde el PRD exige trazabilidad.

## 8. Despliegue y entornos

```mermaid
flowchart LR
  dev[Rama feature] -->|PR| ci[GitHub Actions<br/>tests + quality gates<br/>+ gitleaks + contracts:lint]
  ci -->|ok| prev[Vercel Preview<br/>Supabase dev]
  prev -->|merge a main| prod[Vercel Production<br/>Supabase prod]
  prod --> backup[pg_dump nocturno cifrado]
```

| Variable (solo en Vercel, `apps/api`) | Uso |
|---|---|
| `DATABASE_URL` | Pooler de Supabase, usuario `app_api` |
| `STORAGE_S3_*` | Credenciales S3 de Supabase Storage |
| `ANTHROPIC_API_KEY`, `AI_MODEL`, `AI_ENABLED` | Análisis de IA |
| `AI_DAILY_BUDGET_USD`, `AI_USER_DAILY_QUOTA` | Control de costos |
| `EMAIL_API_KEY`, `EMAIL_FROM` | OTP |
| `SESSION_SECRET`, `OTP_HMAC_SECRET`, `PII_ENCRYPTION_KEY`, `PII_HMAC_KEY` | Criptografía |
| `CRON_SECRET` | Protege `/internal/*` |

`apps/web` no tiene variables secretas. Solo usa `VITE_PUBLIC_*` no sensibles (por ejemplo la URL
de las teselas).

## 9. Estructura del monorepo

```
apps/
  web/                 PWA (React, Vite, Tailwind, MapLibre)
  api/                 NestJS (módulos por dominio, en capas)
packages/
  contracts/           openapi.yaml + tipos generados
  validation/          esquemas Zod compartidos
  config/              eslint, tsconfig, stryker, jscpd
database/
  migrations/          SQL versionado (Drizzle)
  seeds/               territorio, categorías, temporada, datos demo
postman/               colección y entornos generados
docs/                  esta documentación, ADR
.claude/skills/        skills del proyecto
```
