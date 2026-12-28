// Publica el portal de especificaciones en apps/web/public/docs/api (ADR-0004).
// Todo queda local: sin CDN, sin scripts inline (CSP estricta).
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSpec } from './load-spec.mjs';

const OUT = fileURLToPath(new URL('../../../apps/web/public/docs/api', import.meta.url));
const STANDALONE = fileURLToPath(
  new URL('../node_modules/@scalar/api-reference/dist/browser/standalone.js', import.meta.url),
);

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'openapi.json'), JSON.stringify(loadSpec(), null, 2));
cpSync(STANDALONE, join(OUT, 'standalone.js'));
writeFileSync(
  join(OUT, 'init.js'),
  `Scalar.createApiReference('#app', { url: './openapi.json', hideClientButton: true, hideTestRequestButton: true, hideDarkModeToggle: false });\n`,
);
writeFileSync(
  join(OUT, 'index.html'),
  `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>API smartcity-gamecl</title>
  </head>
  <body>
    <div id="app"></div>
    <script src="./standalone.js"></script>
    <script src="./init.js"></script>
  </body>
</html>
`,
);
console.log(`Portal escrito en ${OUT}`);
