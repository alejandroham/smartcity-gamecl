# smartcity-gamecl

**Plataforma de Inteligencia Territorial y Resiliencia Urbana — MVP**
(`smartcity-gamecl` es el nombre de trabajo hasta definir el nombre comercial).

Piloto: San Pedro de la Paz, Región del Biobío, Chile.

Una PWA donde cualquier persona reporta un problema urbano con foto y ubicación. La IA lo clasifica,
la persona confirma, el reporte aparece en el mapa y suma experiencia en una temporada de misiones.

## Mapa de la documentación

| Documento | Contenido |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Reglas de trabajo para personas y agentes |
| [docs/DESARROLLO-LOCAL.md](docs/DESARROLLO-LOCAL.md) | Levantar todo en la máquina (base, api, web) |
| [docs/PRD-v3.md](docs/PRD-v3.md) | Documento rector del producto |
| [docs/MVP.md](docs/MVP.md) | Qué entra y qué no en el MVP, hitos y demo |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Diagramas C4, secuencias, despliegue y modelo de datos |
| [docs/API.md](docs/API.md) | Convenciones de la API, autenticación y catálogo de errores |
| [packages/contracts/openapi.yaml](packages/contracts/openapi.yaml) | Contrato OpenAPI (fuente de verdad) |
| [docs/POSTMAN.md](docs/POSTMAN.md) | Probar la integración paso a paso |
| [docs/SECURITY.md](docs/SECURITY.md) | Seguridad, privacidad y protección de datos |
| [docs/COSTOS.md](docs/COSTOS.md) | Rate limits, cuotas y presupuesto de IA |
| [docs/QUALITY.md](docs/QUALITY.md) | Clean Code, ub-mode, quality gates y CI |
| [docs/BACKLOG.md](docs/BACKLOG.md) | Épicas, features e historias (agile) |
| [docs/adr/](docs/adr/) | Registro de decisiones de arquitectura |

## Estado

Hito 0 (Sprint 1) en revisión. Desarrollo 100 % local por ahora; Supabase y Vercel llegan en la
etapa de demo. Para empezar (requiere Podman y pnpm, ver [docs/DESARROLLO-LOCAL.md](docs/DESARROLLO-LOCAL.md)):

```bash
pnpm install
pnpm db:local setup
pnpm dev
```
