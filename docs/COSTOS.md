# Control de costos y rate limits

El proyecto no tiene presupuesto. Todo lo que cuesta dinero tiene una cuota dura, un presupuesto y
un interruptor de apagado, y la aplicación **sigue funcionando** cuando un límite se alcanza.

## 1. Qué cuesta dinero y cómo se limita

| Recurso | Plan base | Riesgo | Control |
|---|---|---|---|
| IA de visión | Pago por token | El costo crece con el uso o con abuso | Cuotas, presupuesto diario, caché por hash, `AI_ENABLED` |
| Correo OTP | Plan gratuito con tope diario | Bots pidiendo códigos | Rate limit, BotID, tope diario propio |
| Supabase | Plan gratuito (base y storage limitados) | Fotos pesadas | Fotos ≤ 300 KB tras compresión, límite de reportes por usuario y día |
| Vercel | Hobby | Invocaciones y ancho de banda | Caché de estáticos, paginación, nada de polling agresivo |

## 2. Rate limits (valores iniciales, configurables en `system_config`)

| Ruta | Clave | Límite |
|---|---|---|
| `POST /auth/otp/request` | IP (HMAC) | 5 / 15 min |
| `POST /auth/otp/request` | correo (HMAC) | 3 / 15 min y 10 / día |
| `POST /auth/otp/verify` | IP | 10 / 15 min |
| `POST /reports` | usuario | 10 / día |
| `POST /reports/{id}/media` | usuario | 20 / día |
| `POST /reports/{id}/analyze` | usuario | 5 / día (= cuota de IA) |
| `GET /jobs/{id}` | usuario | 60 / min |
| `GET /reports`, `/reports/nearby` | usuario | 120 / min |
| Resto autenticado | usuario | 300 / min |

Implementación:
- **Borde:** reglas del Firewall de Vercel sobre `/api/v1/auth/*` (por IP), para cortar los bots
  antes de que se ejecute la función.
- **Aplicación:** `RateLimitGuard` con contador de ventana fija en Postgres (`rate_limit_buckets`,
  `INSERT … ON CONFLICT DO UPDATE … RETURNING`). Sin Redis en el MVP.
- La respuesta al exceder el límite es `429` con el código `RATE_LIMITED` y el header `Retry-After`.

## 3. Presupuesto de IA

```
AI_ENABLED=true
AI_MODEL=<por definir, ADR-0005>
AI_USER_DAILY_QUOTA=5
AI_DAILY_BUDGET_USD=1.00
AI_MONTHLY_BUDGET_USD=10.00
AI_MAX_IMAGE_PX=1024
AI_MAX_OUTPUT_TOKENS=400
```

Flujo de decisión antes de cada llamada a la IA:

```mermaid
flowchart TD
  A[analyze] --> B{¿AI_ENABLED?}
  B -- no --> M[pending_manual_review]
  B -- sí --> C{¿hay análisis con<br/>el mismo sha256?}
  C -- sí --> R[Reutilizar: costo 0]
  C -- no --> D{¿cuota del usuario<br/>disponible?}
  D -- no --> Q[429 AI_QUOTA_EXCEEDED<br/>el reporte se guarda igual]
  D -- sí --> E{¿presupuesto diario<br/>y mensual disponible?}
  E -- no --> M
  E -- sí --> F[Llamar a la IA]
  F --> G[Registrar tokens y costo<br/>en ai_usage]
```

- `ai_usage` guarda, para cada llamada, los tokens de entrada, salida y caché, el modelo y el costo
  estimado. El presupuesto se calcula sumando esa tabla, no estimando.
- El prompt de sistema es estable y va primero, para aprovechar el prompt caching.
- Solo se analiza **después** de que el usuario envía el reporte, nunca mientras escribe.
- Una sola imagen por análisis, ya reducida.
- Alertas: al llegar al 80% del presupuesto diario se registra un evento y se notifica al admin.

## 4. Correo

- Tope propio (`rate_limits.email_day` en `system_config`, 80 al día) por debajo del límite del plan gratuito del proveedor (por ejemplo, 80% del tope
  diario). Al alcanzarlo, `POST /auth/otp/request` responde `503 EMAIL_CAPACITY_REACHED`.
- En desarrollo no se envían correos: el código se imprime en la consola con el correo enmascarado.

## 5. Panel de costos (admin)

`GET /admin/usage` (rol `admin`): llamadas y costo de IA del día y del mes, correos enviados y
almacenamiento usado. Sirve para la demo y para decidir cuándo subir de plan.
