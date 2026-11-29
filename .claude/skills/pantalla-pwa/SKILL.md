---
name: pantalla-pwa
description: Crear o modificar pantallas de apps/web (React + Vite + Tailwind PWA) mobile first, accesibles WCAG 2.2 AA, con cliente tipado desde OpenAPI y sin secretos. Usar en cualquier cambio de UI.
---

# Pantallas de la PWA

## Reglas

- **Mobile first desde 360 px.** Diseña primero para el teléfono y luego amplía con `sm:`/`md:`.
  Nunca hay scroll horizontal.
- **Sin secretos** y sin llamadas a servicios externos con clave. Solo `fetch` al mismo origen
  (`/api/v1`) mediante el cliente generado (`openapi-fetch` + tipos de `packages/contracts`).
- La sesión vive en una cookie HttpOnly: el frontend **no** lee, guarda ni envía tokens. Sin
  `localStorage` para datos de sesión ni personales.
- Cada pantalla tiene sus cuatro estados: **cargando**, **vacío**, **error** (con el mensaje según el
  `code` del catálogo y una acción para reintentar) y **listo**.
- Los errores 429 muestran cuándo se puede volver a intentar (`Retry-After`). El 401 lleva al login.
- Las imágenes se reducen en el cliente antes de subirlas (≤ 1024 px, WebP o JPEG de calidad 0,8).
- El polling de jobs respeta `retryAfterMs`, con backoff y un tope de 30 s.

## Accesibilidad (WCAG 2.2 AA)

- Contraste ≥ 4,5:1 en texto. Objetivos táctiles ≥ 44 × 44 px.
- Todos los controles tienen etiqueta. Los íconos solos llevan `aria-label`.
- Navegable con teclado, con foco visible.
- **El mapa tiene una alternativa en lista** con los mismos reportes (PRD §25.4).
- Los mensajes de estado usan `aria-live="polite"`.
- Lenguaje simple, en español de Chile, sin tecnicismos.

## Permisos del dispositivo

- La cámara y el GPS se piden **en el momento de usarlos**, con una explicación previa de para qué.
- Si el usuario niega el GPS, puede marcar el punto a mano en el mapa.
- Se muestra la precisión del GPS y se pide ajustar el pin si supera 50 m.

## Pruebas

- Componente: Vitest + Testing Library (comportamiento, no implementación).
- E2E: Playwright en viewport de 360 × 800 para los escenarios Gherkin de la historia.
- `axe` sin violaciones en cada pantalla nueva.
