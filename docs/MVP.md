# Alcance del MVP

Objetivo (PRD §32): demostrar que la plataforma puede **recibir información confiable de la
ciudadanía, proteger la identidad de las personas, interpretar los datos y entregar valor**, en una
demo funcional y jugable, lista para presentar a concursos.

## El ciclo central

```mermaid
flowchart LR
  M[Abrir el mapa] --> A[Ingresar con OTP<br/>y elegir alias]
  A --> B[Elegir tipo, tomar foto<br/>y marcar ubicación]
  B --> C[IA sugiere categoría<br/>y criticidad]
  C --> D{Ciudadano<br/>confirma o corrige}
  D --> E[Moderación<br/>de la foto]
  E --> F[Reporte publicado<br/>en el mapa]
  F --> G[XP, créditos, nivel<br/>y misiones]
  F --> H[Vecinos confirman:<br/>sigue ahí o ya se arregló]
  H --> G
  G --> I[Personalizar<br/>el personaje]
  G --> B
```

## Qué entra

| # | Funcionalidad | Detalle en el MVP | Historias |
|---|---|---|---|
| 1 | Cuenta y alias | OTP por correo (6 dígitos, 5 min, hash, 5 intentos), alias único, identidad privada separada | E1 |
| 2 | Crear reporte | Accesos rápidos por tipo (hoyo, rayado, luminaria, basura, vereda, otro), foto (cámara o galería), compresión en el cliente, EXIF eliminado en el servidor, GPS más ajuste del pin, 8 categorías, descripción | E2 |
| 3 | Análisis con IA | Job asíncrono, salida estructurada, criticidad calculada en el dominio, umbrales de confianza | E3 |
| 4 | Confirmar o corregir | El ciudadano acepta o corrige la sugerencia, y ambas versiones quedan guardadas | E3 |
| 5 | Duplicados | PostGIS a menos de 40 m con la misma categoría: "¿es este mismo problema?". Nunca se rechaza un reporte automáticamente | E2 |
| 6 | Mapa | Pantalla de inicio: carga de inmediato y se centra en la persona si dio permiso de GPS. Reportes publicados con filtros por categoría y criticidad, más una ficha de detalle. El mapa base se ve sin sesión; los reportes la requieren | E4 |
| 7 | Moderación | Cola de fotos y reportes: publicar u ocultar con motivo, siempre auditado. Clasificación manual cuando no hay IA | E5 |
| 8 | Gamificación | Ledger de XP inmutable, 6 niveles, temporada "Recuperemos nuestra ciudad" con 5 misiones, perfil con historial. Créditos en un ledger aparte, avatar pixel art por capas y tienda de artículos | E6 |
| 9 | PWA | Instalable, mobile first desde 360 px, WCAG 2.2 AA, estados de carga, vacío y error | transversal |
| 10 | Privacidad y legal | Política de privacidad, términos, consentimiento al registrarse, solo mayores de 18, exportar y borrar la cuenta | E1 |
| 11 | Plataforma | Portal de especificaciones, colección Postman, CI con quality gates, respaldos | E0 |
| 12 | Confirmación comunitaria | "Sigue ahí" o "ya se arregló" en terreno: GPS cercano al punto (aproximado) y foto moderada. Resolución pendiente y solución verificada, con aviso a quienes aportaron | E4 |
| 13 | Administración | Activar o pausar comunas, con su límite oficial editable y restaurable; catálogo de artículos, temporadas y misiones. Todo auditado | E8 |

## Qué queda fuera (y cuándo vuelve)

| Módulo | Fase del PRD |
|---|---|
| Emergencias, protocolos, modo sin conexión | Fase 2 (posible adelanto en la vitrina, ver abajo) |
| Movilidad (GTFS), Data Hub, clima | Fase 3 |
| Agente de IA conversacional | Fase 4 |
| Reputación, analistas, validación comunitaria más allá de "sigue ahí / ya se arregló", metas por barrio | Fase 5 |
| Panel institucional (para municipios; no es el portal de administración del MVP) | Fase 6 |
| Patrocinadores, premios, sorteos (requieren revisión jurídica) | Fase 7 |
| Difuminado automático de rostros y patentes | Después del MVP. Mientras tanto, **ninguna foto se publica sin moderación humana** |
| Cola de reportes sin conexión | Fase 2 |

