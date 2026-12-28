import { createHmac } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { ENV, type Env } from '../config/env';
import { Database } from '../db/database';
import type { RateLimiter, RateRule } from './rate-limiter';

type HitRow = { hits: number; max: number; retry_after: number };

/** Ventana fija con contador atómico en Postgres (docs/COSTOS.md §2). */
@Injectable()
export class PostgresRateLimiter implements RateLimiter {
  constructor(
    @Inject(Database) private readonly database: Database,
    @Inject(ENV) private readonly env: Env,
  ) {}

  async hit(rule: RateRule, subject: string): Promise<number | null> {
    const [row] = await this.database.db.execute<HitRow>(sql`
      WITH rule AS (
        SELECT (value -> ${rule}::text ->> 0)::int AS max, (value -> ${rule}::text ->> 1)::int AS secs
        FROM system_config WHERE key = 'rate_limits' AND value ? ${rule}::text
      ), slot AS (
        SELECT max, secs, to_timestamp(floor(extract(epoch FROM now()) / secs) * secs) AS start FROM rule
      ), counted AS (
        INSERT INTO rate_limit_buckets AS b (bucket_key, window_start, expires_at)
        SELECT ${this.bucketKey(rule, subject)}, start, start + make_interval(secs => secs) FROM slot
        ON CONFLICT (bucket_key, window_start) DO UPDATE SET hits = b.hits + 1
        RETURNING hits, expires_at
      )
      SELECT hits, max, ceil(extract(epoch FROM expires_at - now()))::int AS retry_after FROM counted, slot`);
    // Una regla sin configurar es un error, no un permiso sin límite.
    if (!row) throw new Error(`Falta la regla de rate limit ${rule}`);
    return row.hits > row.max ? Math.max(1, row.retry_after) : null;
  }

  /** Nunca se guarda la IP ni el correo, solo un HMAC truncado. */
  private bucketKey(rule: RateRule, subject: string): string {
    return createHmac('sha256', this.env.RATE_LIMIT_HMAC_KEY).update(`${rule}:${subject}`).digest('hex').slice(0, 32);
  }
}
