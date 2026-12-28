# ADR-0010 — Personaje, créditos y administración entran al MVP

- Estado: Aceptada
- Fecha: 2026-12-27

## Contexto

El roadmap del PRD deja el avatar y la tienda en la Fase 5, el panel institucional en la Fase 6 y los
premios en la Fase 7. Sin una razón para volver, el ciclo del MVP termina al publicar un reporte.
Además, el catálogo del juego y las comunas deben poder cambiar sin programar.

## Decisión

1. **Mapa primero.** La app abre en el mapa a pantalla completa, sin esperar el GPS ni el ingreso.
   Los reportes siguen exigiendo sesión: no se agregan rutas públicas (ADR-0003).
2. **Accesos rápidos.** El botón "Reportar" ofrece los tipos más comunes. La elección es del
   ciudadano; la IA la contrasta después y no bloquea el envío.
3. **Cierre del ciclo.** Un reporte publicado se puede confirmar ("sigue ahí" o "ya se arregló"). Se
   adelanta solo esta parte de la validación comunitaria (PRD §20.1), con los estados del PRD §13.3:
   `resolution_pending` (resolución pendiente de verificación) y `resolution_verified` (solución
   verificada).
4. **Confirmar exige estar cerca y una foto.** Se pide GPS y una foto tomada en el momento. La
   cercanía es aproximada, porque el autor pudo mover el pin antes de publicar: se acepta hasta 100 m
   más la precisión informada por el GPS, con un tope de 50 m de precisión. Los valores son iniciales
   y van en `system_config`. La foto pasa por el mismo tratamiento que las demás: sin EXIF, bucket
   privado y moderación humana. No usa IA, para no sumar costo.
5. **Dos saldos separados.** El XP define el nivel y nunca se gasta. Los créditos urbanos (CU) se
   gastan en artículos cosméticos y viven en su propio ledger append-only e idempotente. No se compran
   con dinero, no se convierten en dinero ni se canjean por premios reales (PRD §17.2 y §19.2). Ambos se
   otorgan solo por aportes validados, con los montos del PRD §17.5.
6. **Avatar pixel art de 8 bits por capas** (PRD §16). Cada artículo es una imagen PNG o WebP con la
   misma plantilla. No se acepta SVG, porque puede contener scripts. La rareza es solo estética.
7. **La zona es la comuna, con límite real y editable.** Los límites oficiales se cargan una vez, con
   todas las comunas desactivadas salvo San Pedro de la Paz. El administrador activa, pausa y puede
   ajustar el límite sobre el mapa. El original oficial nunca se sobrescribe: el ajuste es una versión
   aparte, con autor, fecha y motivo, y se puede restaurar. Pausar impide reportes nuevos y conserva
   los anteriores.
8. **Administración** con rol `admin`: comunas, artículos, temporadas y misiones, todo auditado.

Siguen fuera: premios de patrocinadores y sorteos (requieren revisión jurídica), panel
institucional, reputación, analistas, metas por barrio y ubicación de otros jugadores.

## Privacidad

- La comuna se calcula en el teléfono con los límites de las comunas activas. La posición de la
  persona no se envía a nuestra API ni se guarda.
- Única excepción: al confirmar un reporte, la posición se envía, se compara y se descarta. Se guarda
  solo que la persona estaba dentro del rango, nunca las coordenadas, y no se escribe en los logs.
- El proveedor de teselas sí ve qué área del mapa se pide. Servir PMTiles propios (ADR-0007) lo evita.
- El permiso de GPS se pide con una explicación previa. Si ya fue concedido, el mapa se centra solo.
- Antes del ingreso se usa un encuadre inicial configurable; la cobertura se evalúa con la sesión
  iniciada, porque `GET /territory/communes` no es pública.

## Consecuencias

- El plan pasa de 8 a 11 sprints y aparece el hito H7 (Administración), que va antes de la vitrina.
- Más uso implica más moderación manual: ahora también se revisa la foto de cada confirmación.
- El GPS del teléfono se puede falsear. La cercanía reduce el abuso, pero no lo impide; por eso se
  exige además la foto y su revisión.
- Quien niega el GPS puede reportar moviendo el pin, pero no confirmar.
- `app_api` necesitará permisos de escritura acotados sobre las comunas.

## Contraste con el PRD completo

Se cargó el texto completo en `docs/PRD-v3.md` y se revisó contra esta decisión.

| Tema | PRD | Resultado |
|---|---|---|
| Fase del avatar, tienda, créditos y validación | Fase 5 (§27) | Se adelanta con este ADR |
| Activar otras comunas | Fase 8 (§27) | Se adelanta la herramienta; el piloto sigue siendo San Pedro de la Paz |
| Estados de resolución | §13.3 | Se usan los del PRD |
| Montos de XP y CU | §17.5 | Se usan los del PRD |
| Estilo del avatar | Pixel art de 8 bits (§16.1) | Se usa el del PRD |
| Premios reales | Sorteo con igualdad de oportunidades (§19) | Siguen en la Fase 7 y no se pagan con CU |
| Mapa público | §26 habla de "mapa público" | Los reportes requieren sesión por el ADR-0003, anterior a este |

Reparto de recompensas al resolver, interpretando §17.5 sin premiar dos veces la misma acción:
confirmación aceptada +5 XP / +2 CU; quien aportó la primera evidencia de reparación recibe
+30 XP / +12 CU en vez de lo anterior, cuando la solución queda verificada; el autor del reporte
recibe +20 XP / +10 CU en ese mismo momento.

## Pendiente

- Verificar la licencia y la precisión de los límites oficiales (IDE Chile primero; OpenStreetMap como
  alternativa) al tomar HU-801.
- Precios de los artículos.
- Probar en terreno el radio de 100 m y las 3 confirmaciones para verificar una solución.

## Cómo revertir

Las historias nuevas son independientes del ciclo de reporte. Si falta tiempo, se retiran primero
HU-804 y HU-805, y luego la tienda (HU-607), sin afectar el mapa ni los reportes.