El modelo de datos queda listo para muchas comunas desde el día 1 (país → región → provincia →
comuna → sector). La zona de operación es la comuna, con su límite oficial, que un admin puede ajustar:
se cargan todas y solo se activa San Pedro de la Paz. Las demás se activan desde el administrador (ADR-0010).

## Hitos

| Hito | Entrega | Criterio de salida |
|---|---|---|
| H0 — Cimientos | Monorepo pnpm, apps vacías desplegadas en Vercel, Supabase dev/prod, migración inicial, CI con quality gates, portal de especificaciones vacío | Un PR pasa todos los gates y se despliega en preview |
| H1 — Identidad | OTP, sesión, alias, default-deny, rate limit, perfil `/users/me`, borrar cuenta | Flujo de login completo en Postman y en la PWA |
| H2 — Reportar | Subida de foto, EXIF, GPS, categorías, duplicados, mapa | Crear y ver un reporte en el mapa desde un teléfono real |
| H3 — IA | Job asíncrono, análisis, confirmar o corregir, cuotas y presupuesto | Set de evaluación de 30 fotos con ≥ 80% de acierto en categoría |
| H4 — Juego | Ledger XP, niveles, temporada y misiones, confirmación comunitaria, créditos, personaje y tienda | Completar una misión y vestir al personaje con un artículo comprado con créditos |
| H5 — Moderación | Cola, publicar u ocultar, auditoría, clasificación manual | Ninguna foto llega al mapa sin moderación |
| H7 — Administración (antes de H6) | Comunas, catálogo de artículos, temporadas y misiones | Activar una comuna y publicar un artículo sin tocar código |
| H6 — Vitrina | Modo demo con datos ficticios, recorrido guiado, landing del proyecto | Demo de 3 minutos sin tropiezos |

## Vitrina para concursos (H6, decisión pendiente)

Para que un jurado entienda la visión completa sin construir todos los módulos:

- **Modo demo:** cuentas y reportes ficticios marcados `is_demo`, que se pueden reiniciar.
- **Recorrido guiado** de 3 minutos: reportar → IA → mapa → misión cumplida.
- **Adelantos opcionales** con datos estáticos claramente rotulados "demo": un mapa de puntos de
  encuentro de tsunami a partir de información oficial publicada.

## Decisiones tomadas

| Tema | Decisión | ADR |
|---|---|---|
| Hosting | Vercel (web estática + NestJS como función) | 0001 |
| Base de datos | Supabase como PostgreSQL + PostGIS + Storage | 0002 |
| Autenticación | OTP propio, cookie HttpOnly, default-deny | 0003 |
| API | Contract-first OpenAPI, Scalar, Postman generado | 0004 |
| IA | Claude mediante un puerto desacoplado, con cuotas (modelo por definir) | 0005 |
| Asincronía | Jobs en Postgres + `waitUntil` + barrido cada 15 min | 0006 |
| Mapas | MapLibre + teselas abiertas | 0007 |
| Agile | GitHub Projects (Trello como alternativa) | 0008 |
| Juego y administración | Personaje, créditos, tienda y portal de administración entran al MVP | 0010 |

## Decisiones pendientes

1. Modelo de IA (ADR-0005).
2. Nombre comercial y dominio. Mientras tanto se usa el nombre de trabajo `smartcity-gamecl` (repositorio `alejandroham/smartcity-gamecl`).
3. Proveedor de correo OTP y dominio de envío.
4. Adelantos de la vitrina (sí o no).
5. Revisión jurídica de la política de privacidad (Ley 21.719) antes de abrir la demo al público.
6. Licencia y precisión de los límites oficiales: IDE Chile primero, OpenStreetMap como alternativa (ADR-0010).
7. Precios de los artículos y prueba en terreno del radio de confirmación (ADR-0010).
