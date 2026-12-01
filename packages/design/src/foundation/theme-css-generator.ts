import type {
  Diagnostic,
  ResolvedTheme,
  SliceTokenName,
  ThemeCssGenerationInput,
  ThemeCssGenerationResult,
} from '../contract/index.js';
import { sliceTokenNames } from '../contract/index.js';
import { foundationDiagnosticCodes as codes } from './diagnostic-codes.js';
import { isSafeCssValue } from './css-values.js';

const CSS_VARIABLE_NAME = /^--ds-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SCOPE_ID = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const contractedTokenNames = new Set<string>(sliceTokenNames);

const error = (code: string, message: string, path?: string): Diagnostic => ({
  severity: 'error',
  code,
  message,
  ...(path ? { path } : {}),
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const validateResolvedTheme = (value: unknown, diagnostics: Diagnostic[]): value is ResolvedTheme => {
  if (!isRecord(value) || typeof value.themeId !== 'string' || !isRecord(value.tokens) || !isRecord(value.cssVariables)) {
    diagnostics.push(error(codes.invalidType, 'CSS generation requires a ResolvedTheme with a theme id, tokens, and variable map.', 'resolvedTheme'));
    return false;
  }
  if (!SCOPE_ID.test(value.themeId)) {
    diagnostics.push(error(codes.invalidScope, 'Resolved theme id must be safe for a CSS attribute selector.', 'resolvedTheme.themeId'));
  }
  if (value.modeId !== undefined && (typeof value.modeId !== 'string' || !SCOPE_ID.test(value.modeId))) {
    diagnostics.push(error(codes.invalidScope, 'Resolved mode id must be safe for a CSS attribute selector.', 'resolvedTheme.modeId'));
  }

  for (const [tokenPath, resolvedToken] of Object.entries(value.tokens)) {
    if (!tokenPath.trim() || !isRecord(resolvedToken) || !('value' in resolvedToken) || typeof resolvedToken.cssValue !== 'string') {
      diagnostics.push(error(codes.invalidType, 'Resolved tokens require value and cssValue fields.', `resolvedTheme.tokens.${tokenPath}`));
    }
  }

  const variables = value.cssVariables;
  for (const tokenName of sliceTokenNames) {
    if (!(tokenName in variables)) {
      diagnostics.push(error(codes.invalidCssVariable, `Required CSS variable '${tokenName}' is missing.`, `resolvedTheme.cssVariables.${tokenName}`));
    }
  }
  for (const [tokenName, tokenValue] of Object.entries(variables)) {
    if (!CSS_VARIABLE_NAME.test(tokenName) || !contractedTokenNames.has(tokenName)) {
      diagnostics.push(error(codes.invalidCssVariable, `CSS variable '${tokenName}' is outside the contracted Slice token set.`, `resolvedTheme.cssVariables.${tokenName}`));
      continue;
    }
    if (typeof tokenValue !== 'string' || !isSafeCssValue(tokenValue)) {
      diagnostics.push(error(codes.invalidCssValue, `CSS variable '${tokenName}' has an unsafe or non-string value.`, `resolvedTheme.cssVariables.${tokenName}`));
    }
  }
  return true;
};

export const generateThemeCss = (input: ThemeCssGenerationInput): ThemeCssGenerationResult => {
  const diagnostics: Diagnostic[] = [];
  if (!isRecord(input)) {
    diagnostics.push(error(codes.invalidType, 'CSS generation input must be a record.', 'input'));
    return { cssText: '', diagnostics };
  }
  const resolvedTheme = input.resolvedTheme;
  const scope = input.scope;
  if (!isRecord(scope) || typeof scope.themeId !== 'string' || !SCOPE_ID.test(scope.themeId)) {
    diagnostics.push(error(codes.invalidScope, 'Theme scope id must use letters, digits, dots, underscores, or hyphens.', 'scope.themeId'));
  }
  if (isRecord(scope) && scope.modeId !== undefined && (typeof scope.modeId !== 'string' || !SCOPE_ID.test(scope.modeId))) {
    diagnostics.push(error(codes.invalidScope, 'Mode scope id must use letters, digits, dots, underscores, or hyphens.', 'scope.modeId'));
  }
  if (!validateResolvedTheme(resolvedTheme, diagnostics)) {
    return { cssText: '', diagnostics };
  }
  if (isRecord(scope) && typeof scope.themeId === 'string' && scope.themeId !== resolvedTheme.themeId) {
    diagnostics.push(error(codes.scopeThemeMismatch, 'CSS scope theme id must match the resolved theme id.', 'scope.themeId'));
  }

  const modeId = isRecord(scope) && typeof scope.modeId === 'string'
    ? scope.modeId
    : resolvedTheme.modeId ?? 'light';
  if (resolvedTheme.modeId && isRecord(scope) && typeof scope.modeId === 'string' && scope.modeId !== resolvedTheme.modeId) {
    diagnostics.push(error(codes.scopeModeMismatch, 'CSS scope mode id must match the resolved mode id.', 'scope.modeId'));
  }
  if (diagnostics.length > 0) return { cssText: '', diagnostics };

  const declarations = sliceTokenNames.map((tokenName: SliceTokenName) =>
    `  ${tokenName}: ${resolvedTheme.cssVariables[tokenName]};`
  );
  const selector = `[data-ds-theme="${scope.themeId}"][data-ds-mode="${modeId}"]`;
  return {
    cssText: `@layer ds.tokens {\n${selector} {\n${declarations.join('\n')}\n}\n}`,
    diagnostics,
  };
};
