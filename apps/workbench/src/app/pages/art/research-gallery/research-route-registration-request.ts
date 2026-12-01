import type { RouteRegistrationRequest } from '@app/workbench-contract';
import { createResearchEntryRouteRequests } from './research-entries';

const researchRootRequest = {
  routeId: 'research',
  owner: 'p24',
  path: '/research',
  area: 'research',
  title: 'Research',
  navigation: { level: 0, showInNavigation: true },
  target: 'page',
} as const satisfies RouteRegistrationRequest;

const researchLevelOneRequests = [
  {
    routeId: 'research.craft',
    owner: 'p24',
    path: '/research/craft',
    area: 'research',
    title: 'Craft',
    navigation: { level: 1, parentRouteId: 'research', showInNavigation: true },
    legacyPageNames: ['craft'],
    target: 'page',
  },
  {
    routeId: 'research.art',
    owner: 'p24',
    path: '/research/art',
    area: 'research',
    title: 'Art',
    navigation: { level: 1, parentRouteId: 'research', showInNavigation: true },
    target: 'page',
  },
] as const satisfies readonly RouteRegistrationRequest[];

export const researchRouteRegistrationRequests: readonly RouteRegistrationRequest[] = [
  researchRootRequest,
  ...researchLevelOneRequests,
  ...createResearchEntryRouteRequests(),
] satisfies readonly RouteRegistrationRequest[];
