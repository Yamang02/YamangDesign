import type {
  ColorScaleDefinition,
  DensityDefinition,
  DesignValue,
  Diagnostic,
  FoundationDefaultsDefinition,
  PaletteDefinition,
  SystemColorPaletteDefinition,
  ThemeDefinition,
  ThemePresetDefinition,
  ThemeResolutionInput,
} from '../contract/index.js';
import { foundationDiagnosticCodes as codes } from './diagnostic-codes.js';
import { isSafeCssValue } from './css-values.js';
export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isDesignValue = (value: unknown): value is DesignValue => {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  if (Array.isArray(value)) return value.every(isDesignValue);
  if (isRecord(value)) return Object.values(value).every(isDesignValue);
  return false;
};

export const hasCircularObjectReference = (value: unknown, ancestors = new WeakSet<object>()): boolean => {
  if (!isRecord(value) && !Array.isArray(value)) return false;
  const reference = value as object;
  if (ancestors.has(reference)) return true;
  ancestors.add(reference);
  const children = Array.isArray(value) ? value : Object.values(value);
  const hasCycle = children.some((child) => hasCircularObjectReference(child, ancestors));
  ancestors.delete(reference);
  return hasCycle;
};

export const isValidId = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

export const isPaletteDefinition = (value: unknown): value is PaletteDefinition =>
  isRecord(value) && isValidId(value.id) && isRecord(value.colors);

export const isSystemPaletteDefinition = (value: unknown): value is SystemColorPaletteDefinition =>
  isRecord(value) && isValidId(value.id) && isRecord(value.colors);

const isHexColor = (value: string): boolean => /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(value);

export const pushDiagnostic = (
  diagnostics: Diagnostic[],
  severity: Diagnostic['severity'],
  code: string,
  message: string,
  path?: string,
  referenceId?: string,
  assetId?: string
): void => {
  diagnostics.push({ severity, code, message, ...(path ? { path } : {}), ...(referenceId ? { referenceId } : {}), ...(assetId ? { assetId } : {}) });
};

const validateTokenRecord = (
  value: unknown,
  path: string,
  diagnostics: Diagnostic[]
): value is Readonly<Record<string, DesignValue>> => {
  if (!isRecord(value)) {
    pushDiagnostic(diagnostics, 'error', codes.invalidType, 'Expected a record of design values.', path);
    return false;
  }
  let valid = true;
  for (const [key, item] of Object.entries(value)) {
    if (!key.trim() || !isDesignValue(item)) {
      valid = false;
      pushDiagnostic(diagnostics, 'error', codes.invalidType, 'Token keys and values must be valid design values.', `${path}.${key}`);
    }
  }
  return valid;
};

export const validateScale = (scale: unknown, path: string, diagnostics: Diagnostic[]): scale is ColorScaleDefinition => {
  if (!isRecord(scale) || !['generated', 'explicit', 'hybrid'].includes(String(scale.strategy))) {
    pushDiagnostic(diagnostics, 'error', codes.invalidType, 'Color scale strategy must be generated, explicit, or hybrid.', path);
    return false;
  }
  if (scale.strategy === 'explicit') {
    if (!isRecord(scale.values) || Object.keys(scale.values).length === 0) {
      pushDiagnostic(diagnostics, 'error', codes.requiredValue, 'Explicit scales require at least one step value.', `${path}.values`);
      return false;
    }
    for (const [step, value] of Object.entries(scale.values)) {
      if (!step || typeof value !== 'string' || !isSafeCssValue(value)) {
        pushDiagnostic(diagnostics, 'error', codes.invalidType, 'Explicit scale steps require safe non-empty string values.', `${path}.values.${step}`);
        return false;
      }
    }
    return true;
  }
  if (typeof scale.base !== 'string' || !isHexColor(scale.base)) {
    pushDiagnostic(diagnostics, 'error', codes.invalidType, 'Generated scales require a hexadecimal base color.', `${path}.base`);
    return false;
  }
  if (!Array.isArray(scale.steps) || scale.steps.length === 0 || scale.steps.some((step) => typeof step !== 'string' || !step.trim())) {
    pushDiagnostic(diagnostics, 'error', codes.requiredValue, 'Generated scales require at least one named step.', `${path}.steps`);
    return false;
  }
  if (new Set(scale.steps).size !== scale.steps.length) {
    pushDiagnostic(diagnostics, 'error', codes.invalidType, 'Scale step names must be unique.', `${path}.steps`);
    return false;
  }
  if (scale.strategy === 'hybrid') {
    if (!isRecord(scale.overrides)) {
      pushDiagnostic(diagnostics, 'error', codes.invalidType, 'Hybrid scales require an override record.', `${path}.overrides`);
      return false;
    }
    for (const [step, value] of Object.entries(scale.overrides)) {
      if (!scale.steps.includes(step) || typeof value !== 'string' || !isSafeCssValue(value)) {
        pushDiagnostic(diagnostics, 'error', codes.invalidType, 'Hybrid overrides must target a declared step with a safe value.', `${path}.overrides.${step}`);
        return false;
      }
    }
  }
  return true;
};

