import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { AliasSchema, GeoPointSchema, OtpRequestSchema, OtpVerifySchema } from './index';

const spec = parse(readFileSync(new URL('../../contracts/openapi.yaml', import.meta.url), 'utf8'));
const schemas = spec.components.schemas;

describe('los esquemas Zod coinciden con el contrato', () => {
  it('Alias respeta largo y patrón', () => {
    const { minLength, maxLength, pattern } = schemas.Alias;
    expect(AliasSchema.safeParse('a'.repeat(minLength)).success).toBe(true);
    expect(AliasSchema.safeParse('a'.repeat(minLength - 1)).success).toBe(false);
    expect(AliasSchema.safeParse('a'.repeat(maxLength + 1)).success).toBe(false);
    expect(new RegExp(pattern).test('vecino_99')).toBe(true);
    expect(AliasSchema.safeParse('vecino 99').success).toBe(false);
  });

  it('GeoPoint respeta los rangos', () => {
    expect(schemas.GeoPoint.properties.lat.minimum).toBe(-90);
    expect(GeoPointSchema.safeParse({ lat: -36.85, lng: -73.1 }).success).toBe(true);
    expect(GeoPointSchema.safeParse({ lat: -91, lng: 0 }).success).toBe(false);
  });

  it('las entradas rechazan campos extra, igual que additionalProperties: false', () => {
    expect(schemas.OtpRequest.additionalProperties).toBe(false);
    expect(OtpRequestSchema.safeParse({ email: 'a@b.cl', admin: true }).success).toBe(false);
    expect(OtpVerifySchema.safeParse({ email: 'a@b.cl', code: '12345' }).success).toBe(false);
    expect(OtpVerifySchema.safeParse({ email: 'a@b.cl', code: '123456' }).success).toBe(true);
  });
});
