// Reglas propias del contrato (ADR-0004, docs/SECURITY.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSpec, operations } from './load-spec.mjs';

const spec = loadSpec();
const ops = operations(spec);

export const PUBLIC_ROUTES = ['GET /health', 'POST /auth/otp/request', 'POST /auth/otp/verify'];
const FORBIDDEN_RESPONSE_FIELDS = ['email', 'ip', 'phone', 'rut', 'userId', 'authorId', 'fullName', 'legalName', 'gpsAccuracyM'];

const key = ({ method, path }) => `${method.toUpperCase()} ${path}`;
const isPublic = ({ op }) => Array.isArray(op.security) && op.security.length === 0;

function resolve(node, seen = new Set()) {
  if (!node || typeof node !== 'object') return node;
  if (node.$ref) {
    if (seen.has(node.$ref)) return {};
    const target = node.$ref.replace('#/', '').split('/').reduce((acc, part) => acc[part], spec);
    return resolve(target, new Set([...seen, node.$ref]));
  }
  return node;
}

function propertyNames(schema, seen = new Set()) {
  const s = resolve(schema, seen);
  if (!s || typeof s !== 'object') return [];
  const own = Object.keys(s.properties ?? {});
  const nested = [
    ...Object.values(s.properties ?? {}),
    ...(s.items ? [s.items] : []),
    ...(s.oneOf ?? []), ...(s.anyOf ?? []), ...(s.allOf ?? []),
  ].flatMap((child) => propertyNames(child, seen));
  return [...own, ...nested];
}

test('la seguridad global es la cookie de sesión', () => {
  assert.deepEqual(spec.security, [{ session: [] }]);
});

test('solo las rutas permitidas son públicas', () => {
  const publicOps = ops.filter(isPublic).map(key).sort();
  assert.deepEqual(publicOps, [...PUBLIC_ROUTES].sort());
});

test('toda operación declara 429 y 500, y las privadas 401', () => {
  for (const o of ops) {
    const codes = Object.keys(o.op.responses);
    assert.ok(codes.includes('429'), `${key(o)} sin 429`);
    if (!isPublic(o)) {
      assert.ok(codes.includes('401'), `${key(o)} sin 401`);
      assert.ok(codes.includes('500'), `${key(o)} sin 500`);
    }
  }
});

test('ninguna respuesta expone datos personales', () => {
  for (const o of ops) {
    for (const [code, response] of Object.entries(o.op.responses)) {
      const content = resolve(response).content ?? {};
      for (const media of Object.values(content)) {
        const leaked = propertyNames(media.schema).filter((n) => FORBIDDEN_RESPONSE_FIELDS.includes(n));
        assert.deepEqual(leaked, [], `${key(o)} ${code} expone ${leaked.join(', ')}`);
      }
    }
  }
});

test('los cuerpos de entrada no aceptan campos extra', () => {
  for (const o of ops) {
    const schema = resolve(o.op.requestBody?.content?.['application/json']?.schema);
    if (schema) assert.equal(schema.additionalProperties, false, `${key(o)} acepta campos extra`);
  }
});
