import {
  LEGACY_PAGE_NAMES,
  type LegacyPageName,
  type RouteContractDefinition,
  type RouteRegistrationRequest,
} from '@app/workbench-contract/contracts.type';

const ROUTE_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ROUTE_SEGMENT_PATTERN = /^(?:[a-z0-9]+(?:-[a-z0-9]+)*|:[A-Za-z][A-Za-z0-9]*)$/;
const WORKBENCH_AREAS = ['home', 'library', 'workbench', 'research'] as const;

export type RegisteredRoute = RouteContractDefinition;

export function createRouteRegistry(
  requests: readonly RouteRegistrationRequest[],
): readonly RegisteredRoute[] {
  const routeIds = new Set<string>();
  const paths = new Set<string>();
  const legacyNames = new Set<LegacyPageName>();
  const canonicalPaths = new Set<string>();
  const registeredRoutes: RegisteredRoute[] = [];

  for (const request of requests) {
    validateRequest(request);

    if (routeIds.has(request.routeId)) {
      throw new Error(`Duplicate routeId: ${request.routeId}`);
    }
    if (paths.has(request.path)) {
      throw new Error(`Duplicate route path: ${request.path}`);
    }

    routeIds.add(request.routeId);
    paths.add(request.path);
    if (request.target !== 'redirect') canonicalPaths.add(request.path);
    registeredRoutes.push({
      ...request,
      status: request.target === 'not-found' ? 'not-found' : 'canonical',
    });
  }

  for (const request of requests) {
    const parentRouteId = request.navigation?.parentRouteId;
    if (parentRouteId && !routeIds.has(parentRouteId)) {
      throw new Error(`Navigation parent route is not registered: ${parentRouteId}`);
    }
  }

  for (const request of requests) {
    for (const alias of request.aliases ?? []) {
      addRedirectRoute({
        routeId: `${request.routeId}-alias-${toRouteId(alias)}`,
        path: alias,
        area: request.area,
        title: `${request.title} alias`,
        owner: request.owner,
        target: 'redirect',
        redirectTo: request.path,
      });
    }

    for (const pageName of request.legacyPageNames ?? []) {
      if (!LEGACY_PAGE_NAMES.includes(pageName)) {
        throw new Error(`Unknown legacy page name: ${pageName}`);
      }
      if (legacyNames.has(pageName)) {
        throw new Error(`Legacy page name is assigned more than once: ${pageName}`);
      }
      legacyNames.add(pageName);

      const legacyPath = `/legacy/${pageName}`;
      if (request.path === legacyPath) continue;
      addRedirectRoute({
        routeId: `legacy-${pageName}`,
        path: legacyPath,
        area: request.area,
        title: `${request.title} legacy route`,
        owner: request.owner,
        target: 'redirect',
        redirectTo: request.path,
      });
    }
  }

  for (const route of registeredRoutes) {
    if (route.target === 'redirect' && route.redirectTo && !canonicalPaths.has(route.redirectTo)) {
      throw new Error(`Redirect target is not registered: ${route.redirectTo}`);
    }
  }

  return registeredRoutes;

  function addRedirectRoute(request: RouteRegistrationRequest): void {
    validateRequest(request);
    if (routeIds.has(request.routeId)) {
      throw new Error(`Duplicate routeId: ${request.routeId}`);
    }
    if (paths.has(request.path)) {
      throw new Error(`Duplicate route path: ${request.path}`);
    }

    routeIds.add(request.routeId);
    paths.add(request.path);
    registeredRoutes.push({ ...request, status: 'alias' });
  }
}

function validateRequest(request: RouteRegistrationRequest): void {
  if (!WORKBENCH_AREAS.includes(request.area)) {
    throw new Error(`Invalid route area: ${request.area}`);
  }
  if (!ROUTE_ID_PATTERN.test(request.routeId)) {
    throw new Error(`Invalid routeId: ${request.routeId}`);
  }
  if (!isValidPath(request.path)) {
    throw new Error(`Invalid route path: ${request.path}`);
  }
  if (!request.title.trim()) {
    throw new Error(`Route title is required: ${request.routeId}`);
  }
  if (request.target === 'redirect' && !request.redirectTo) {
    throw new Error(`Redirect target is required: ${request.routeId}`);
  }
  if (request.target !== 'redirect' && request.redirectTo) {
    throw new Error(`Only redirect routes can define redirectTo: ${request.routeId}`);
  }
  if (request.navigation && ![0, 1, 2].includes(request.navigation.level)) {
    throw new Error(`Invalid navigation level: ${request.routeId}`);
  }
  if (request.navigation && typeof request.navigation.showInNavigation !== 'boolean') {
    throw new Error(`Invalid navigation visibility: ${request.routeId}`);
  }
  for (const alias of request.aliases ?? []) {
    if (!isValidPath(alias)) throw new Error(`Invalid route alias: ${alias}`);
  }
}

function isValidPath(path: string): boolean {
  if (path === '*' || path === '/') return true;
  if (!path.startsWith('/') || path.length > 1 && path.endsWith('/')) return false;
  return path.split('/').slice(1).every((segment) => ROUTE_SEGMENT_PATTERN.test(segment));
}

function toRouteId(path: string): string {
  return path
    .replace(/^\//, '')
    .replaceAll('/', '-')
    .replaceAll(':', 'param-')
    .replaceAll('*', 'all');
}
