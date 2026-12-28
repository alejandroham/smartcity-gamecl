import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC = 'isPublic';

/**
 * Marca una ruta como pública. Solo se permite en las rutas de docs/SECURITY.md §2;
 * test/architecture.test.ts falla si aparece otra.
 */
export const Public = () => SetMetadata(IS_PUBLIC, true);
