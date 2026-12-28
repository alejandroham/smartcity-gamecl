# Backlog ágil del MVP

Plataforma: GitHub Projects (ADR-0008). Versión importable: [`backlog.csv`](backlog.csv).
Jerarquía: **Épica → Feature → Historia → Tareas**. Sprints de 1 semana. Puntos en Fibonacci.
Prioridad MoSCoW: M (must), S (should), C (could).

## Definition of Ready

- Historia en formato "Como… quiero… para…", con criterios Gherkin.
- Endpoint(s) descritos en `openapi.yaml` (si aplica), con sus errores.
- Diseño de pantalla esbozado (si aplica).
- Estimada y sin dependencias bloqueantes.

## Definition of Done

- Tests primero (TDD). Unitarias, integración y contrato en verde.
- Quality gates en verde: CRAP < 10, jscpd, Stryker en dominio, gitleaks y bundle sin secretos.
- Checklist `revision-privacidad` completado en el PR.
- Contrato, colección Postman y README del módulo actualizados.
- Desplegado en preview y probado con Postman o en un teléfono real.
- Accesible (axe sin violaciones) si tiene UI.

---

## E0 — Plataforma y cimientos (H0)

**F0.1 Repositorio y CI**
- **HU-001** (M, 3) Como desarrollador quiero un monorepo pnpm con `web`, `api` y `packages`, para
  trabajar con tipos compartidos.
- **HU-002** (M, 5) Como desarrollador quiero un CI con quality gates, para que nada sin probar
  llegue a `main`.
  ```gherkin
  Escenario: un secreto en el código bloquea el PR
    Dado un PR que agrega "sk-ant-..." en cualquier archivo
    Cuando corre el CI
    Entonces el job gitleaks falla y el PR no se puede mergear
  ```
- **HU-003** (M, 3) Como desarrollador quiero que web y api se desplieguen en Vercel con preview por
  PR, para probar cada cambio en un entorno real.
  _Postergada a S11, el sprint final (decisión del 2026-11-29; era S8 antes del ADR-0010): primero
  todo en local; Supabase y Vercel se crean al pasar a la etapa de demo. Ver `docs/DESARROLLO-LOCAL.md`._

**F0.2 Base de datos**
- **HU-004** (M, 5) Como desarrollador quiero migraciones versionadas con PostGIS y RLS deny-all,
  para que la base sea portable y esté cerrada por defecto.
  ```gherkin
  Escenario: la anon key no puede leer datos
    Dado una tabla del esquema public
    Cuando se consulta con el rol anon de Supabase
    Entonces la consulta devuelve 0 filas o es rechazada
  ```
- **HU-005** (M, 3) Como desarrollador quiero seeds de territorio (San Pedro de la Paz) y de las 8
  categorías, para tener datos base.
- **HU-006** (S, 3) Como responsable quiero respaldos nocturnos cifrados, para recuperar la demo si
  algo falla.

**F0.3 Portal de especificaciones y Postman**
- **HU-007** (M, 3) Como integrador quiero un portal `/docs/api` generado desde OpenAPI, para saber
  qué se pide, cómo, qué responde y qué errores hay.
- **HU-008** (M, 3) Como QA quiero la colección Postman generada y los flujos paso a paso, para
  probar la integración.

## E1 — Identidad y privacidad (H1)

**F1.1 Ingreso con OTP**
- **HU-101** (M, 5) Como ciudadano quiero ingresar con mi correo y un código, para no tener que
  recordar contraseñas.
  ```gherkin
  Escenario: ingreso exitoso
    Dado que pedí un código para mi correo
    Cuando ingreso el código correcto antes de 5 minutos
    Entonces quedo con sesión iniciada y veo mi perfil

  Escenario: no se revela si el correo existe
    Cuando pido un código para un correo que no está registrado
    Entonces recibo la misma respuesta que para uno registrado

  Escenario: bloqueo por intentos
    Dado que ingresé un código incorrecto 5 veces
    Cuando ingreso el código correcto
    Entonces recibo "OTP_LOCKED" y debo pedir un código nuevo
  ```
- **HU-102** (M, 3) Como plataforma quiero rate limit en el pedido de códigos, para que los bots no
  agoten la cuota de correo.
