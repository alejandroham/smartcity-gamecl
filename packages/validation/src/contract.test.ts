import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { ALIAS, AliasSchema, ConsentSchema, GeoPointSchema, OtpRequestSchema, OtpVerifySchema, UpdateMeSchema } from './index';

const spec = parse(readFileSync(new URL('../../contracts/openapi.yaml', import.meta.url), 'utf8'));
const schemas = spec.components.schemas;

describe('los esquemas Zod coinciden con el contrato', () => {
  it('Alias respeta largo y patrón', () => {
    const { minLength, maxLength, pattern } = schemas.Alias;
    expect(AliasSchema.safeParse('a'.repeat(minLength)).success).toBe(true);
    expect(AliasSchema.safeParse('a'.repeat(minLength - 1)).success).toBe(false);
    expect(AliasSchema.safeParse('a'.repeat(maxLength + 1)).success).toBe(false);
    expect(pattern).toBe(`^${ALIAS.pattern}$`);
    expect(AliasSchema.safeParse('vecino_99').success).toBe(true);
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

  it('UpdateMe y Consent aceptan justo los campos del contrato', () => {
    const body = (path: string, method: string) => spec.paths[path][method].requestBody.content['application/json'].schema;
    expect(Object.keys(UpdateMeSchema.shape)).toEqual(body('/users/me', 'patch').required);
    const consent = body('/users/me/consent', 'post');
    expect(Object.keys(ConsentSchema.shape)).toEqual(consent.required);
    expect(consent.properties.isAdult.const).toBe(true);
    expect(consent.properties.policyVersion.maxLength).toBe(20);
    expect(ConsentSchema.safeParse({ policyVersion: '2026-11-28', isAdult: false }).success).toBe(false);
  });
});
