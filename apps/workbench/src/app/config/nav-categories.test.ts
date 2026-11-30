import { describe, expect, it } from 'vitest';
import { navCategories } from './nav-categories';

describe('navCategories', () => {
  it('places playground, layouts, then labs in the navigation', () => {
    const ids = navCategories.map((category) => category.id);
    expect(ids.slice(0, 3)).toEqual(['playground', 'layouts', 'labs']);
  });

  it('defines three layout pages in layouts dropdown', () => {
    const layouts = navCategories.find((category) => category.id === 'layouts');
    expect(layouts?.items?.map((item) => item.id)).toEqual([
      'layout-landing',
      'layout-dashboard',
      'layout-article',
    ]);
  });
});