- **HU-103** (M, 3) Como ciudadano quiero cerrar mi sesión, para proteger mi cuenta en un equipo
  compartido.

**F1.2 Default-deny**
- **HU-104** (M, 3) Como responsable de seguridad quiero que toda ruta exija sesión salvo las 3
  públicas, para que no existan endpoints expuestos por error.
  ```gherkin
  Escenario: una ruta nueva sin @Public es privada
    Dado un endpoint nuevo sin decorador
    Cuando se llama sin cookie
    Entonces responde 401 AUTH_REQUIRED

  Escenario: el test de arquitectura detecta rutas públicas no autorizadas
    Dado un endpoint marcado @Public que no está en la lista permitida
    Cuando corre la suite
    Entonces el test falla
  ```

**F1.3 Perfil y alias**
- **HU-105** (M, 3) Como ciudadano quiero elegir un alias, para participar sin mostrar mi identidad.
- **HU-106** (M, 2) Como ciudadano quiero aceptar la política de privacidad y declarar que soy mayor
  de edad, para usar la plataforma de forma informada.
- **HU-107** (S, 3) Como ciudadano quiero exportar mis datos, para ejercer mi derecho de acceso.
- **HU-108** (M, 3) Como ciudadano quiero borrar mi cuenta, para que mis datos personales se
  eliminen.
  ```gherkin
  Escenario: borrar la cuenta anonimiza los reportes publicados
    Dado que tengo un reporte publicado
    Cuando borro mi cuenta
    Entonces mis datos privados se eliminan
    Y el reporte sigue en el mapa sin alias
  ```

## E2 — Reportar un problema (H2)

**F2.1 Crear reporte**
- **HU-201** (M, 5) Como ciudadano quiero tomar o elegir una foto, para mostrar el problema.
  ```gherkin
  Escenario: la foto se reduce antes de subirla
    Dado una foto de 4000 px y 5 MB
    Cuando la selecciono
    Entonces se sube una versión de 1024 px y menos de 400 KB
  ```
- **HU-202** (M, 5) Como ciudadano quiero marcar la ubicación con el GPS y ajustar el pin, para
  indicar dónde está el problema y no dónde estoy yo.
- **HU-203** (M, 3) Como ciudadano quiero elegir una categoría y describir el problema, para dar
  contexto.
- **HU-204** (M, 5) Como plataforma quiero eliminar los metadatos EXIF y validar el tipo real del
  archivo, para proteger la privacidad y evitar archivos maliciosos.
  ```gherkin
  Escenario: se elimina la ubicación de la foto
    Dado una foto con coordenadas GPS en sus metadatos
    Cuando se guarda
    Entonces la imagen almacenada no contiene EXIF
  ```
- **HU-205** (M, 2) Como plataforma quiero rechazar ubicaciones fuera de las comunas activas, para
  mantener el alcance del piloto.
- **HU-207** (M, 3) Como ciudadano quiero accesos rápidos por tipo de problema, para reportar en pocos
  toques. Incluye agregar la subcategoría "rayado" al catálogo.
  ```gherkin
  Escenario: reporto un hoyo desde el mapa
    Dado que tengo sesión iniciada
    Cuando toco "Reportar" y elijo "Hoyo"
    Entonces se abre la foto con la subcategoría "bache" ya elegida

  Escenario: no tengo sesión
    Cuando toco "Reportar" sin haber ingresado
    Entonces se me pide ingresar y luego vuelvo al tipo que elegí
  ```

**F2.2 Duplicados**
- **HU-206** (M, 5) Como ciudadano quiero ver si ya existe un reporte igual cerca, para sumarme en
  vez de duplicarlo.
  ```gherkin
  Escenario: reporte cercano de la misma categoría
    Dado un reporte publicado de "alumbrado" a 12 m
    Cuando creo un reporte de "alumbrado" en mi ubicación
    Entonces se me pregunta "¿Es este mismo problema?"
    Y puedo confirmarlo o seguir con el mío
  ```

## E3 — Análisis con IA (H3)

**F3.1 Análisis asíncrono**
- **HU-301** (M, 8) Como ciudadano quiero que la IA sugiera la categoría y la gravedad, para
  reportar más rápido.
