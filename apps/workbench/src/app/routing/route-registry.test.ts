import { describe, expect, it } from 'vitest';
import {
  LEGACY_PAGE_NAMES,
  type RouteRegistrationRequest,
} from '@app/workbench-contract/contracts.type';
import { createRouteRegistry } from './route-registry';
import { routeRegistrationRequests } from './route-requests';
import { routeRegistry } from './routes';

describe('routeRegistry', () => {
  it('registers all approved Lv0 and Lv1 route paths', () => {
    const paths = new Set(routeRegistry.map(({ path }) => path));
    for (const path of [
      '/',
      '/library',
      '/workbench',
      '/research',
      '/workbench/theme-studio',
      '/workbench/playground',
      '/workbench/contexts',
      '/research/craft',
      '/research/art',
    ]) {
      expect(paths.has(path), path).toBe(true);
    }
  });

  it('maps every existing PageName to an accessible legacy entry', () => {
    const routeByPath = new Map(routeRegistry.map((route) => [route.path, route]));
    expect(routeRegistrationRequests.flatMap(({ legacyPageNames = [] }) => legacyPageNames).sort())
      .toEqual([...LEGACY_PAGE_NAMES].sort());

    for (const pageName of LEGACY_PAGE_NAMES) {
      const route = routeByPath.get(`/legacy/${pageName}`);
      expect(route, `legacy route for ${pageName}`).toBeDefined();
      expect(['page', 'redirect']).toContain(route?.target);
    }
  });

  it('normalizes the accepted home alias and retains unresolved placeholders', () => {
    const routeByPath = new Map(routeRegistry.map((route) => [route.path, route]));
    expect(routeByPath.get('/home')).toMatchObject({ target: 'redirect', redirectTo: '/' });
    expect(routeByPath.get('/legacy/dashboard')).toMatchObject({ target: 'page' });
    expect(routeByPath.get('/legacy/card-grid')).toMatchObject({ target: 'page' });
    expect(routeByPath.get('/workbench/verification')).toMatchObject({ target: 'page' });
    expect(routeByPath.get('/workbench/specimens')).toMatchObject({ target: 'page' });
  });

  it('rejects duplicate route paths and redirect requests without destinations', () => {
    const request: RouteRegistrationRequest = {
      routeId: 'home',
      owner: 'p18',
      path: '/',
      area: 'home',
      title: 'Home',
      target: 'page',
    };

    expect(() => createRouteRegistry([request, { ...request, routeId: 'home-copy' }]))
      .toThrow('Duplicate route path: /');
    expect(() => createRouteRegistry([{
      routeId: 'missing-target',
      owner: 'p18',
      path: '/missing-target',
      area: 'home',
      title: 'Missing target',
      target: 'redirect',
    }])).toThrow('Redirect target is required: missing-target');
  });

  it('rejects navigation items whose parent route is missing', () => {
    const request: RouteRegistrationRequest = {
      routeId: 'child-route',
      owner: 'p18',
      path: '/child-route',
      area: 'library',
      title: 'Child',
      navigation: { level: 1, parentRouteId: 'missing-parent', showInNavigation: true },
      target: 'page',
    };
    expect(() => createRouteRegistry([request]))
      .toThrow('Navigation parent route is not registered: missing-parent');
  });
});
