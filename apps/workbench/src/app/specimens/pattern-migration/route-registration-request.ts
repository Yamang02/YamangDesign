import type { RouteRegistrationRequest } from '../../workbench-contract/contracts.type';

export const patternMigrationRouteRegistrationRequest = {
  routeId: 'workbench.pattern-migration-specimen',
  owner: 'p18',
  path: '/workbench/specimens/pattern-migration',
  area: 'workbench',
  title: 'Pattern migration specimen',
  target: 'page',
} as const satisfies RouteRegistrationRequest;