const validatePalette = (value: unknown, path: string, diagnostics: Diagnostic[]): value is PaletteDefinition => {
  if (!isRecord(value) || !isValidId(value.id)) {
    pushDiagnostic(diagnostics, 'error', codes.requiredValue, 'Palette definitions require a non-empty id.', `${path}.id`);
    return false;
  }
  if (!isRecord(value.colors) || Object.keys(value.colors).length === 0) {
    pushDiagnostic(diagnostics, 'error', codes.requiredValue, 'Palette definitions require at least one named color.', `${path}.colors`);
    return false;
  }
  for (const [name, color] of Object.entries(value.colors)) {
    if (!name.trim() || typeof color !== 'string' || !isSafeCssValue(color)) {
      pushDiagnostic(diagnostics, 'error', codes.invalidType, 'Palette colors require named, safe string values.', `${path}.colors.${name}`);
      return false;
    }
  }
  if (value.scales !== undefined) {
    if (!isRecord(value.scales)) {
      pushDiagnostic(diagnostics, 'error', codes.invalidType, 'Palette scales must be a record.', `${path}.scales`);
      return false;
    }
    for (const [name, scale] of Object.entries(value.scales)) {
      if (!(name in value.colors)) {
        pushDiagnostic(diagnostics, 'error', codes.missingReference, `Scale '${name}' has no matching palette color.`, `${path}.scales.${name}`, name, value.id);
        return false;
      }
      if (!validateScale(scale, `${path}.scales.${name}`, diagnostics)) return false;
    }
  }
  return true;
};

const validateSystemPalette = (
  value: unknown,
  path: string,
  diagnostics: Diagnostic[]
): value is SystemColorPaletteDefinition => {
  if (!isRecord(value) || !isValidId(value.id)) {
    pushDiagnostic(diagnostics, 'error', codes.requiredValue, 'System color palettes require a non-empty id.', `${path}.id`);
    return false;
  }
  if (!isRecord(value.colors) || Object.keys(value.colors).length === 0) {
    pushDiagnostic(diagnostics, 'error', codes.requiredValue, 'System color palettes require at least one color scale.', `${path}.colors`);
    return false;
  }
  for (const [name, scale] of Object.entries(value.colors)) {
    if (!name.trim() || !validateScale(scale, `${path}.colors.${name}`, diagnostics)) return false;
  }
  return true;
};

const validateDefinitionReference = (
  value: unknown,
  path: string,
  diagnostics: Diagnostic[],
  validateDefinition: (definition: unknown, path: string, diagnostics: Diagnostic[]) => boolean
): boolean => {
  if (!isRecord(value)) {
    pushDiagnostic(diagnostics, 'error', codes.invalidType, 'Expected an inline definition or reference.', path);
    return false;
  }
  if ('ref' in value) {
    if (!isValidId(value.ref)) pushDiagnostic(diagnostics, 'error', codes.invalidType, 'References require a non-empty id.', `${path}.ref`);
    return true;
  }
  if ('definition' in value) return validateDefinition(value.definition, `${path}.definition`, diagnostics);
  pushDiagnostic(diagnostics, 'error', codes.invalidType, 'Expected an inline definition or reference.', path);
  return false;
};

const validateDensity = (value: unknown, path: string, diagnostics: Diagnostic[]): value is DensityDefinition => {
  if (!isRecord(value) || !isValidId(value.id)) {
    pushDiagnostic(diagnostics, 'error', codes.requiredValue, 'Density definitions require a non-empty id.', `${path}.id`);
    return false;
  }
  if (value.controlSize !== undefined && !isValidId(value.controlSize)) {
    pushDiagnostic(diagnostics, 'error', codes.invalidType, 'Density controlSize must be a non-empty string.', `${path}.controlSize`);
    return false;
  }
  if (value.values !== undefined) return validateTokenRecord(value.values, `${path}.values`, diagnostics);
  return true;
};

