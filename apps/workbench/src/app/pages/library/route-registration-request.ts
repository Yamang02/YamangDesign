import type { RouteRegistrationRequest } from '@app/workbench-contract/contracts.type';

/**
 * P15 hands these declarations to the P18 route registry. The /library root
 * renders the UI Patterns catalog, as required by Workbench Surface Contract §3.1.
 */
export const LIBRARY_ROUTE_REGISTRATION_REQUESTS = [
  {
    routeId: 'library',
    owner: 'p15',
    path: '/library',
    area: 'library',
    title: 'Library',
    navigation: { level: 0, showInNavigation: true },
    legacyPageNames: ['atoms', 'molecules', 'organisms'],
    target: 'page',
  },
  {
    routeId: 'library.design-foundations',
    owner: 'p15',
    path: '/library/design-foundations',
    area: 'library',
    title: 'Design Foundations',
    navigation: { level: 1, parentRouteId: 'library', showInNavigation: true },
    target: 'page',
  },
  {
    routeId: 'library.themes-presets',
    owner: 'p15',
    path: '/library/themes-presets',
    area: 'library',
    title: 'Themes & Presets',
    navigation: { level: 1, parentRouteId: 'library', showInNavigation: true },
    target: 'page',
  },
  {
    routeId: 'library.getting-started',
    owner: 'p15',
    path: '/library/getting-started',
    area: 'library',
    title: 'Getting Started',
    navigation: { level: 1, parentRouteId: 'library', showInNavigation: true },
    target: 'page',
  },
  {
    routeId: 'library.ui-patterns.asset-detail',
    owner: 'p15',
    path: '/library/ui-patterns/:assetId',
    area: 'library',
    title: 'UI Pattern asset',
    navigation: { level: 2, parentRouteId: 'library', showInNavigation: false },
    target: 'page',
  },
  {
    routeId: 'library.design-foundations.asset-detail',
    owner: 'p15',
    path: '/library/design-foundations/:assetId',
    area: 'library',
    title: 'Design Foundation asset',
    navigation: { level: 2, parentRouteId: 'library.design-foundations', showInNavigation: false },
    target: 'page',
  },
  {
    routeId: 'library.themes-presets.asset-detail',
    owner: 'p15',
    path: '/library/themes-presets/:assetId',
    area: 'library',
    title: 'Theme or Preset asset',
    navigation: { level: 2, parentRouteId: 'library.themes-presets', showInNavigation: false },
    target: 'page',
  },
] as const satisfies readonly RouteRegistrationRequest[];