- **HU-302** (M, 5) Como plataforma quiero procesar el análisis en segundo plano con reintentos,
  para no bloquear la app.
- **HU-303** (M, 3) Como plataforma quiero calcular la criticidad en el dominio con
  `0.40G + 0.35R + 0.25E`, para que la regla sea auditable y configurable.

**F3.2 Control de costos**
- **HU-304** (M, 5) Como responsable quiero cuotas por usuario y un presupuesto diario de IA, para
  no gastar más de lo disponible.
  ```gherkin
  Escenario: se agota el presupuesto diario
    Dado que el gasto de IA del día alcanzó AI_DAILY_BUDGET_USD
    Cuando un ciudadano pide un análisis
    Entonces el reporte pasa a "pendiente de revisión manual"
    Y no se llama a la IA
  ```
- **HU-305** (M, 3) Como responsable quiero reutilizar el análisis de una foto idéntica, para no
  pagar dos veces.
- **HU-306** (S, 3) Como admin quiero ver el uso y el costo de IA del día y del mes, para decidir
  cuándo ajustar los límites.

**F3.3 Confirmación**
- **HU-307** (M, 5) Como ciudadano quiero aceptar o corregir la sugerencia, para que el reporte sea
  correcto.
  ```gherkin
  Escenario: corrijo la categoría
    Dado que la IA sugirió "mobiliario urbano"
    Cuando la cambio por "infraestructura vial"
    Entonces se guardan ambas versiones en el historial del reporte
  ```
- **HU-308** (S, 5) Como equipo quiero un set de 30 fotos etiquetadas para evaluar la IA, para
  elegir el modelo más económico que cumpla.

## E4 — Mapa (H2)

- **HU-401** (M, 5) Como ciudadano quiero ver los reportes publicados en un mapa, para conocer los
  problemas de mi barrio.
- **HU-402** (S, 3) Como ciudadano quiero filtrar por categoría y criticidad, para encontrar lo que
  me interesa.
- **HU-403** (M, 3) Como ciudadano quiero ver la ficha de un reporte, para conocer su detalle.
- **HU-404** (M, 2) Como ciudadano quiero ver mis propios reportes y su estado, para saber en qué
  van.
- **HU-405** (M, 3) Como ciudadano quiero que la app abra en el mapa y se ubique donde estoy, para
  empezar de inmediato.
  ```gherkin
  Escenario: el mapa no espera al GPS
    Cuando abro la app
    Entonces veo el mapa y los accesos rápidos antes de que responda el GPS

  Escenario: estoy fuera de las comunas activas
    Dado que ingresé y permití el GPS
    Cuando mi posición no está en una comuna activa
    Entonces veo "Aún no llegamos a tu comuna" y puedo explorar una activa
    Y mi posición no se envía a la API

  Escenario: no permito el GPS
    Cuando niego el permiso
    Entonces puedo elegir entre las comunas activas
  ```
- **HU-406** (M, 8) Como ciudadano quiero indicar en terreno si un problema sigue ahí o ya se
  arregló, para mantener el mapa al día. Exige GPS y una foto del momento (ADR-0010).
  ```gherkin
  Escenario: confirmo estando cerca
    Dado un reporte publicado que no es mío
    Y estoy a 60 m de su punto, que pudo ajustarse a mano
    Cuando indico "Sigue ahí" y tomo una foto
    Entonces mi confirmación queda pendiente de moderación
    Y mis coordenadas no se guardan

  Escenario: estoy lejos
    Dado que estoy a 500 m del punto
    Cuando intento confirmar
    Entonces la acción es rechazada y se me pide acercarme

  Escenario: el GPS es impreciso o no está permitido
    Cuando la precisión supera los 50 m o niego el permiso
    Entonces no puedo confirmar y se me explica por qué

  Escenario: no puedo confirmar mi propio reporte
    Cuando intento confirmar un reporte mío
    Entonces la acción es rechazada y no gano XP ni créditos
  ```
