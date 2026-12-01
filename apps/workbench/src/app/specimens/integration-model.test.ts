import { describe, expect, it } from 'vitest';
import { sliceTokenNames } from '@yamang/design/experimental/contract';
import { recipeMetadata } from '@yamang/design/experimental/recipes';
import { auditRecipeContrast, resolveSpecimenTheme } from './integration-model';

describe('Candidate Slice consumer integration', () => {
  it('generates a deterministic complete theme scope from the package Resolver in Node', () => {
    const theme = resolveSpecimenTheme();
    expect(theme.cssText).toContain('[data-ds-theme="theme-slice-light"][data-ds-mode="light"]');
    for (const tokenName of sliceTokenNames) {
      expect(theme.cssText).toContain(`${tokenName}: ${theme.resolvedTheme.cssVariables[tokenName]};`);
    }
  });

  it('returns every metadata-declared contrast pair with an explicit WCAG result', () => {
    const theme = resolveSpecimenTheme();
    const rows = auditRecipeContrast(theme.resolvedTheme);

    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every(({ contrastRatio, passes }) => contrastRatio !== null && typeof passes === 'boolean')).toBe(true);
    const expectedPairCount = Object.values(recipeMetadata).flatMap(({ verification = [] }) =>
      verification.filter((entry) => entry.startsWith('Contrast pair:')),
    ).length;
    expect(rows).toHaveLength(expectedPairCount);
    expect(rows.some(({ passes }) => !passes)).toBe(true);
    expect(rows.some(({ criterion }) => criterion === 'Text 4.5:1')).toBe(true);
    expect(rows.some(({ criterion }) => criterion === 'Non-text UI 3:1')).toBe(true);
    expect(rows.filter(({ passes }) => !passes).every(({ threshold, contrastRatio }) =>
      contrastRatio !== null && contrastRatio < threshold,
    )).toBe(true);
  });
});
