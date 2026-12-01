import type {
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
import {
  defaultFoundationDefaults,
  defaultPaletteDefinition,
  defaultSystemColorPalette,
  defaultTokenValues,
  densityPresets,
} from './definitions.js';
import { foundationDiagnosticCodes as codes } from './diagnostic-codes.js';
import { resolvePaletteScales } from './palette-scales.js';
import { canonicalizeTokenPath } from './token-paths.js';
import { isPaletteDefinition, isSystemPaletteDefinition, pushDiagnostic, validateScale } from './theme-validation.js';

export type TokenValues = Map<string, DesignValue>;
const addDefinitionTokens = (
  target: TokenValues,
  source: Readonly<Record<string, DesignValue>> | undefined,
  prefix = ''
): void => {
  if (!source) return;
  for (const [path, value] of Object.entries(source)) {
    target.set(canonicalizeTokenPath(prefix ? `${prefix}.${path}` : path), value);
  }
};

const removeNamedTokenGroup = (target: TokenValues, prefix: string): void => {
  for (const key of target.keys()) {
    if (key.startsWith(prefix)) target.delete(key);
  }
};

const addPaletteScaleTokens = (target: TokenValues, palette: PaletteDefinition, path: string, diagnostics: Diagnostic[]): void => {
  let scales: Readonly<Record<string, Readonly<Record<string, string>>>>;
  try {
    scales = resolvePaletteScales(palette);
  } catch {
    pushDiagnostic(diagnostics, 'error', codes.invalidType, 'Palette scale could not be generated from its color definition.', path, undefined, palette.id);
    return;
  }
  removeNamedTokenGroup(target, 'palette.');
  for (const [colorName, steps] of Object.entries(scales)) {
    for (const [step, value] of Object.entries(steps)) {
      target.set(`palette.${colorName}.${step}`, value);
    }
    if (Object.keys(steps).length < 10) {
      pushDiagnostic(
        diagnostics,
        'recommendation',
        codes.paletteScaleRecommended,
        'Consider the default ten-step scale when consistent palette interpolation is useful.',
        `${path}.scales.${colorName}`,
        undefined,
        palette.id
      );
    }
  }
  const standardColors = ['primary', 'secondary', 'accent', 'neutral', 'sub'];
  const standardSteps = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'];
  const firstColorName = Object.keys(scales)[0];
  if (firstColorName) {
    for (const colorName of standardColors) {
      const sourceName = colorName in scales ? colorName : ('primary' in scales ? 'primary' : firstColorName);
      const sourceScale = scales[sourceName];
      const sourceSteps = Object.entries(sourceScale);
      for (const step of standardSteps) {
        const exactValue = sourceScale[step];
        if (exactValue !== undefined) {
          if (!(colorName in scales)) target.set(`palette.${colorName}.${step}`, exactValue);
          continue;
        }
        const numericStep = Number(step);
        const nearest = sourceSteps.reduce((current, candidate) => {
          const currentDistance = Number.isFinite(Number(current[0]))
            ? Math.abs(Number(current[0]) - numericStep)
            : Number.POSITIVE_INFINITY;
          const candidateDistance = Number.isFinite(Number(candidate[0]))
            ? Math.abs(Number(candidate[0]) - numericStep)
            : Number.POSITIVE_INFINITY;
          return candidateDistance < currentDistance ? candidate : current;
        }, sourceSteps[0]);
        if (nearest) target.set(`palette.${colorName}.${step}`, nearest[1]);
      }
    }
  }
}

const addSystemColorTokens = (
  target: TokenValues,
  palette: SystemColorPaletteDefinition,
  path: string,
  diagnostics: Diagnostic[]
): void => {
  removeNamedTokenGroup(target, 'system.');
  for (const [colorName, scale] of Object.entries(palette.colors)) {
    if (!validateScale(scale, `${path}.colors.${colorName}`, diagnostics)) continue;
    let values: Readonly<Record<string, string>>;
    try {
      values = resolvePaletteScales({
        id: `${palette.id}.${colorName}`,
        colors: { [colorName]: '#000000' },
        scales: { [colorName]: scale },
      })[colorName];
    } catch {
      pushDiagnostic(diagnostics, 'error', codes.invalidType, 'System color scale could not be resolved.', `${path}.colors.${colorName}`, undefined, palette.id);
      continue;
    }
    for (const [step, value] of Object.entries(values)) target.set(`system.${colorName}.${step}`, value);
  }
};

const resolvePaletteReference = (
  value: ThemeDefinition['palette'] | ThemePresetDefinition['palette'],
  registry: ReadonlyMap<string, PaletteDefinition>,
  path: string,
  diagnostics: Diagnostic[]
): PaletteDefinition | undefined => {
  if (!value) return undefined;
  if ('definition' in value) return value.definition;
  const target = registry.get(value.ref);
  if (!target) {
    pushDiagnostic(diagnostics, 'error', codes.missingReference, `Palette reference '${value.ref}' is not available.`, path, value.ref);
  }
  return target;
};

const resolveSystemPaletteReference = (
  value: ThemeDefinition['systemColorPalette'] | ThemePresetDefinition['systemColorPalette'],
  registry: ReadonlyMap<string, SystemColorPaletteDefinition>,
  path: string,
  diagnostics: Diagnostic[]
): SystemColorPaletteDefinition | undefined => {
  if (!value) return undefined;
  if ('definition' in value) return value.definition;
  const target = registry.get(value.ref);
  if (!target) {
    pushDiagnostic(diagnostics, 'error', codes.missingReference, `System color palette reference '${value.ref}' is not available.`, path, value.ref);
  }
  return target;
};

const addDensity = (tokens: TokenValues, density: DensityDefinition): void => {
  tokens.set('density.controlSize', density.controlSize ?? 'md');
  const namedPreset = densityPresets[density.id];
  if (namedPreset) addDefinitionTokens(tokens, namedPreset.values);
  addDefinitionTokens(tokens, density.values);
};

const applyDefinitionLayer = (
  tokens: TokenValues,
  layer: ThemePresetDefinition | ThemeDefinition | FoundationDefaultsDefinition,
  paletteRegistry: ReadonlyMap<string, PaletteDefinition>,
  systemRegistry: ReadonlyMap<string, SystemColorPaletteDefinition>,
  diagnostics: Diagnostic[],
  path: string
): void => {
  if ('palette' in layer && layer.palette !== undefined) {
    const palette = isPaletteDefinition(layer.palette)
      ? layer.palette
      : resolvePaletteReference(layer.palette, paletteRegistry, `${path}.palette`, diagnostics);
    if (palette) {
      addPaletteScaleTokens(tokens, palette, `${path}.palette`, diagnostics);
    }
  }
  if ('systemColorPalette' in layer && layer.systemColorPalette !== undefined) {
    const systemPalette = isSystemPaletteDefinition(layer.systemColorPalette)
      ? layer.systemColorPalette
      : resolveSystemPaletteReference(layer.systemColorPalette, systemRegistry, `${path}.systemColorPalette`, diagnostics);
    if (systemPalette) {
      addSystemColorTokens(tokens, systemPalette, `${path}.systemColorPalette`, diagnostics);
    }
  }
  if ('semanticMapping' in layer) addDefinitionTokens(tokens, layer.semanticMapping);
  if ('style' in layer) addDefinitionTokens(tokens, layer.style);
  if ('typography' in layer) addDefinitionTokens(tokens, layer.typography);
  if ('density' in layer && layer.density) addDensity(tokens, layer.density);
  if ('tokens' in layer) addDefinitionTokens(tokens, layer.tokens);
};

const paletteFromPreset = (preset: ThemePresetDefinition | undefined): PaletteDefinition | undefined => {
  if (!preset?.palette || !('definition' in preset.palette)) return undefined;
  return preset.palette.definition;
};

const systemPaletteFromPreset = (preset: ThemePresetDefinition | undefined): SystemColorPaletteDefinition | undefined => {
  if (!preset?.systemColorPalette || !('definition' in preset.systemColorPalette)) return undefined;
  return preset.systemColorPalette.definition;
};

export const createThemeTokenValues = (
  input: ThemeResolutionInput,
  preset: ThemePresetDefinition | undefined,
  diagnostics: Diagnostic[]
): TokenValues => {
  const defaultsPalette = input.foundationDefaults.palette ?? defaultFoundationDefaults.palette ?? defaultPaletteDefinition;
  const defaultsSystemPalette = input.foundationDefaults.systemColorPalette ?? defaultFoundationDefaults.systemColorPalette ?? defaultSystemColorPalette;
  const paletteRegistry = new Map<string, PaletteDefinition>([[defaultPaletteDefinition.id, defaultPaletteDefinition]]);
  const systemRegistry = new Map<string, SystemColorPaletteDefinition>([[defaultSystemColorPalette.id, defaultSystemColorPalette]]);
  const theme = input.theme;
  for (const palette of [defaultsPalette, paletteFromPreset(preset), theme.palette && 'definition' in theme.palette ? theme.palette.definition : undefined]) {
    if (palette) paletteRegistry.set(palette.id, palette);
  }
  for (const systemPalette of [defaultsSystemPalette, systemPaletteFromPreset(preset), theme.systemColorPalette && 'definition' in theme.systemColorPalette ? theme.systemColorPalette.definition : undefined]) {
    if (systemPalette) systemRegistry.set(systemPalette.id, systemPalette);
  }

  const tokens: TokenValues = new Map(Object.entries(defaultTokenValues));
  for (const [step, value] of Object.entries(densityPresets.default.values ?? {})) tokens.set(step, value);
  tokens.set('radius.md', '8px');
  addPaletteScaleTokens(tokens, defaultPaletteDefinition, 'foundationDefaults.palette', diagnostics);
  addSystemColorTokens(tokens, defaultSystemColorPalette, 'foundationDefaults.systemColorPalette', diagnostics);
  applyDefinitionLayer(tokens, input.foundationDefaults, paletteRegistry, systemRegistry, diagnostics, 'foundationDefaults');
  if (preset) applyDefinitionLayer(tokens, preset, paletteRegistry, systemRegistry, diagnostics, 'preset');
  applyDefinitionLayer(tokens, theme, paletteRegistry, systemRegistry, diagnostics, 'theme');
  return tokens;
};

export const applyThemeOverrides = (
  tokens: TokenValues,
  modeOverrides: Readonly<Record<string, DesignValue>>,
  overrides: Readonly<Record<string, DesignValue>> | undefined
): void => {
  addDefinitionTokens(tokens, modeOverrides);
  if (overrides) addDefinitionTokens(tokens, overrides);
};