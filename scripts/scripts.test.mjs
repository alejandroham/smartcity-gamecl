// Pruebas de los gates de calidad. Se corren con: node --test scripts/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crap, coverageBetween, functionRange } from './crap.mjs';
import { findSecrets } from './scan-bundle.mjs';
import { mutationTargets } from './mutation.mjs';

test('CRAP: una función compleja sin pruebas supera el límite y con pruebas no', () => {
  assert.equal(crap(4, 0), 20);
  assert.equal(crap(4, 1), 4);
  assert.equal(crap(1, 0), 2);
});

const data = {
  statementMap: { 0: { start: { line: 2 }, end: { line: 2 } }, 1: { start: { line: 3 }, end: { line: 3 } }, 2: { start: { line: 9 }, end: { line: 9 } } },
  s: { 0: 1, 1: 0, 2: 0 },
  fnMap: { 0: { loc: { start: { line: 1 }, end: { line: 10 } } }, 1: { loc: { start: { line: 1 }, end: { line: 4 } } } },
};

test('la cobertura de una función solo cuenta sus propias sentencias', () => {
  assert.equal(coverageBetween(data, 1, 4), 0.5);
  assert.equal(coverageBetween(data, 20, 30), 1);
});

test('se usa la función más interna que contiene la línea reportada', () => {
  assert.deepEqual(functionRange(data, 2), [1, 4]);
  assert.deepEqual(functionRange(data, 8), [1, 10]);
  assert.deepEqual(functionRange(data, 50), [50, 50]);
});

test('el escáner detecta secretos típicos y deja pasar código normal', () => {
  const jwt = ['eyJhbGciOiJIUzI1NiJ9', 'eyJyb2xlIjoiYW5vbiJ9xx', 'c2lnbmF0dXJlLXNpZ25hdHVyZQ'].join('.');
  assert.ok(findSecrets(`const k="${jwt}"`).length > 0);
  assert.ok(findSecrets('fetch("postgres://user:pass@db.example:5432/x")').length > 0);
  assert.ok(findSecrets(`x="${'sk-ant-'}api03-abcdefghijklmnop"`).length > 0);
  assert.deepEqual(findSecrets('fetch("/api/v1/health").then((r) => r.json())'), []);
});

test('la mutación ignora los archivos de prueba', () => {
  const glob = (pattern) => (pattern.includes('domain') ? ['a/domain/x.ts', 'a/domain/x.test.ts'] : []);
  assert.deepEqual(mutationTargets(glob), ['a/domain/x.ts']);
});
