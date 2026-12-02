import {
  defaultFoundationDefaults,
  defaultPaletteDefinition,
  defaultPaletteSteps,
  defaultThemeDefinition,
  defaultThemePreset,
  generateThemeCss,
  lightThemeMode,
  resolveTheme,
} from '@yamang/design/experimental/foundation';
import type {
  ColorScaleDefinition,
  Diagnostic,
  PaletteDefinition,
  ThemePresetDefinition,
  ThemeResolutionResult,
} from '@yamang/design/experimental/contract';
import type { ControlScalar, HistoryTransaction, ThemeDocument } from '@app/workbench-contract';
import { THEME_DOCUMENT_FIXTURE, THEME_STUDIO_DRAFT_FIXTURE } from '@app/workbench-contract';

export interface ThemeEdit {
  readonly path: string;
  readonly after: unknown;
  readonly before?: unknown;
}

export interface ThemeTransactionMetadata {
  readonly id: string;
  readonly committedAt: number;
  readonly mergeKey?: string;
}

export interface ResolvedStudioTheme {
  readonly resolution: ThemeResolutionResult;
  readonly cssText: string;
  readonly diagnostics: readonly Diagnostic[];
}

export const THEME_STUDIO_PRESET_IDS = {
  default: 'preset.default',
  warm: 'preset-warm',
} as const;

export const THEME_STUDIO_PRESET_OPTIONS = [
  { id: THEME_STUDIO_PRESET_IDS.warm, label: 'Warm Studio' },
  { id: THEME_STUDIO_PRESET_IDS.default, label: 'Foundation Default' },
] as const;

const PRIMARY_COLOR_TOKEN = '--ds-color-action-primary-default';
const FIXTURE_PRIMARY_COLOR = readFixturePrimaryColor();

const warmPalette = createWarmPalette(FIXTURE_PRIMARY_COLOR);
const warmPreset: ThemePresetDefinition = {
  ...defaultThemePreset,
  id: THEME_STUDIO_PRESET_IDS.warm,
  palette: { definition: warmPalette },
};

const presetDefinitions: Readonly<Record<string, ThemePresetDefinition>> = {
  [THEME_STUDIO_PRESET_IDS.default]: defaultThemePreset,
  [THEME_STUDIO_PRESET_IDS.warm]: warmPreset,
};

const variableToTokenPath: Readonly<Record<string, string>> = {
  '--ds-color-action-primary-default': 'color.action.primary.default',
  '--ds-color-bg-surface': 'color.bg.surface',
  '--ds-color-border-default': 'color.border.default',
  '--ds-font-sans': 'font.sans',
  '--ds-size-md': 'size.md',
  '--ds-spacing-4': 'space.4',
  '--ds-radius-md': 'radius.md',
  '--ds-shadow-md': 'shadow.md',
  '--ds-duration-normal': 'duration.normal',
};

const numericTokens = new Set(['--ds-spacing-4', '--ds-size-md', '--ds-radius-md', '--ds-duration-normal']);

export function createInitialThemeDocument(now: string = new Date().toISOString()): ThemeDocument {
  const fixture = THEME_DOCUMENT_FIXTURE;
  const basePresetId = fixture.draft.basePresetId ?? THEME_STUDIO_PRESET_IDS.default;
  const defaults = getPresetEditableValues(basePresetId);
  const values = {
    ...defaults,
    'theme.override.border-reference': 'color.bg.surface',
    ...fixture.draft.values,
  };

  return {
    ...fixture,
    createdAt: fixture.createdAt,
    updatedAt: now,
    draft: {
      ...THEME_STUDIO_DRAFT_FIXTURE,
      documentId: fixture.id,
      basePresetId,
      values,
      isDirty: false,
      updatedAt: now,
    },
  };
}

export function createNewThemeDocument(id: string, title: string, now: string = new Date().toISOString()): ThemeDocument {
  const presetId = THEME_STUDIO_PRESET_IDS.default;
  return {
    ...THEME_DOCUMENT_FIXTURE,
    id,
    title,
    createdAt: now,
    updatedAt: now,
    draft: {
      ...THEME_STUDIO_DRAFT_FIXTURE,
      documentId: id,
      basePresetId: presetId,
      values: {
        ...getPresetEditableValues(presetId),
        'theme.override.border-reference': 'color.bg.surface',
      },
      activeSection: 'preset',
      applyScope: { kind: 'preview', previewId: 'theme-studio-preview' },
      isDirty: true,
      updatedAt: now,
    },
  };
}