- **HU-407** (M, 3) Como ciudadano quiero saber que un problema que reporté o confirmé fue resuelto,
  para ver el efecto de mi aporte.
  ```gherkin
  Escenario: primer aviso de reparación
    Cuando moderación acepta el primer "ya se arregló"
    Entonces el reporte pasa a "resolución pendiente de verificación"

  Escenario: la comunidad verifica la solución
    Dado un reporte con 2 avisos aceptados de "ya se arregló"
    Cuando se acepta el de una tercera persona, y ninguna es la autora
    Entonces el reporte pasa a "solución verificada"
    Y quienes aportaron ven el aviso dentro de la app

  Escenario: avisos repetidos de la misma persona
    Cuando una persona avisa tres veces "ya se arregló"
    Entonces cuenta una sola vez
  ```

## E5 — Moderación (H5)

- **HU-501** (M, 5) Como moderador quiero una cola de reportes y confirmaciones con su foto, para
  revisar antes de publicar.
- **HU-502** (M, 3) Como moderador quiero publicar u ocultar un reporte con un motivo, para mantener
  la calidad y la privacidad.
  ```gherkin
  Escenario: ninguna foto se publica sin moderación
    Dado un reporte confirmado
    Cuando no ha sido moderado
    Entonces no aparece en el mapa ni en GET /reports
  ```
- **HU-503** (M, 3) Como moderador quiero clasificar a mano los reportes sin análisis de IA, para
  que la app funcione aunque no haya presupuesto.
- **HU-504** (M, 2) Como responsable quiero que toda decisión de moderación quede auditada, para
  garantizar la trazabilidad (PRD §13.4).

## E6 — Juego (H4)

- **HU-601** (M, 5) Como ciudadano quiero ganar XP cuando se publica mi reporte, para sentir que mi
  aporte cuenta.
  ```gherkin
  Escenario: no se duplica la recompensa
    Dado que mi reporte ya otorgó +50 XP
    Cuando el evento de publicación se procesa de nuevo
    Entonces mi XP no cambia
  ```
- **HU-602** (M, 3) Como ciudadano quiero ver mi nivel y cuánto me falta para el siguiente, para
  tener una meta.
- **HU-603** (M, 5) Como ciudadano quiero ver la temporada activa y sus misiones, para saber qué
  hacer.
- **HU-604** (S, 3) Como ciudadano quiero ganar XP al confirmar un reporte existente, para
  incentivar la validación.
- **HU-605** (M, 5) Como ciudadano quiero ganar créditos por aportes validados, para gastarlos sin
  perder mi nivel. Montos del PRD §17.5.
  ```gherkin
  Escenario: el XP y los créditos son independientes
    Dado que tengo 100 XP y 50 créditos
    Cuando gasto 30 créditos
    Entonces tengo 100 XP y 20 créditos

  Escenario: el evento se procesa dos veces
    Cuando la publicación de un reporte se procesa de nuevo
    Entonces mis créditos no cambian
  ```
- **HU-606** (M, 8) Como ciudadano quiero crear y vestir a mi personaje pixel art, para
  sentirlo propio.
  _Reemplaza a HU-704._
  ```gherkin
  Escenario: equipo un artículo
    Dado que tengo una polera
    Cuando la equipo
    Entonces mi personaje la muestra en el perfil y en mi mapa

  Escenario: artículo que no tengo
    Cuando intento equipar un artículo que no es mío
    Entonces la acción es rechazada
  ```
- **HU-607** (M, 5) Como ciudadano quiero obtener artículos con mis créditos, para personalizar a mi
  personaje.
  ```gherkin
  Escenario: créditos insuficientes
    Dado que tengo 10 créditos
    Cuando intento obtener un artículo de 50
    Entonces la compra es rechazada y mi saldo no cambia

  Escenario: doble toque
    Cuando la misma compra llega dos veces
    Entonces se descuenta una sola vez
  ```

## E7 — Vitrina para concursos (H6)

- **HU-701** (S, 3) Como presentador quiero un modo demo con datos ficticios que se puedan
  reiniciar, para mostrar la app sin datos reales.
- **HU-702** (S, 3) Como jurado quiero un recorrido guiado de 3 minutos, para entender el valor de
  la propuesta.
- **HU-703** (C, 5) Como jurado quiero ver un adelanto del modo emergencia con puntos de encuentro,
  para entender la visión completa.
- **HU-704** — Reemplazada por HU-606 (ADR-0010).

## E8 — Administración (H7)

Todo exige rol `admin` y queda en `audit_logs` (ADR-0010).

