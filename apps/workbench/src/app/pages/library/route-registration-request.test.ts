import { describe, expect, it } from 'vitest';
import { LEGACY_PAGE_NAMES } from '@app/workbench-contract/contracts.type';
import { LIBRARY_ROUTE_REGISTRATION_REQUESTS } from './route-registration-request';

const STATIC_ROUTE_PATHS = [
  '/library',
  '/library/design-foundations',
  '/library/themes-presets',
  '/library/getting-started',
] as const;

const DETAIL_ROUTE_PATHS = [
  '/library/ui-patterns/:assetId',
  '/library/design-foundations/:assetId',
  '/library/themes-presets/:assetId',
] as const;

const ROUTE_ID_PATH_PAIRS = [
  ['library', '/library'],
  ['library.design-foundations', '/library/design-foundations'],
  ['library.themes-presets', '/library/themes-presets'],
  ['library.getting-started', '/library/getting-started'],
  ['library.ui-patterns.asset-detail', '/library/ui-patterns/:assetId'],
  ['library.design-foundations.asset-detail', '/library/design-foundations/:assetId'],
  ['library.themes-presets.asset-detail', '/library/themes-presets/:assetId'],
] as const;

const STATIC_SEGMENT_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ROUTE_ID_PATTERN = /^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/;
const PARAMETER_SEGMENT_PATTERN = /^:[a-zA-Z][a-zA-Z0-9]*$/;

function getSegments(path: string): readonly string[] {
  return path.split('/').filter(Boolean);
}

function isPathValid(path: string): boolean {
  if (!path.startsWith('/') || path.includes('#') || path.includes('?')) return false;
  const segments = getSegments(path);
  const parameterSegments = segments.filter((segment) => segment.startsWith(':'));
  if (parameterSegments.length > 1) return false;

  return segments.every((segment, index) => {
    if (PARAMETER_SEGMENT_PATTERN.test(segment)) return index === segments.length - 1;
    return STATIC_SEGMENT_PATTERN.test(segment);
  });
}

describe('P15 RouteRegistrationRequest contract', () => {
  it('uses unique stable route ids and paths accepted by the surface path grammar', () => {
    const routeIds = LIBRARY_ROUTE_REGISTRATION_REQUESTS.map(({ routeId }) => routeId);
    const routePaths = LIBRARY_ROUTE_REGISTRATION_REQUESTS.map(({ path }) => path);

    expect(new Set(routeIds).size).toBe(routeIds.length);
    expect(new Set(routePaths).size).toBe(routePaths.length);
    expect(routeIds.every((routeId) => ROUTE_ID_PATTERN.test(routeId))).toBe(true);
    expect(LIBRARY_ROUTE_REGISTRATION_REQUESTS.every(({ path }) => isPathValid(path))).toBe(true);
    expect(LIBRARY_ROUTE_REGISTRATION_REQUESTS.map(({ routeId, path }) => [routeId, path])).toEqual(ROUTE_ID_PATH_PAIRS);
    expect(routePaths.filter((path) => !path.includes(':'))).toEqual(STATIC_ROUTE_PATHS);
    expect(routePaths.filter((path) => path.includes(':'))).toEqual(DETAIL_ROUTE_PATHS);
  });

  it('registers the Library root, its three static Lv1 routes, and the three §3.1 detail prefixes', () => {
    const root = LIBRARY_ROUTE_REGISTRATION_REQUESTS.find(({ path }) => path === '/library');
    const staticLevelOneRoutes = LIBRARY_ROUTE_REGISTRATION_REQUESTS.filter(
      ({ navigation, path }) => navigation?.level === 1 && !path.includes(':')
    );
    const detailRoutes = LIBRARY_ROUTE_REGISTRATION_REQUESTS.filter(({ path }) => path.includes(':'));

    expect(root).toMatchObject({
      routeId: 'library',
      owner: 'p15',
      area: 'library',
      navigation: { level: 0, showInNavigation: true },
    });
    expect(staticLevelOneRoutes.map(({ path }) => path)).toEqual(STATIC_ROUTE_PATHS.slice(1));
    expect(detailRoutes).toHaveLength(3);
    expect(detailRoutes.every(({ navigation }) => navigation?.level === 2 && !navigation.showInNavigation)).toBe(true);
    expect(LIBRARY_ROUTE_REGISTRATION_REQUESTS.every(({ owner, area, target }) =>
      owner === 'p15' && area === 'library' && target === 'page'
    )).toBe(true);
  });

  it('associates only the matching legacy PageNames with the UI Patterns catalog root', () => {
    const root = LIBRARY_ROUTE_REGISTRATION_REQUESTS.find(({ path }) => path === '/library');
    const expectedLegacyNames = ['atoms', 'molecules', 'organisms'] as const;

    const legacyPageNames = root && 'legacyPageNames' in root ? root.legacyPageNames : undefined;

    expect(legacyPageNames).toEqual(expectedLegacyNames);
    expect(legacyPageNames?.every((pageName) => LEGACY_PAGE_NAMES.includes(pageName))).toBe(true);
  });
});
