import { describe, expect, it } from 'vitest';
import { InMemoryHistoryAdapter } from '@app/workbench-contract';
import {
  applyThemeTransaction,
  createInitialThemeDocument,
  createThemeTransaction,
  isThemeScopeAppliedToPreview,
  resolveThemeStudioTheme,
} from './theme-studio-model';
import { decodeThemeDocument, encodeThemeDocument } from './theme-document-codec';
import { migrateLegacyDesignSettings } from './legacy-settings-migration';

const timestamp = '2026-12-02T10:00:00.000Z';

describe('Theme Studio document editing', () => {
  it('starts from the P17 draft fixture and resolves it through the design foundation', () => {
    const document = createInitialThemeDocument(timestamp);
    const resolved = resolveThemeStudioTheme(document);

    expect(document.draft.documentId).toBe(document.id);
    expect(document.draft.values['--ds-color-action-primary-default']).toBe('#4F46E5');
    expect(resolved.resolution.status).toBe('resolved');
    expect(resolved.cssText).toContain(`[data-ds-theme="${document.id}"][data-ds-mode="light"]`);
    expect(resolved.cssText).toContain('--ds-color-action-primary-default: #4F46E5;');
  });

  it('records edits as document transactions and applies undo and redo snapshots', () => {
    const document = createInitialThemeDocument(timestamp);
    const edit = createThemeTransaction(
      document,
      [{ path: 'values/--ds-color-action-primary-default', after: '#2563EB' }],
      { id: 'transaction-color', committedAt: 100 },
    );

    expect(edit).not.toBeNull();
    if (!edit) throw new Error('Expected a transaction for a changed theme value.');

    const changed = applyThemeTransaction(document, edit, 'redo', timestamp);
    const undone = applyThemeTransaction(changed, edit, 'undo', timestamp);

    expect(changed.draft.values['--ds-color-action-primary-default']).toBe('#2563EB');
    expect(undone.draft.values['--ds-color-action-primary-default']).toBe('#4F46E5');
    expect(applyThemeTransaction(undone, edit, 'redo', timestamp).draft.values['--ds-color-action-primary-default']).toBe('#2563EB');
  });

  it('merges consecutive field commits on the same document path into one undo transaction', () => {
    const document = createInitialThemeDocument(timestamp);
    const history = new InMemoryHistoryAdapter(100);
    const firstEdit = createThemeTransaction(
      document,
      [{ path: 'values/--ds-spacing-4', before: 16, after: 20 }],
      { id: 'transaction-spacing-1', committedAt: 100, mergeKey: 'field:spacing:session-1' },
    );
    if (!firstEdit) throw new Error('Expected the first spacing transaction.');
    history.commit(firstEdit);
    const afterFirstEdit = applyThemeTransaction(document, firstEdit, 'redo', timestamp);
    const secondEdit = createThemeTransaction(
      afterFirstEdit,
      [{ path: 'values/--ds-spacing-4', before: 20, after: 24 }],
      { id: 'transaction-spacing-2', committedAt: 200, mergeKey: 'field:spacing:session-1' },
    );
    if (!secondEdit) throw new Error('Expected the second spacing transaction.');
    history.commit(secondEdit);

    expect(history.snapshot(document.id).undoCount).toBe(1);
    const merged = history.undo(document.id);
    expect(merged?.operations[0]?.before).toBe(16);
    expect(merged?.operations[0]?.after).toBe(24);
  });

  it('applies a comparison-side scope only to the matching preview side', () => {
    const scope = { kind: 'comparison-side' as const, side: 'A' as const };
    expect(isThemeScopeAppliedToPreview(scope, 'theme-studio-preview', 'A')).toBe(true);
    expect(isThemeScopeAppliedToPreview(scope, 'theme-studio-preview', 'B')).toBe(false);
  });
});

describe('Theme Studio document codec', () => {
  it('round-trips a schema version 1 Theme document as UTF-8 JSON', () => {
    const document = createInitialThemeDocument(timestamp);
    const artifact = encodeThemeDocument(document);
    const decoded = decodeThemeDocument(artifact.contents);

    expect(artifact.fileName).toMatch(/\.yamang-theme\.json$/);
    expect(artifact.mediaType).toBe('application/json');
    expect(JSON.parse(artifact.contents)).toMatchObject({ kind: 'theme', schemaVersion: 1 });
    expect(decoded).toEqual(document);
  });

  it('rejects unsupported schema versions and non-Theme documents', () => {
    expect(() => decodeThemeDocument('{"kind":"theme","schemaVersion":2}')).toThrow(/schemaVersion/i);
    expect(() => decodeThemeDocument('{"kind":"composition","schemaVersion":1}')).toThrow(/Theme document/i);
  });
});

describe('legacy Design Settings migration', () => {
  it('maps the legacy primary color and keeps the complete legacy record in the migrated draft', () => {
    const migrated = migrateLegacyDesignSettings(
      JSON.stringify({
        version: '2.0',
        palette: { primary: '#C45A36', secondary: '#49645A' },
        semanticMapping: null,
        styleName: 'minimal',
        systemPreset: 'default',
        updatedAt: timestamp,
      }),
      timestamp,
    );

    expect(migrated.draft.values['--ds-color-action-primary-default']).toBe('#C45A36');
    expect(migrated.draft.values['migration.legacy-backup']).toContain('"secondary":"#49645A"');
    expect(migrated.draft.isDirty).toBe(true);
  });

  it('rejects unknown legacy versions without dropping their source data', () => {
    expect(() => migrateLegacyDesignSettings('{"version":"9.0"}', timestamp)).toThrow(/version/i);
  });
});
