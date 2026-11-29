# ADR-0007 — Mapas con MapLibre GL y teselas abiertas

- Estado: Aceptada
- Fecha: 2026-11-28

## Decisión

- MapLibre GL JS (licencia abierta, sin clave obligatoria).
- Teselas vectoriales de un proveedor gratuito sin clave (por ejemplo OpenFreeMap) o un archivo
  PMTiles de la comuna, servido como archivo estático desde Vercel. El PMTiles sirve además para el
  modo sin conexión de la Fase 2.
- Atribución de OpenStreetMap siempre visible.
- Prohibido usar proveedores que exijan una clave en el navegador. Si algún día se usa uno, la
  clave debe restringirse por dominio y quedar registrada en un ADR.
- Los límites de la comuna y los sectores se cargan desde fuentes abiertas (OpenStreetMap o la IDE
  de Chile), con su fuente y licencia registradas en `data_sources` (PRD §6.3).
