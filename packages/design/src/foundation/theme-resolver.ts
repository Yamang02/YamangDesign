import type { Diagnostic, ThemeResolutionInput, ThemeResolutionResult, ThemePresetDefinition } from '../contract/index.js';
import { foundationDiagnosticCodes as codes } from './diagnostic-codes.js';
import { addContrastDiagnostics } from './theme-diagnostics.js';
import { applyThemeOverrides, createThemeTokenValues } from './theme-layer-composition.js';
import { resolveThemeTokens } from './theme-token-resolution.js';
import { hasCircularObjectReference, isError, isValidId, pushDiagnostic, validateResolutionInput } from './theme-validation.js';

const invalidResult = (diagnostics: readonly Diagnostic[]): ThemeResolutionResult => ({ status: 'invalid', diagnostics });

export const resolveTheme = (input: ThemeResolutionInput): ThemeResolutionResult => {
  const diagnostics: Diagnostic[] = [];
  if (hasCircularObjectReference(input)) {
    pushDiagnostic(diagnostics, 'error', codes.referenceCycle, 'Definition input contains a circular object reference.', 'input');
    return invalidResult(diagnostics);
  }
  if (!validateResolutionInput(input, diagnostics)) return invalidResult(diagnostics);

  const theme = input.theme;
  if (!isValidId(theme.id)) {
    pushDiagnostic(diagnostics, 'error', codes.requiredValue, 'Themes require a non-empty id.', 'theme.id');
    return invalidResult(diagnostics);
  }

  let preset: ThemePresetDefinition | undefined = input.preset;
  if (theme.preset) {
    if ('ref' in theme.preset) {
      if (!preset || preset.id !== theme.preset.ref) {
        pushDiagnostic(diagnostics, 'error', codes.missingReference, `Preset reference '${theme.preset.ref}' is not available.`, 'theme.preset', theme.preset.ref, theme.id);
      }
    } else {
      preset = theme.preset.definition;
    }
  }
  if (preset && !isValidId(preset.id)) {
    pushDiagnostic(diagnostics, 'error', codes.requiredValue, 'Presets require a non-empty id.', 'preset.id');
  }

  const tokens = createThemeTokenValues(input, preset, diagnostics);
  const mode = input.mode ?? { id: 'light', overrides: {} };
  if (!isValidId(mode.id)) pushDiagnostic(diagnostics, 'error', codes.requiredValue, 'Theme modes require a non-empty id.', 'mode.id', undefined, theme.id);
  applyThemeOverrides(tokens, mode.overrides, input.overrides?.tokens);
  if (diagnostics.some(isError)) return invalidResult(diagnostics);

  const resolvedTheme = resolveThemeTokens(tokens, theme.id, mode.id, diagnostics);
  if (!resolvedTheme) return invalidResult(diagnostics);
  addContrastDiagnostics(resolvedTheme.cssVariables, diagnostics, theme.id);
  return { status: 'resolved', resolvedTheme, diagnostics };
};