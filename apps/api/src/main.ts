import { createApp } from './app';
import { loadEnv } from './platform/config/env';

async function bootstrap(): Promise<void> {
  const env = loadEnv();
  const app = await createApp(env);
  await app.listen(env.PORT);
}

void bootstrap();
