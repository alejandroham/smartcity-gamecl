# Módulo `identity`

Ingreso con código por correo, sesiones, alias, consentimiento y borrado de cuenta (HU-101 a HU-106 y
HU-108, ADR-0003).

| Caso de uso | Endpoint |
|---|---|
| `RequestOtpUseCase` | `POST /auth/otp/request` |
| `VerifyOtpUseCase` | `POST /auth/otp/verify` |
| `AuthenticateSessionUseCase` | Lo usa `SessionGuard` en toda ruta privada |
| `ManageAccountUseCase` | `GET`, `PATCH` y `DELETE /users/me`, `POST /users/me/consent` |

Tablas: `users`, `private_user_data`, `public_profiles`, `otp_codes`, `sessions`.

## Decisiones

- **Registrarse e ingresar es lo mismo.** La cuenta se crea al verificar el primer código, así que
  pedirlo hace exactamente lo mismo exista o no la cuenta.
- **Un código vigente por correo.** Pedir otro reemplaza al anterior. El intento se gasta antes de
  comparar, para que las peticiones simultáneas no regalen intentos.
- **Nada legible en la base.** El correo se cifra con AES-256-GCM y se busca por su HMAC. Del código y
  del token de sesión se guarda solo un HMAC, cada uno con su propia clave.
- **El último uso de la sesión** se anota como mucho una vez por hora.
- **Borrar la cuenta** elimina correo, alias, códigos y sesiones. La fila de `users` queda sin datos
  personales, para sostener los reportes anonimizados cuando existan (HU-201).
- **La retención** se aplica al pedir un código, hasta que exista `/internal/jobs/sweep`.
- **Producción no arranca** mientras no haya proveedor de correo: el código solo se muestra en la
  consola de desarrollo.

## Pendiente

- El XP es 0 hasta que exista el ledger (HU-601).
- `RolesGuard` llega con la primera ruta que exija un rol (moderación).
- Exportar mis datos (HU-107).