export function getPresetEditableValues(presetId: string): Readonly<Record<string, ControlScalar>> {
  const preset = presetDefinitions[presetId];
  if (!preset) throw new Error(`Theme preset '${presetId}' is not available.`);

  const baseResolution = resolveTheme({
    foundationDefaults: defaultFoundationDefaults,
    preset,
    theme: { ...defaultThemeDefinition, id: 'theme-studio-base', preset: { ref: preset.id } },
    mode: lightThemeMode,
  });
  if (baseResolution.status === 'invalid') {
    throw new Error(`Theme preset '${presetId}' could not be resolved.`);
  }

  const tokens = baseResolution.resolvedTheme.cssVariables;
  return {
    '--ds-color-action-primary-default': presetId === THEME_STUDIO_PRESET_IDS.warm
      ? FIXTURE_PRIMARY_COLOR
      : tokens[PRIMARY_COLOR_TOKEN],
    '--ds-color-bg-surface': tokens['--ds-color-bg-surface'],
    '--ds-color-border-default': tokens['--ds-color-border-default'],
    '--ds-font-sans': tokens['--ds-font-sans'],
    '--ds-size-md': parseCssNumber(tokens['--ds-size-md']),
    '--ds-spacing-4': parseCssNumber(tokens['--ds-spacing-4']),
    '--ds-radius-md': parseCssNumber(tokens['--ds-radius-md']),
    '--ds-shadow-md': tokens['--ds-shadow-md'],
    '--ds-duration-normal': parseCssNumber(tokens['--ds-duration-normal']),
  };
}

export function createThemeTransaction(
  document: ThemeDocument,
  edits: readonly ThemeEdit[],
  metadata: ThemeTransactionMetadata,
): HistoryTransaction | null {
  const operations = edits.flatMap((edit, index) => {
    const before = Object.hasOwn(edit, 'before') ? edit.before : readEditValue(document, edit.path);
    if (Object.is(before, edit.after)) return [];
    return [{
      id: `${metadata.id}:${index + 1}`,
      documentId: document.id,
      entityId: document.id,
      path: edit.path,
      before,
      after: edit.after,
      ...(metadata.mergeKey ? { mergeKey: metadata.mergeKey } : {}),
    }];
  });

  if (operations.length === 0) return null;

  return {
    id: metadata.id,
    documentId: document.id,
    label: describeTransaction(operations.length),
    committedAt: metadata.committedAt,
    ...(metadata.mergeKey ? { mergeKey: metadata.mergeKey } : {}),
    operations,
  };
}

export function applyThemeTransaction(
  document: ThemeDocument,
  transaction: HistoryTransaction,
  direction: 'undo' | 'redo',
  updatedAt: string,
): ThemeDocument {
  const operations = direction === 'undo'
    ? [...transaction.operations].reverse()
    : transaction.operations;
  let nextValues = document.draft.values;
  let nextTitle = document.title;
  let nextPresetId = document.draft.basePresetId;

  for (const operation of operations) {
    const nextValue = direction === 'undo' ? operation.before : operation.after;
    if (operation.path === 'title' && typeof nextValue === 'string') {
      nextTitle = nextValue;
      continue;
    }
    if (operation.path === 'basePresetId' && (typeof nextValue === 'string' || nextValue === null)) {
      nextPresetId = nextValue;
      continue;
    }
    if (operation.path.startsWith('values/')) {
      const tokenName = operation.path.slice('values/'.length);
      if (isControlScalar(nextValue)) {
        nextValues = { ...nextValues, [tokenName]: nextValue };
      } else if (nextValue === undefined) {
        const { [tokenName]: removedValue, ...remainingValues } = nextValues;
        void removedValue;
        nextValues = remainingValues;
      }
    }
  }

  return {
    ...document,
    title: nextTitle,
    updatedAt,
    draft: {
      ...document.draft,
      basePresetId: nextPresetId,
      values: nextValues,
      isDirty: true,
      updatedAt,
    },
  };
}

