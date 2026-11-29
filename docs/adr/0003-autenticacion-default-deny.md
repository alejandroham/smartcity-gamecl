# ADR-0003 — OTP propio, sesión en cookie y default-deny

- Estado: Aceptada
- Fecha: 2026-11-28
- Implementa: PRD §21.2

## Decisión

- **Registro e ingreso con correo y OTP de 6 dígitos**, sin contraseñas. El OTP vence en 5 minutos y
  se guarda como hash (HMAC-SHA256 con secreto del servidor). Máximo 5 intentos por código; al
  quinto fallo el código se invalida.
- **Respuesta idéntica** exista o no la cuenta ("si el correo es válido, te enviamos un código"),
  para que nadie pueda averiguar quién está registrado.
- **Sesión opaca:** un token aleatorio de 256 bits en la cookie `__Host-session` (HttpOnly, Secure,
  SameSite=Strict, Path=/). En la base se guarda solo su hash. Expira a los 7 días sin uso y a los
  30 días en total. Se puede revocar.
- **Sin JWT en el navegador** y sin tokens en `localStorage`.
- **Guard global `SessionGuard`**: todo endpoint exige sesión. Las únicas excepciones llevan el
  decorador `@Public()` y son `POST /auth/otp/request`, `POST /auth/otp/verify` y `GET /health`.
  Un test de arquitectura recorre todas las rutas de Nest y falla si aparece otra ruta pública.
- **Roles (RBAC):** `citizen`, `moderator`, `admin`, con un `RolesGuard` y el decorador `@Roles()`.
- **CSRF:** mismo origen + `SameSite=Strict` + verificación del header `Origin` en métodos que
  escriben.

## Por qué no Supabase Auth

Amarra la identidad al proveedor (ADR-0002), expone claves en el cliente y no permite separar la
identidad privada del perfil público como exige el PRD §5.2.

## Correo

Proveedor transaccional con plan gratuito (por ejemplo Resend), detrás del puerto `EmailSender`.
En local, los códigos se imprimen en la consola con el correo enmascarado, nunca en producción.
