import { describe, expect, it } from 'vitest';
import { parseInitialVerificationConfig } from './verification-query';

describe('verification URL conditions', () => {
  it('parses independent A/B viewport, scope, mismatch, and comparison conditions', () => {
    const config = parseInitialVerificationConfig(
      '?aWidth=375&aNested=true&aOverride=1&bWidth=1440&bNested=false&bMismatch=true&mode=switch&side=B',
    );

    expect(config.sideConditions).toEqual({
      A: {
        viewportWidth: 375,
        isNestedThemeEnabled: true,
        isLocalOverrideEnabled: true,
        isFixtureMismatchEnabled: false,
      },
      B: {
        viewportWidth: 1440,
        isNestedThemeEnabled: false,
        isLocalOverrideEnabled: true,
        isFixtureMismatchEnabled: true,
      },
    });
    expect(config.comparisonMode).toBe('switch');
    expect(config.selectedSide).toBe('B');
  });

  it('falls back to fixture defaults for invalid values', () => {
    const config = parseInitialVerificationConfig('?aWidth=999&aNested=maybe&mode=unknown&side=C');

    expect(config.sideConditions.A.viewportWidth).toBe(768);
    expect(config.sideConditions.A.isNestedThemeEnabled).toBe(false);
    expect(config.comparisonMode).toBeUndefined();
    expect(config.selectedSide).toBe('A');
  });
});
