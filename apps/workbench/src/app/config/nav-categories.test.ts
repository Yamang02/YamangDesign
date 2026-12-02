import { describe, expect, it } from 'vitest';
import { navCategories } from './nav-categories';

describe('navCategories', () => {
  it('defines the four approved Lv0 areas in order', () => {
    expect(navCategories.map(({ id, path }) => [id, path])).toEqual([
      ['home', '/'],
      ['library', '/library'],
      ['workbench', '/workbench'],
      ['research', '/research'],
    ]);
  });

  it('defines Library Lv1 routes from the Surface Contract', () => {
    const library = navCategories.find(({ id }) => id === 'library');
    expect(library?.items?.map(({ id, path }) => [id, path])).toEqual([
      ['ui-patterns', '/library/ui-patterns'],
      ['design-foundations', '/library/design-foundations'],
      ['themes-presets', '/library/themes-presets'],
      ['getting-started', '/library/getting-started'],
    ]);
  });

  it('defines Workbench and Research Lv1 routes from the Surface Contract', () => {
    const workbench = navCategories.find(({ id }) => id === 'workbench');
    const research = navCategories.find(({ id }) => id === 'research');
    expect(workbench?.items?.map(({ path }) => path)).toEqual([
      '/workbench/theme-studio',
      '/workbench/playground',
      '/workbench/contexts',
    ]);
    expect(research?.items?.map(({ path }) => path)).toEqual([
      '/research/craft',
      '/research/art',
    ]);
  });
});
