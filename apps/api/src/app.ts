import 'reflect-metadata';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { type Env, loadEnv } from './platform/config/env';

export const API_PREFIX = 'api/v1';

/**
 * Express solo debe leer X-Forwarded-For detrás de un proxy que la reescriba (Vercel). En cualquier
 * otro lugar el cliente la controla y podría falsificar req.ip para saltarse los rate limits por IP.
 */
export function trustProxySetting(env: NodeJS.ProcessEnv = process.env): number | false {
  return env.VERCEL === '1' ? 1 : false;
}

export async function createApp(env: Env = loadEnv()): Promise<INestApplication> {
  return configureApp(await NestFactory.create(AppModule.register(env), { logger: ['error', 'warn', 'log'] }));
}

export function configureApp(app: INestApplication): INestApplication {
  app.setGlobalPrefix(API_PREFIX);
  const http = app.getHttpAdapter().getInstance();
  http.disable('x-powered-by');
  http.set('trust proxy', trustProxySetting());
  return app;
}
