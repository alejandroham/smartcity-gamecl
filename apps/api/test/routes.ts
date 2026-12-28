import { INestApplication, RequestMethod } from '@nestjs/common';
import { METHOD_METADATA, PATH_METADATA } from '@nestjs/common/constants';
import { ModulesContainer } from '@nestjs/core';
import { IS_PUBLIC } from '../src/platform/auth/public.decorator';
import { IP_RATE_RULE } from '../src/platform/rate-limit/rate-limit.guard';

export interface RouteInfo {
  method: string;
  path: string;
  isPublic: boolean;
  hasIpLimit: boolean;
}

type ControllerClass = new (...args: never[]) => unknown;

const joinPath = (...parts: string[]) =>
  '/' + parts.flatMap((p) => p.split('/')).filter(Boolean).join('/');

const toOpenApiPath = (path: string) => path.replace(/:(\w+)/g, '{$1}');

function controllersOf(app: INestApplication): ControllerClass[] {
  return [...app.get(ModulesContainer).values()]
    .flatMap((module) => [...module.controllers.values()])
    .map((wrapper) => wrapper.metatype as ControllerClass | undefined)
    .filter((c): c is ControllerClass => Boolean(c));
}

function handlersOf(controller: ControllerClass): object[] {
  const proto = controller.prototype as Record<string, unknown>;
  return Object.getOwnPropertyNames(proto)
    .filter((name) => name !== 'constructor')
    .map((name) => proto[name])
    .filter((h): h is object => typeof h === 'function' && Reflect.getMetadata(METHOD_METADATA, h) !== undefined);
}

function routeOf(controller: ControllerClass, handler: object): RouteInfo {
  const base = String(Reflect.getMetadata(PATH_METADATA, controller) ?? '');
  const sub = String(Reflect.getMetadata(PATH_METADATA, handler) ?? '');
  const method = Reflect.getMetadata(METHOD_METADATA, handler) as RequestMethod;
  const isPublic = Boolean(Reflect.getMetadata(IS_PUBLIC, handler) ?? Reflect.getMetadata(IS_PUBLIC, controller));
  const hasIpLimit = Boolean(Reflect.getMetadata(IP_RATE_RULE, handler));
  return { method: RequestMethod[method], path: toOpenApiPath(joinPath(base, sub)), isPublic, hasIpLimit };
}

/** Lista todas las rutas registradas en Nest con su método, ruta (estilo OpenAPI) y si son públicas. */
export function listRoutes(app: INestApplication): RouteInfo[] {
  return controllersOf(app).flatMap((controller) => handlersOf(controller).map((h) => routeOf(controller, h)));
}