const validateDefinitionLayer = (
  value: unknown,
  path: string,
  diagnostics: Diagnostic[],
  hasId: boolean
): value is ThemePresetDefinition | ThemeDefinition | FoundationDefaultsDefinition => {
  if (!isRecord(value)) {
    pushDiagnostic(diagnostics, 'error', codes.invalidType, 'Expected a definition record.', path);
    return false;
  }
  if (hasId && !isValidId(value.id)) {
    pushDiagnostic(diagnostics, 'error', codes.requiredValue, 'Definitions require a non-empty id.', `${path}.id`);
  }
  if ('tokens' in value && value.tokens !== undefined) validateTokenRecord(value.tokens, `${path}.tokens`, diagnostics);
  if ('semanticMapping' in value && value.semanticMapping !== undefined) validateTokenRecord(value.semanticMapping, `${path}.semanticMapping`, diagnostics);
  if ('style' in value && value.style !== undefined) validateTokenRecord(value.style, `${path}.style`, diagnostics);
  if ('typography' in value && value.typography !== undefined) validateTokenRecord(value.typography, `${path}.typography`, diagnostics);
  if ('density' in value && value.density !== undefined) validateDensity(value.density, `${path}.density`, diagnostics);
  if ('preset' in value && value.preset !== undefined) {
    validateDefinitionReference(value.preset, `${path}.preset`, diagnostics, (definition, definitionPath, nestedDiagnostics) =>
      validateDefinitionLayer(definition, definitionPath, nestedDiagnostics, true)
    );
  }
  if ('palette' in value && value.palette !== undefined) {
    if (path === 'foundationDefaults') validatePalette(value.palette, `${path}.palette`, diagnostics);
    else validateDefinitionReference(value.palette, `${path}.palette`, diagnostics, validatePalette);
  }
  if ('systemColorPalette' in value && value.systemColorPalette !== undefined) {
    if (path === 'foundationDefaults') validateSystemPalette(value.systemColorPalette, `${path}.systemColorPalette`, diagnostics);
    else validateDefinitionReference(value.systemColorPalette, `${path}.systemColorPalette`, diagnostics, validateSystemPalette);
  }
  return true;
};

export const isError = (diagnostic: Diagnostic): boolean => diagnostic.severity === 'error';

const validateMode = (value: unknown, diagnostics: Diagnostic[]): value is { id: string; overrides: Readonly<Record<string, DesignValue>> } => {
  if (!isRecord(value)) {
    pushDiagnostic(diagnostics, 'error', codes.invalidType, 'Theme mode must be a record.', 'mode');
    return false;
  }
  if (!isValidId(value.id)) pushDiagnostic(diagnostics, 'error', codes.requiredValue, 'Theme modes require a non-empty id.', 'mode.id');
  validateTokenRecord(value.overrides, 'mode.overrides', diagnostics);
  return true;
};

const validateOverrides = (value: unknown, diagnostics: Diagnostic[]): value is { tokens: Readonly<Record<string, DesignValue>> } => {
  if (!isRecord(value)) {
    pushDiagnostic(diagnostics, 'error', codes.invalidType, 'Theme overrides must be a record.', 'overrides');
    return false;
  }
  validateTokenRecord(value.tokens, 'overrides.tokens', diagnostics);
  return true;
};

export const validateResolutionInput = (input: unknown, diagnostics: Diagnostic[]): input is ThemeResolutionInput => {
  if (!isRecord(input)) {
    pushDiagnostic(diagnostics, 'error', codes.invalidType, 'Theme resolution input must be a record.', 'input');
    return false;
  }
  if (!isRecord(input.foundationDefaults)) {
    pushDiagnostic(diagnostics, 'error', codes.requiredValue, 'Foundation defaults are required.', 'foundationDefaults');
  } else {
    validateDefinitionLayer(input.foundationDefaults, 'foundationDefaults', diagnostics, false);
  }
  if (!isRecord(input.theme)) {
    pushDiagnostic(diagnostics, 'error', codes.requiredValue, 'A theme definition is required.', 'theme');
  } else {
    validateDefinitionLayer(input.theme, 'theme', diagnostics, true);
  }
  if (input.preset !== undefined) validateDefinitionLayer(input.preset, 'preset', diagnostics, true);
  if (input.mode !== undefined) validateMode(input.mode, diagnostics);
  if (input.overrides !== undefined) validateOverrides(input.overrides, diagnostics);
  return !diagnostics.some(isError);
};
