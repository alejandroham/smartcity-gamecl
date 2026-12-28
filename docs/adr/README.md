# Registro de decisiones de arquitectura (ADR)

Cada decisión que cambia o precisa el PRD queda escrita aquí: contexto, decisión, consecuencias y
cómo revertirla. Formato: `NNNN-titulo.md`. Estados: Propuesta, Aceptada, Reemplazada.

| ADR | Decisión | Estado |
|---|---|---|
| [0001](0001-vercel-sin-contenedores.md) | Primera etapa 100% en Vercel; contenedores (Podman) después | Aceptada |
| [0002](0002-supabase-como-postgres.md) | Supabase solo como PostgreSQL + PostGIS + Storage, con salida a Postgres puro | Aceptada |
| [0003](0003-autenticacion-default-deny.md) | OTP propio, sesión en cookie HttpOnly y default-deny en todos los endpoints | Aceptada |
| [0004](0004-contract-first-openapi.md) | Contract-first con OpenAPI, portal de especificaciones y Postman generado | Aceptada |
| [0005](0005-ia-desacoplada-y-presupuesto.md) | IA de visión detrás de un puerto, con cuotas y presupuesto diario | Propuesta (falta elegir modelo) |
| [0006](0006-asincronia-en-serverless.md) | Trabajos asíncronos en Postgres con `waitUntil` y barrido programado | Aceptada |
| [0007](0007-mapas-maplibre-osm.md) | MapLibre GL con teselas abiertas | Aceptada |
| [0008](0008-seguimiento-agil.md) | Backlog en GitHub Projects (Trello como alternativa) | Propuesta |
| [0009](0009-desarrollo-local-con-podman.md) | Desarrollo local con la base en Podman (sin Homebrew) | Aceptada |
| [0010](0010-juego-y-administracion-en-el-mvp.md) | Personaje, créditos y administración de comunas y catálogo entran al MVP | Aceptada |
