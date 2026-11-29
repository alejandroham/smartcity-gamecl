-- 0002 — Cerrar los objetos que crea PostGIS en public (revisión del PR #47).
-- CREATE EXTENSION postgis deja spatial_ref_sys, geometry_columns y geography_columns legibles por
-- PUBLIC. En Supabase eso los expone a la Data API con la anon key, y spatial_ref_sys no tiene RLS:
-- si alguien alterara el SRID 4326, todas las consultas geography quedarían mal.
-- Nota Supabase: si el dueño de la extensión es supabase_admin, ejecuta esto con un rol que tenga
-- GRANT OPTION sobre esas tablas; si falla, la migración se detiene (no se ignora en silencio).

REVOKE ALL ON spatial_ref_sys, geometry_columns, geography_columns FROM anon, authenticated, PUBLIC;
GRANT SELECT ON spatial_ref_sys, geometry_columns, geography_columns TO app_api;
