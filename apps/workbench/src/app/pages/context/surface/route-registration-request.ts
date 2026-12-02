import type { RouteRegistrationRequest } from '@app/workbench-contract';
import { CONTEXT_EXAMPLES } from './context-catalog';

const CONTEXT_ROOT_ROUTE_ID = 'workbench.contexts';

export const CONTEXT_ROUTE_REGISTRATION_REQUESTS = [
  {
    routeId: CONTEXT_ROOT_ROUTE_ID,
    owner: 'p23',
    path: '/workbench/contexts',
    area: 'workbench',
    title: 'Contexts',
    navigation: { level: 1, parentRouteId: 'workbench', showInNavigation: true },
    target: 'page',
  },
  ...CONTEXT_EXAMPLES.map((example) => ({
    routeId: `${CONTEXT_ROOT_ROUTE_ID}.${example.id}`,
    owner: 'p23' as const,
    path: `/workbench/contexts/${example.id}`,
    area: 'workbench' as const,
    title: example.title,
    navigation: { level: 2 as const, parentRouteId: CONTEXT_ROOT_ROUTE_ID, showInNavigation: false },
    legacyPageNames: [example.legacyPageName],
    target: 'page' as const,
  })),
] as const satisfies readonly RouteRegistrationRequest[];
