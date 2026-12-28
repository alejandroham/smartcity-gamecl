# Glosario del dominio

Una definición por término. El código usa el nombre en inglés de la segunda columna.

| Término | En el código | Definición |
|---|---|---|
| Reporte | `Report` | Problema urbano documentado por un ciudadano con foto, ubicación y descripción |
| Borrador | `draft` | Reporte creado que todavía no se envía a análisis ni a moderación |
| Ubicación del incidente | `location` | Punto donde está el problema; puede ser distinto de donde está el usuario |
| Análisis de IA | `AiAnalysis` | Sugerencia de categoría, G, R, E y confianza producida por la IA; nunca es definitiva |
| Gravedad (G) | `gravity` | Qué tan deteriorado se ve el elemento, de 1 a 5 |
| Riesgo potencial (R) | `risk` | Cuánto daño podría causar, de 1 a 5 |
| Exposición (E) | `exposure` | Cuántas personas están expuestas, de 1 a 5 |
| Criticidad (C) | `criticality` | `0.40G + 0.35R + 0.25E`, calculada por el dominio |
| Banda de confianza | `confidenceBand` | `reliable` (≥ 0,85), `warning` (0,65–0,84), `needs_evidence` (< 0,65) |
| Confirmación | `confirm` | El ciudadano acepta o corrige el análisis de IA |
| Posible duplicado | `possibleDuplicate` | Otro reporte de la misma categoría a menos de 40 m |
| Moderación | `moderation` | Revisión humana obligatoria antes de publicar |
| Publicado | `published` | Reporte visible en el mapa para usuarios con sesión |
| Confirmación comunitaria | `communityConfirmation` | Un ciudadano indica, con GPS cercano y foto, que un reporte publicado "sigue ahí" o "ya se arregló" |
| Resolución pendiente | `resolution_pending` | Hay al menos un aviso aceptado de reparación, aún sin verificar |
| Solución verificada | `resolution_verified` | Suficientes personas distintas del autor confirmaron la reparación |
| Alias | `alias` | Nombre público del ciudadano; lo único visible para otros |
| Identidad privada | `PrivateUserData` | Correo y consentimientos, cifrados y nunca expuestos |
| XP | `experience` | Experiencia acumulada, no gastable, que define el nivel |
| Transacción de XP | `ExperienceTransaction` | Movimiento inmutable de XP con clave de idempotencia |
| Créditos urbanos (CU) | `credits` | Saldo gastable en artículos; se gana con aportes validados y nunca se compra con dinero |
| Transacción de créditos | `CreditTransaction` | Movimiento inmutable de créditos con clave de idempotencia |
| Personaje | `Avatar` | Figura del ciudadano, formada por artículos en capas |
| Artículo | `CatalogItem` | Ropa o accesorio del personaje, administrado desde el portal |
| Temporada | `Season` | Periodo con una narrativa y un conjunto de misiones |
| Misión | `Mission` | Objetivo verificable dentro de una temporada |
| Límite ajustado | `boundaryOverride` | Versión del límite comunal editada por un admin; el oficial se conserva |
| Comuna activa | `enabledCommune` | Comuna habilitada por un admin; solo ahí se aceptan reportes nuevos |
| Cuota de IA | `aiQuota` | Análisis permitidos por usuario y día |
| Presupuesto de IA | `aiBudget` | Gasto máximo diario y mensual en IA |
| Job | `Job` | Trabajo asíncrono guardado en Postgres |
