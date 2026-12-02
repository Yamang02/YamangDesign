import type { IconLibrary } from '../components/Icon';

export interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly path: string;
  readonly icon?: string;
  readonly iconLibrary?: IconLibrary;
}

export interface NavCategory {
  readonly id: 'home' | 'library' | 'workbench' | 'research';
  readonly label: string;
  readonly tooltip: string;
  readonly path: string;
  readonly icon: string;
  readonly iconLibrary?: IconLibrary;
  readonly items?: readonly NavItem[];
}

export const navCategories: readonly NavCategory[] = [
  {
    id: 'home',
    label: 'Home',
    tooltip: 'Home',
    path: '/',
    icon: 'home',
    iconLibrary: 'material',
  },
  {
    id: 'library',
    label: 'Library',
    tooltip: 'Library',
    path: '/library',
    icon: 'auto-awesome',
    iconLibrary: 'material',
    items: [
      { id: 'ui-patterns', label: 'UI Patterns', path: '/library/ui-patterns' },
      { id: 'design-foundations', label: 'Design Foundations', path: '/library/design-foundations' },
      { id: 'themes-presets', label: 'Themes & Presets', path: '/library/themes-presets' },
      { id: 'getting-started', label: 'Getting Started', path: '/library/getting-started' },
    ],
  },
  {
    id: 'workbench',
    label: 'Workbench',
    tooltip: 'Workbench',
    path: '/workbench',
    icon: 'build',
    iconLibrary: 'material',
    items: [
      { id: 'theme-studio', label: 'Theme Studio', path: '/workbench/theme-studio' },
      { id: 'playground', label: 'Playground', path: '/workbench/playground' },
      { id: 'contexts', label: 'Contexts', path: '/workbench/contexts' },
    ],
  },
  {
    id: 'research',
    label: 'Research',
    tooltip: 'Research',
    path: '/research',
    icon: 'science',
    iconLibrary: 'material',
    items: [
      { id: 'craft', label: 'Craft', path: '/research/craft' },
      { id: 'art', label: 'Art', path: '/research/art' },
    ],
  },
];