**F8.1 Territorio**
- **HU-801** (M, 5) Como responsable quiero cargar los límites oficiales de las comunas, para partir
  de límites reales. Reemplaza el límite aproximado de San Pedro de la Paz.
  ```gherkin
  Escenario: carga inicial
    Cuando ejecuto la carga
    Entonces todas las comunas quedan con su límite, fuente y licencia
    Y solo San Pedro de la Paz está activa

  Escenario: repito la carga
    Dado que un admin activó otra comuna y ajustó su límite
    Cuando ejecuto la carga de nuevo
    Entonces esa comuna sigue activa y conserva su ajuste
  ```
- **HU-802** (M, 5) Como admin quiero buscar una comuna, ver su límite y activarla o pausarla, para
  crecer sin programar.
  ```gherkin
  Escenario: pauso una comuna
    Dado una comuna activa con reportes publicados
    Cuando la pauso
    Entonces los reportes nuevos se rechazan con "OUT_OF_COVERAGE"
    Y los anteriores se conservan

  Escenario: un ciudadano intenta activarla
    Cuando alguien sin rol admin llama al endpoint
    Entonces la acción es rechazada
  ```
- **HU-806** (M, 8) Como admin quiero ajustar el límite de una comuna sobre el mapa, para corregir
  bordes sin perder el original oficial.
  ```gherkin
  Escenario: corrijo un borde
    Cuando muevo los puntos del límite y guardo con un motivo
    Entonces la cobertura usa el límite ajustado
    Y queda registrado quién lo cambió y cuándo

  Escenario: restauro el límite oficial
    Dado una comuna con el límite ajustado
    Cuando elijo restaurar
    Entonces vuelve a usarse el límite oficial

  Escenario: límite inválido
    Cuando guardo un polígono que se cruza a sí mismo o que invade otra comuna activa
    Entonces no se guarda y se explica el motivo
  ```

**F8.2 Catálogo y juego**
- **HU-803** (M, 8) Como admin quiero subir y publicar ropa y accesorios, para renovar el juego sin
  programar. Campos: imagen, tipo, rareza (solo estética), precio, nivel requerido
  y vigencia.
  ```gherkin
  Escenario: publico un artículo
    Dado una imagen PNG con las medidas de la plantilla
    Cuando completo sus datos y lo publico
    Entonces aparece en la tienda sin desplegar la app

  Escenario: imagen no válida
    Cuando subo un SVG o una imagen con otras medidas
    Entonces se rechaza y se explica el motivo

  Escenario: retiro un artículo
    Cuando retiro un artículo de la tienda
    Entonces quienes ya lo tienen lo conservan
  ```
- **HU-804** (S, 5) Como admin quiero crear temporadas y misiones, para mantener vivo el juego.
  ```gherkin
  Escenario: fechas inválidas
    Cuando creo una temporada que termina antes de empezar
    Entonces no se guarda y se explica el motivo
  ```
- **HU-805** (S, 3) Como admin quiero asignar misiones, temporadas y artículos a una o más comunas,
  para adaptar el juego a cada lugar.
  ```gherkin
  Escenario: contenido de otra comuna
    Dado una misión asignada solo a San Pedro de la Paz
    Cuando exploro otra comuna activa
    Entonces la misión no aparece
  ```

## Plan de sprints (estimado, 1 persona)

| Sprint | Hito | Historias | Puntos |
|---|---|---|---|
| S1 | H0 | HU-001, 002, 004, 005, 007, 008 | 22 |
| S2 | H1 | HU-101…106, 108 | 22 |
| S3 | H2 | HU-201…205, 207 | 23 |
| S4 | H2 | HU-206, 401…405 | 21 |
| S5 | H3 | HU-301…305 | 24 |
| S6 | H3 + H5 | HU-307, 308, 501…504 | 23 |
| S7 | H4 | HU-406, 601…604 | 24 |
| S8 | H4 | HU-407, 605…607 (con artículos de prueba) | 21 |
| S9 | H7 | HU-801, 802, 805, 806 | 21 |
| S10 | H7 + H6 | HU-803, 804, 107, 306 | 19 |
| S11 | H6 | HU-003, 006, 701, 702 | 12 |
