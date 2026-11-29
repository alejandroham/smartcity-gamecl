import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

export const SPEC_PATH = fileURLToPath(new URL('../openapi.yaml', import.meta.url));

export function loadSpec() {
  return parse(readFileSync(SPEC_PATH, 'utf8'));
}

export const HTTP_METHODS = ['get', 'post', 'put', 'patch', 'delete'];

export function operations(spec) {
  return Object.entries(spec.paths).flatMap(([path, item]) =>
    HTTP_METHODS.filter((m) => item[m]).map((method) => ({ path, method, op: item[method] })),
  );
}
