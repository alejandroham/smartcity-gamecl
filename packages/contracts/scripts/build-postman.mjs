// Genera postman/smartcity-gamecl.collection.json desde openapi.yaml (ADR-0004).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import Converter from 'openapi-to-postmanv2';
import { SPEC_PATH } from './load-spec.mjs';

const OUT = fileURLToPath(new URL('../../../postman/smartcity-gamecl.collection.json', import.meta.url));

const options = { folderStrategy: 'Tags', requestParametersResolution: 'Example', includeAuthInfoInExample: false };

Converter.convert({ type: 'string', data: readFileSync(SPEC_PATH, 'utf8') }, options, (error, result) => {
  if (error || !result.result) {
    console.error('No se pudo convertir el contrato:', error ?? result.reason);
    process.exit(1);
  }
  const collection = result.output[0].data;
  collection.info.name = 'smartcity-gamecl API';
  collection.variable = []; // baseUrl viene del entorno (postman/env.*.json)
  writeFileSync(OUT, JSON.stringify(collection, null, 2));
  console.log(`Colección escrita en ${OUT}`);
});
