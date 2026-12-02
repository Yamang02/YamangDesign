import { describe, expect, it } from 'vitest';
import { recipeMetadata } from '@yamang/design/experimental/recipes';
import { patternMigrationRouteRegistrationRequest } from './route-registration-request';

describe('P14 pattern migration specimen', () => {
  it('provides an unregistered route request for P18', () => {
    expect(patternMigrationRouteRegistrationRequest).toMatchObject({
      routeId: 'workbench.pattern-migration-specimen',
      owner: 'p18',
      path: '/workbench/specimens/pattern-migration',
      area: 'workbench',
      target: 'page',
    });
    expect(Object.hasOwn(patternMigrationRouteRegistrationRequest, 'navigation')).toBe(false);
  });

  it('adds Card and Input axes without changing the existing P06/P10 axes', () => {
    expect(recipeMetadata.button.variantAxes.map(({ id, values }) => [id, values])).toEqual([
      ['appearance', ['filled', 'outline']],
      ['size', ['sm', 'md', 'lg']],
    ]);
    expect(recipeMetadata.card.variantAxes.find(({ id }) => id === 'emphasis')?.values).toEqual(['default', 'featured']);
    expect(recipeMetadata.input.variantAxes.find(({ id }) => id === 'size')?.values).toEqual(['sm', 'md', 'lg']);
    expect(recipeMetadata.badge.variantAxes).toEqual([]);
    expect(recipeMetadata.card.variantAxes.find(({ id }) => id === 'surface')?.values).toEqual([
      'elevated',
      'outlined',
      'flat',
    ]);
    expect(recipeMetadata.card.variantAxes.find(({ id }) => id === 'padding')?.values).toEqual([
      'none',
      'sm',
      'md',
      'lg',
    ]);
    expect(recipeMetadata.input.variantAxes.find(({ id }) => id === 'appearance')?.values).toEqual([
      'outline',
      'flushed',
    ]);
  });
});
