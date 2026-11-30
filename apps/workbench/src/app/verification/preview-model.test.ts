import { describe, expect, it } from 'vitest';
import {
  buildScopeChain,
  compareTokenValues,
  createInitialSideConditions,
  getDefaultComparisonMode,
  getDisplayScale,
  getExpectedMediaMatches,
  getExpectedTokenValues,
  getResponsiveTier,
  getVisibleSides,
  updateSideConditions,
} from './preview-model';

describe('preview viewport state', () => {
  it('uses media-query breakpoint thresholds for the logical viewport width', () => {
    expect(getResponsiveTier(375)).toBe('base');
    expect(getResponsiveTier(767)).toBe('base');
    expect(getResponsiveTier(768)).toBe('md');
    expect(getResponsiveTier(1023)).toBe('md');
    expect(getResponsiveTier(1024)).toBe('lg');
    expect(getResponsiveTier(1440)).toBe('lg');
  });

  it('keeps each side viewport and scope condition independent across display modes', () => {
    const initial = createInitialSideConditions();
    const afterUpdate = updateSideConditions(initial, 'B', {
      viewportWidth: 1440,
      isNestedThemeEnabled: true,
      isLocalOverrideEnabled: true,
      isFixtureMismatchEnabled: false,
    });

    expect(afterUpdate.A).toEqual(initial.A);
    expect(afterUpdate.B).toEqual({
      viewportWidth: 1440,
      isNestedThemeEnabled: true,
      isLocalOverrideEnabled: true,
      isFixtureMismatchEnabled: false,
    });
    expect(getVisibleSides('split', 'A')).toEqual(['A', 'B']);
    expect(getVisibleSides('switch', 'B')).toEqual(['B']);
  });

  it('defaults to Switch when the Workbench shell is narrow', () => {
    expect(getDefaultComparisonMode(767)).toBe('switch');
    expect(getDefaultComparisonMode(768)).toBe('split');
  });

  it('reports media query expectations from the logical width and scales only the display', () => {
    expect(getExpectedMediaMatches(375)).toEqual({ md: false, lg: false });
    expect(getExpectedMediaMatches(768)).toEqual({ md: true, lg: false });
    expect(getExpectedMediaMatches(1024)).toEqual({ md: true, lg: true });
    expect(getDisplayScale(768, 384)).toBe(0.5);
    expect(getDisplayScale(768, 1024)).toBe(1);
  });
});

describe('scope inspection model', () => {
  it('returns the complete ordered scope chain and nearest scope', () => {
    const scope = buildScopeChain([
      { theme: 'fixture-base', mode: 'light', selector: '[data-ds-theme="fixture-base"]' },
      { theme: 'fixture-nested', mode: 'dark', selector: '[data-ds-theme="fixture-nested"]' },
    ]);

    expect(scope.chain.map(({ theme }) => theme)).toEqual(['fixture-base', 'fixture-nested']);
    expect(scope.nearest?.theme).toBe('fixture-nested');
  });

  it('uses the nearest nested theme and then the specimen local override for expected values', () => {
    const base = getExpectedTokenValues({
      viewportWidth: 375,
      isNestedThemeEnabled: false,
      isLocalOverrideEnabled: false,
      isFixtureMismatchEnabled: false,
    });
    const nested = getExpectedTokenValues({
      viewportWidth: 768,
      isNestedThemeEnabled: true,
      isLocalOverrideEnabled: false,
      isFixtureMismatchEnabled: false,
    });
    const overridden = getExpectedTokenValues({
      viewportWidth: 1024,
      isNestedThemeEnabled: true,
      isLocalOverrideEnabled: true,
      isFixtureMismatchEnabled: false,
    });

    expect(base['--ds-color-text-primary']).not.toBe(nested['--ds-color-text-primary']);
    expect(overridden['--ds-color-text-primary']).not.toBe(nested['--ds-color-text-primary']);
  });

  it('marks resolver fixture expectations separately from actual computed values', () => {
    const comparison = compareTokenValues(
      {
        '--ds-color-bg-surface': '#FFFFFF',
        '--ds-color-text-primary': ' #222222 ',
        '--ds-spacing-4': '16px',
      },
      {
        '--ds-color-bg-surface': '#FFFFFF',
        '--ds-color-text-primary': '#222222',
        '--ds-spacing-4': '24px',
      },
    );

    expect(comparison).toEqual([
      {
        variableName: '--ds-color-bg-surface',
        expectedValue: '#FFFFFF',
        actualValue: '#FFFFFF',
        isMatch: true,
      },
      {
        variableName: '--ds-color-text-primary',
        expectedValue: '#222222',
        actualValue: '#222222',
        isMatch: true,
      },
      {
        variableName: '--ds-spacing-4',
        expectedValue: '16px',
        actualValue: '24px',
        isMatch: false,
      },
    ]);
  });
});
