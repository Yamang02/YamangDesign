import type { Diagnostic, SliceTokenName } from '../contract/index.js';
import { getHexContrastRatio } from './css-values.js';
import { foundationDiagnosticCodes as codes } from './diagnostic-codes.js';
import { pushDiagnostic } from './theme-validation.js';
export const addContrastDiagnostics = (cssVariables: Readonly<Record<SliceTokenName, string>>, diagnostics: Diagnostic[], themeId: string): void => {
  const contrastPairs = [
    ['--ds-color-text-primary', '--ds-color-bg-base', 'color.text.primary'],
    ['--ds-color-text-on-action-primary', '--ds-color-action-primary-default', 'color.text.on-action-primary'],
  ] as const;
  for (const [foregroundToken, backgroundToken, path] of contrastPairs) {
    const ratio = getHexContrastRatio(cssVariables[foregroundToken], cssVariables[backgroundToken]);
    if (ratio !== undefined && ratio < 4.5) {
      pushDiagnostic(
        diagnostics,
        'warning',
        codes.lowContrast,
        `Resolved foreground/background contrast is ${ratio.toFixed(2)}:1, below 4.5:1.`,
        path,
        undefined,
        themeId
      );
    }
  }
};
