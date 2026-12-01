import type { RouteRegistrationRequest } from '@app/workbench-contract';

export const PLAYGROUND_ROUTE_REGISTRATION_REQUEST = {
  routeId: 'workbench.playground',
  owner: 'p20',
  path: '/workbench/playground',
  area: 'workbench',
  title: 'Playground',
  navigation: { level: 1, parentRouteId: 'workbench', showInNavigation: true },
  legacyPageNames: ['playground'],
  target: 'page',
} as const satisfies RouteRegistrationRequest;
