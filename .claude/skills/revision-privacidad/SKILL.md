---
name: revision-privacidad
description: Checklist de seguridad y privacidad que se aplica antes de cerrar cualquier cambio que toque endpoints, datos, logs, fotos, secretos o costos. Usar siempre antes de abrir o aprobar un PR.
---

# Revisión de seguridad y privacidad

Recorre la lista sobre el diff completo. Cada punto se responde **sí**, **no aplica** o **falla**,
y el resultado se pega en la descripción del PR. Un solo "falla" bloquea el merge.

## Secretos
- [ ] Ninguna clave, token, contraseña ni URL con credenciales en el diff (incluidos tests,
      fixtures y docs).
- [ ] `apps/web` no lee ninguna variable que no empiece con `VITE_PUBLIC_`, y ninguna de esas es
      sensible.
- [ ] Toda variable de entorno nueva está en `.env.example` (vacía) y la valida `ConfigModule`.

## Acceso
- [ ] No hay `@Public()` nuevo. Si lo hay, existe un ADR y está en la tabla de `docs/SECURITY.md`.
- [ ] Toda ruta nueva tiene `@RateLimit` con valores de `docs/COSTOS.md`.
- [ ] La autorización por recurso (¿es el autor?, ¿tiene el rol?) está en el caso de uso.
- [ ] Ante un recurso ajeno se responde 404, no 403, si revelar su existencia filtra información.

## Datos personales
- [ ] Las respuestas usan mapeadores de lista blanca. No aparece `email`, `fullName`, `ip`, `authorId`,
      `gpsAccuracyM` ni la ubicación del usuario.
- [ ] No se agregan columnas con datos personales fuera de `private_user_data`.
- [ ] Los logs nuevos no incluyen cuerpos de petición, tokens, cookies ni coordenadas exactas.
- [ ] Los errores no incluyen la entrada del usuario, SQL ni trazas.

## Fotos y archivos
- [ ] Se valida el tipo por firma de bytes y el tamaño máximo.
- [ ] Se re-codifica sin EXIF antes de guardar.
- [ ] Solo buckets privados; el acceso es por URL firmada corta.
- [ ] Nada se publica sin moderación humana.

## Costos
- [ ] Toda llamada a un servicio pagado (IA, correo) pasa por cuota, presupuesto e interruptor.
- [ ] No hay polling más rápido de lo que indica `retryAfterMs`.

## Integridad
- [ ] Las tablas append-only no reciben `UPDATE` ni `DELETE`.
- [ ] Las acciones sensibles se registran en `audit_logs`.
- [ ] Los `POST` que crean recursos respetan `Idempotency-Key`.

## Pruebas
- [ ] Hay un test que llama la ruta sin sesión y espera 401.
- [ ] Hay un test que excede el rate limit y espera 429.
- [ ] Hay un test que verifica que la respuesta no contiene datos personales.
