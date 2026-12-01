import type { DesignValue, Diagnostic, ResolvedTheme, SliceTokenName } from '../contract/index.js';
import { sliceTokenNames } from '../contract/index.js';
import { foundationDiagnosticCodes as codes } from './diagnostic-codes.js';
import { serializeCssScalar } from './css-values.js';
import { cssVariableToTokenPath } from './token-paths.js';
import type { TokenValues } from './theme-layer-composition.js';
import { isError, pushDiagnostic } from './theme-validation.js';
import { resolveTokenValue, scalarCssValue } from './theme-token-values.js';

export const resolveThemeTokens = (
  tokens: TokenValues,
  themeId: string,
  modeId: string,
  diagnostics: Diagnostic[]
): ResolvedTheme | undefined => {
  const baseUnit = tokens.get('space.baseUnit');
  if (typeof baseUnit !== 'string' || !/^\d+(?:\.\d+)?px$/.test(baseUnit)) {
    pushDiagnostic(diagnostics, 'error', codes.invalidType, 'space.baseUnit must be a positive pixel length.', 'space.baseUnit', undefined, themeId);
    return undefined;
  }
  const basePixels = Number.parseFloat(baseUnit);
  if (basePixels <= 0) {
    pushDiagnostic(diagnostics, 'error', codes.invalidType, 'space.baseUnit must be a positive pixel length.', 'space.baseUnit', undefined, themeId);
    return undefined;
  }
  const spacingSteps = ['1', '2', '3', '4', '6', '8', '12'];
  for (const step of spacingSteps) {
    const tokenPath = `space.${step}`;
    if (!tokens.has(tokenPath)) tokens.set(tokenPath, `${basePixels * Number(step)}px`);
  }
  if (!tokens.has('size.sm')) tokens.set('size.sm', '32px');
  if (!tokens.has('size.md')) tokens.set('size.md', '40px');
  if (!tokens.has('size.lg')) tokens.set('size.lg', '48px');

  const resolvedTokenEntries = [...tokens.entries()].map(([key, value]) => [
    key,
    resolveTokenValue(value, key, tokens, diagnostics),
  ] as const);
  const resolvedValues = new Map<string, DesignValue>();
  for (const [key, value] of resolvedTokenEntries) {
    if (value !== undefined) resolvedValues.set(key, value);
  }

  const cssVariableEntries = sliceTokenNames.map((cssName) => {
    const tokenPath = cssVariableToTokenPath[cssName];
    const tokenValue = resolvedValues.get(tokenPath);
    const cssValue = scalarCssValue(tokenValue, tokenPath, diagnostics, themeId);
    return [cssName, cssValue] as const;
  });
  if (diagnostics.some(isError)) return undefined;

  const cssVariables = Object.fromEntries(cssVariableEntries) as Record<SliceTokenName, string>;
  const resolvedTokens = Object.fromEntries(
    [...resolvedValues.entries()].map(([key, value]) => [
      key,
      { value, cssValue: typeof value === 'string' || typeof value === 'number' ? serializeCssScalar(value) : JSON.stringify(value) },
    ])
  );
  return { themeId, modeId, tokens: resolvedTokens, cssVariables };
};
