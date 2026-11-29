// Escanea el bundle de apps/web en busca de secretos (CLAUDE.md regla 1, docs/SECURITY.md).
// Uso: node scripts/scan-bundle.mjs apps/web/dist
import { readdirSync, readFileSync, statSync, realpathSync } from 'node:fs';
import { join, relative } from 'node:path';

export const PATTERNS = [
  ['JWT (por ejemplo anon o service_role de Supabase)', /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ['Clave de Anthropic', /sk-ant-[A-Za-z0-9_-]{10,}/],
  ['Clave secreta genérica (sk_live, sk-...)', /\bsk[-_](?:live|proj|test)?[-_]?[A-Za-z0-9]{20,}/],
  ['Clave publicable/secreta de Supabase', /\bsb_(?:publishable|secret)_[A-Za-z0-9_-]{10,}/],
  ['Access key de AWS/S3', /\bAKIA[0-9A-Z]{16}\b/],
  ['Cadena de conexión a PostgreSQL', /postgres(?:ql)?:\/\/[^\s"'`]+:[^\s"'`]+@/],
  ['Clave privada', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['Nombre de variable secreta', /\b(?:SERVICE_ROLE|DATABASE_URL|DATABASE_ADMIN_URL|AI_API_KEY|ANTHROPIC_API_KEY|EMAIL_ENCRYPTION_KEY|SESSION_SECRET)\b/],
];

export function findSecrets(text) {
  return PATTERNS.filter(([, pattern]) => pattern.test(text)).map(([name]) => name);
}

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (/\.(js|mjs|css|html|json|map|webmanifest|txt)$/.test(entry)) yield path;
  }
}

function main(dir) {
  if (!dir) throw new Error('Uso: node scripts/scan-bundle.mjs <carpeta del bundle>');
  const findings = [];
  for (const file of walk(dir)) {
    for (const name of findSecrets(readFileSync(file, 'utf8'))) findings.push(`${relative(process.cwd(), file)}: ${name}`);
  }
  for (const f of findings) console.error(`Posible secreto en el bundle → ${f}`);
  console.log(findings.length ? `${findings.length} hallazgos.` : `Bundle limpio: ${dir}`);
  if (findings.length) process.exit(1);
}

if (import.meta.filename === realpathSync(process.argv[1])) main(process.argv[2]);
