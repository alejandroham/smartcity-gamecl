# ADR-0004 — Contract-first con OpenAPI

- Estado: Aceptada
- Fecha: 2026-11-28

## Decisión

1. `packages/contracts/openapi.yaml` (OpenAPI 3.1) es la **fuente de verdad** de la API. Se escribe
   y se revisa **antes** de implementar el endpoint.
2. A partir del contrato se generan:
   - tipos TypeScript compartidos (`openapi-typescript`) para web y api,
   - el cliente tipado del frontend (`openapi-fetch`),
   - la colección Postman (`openapi-to-postmanv2`), ver `docs/POSTMAN.md`,
   - el **portal de especificaciones** (Scalar), publicado como página estática en `/docs/api`.
3. Los esquemas de validación (Zod, en `packages/validation`) se prueban contra el contrato. Un test
   de contrato falla si una respuesta real de la API no cumple su esquema.
4. **Errores:** formato único RFC 9457 (`application/problem+json`) con un `code` estable del
   catálogo de `docs/API.md`. Todo endpoint del contrato declara sus errores posibles.
5. `pnpm contracts:lint` (Spectral) y el test de reglas del contrato corren en CI. Reglas propias: todo endpoint tiene
   `security`, salvo los tres públicos; todo endpoint declara 401, 429 y 500; ningún esquema de
   respuesta contiene campos como `email`, `fullName`, `ip` o `phone`.

## Portal de especificaciones

El portal muestra para cada endpoint qué se pide, cómo se pide, qué responde y qué errores puede
devolver, con ejemplos. En producción el botón "probar" queda desactivado. Se prueba con Postman o
en el entorno de preview.
