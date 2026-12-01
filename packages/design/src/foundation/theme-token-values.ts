import type { DesignValue, Diagnostic } from '../contract/index.js';
import { foundationDiagnosticCodes as codes } from './diagnostic-codes.js';
import { isSafeCssValue, serializeCssScalar } from './css-values.js';
import { isRecord, pushDiagnostic } from './theme-validation.js';
import type { TokenValues } from './theme-layer-composition.js';
export const resolveTokenValue = (
  value: DesignValue,
  key: string,
  tokenValues: TokenValues,
  diagnostics: Diagnostic[],
  stack: readonly string[] = []
): DesignValue | undefined => {
  if (typeof value === 'string') {
    const referencedKey = value.startsWith('token.') ? value.slice('token.'.length) : value;
    const referencePrefixes = ['token.', 'palette.', 'system.', 'radius.', 'space.', 'size.', 'density.', 'style.', 'typography.', 'font.', 'text.', 'breakpoint.', 'shadow.', 'border.', 'ease.', 'duration.', 'focus.'];
    const isKnownReference = referencePrefixes.some((prefix) => value.startsWith(prefix))
      || tokenValues.has(value);
    if (!isKnownReference) return value;
    if (!tokenValues.has(referencedKey)) {
      pushDiagnostic(diagnostics, 'error', codes.missingReference, `Token reference '${value}' is not available.`, key, value);
      return undefined;
    }
    if (stack.includes(referencedKey)) {
      pushDiagnostic(diagnostics, 'error', codes.referenceCycle, `Token reference cycle includes '${referencedKey}'.`, key, value);
      return undefined;
    }
    const referencedValue = tokenValues.get(referencedKey);
    if (referencedValue === undefined) return undefined;
    return resolveTokenValue(referencedValue, referencedKey, tokenValues, diagnostics, [...stack, referencedKey]);
  }
  if (Array.isArray(value)) {
    const resolvedItems = value.map((item, index) =>
      resolveTokenValue(item, `${key}.${index}`, tokenValues, diagnostics, stack)
    );
    return resolvedItems.every((item): item is DesignValue => item !== undefined) ? resolvedItems : undefined;
  }
  if (isRecord(value)) {
    const resolvedEntries = Object.entries(value).map(([childKey, childValue]) => [
      childKey,
      resolveTokenValue(childValue as DesignValue, `${key}.${childKey}`, tokenValues, diagnostics, stack),
    ] as const);
    if (resolvedEntries.some(([, childValue]) => childValue === undefined)) return undefined;
    return Object.fromEntries(resolvedEntries) as DesignValue;
  }
  return value;
};

export const scalarCssValue = (
  value: DesignValue | undefined,
  path: string,
  diagnostics: Diagnostic[],
  assetId?: string
): string | undefined => {
  if (typeof value !== 'string' && typeof value !== 'number') {
    pushDiagnostic(diagnostics, 'error', codes.invalidType, 'CSS token values must resolve to a string or finite number.', path, undefined, assetId);
    return undefined;
  }
  const cssValue = serializeCssScalar(value);
  if (!isSafeCssValue(cssValue)) {
    pushDiagnostic(diagnostics, 'error', codes.invalidType, 'CSS token values must be safe single declarations.', path, undefined, assetId);
    return undefined;
  }
  return cssValue;
};
