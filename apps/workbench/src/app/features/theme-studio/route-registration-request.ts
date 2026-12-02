import type { RouteRegistrationRequest } from '@app/workbench-contract';

export const THEME_STUDIO_ROUTE_REQUEST = {
  routeId: 'workbench.theme-studio',
  owner: 'p19',
  path: '/workbench/theme-studio',
  area: 'workbench',
  title: 'Theme Studio',
  navigation: { level: 1, parentRouteId: 'workbench', showInNavigation: true },
  legacyPageNames: ['design-settings'],
  target: 'page',
} as const satisfies RouteRegistrationRequest;
