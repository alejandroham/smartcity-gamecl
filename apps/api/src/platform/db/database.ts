import { Inject, Injectable, type OnApplicationShutdown } from '@nestjs/common';
import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { customType } from 'drizzle-orm/pg-core';
import postgres from 'postgres';
import { ENV, type Env } from '../config/env';

export const bytea = customType<{ data: Buffer }>({ dataType: () => 'bytea' });

/** Conexión única del proceso. Se abre con la primera consulta. */
@Injectable()
export class Database implements OnApplicationShutdown {
  private readonly client: postgres.Sql;
  readonly db: PostgresJsDatabase;

  constructor(@Inject(ENV) env: Env) {
    // prepare: false, porque el pooler de Supabase en modo transacción no admite sentencias preparadas.
    this.client = postgres(env.DATABASE_URL, { max: 5, prepare: false, onnotice: () => {} });
    this.db = drizzle(this.client);
  }

  async onApplicationShutdown(): Promise<void> {
    await this.client.end();
  }
}

const UNIQUE_VIOLATION = '23505';

/** Drizzle envuelve el error de Postgres en `cause`. */
export function isUniqueViolation(error: unknown): boolean {
  const cause = error instanceof Error ? error.cause : undefined;
  return cause instanceof postgres.PostgresError && cause.code === UNIQUE_VIOLATION;
}
