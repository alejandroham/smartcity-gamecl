---
name: contrato-api
description: Agregar o cambiar un endpoint siguiendo contract-first - primero openapi.yaml con sus errores, luego tipos generados, validación Zod, test de contrato, colección Postman y portal de especificaciones. Usar antes de implementar cualquier endpoint.
---

# Contract-first: de OpenAPI al código

## Orden obligatorio

1. **Editar `packages/contracts/openapi.yaml`**:
   - `operationId` en camelCase, `tags`, `summary` y una `description` con las reglas (límites,
     estados, permisos).
   - `security`: se hereda la global (`session`). **No** pongas `security: []` salvo en las 3 rutas
     públicas de `docs/SECURITY.md`.
   - Esquemas con `additionalProperties: false` en las entradas.
   - Respuestas: el éxito más **todos** los errores posibles, usando `components/responses`. Como
     mínimo 401, 429 y 500. Agrega 400, 403, 404, 409, 413, 415 y 422 según corresponda.
   - Las respuestas públicas no incluyen `email`, `fullName`, `ip`, `phone`, `rut`, `userId` ni
     `authorId`.
   - Agrega un `example` en las peticiones.
2. `pnpm contracts:lint`: Spectral con las reglas del proyecto.
3. `pnpm contracts:generate`: tipos en `packages/contracts/generated` (no se editan a mano).
4. Esquema Zod en `packages/validation` que coincida con el contrato. Hay un test que los compara.
5. Implementación con el skill `modulo-api`.
6. Test de contrato: la respuesta real se valida contra el esquema.
7. `pnpm postman:build` y, si el endpoint forma parte de un flujo, agrega el paso en
   `postman/flows/` con sus tests (ver `docs/POSTMAN.md`).
8. Actualiza la tabla de endpoints de `docs/API.md`.

## Cambios incompatibles

Quitar un campo, cambiar un tipo o volver obligatorio algo opcional es un cambio incompatible.
En el MVP se permite mientras no haya clientes externos, pero se anota en `CHANGELOG.md`.
Después de la demo pública, un cambio incompatible exige `/v2`.
