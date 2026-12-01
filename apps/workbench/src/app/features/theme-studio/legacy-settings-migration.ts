import type { ControlScalar, ThemeDocument } from '@app/workbench-contract';
import { createInitialThemeDocument, THEME_STUDIO_PRESET_IDS } from './theme-studio-model';

export const LEGACY_DESIGN_SETTINGS_STORAGE_KEY = 'yamang-design-settings';
export const LEGACY_BACKUP_VALUE_KEY = 'migration.legacy-backup';

const LEGACY_SEMANTIC_TOKEN_PATHS: Readonly<Record<string, string>> = {
  'action.primary.default': '--ds-color-action-primary-default',
  'bg.surface': '--ds-color-bg-surface',
  'border.default': '--ds-color-border-default',
};

export function migrateLegacyDesignSettings(contents: string, now: string = new Date().toISOString()): ThemeDocument {
  let parsed: unknown;
  try {
    parsed = JSON.parse(contents);
  } catch {
    throw new Error('Legacy Design Settings must be valid JSON.');
  }
  if (!isRecord(parsed) || parsed.version !== '2.0') {
    throw new Error('Only StoredSettings version 2.0 can be migrated.');
  }

  const initialDocument = createInitialThemeDocument(now);
  const nextValues: Record<string, ControlScalar> = {
    ...initialDocument.draft.values,
    [LEGACY_BACKUP_VALUE_KEY]: JSON.stringify(parsed),
  };
  copyPalettePrimary(parsed.palette, nextValues);
  copyRecognizedSemanticTokens(parsed.semanticMapping, nextValues);

  const legacySystemPreset = parsed.systemPreset;
  const basePresetId = legacySystemPreset === 'default'
    ? THEME_STUDIO_PRESET_IDS.default
    : initialDocument.draft.basePresetId;
  const documentId = `theme-migrated-${now.replace(/[^0-9]/g, '').slice(0, 14) || 'settings'}`;

  return {
    ...initialDocument,
    id: documentId,
    title: 'Migrated Design Settings',
    createdAt: now,
    updatedAt: now,
    draft: {
      ...initialDocument.draft,
      documentId,
      basePresetId,
      values: nextValues,
      isDirty: true,
      updatedAt: now,
    },
  };
}

function copyPalettePrimary(value: unknown, target: Record<string, ControlScalar>): void {
  if (!isRecord(value)) return;
  const primary = value.primary;
  if (typeof primary === 'string' && isCssColor(primary)) {
    target['--ds-color-action-primary-default'] = primary;
  }
}

function copyRecognizedSemanticTokens(value: unknown, target: Record<string, ControlScalar>): void {
  if (!isRecord(value)) return;
  const entries = flattenStringLeaves(value);
  for (const [path, tokenValue] of entries) {
    const tokenName = LEGACY_SEMANTIC_TOKEN_PATHS[path];
    if (tokenName && isCssColor(tokenValue)) target[tokenName] = tokenValue;
  }
}

function flattenStringLeaves(value: Record<string, unknown>, prefix = ''): Array<readonly [string, string]> {
  return Object.entries(value).flatMap(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof child === 'string') return [[path, child] as const];
    return isRecord(child) ? flattenStringLeaves(child, path) : [];
  });
}

function isCssColor(value: string): boolean {
  const normalized = value.trim();
  return /^#[0-9A-Fa-f]{3,8}$/.test(normalized)
    || /^(?:rgb|rgba|hsl|hsla)\(/i.test(normalized);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