export function resolveThemeStudioTheme(document: ThemeDocument): ResolvedStudioTheme {
  const presetId = document.draft.basePresetId;
  const preset = presetId ? presetDefinitions[presetId] : undefined;
  if (!preset) {
    const diagnostic: Diagnostic = {
      severity: 'error',
      code: 'theme-studio.preset.unresolved',
      message: `The selected Theme preset '${presetId ?? ''}' is unavailable.`,
      path: 'draft.basePresetId',
    };
    return {
      resolution: { status: 'invalid', diagnostics: [diagnostic] },
      cssText: '',
      diagnostics: [diagnostic],
    };
  }

  const themeDefinition = {
    ...defaultThemeDefinition,
    id: document.id,
    preset: { ref: preset.id },
  };
  const overrides = Object.fromEntries(
    Object.entries(document.draft.values)
      .flatMap(([variableName, value]) => {
        const tokenPath = variableToTokenPath[variableName];
        if (!tokenPath || !isControlScalar(value)) return [];
        return [[tokenPath, numericTokens.has(variableName) ? `${value}px` : value]];
      }),
  );
  const borderReference = document.draft.values['theme.override.border-reference'];
  if (typeof borderReference === 'string' && Object.values(variableToTokenPath).includes(borderReference)) {
    overrides['color.border.default'] = `token.${borderReference}`;
  }
  const resolution = resolveTheme({
    foundationDefaults: defaultFoundationDefaults,
    preset,
    theme: themeDefinition,
    mode: lightThemeMode,
    overrides: { tokens: overrides },
  });
  if (resolution.status === 'invalid') {
    return { resolution, cssText: '', diagnostics: resolution.diagnostics };
  }

  const generated = generateThemeCss({
    resolvedTheme: resolution.resolvedTheme,
    scope: { themeId: document.id, modeId: lightThemeMode.id },
  });
  return {
    resolution,
    cssText: generated.cssText,
    diagnostics: [...resolution.diagnostics, ...generated.diagnostics],
  };
}

export function resolveBasePreviewTheme(): ResolvedStudioTheme {
  const resolution = resolveTheme({
    foundationDefaults: defaultFoundationDefaults,
    preset: defaultThemePreset,
    theme: { ...defaultThemeDefinition, id: 'theme-studio-base' },
    mode: lightThemeMode,
  });
  if (resolution.status === 'invalid') {
    return { resolution, cssText: '', diagnostics: resolution.diagnostics };
  }

  const generated = generateThemeCss({
    resolvedTheme: resolution.resolvedTheme,
    scope: { themeId: 'theme-studio-base', modeId: lightThemeMode.id },
  });
  return {
    resolution,
    cssText: generated.cssText,
    diagnostics: [...resolution.diagnostics, ...generated.diagnostics],
  };
}

export function isThemeScopeAppliedToPreview(
  scope: ThemeDocument['draft']['applyScope'],
  previewId: string,
  side: 'A' | 'B',
): boolean {
  if (scope.kind === 'all-previews') return true;
  if (scope.kind === 'preview') return scope.previewId === previewId;
  return scope.side === side;
}

function readEditValue(document: ThemeDocument, path: string): unknown {
  if (path === 'title') return document.title;
  if (path === 'basePresetId') return document.draft.basePresetId;
  if (path.startsWith('values/')) return document.draft.values[path.slice('values/'.length)];
  throw new Error(`Unsupported Theme edit path '${path}'.`);
}

function describeTransaction(operationCount: number): string {
  return operationCount === 1 ? 'Edit Theme value' : 'Edit Theme values';
}

function parseCssNumber(value: string): number {
  const parsed = Number.parseFloat(value);
  if (!Number.isFinite(parsed)) throw new Error(`Expected a numeric CSS value, received '${value}'.`);
  return parsed;
}

function isControlScalar(value: unknown): value is ControlScalar {
  return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean';
}

function readFixturePrimaryColor(): string {
  const value = THEME_STUDIO_DRAFT_FIXTURE.values[PRIMARY_COLOR_TOKEN];
  if (typeof value !== 'string') throw new Error('P17 Theme fixture needs a string primary color.');
  return value;
}

function createWarmPalette(primaryColor: string): PaletteDefinition {
  const primaryScale = defaultPaletteDefinition.scales?.primary;
  let updatedPrimaryScale: ColorScaleDefinition | undefined;
  if (primaryScale?.strategy === 'generated' || primaryScale?.strategy === 'hybrid') {
    updatedPrimaryScale = { ...primaryScale, base: primaryColor, steps: defaultPaletteSteps };
  } else {
    updatedPrimaryScale = { strategy: 'generated', base: primaryColor, steps: defaultPaletteSteps };
  }

  return {
    ...defaultPaletteDefinition,
    id: 'palette.theme-studio-warm',
    colors: { ...defaultPaletteDefinition.colors, primary: primaryColor },
    scales: { ...defaultPaletteDefinition.scales, primary: updatedPrimaryScale },
  };
}
