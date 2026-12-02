import type { ExportArtifact, ThemeDocument, ThemeStudioSectionId } from '@app/workbench-contract';
import { THEME_STUDIO_SECTION_IDS } from '@app/workbench-contract';

const THEME_SCHEMA_VERSION = 1;
const SAFE_DOCUMENT_ID = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

export function encodeThemeDocument(document: ThemeDocument): ExportArtifact {
  return {
    fileName: `${toFileSlug(document.title)}.yamang-theme.json`,
    mediaType: 'application/json',
    contents: `${JSON.stringify(document, null, 2)}\n`,
  };
}

export function decodeThemeDocument(contents: string): ThemeDocument {
  let parsed: unknown;
  try {
    parsed = JSON.parse(contents);
  } catch {
    throw new Error('Theme document must be valid JSON.');
  }

  if (!isRecord(parsed) || parsed.kind !== 'theme') {
    throw new Error('Import file must be a Theme document.');
  }
  if (parsed.schemaVersion !== THEME_SCHEMA_VERSION) {
    throw new Error(`Unsupported Theme schemaVersion '${String(parsed.schemaVersion)}'.`);
  }
  if (!isThemeDocument(parsed)) {
    throw new Error('Theme document does not match schemaVersion 1.');
  }
  return parsed;
}

export function isThemeDocument(value: unknown): value is ThemeDocument {
  if (!isRecord(value) || value.kind !== 'theme' || value.schemaVersion !== THEME_SCHEMA_VERSION) return false;
  if (typeof value.id !== 'string' || !SAFE_DOCUMENT_ID.test(value.id)) return false;
  if (typeof value.title !== 'string' || typeof value.createdAt !== 'string' || typeof value.updatedAt !== 'string') return false;
  if (!isRecord(value.draft)) return false;

  const draft = value.draft;
  if (draft.documentId !== value.id) return false;
  if (draft.basePresetId !== null && typeof draft.basePresetId !== 'string') return false;
  if (!isRecord(draft.values) || !Object.values(draft.values).every(isControlScalar)) return false;
  if (!isThemeStudioSectionId(draft.activeSection) || typeof draft.isDirty !== 'boolean' || typeof draft.updatedAt !== 'string') return false;
  return isThemeApplyScope(draft.applyScope);
}

function toFileSlug(title: string): string {
  const slug = title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'theme';
}

function isThemeStudioSectionId(value: unknown): value is ThemeStudioSectionId {
  return typeof value === 'string'
    && THEME_STUDIO_SECTION_IDS.some((sectionId) => sectionId === value);
}

function isThemeApplyScope(value: unknown): boolean {
  if (!isRecord(value)) return false;
  if (value.kind === 'all-previews') return true;
  if (value.kind === 'preview') return typeof value.previewId === 'string' && value.previewId.length > 0;
  return value.kind === 'comparison-side' && (value.side === 'A' || value.side === 'B');
}

function isControlScalar(value: unknown): value is string | number | boolean {
  return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
