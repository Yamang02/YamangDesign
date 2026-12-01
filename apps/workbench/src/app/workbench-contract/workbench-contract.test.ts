import { describe, expect, expectTypeOf, it } from 'vitest';
import {
  COMPOSITION_DOCUMENT_FIXTURE,
  CONTROL_FIXTURES,
  LEGACY_PAGE_NAMES,
  PLAYGROUND_ACTION_AVAILABILITY_FIXTURE,
  PLAYGROUND_SELECTION_FIXTURE,
  PANEL_LAYOUT_FIXTURE,
  ROUTE_REGISTRATION_FIXTURES,
  SCOPE_INSPECTION_FIXTURE,
  THEME_DOCUMENT_FIXTURE,
  createFixedPanelLayoutState,
  type ControlDefinition,
  type LegacyPageName,
  type PanelLayoutState,
  type PlaygroundActionAvailability,
  type RouteRegistrationRequest,
  type ScopeTarget,
  type StorageAdapter,
  type WorkbenchDocument,
} from './index';
import { InMemoryHistoryAdapter } from './mock-history.service';
import { InMemoryStorageAdapter } from './mock-storage.repository';

describe('Workbench contract fixtures', () => {
  it('keeps route, panel, control, scope and document fixtures within their contracts', () => {
    expectTypeOf(ROUTE_REGISTRATION_FIXTURES).toMatchTypeOf<readonly RouteRegistrationRequest[]>();
    expectTypeOf(PANEL_LAYOUT_FIXTURE).toMatchTypeOf<PanelLayoutState>();
    expectTypeOf(createFixedPanelLayoutState()).toMatchTypeOf<PanelLayoutState>();
    expectTypeOf(CONTROL_FIXTURES).toMatchTypeOf<readonly ControlDefinition[]>();
    expectTypeOf(SCOPE_INSPECTION_FIXTURE.target).toMatchTypeOf<ScopeTarget>();
    expectTypeOf(PLAYGROUND_SELECTION_FIXTURE).toMatchTypeOf<{ readonly selectedBlockIds: readonly string[] }>();
    expectTypeOf(PLAYGROUND_ACTION_AVAILABILITY_FIXTURE).toMatchTypeOf<readonly PlaygroundActionAvailability[]>();
    expectTypeOf(THEME_DOCUMENT_FIXTURE).toMatchTypeOf<WorkbenchDocument>();
    expectTypeOf(COMPOSITION_DOCUMENT_FIXTURE).toMatchTypeOf<WorkbenchDocument>();
    expectTypeOf<LegacyPageName>().toEqualTypeOf<(typeof LEGACY_PAGE_NAMES)[number]>();
  });
});

describe('InMemoryStorageAdapter', () => {
  it('stores, lists by kind and deletes independent documents', async () => {
    const storage: StorageAdapter = new InMemoryStorageAdapter();
    await storage.write(THEME_DOCUMENT_FIXTURE);
    await storage.write(COMPOSITION_DOCUMENT_FIXTURE);

    await expect(storage.read(THEME_DOCUMENT_FIXTURE.id)).resolves.toEqual(THEME_DOCUMENT_FIXTURE);
    await expect(storage.list('theme')).resolves.toEqual([
      {
        id: THEME_DOCUMENT_FIXTURE.id,
        kind: 'theme',
        title: THEME_DOCUMENT_FIXTURE.title,
        updatedAt: THEME_DOCUMENT_FIXTURE.updatedAt,
      },
    ]);

    await storage.delete(THEME_DOCUMENT_FIXTURE.id);
    await expect(storage.read(THEME_DOCUMENT_FIXTURE.id)).resolves.toBeNull();
    await expect(storage.list()).resolves.toHaveLength(1);
  });
});

describe('InMemoryHistoryAdapter', () => {
  it('undoes and redoes transactions per document', () => {
    const history = new InMemoryHistoryAdapter();
    const transaction = {
      id: 'tx-1',
      documentId: 'theme-warm-studio',
      label: 'Change primary color',
      committedAt: 1,
      operations: [
        {
          id: 'op-1',
          documentId: 'theme-warm-studio',
          entityId: 'theme-warm-studio',
          path: 'values.--ds-color-action-primary-default',
          before: '#4338CA',
          after: '#4F46E5',
        },
      ],
    };

    history.commit(transaction);
    expect(history.snapshot('theme-warm-studio')).toEqual({
      canUndo: true,
      canRedo: false,
      undoCount: 1,
      redoCount: 0,
    });
    expect(history.undo('theme-warm-studio')).toEqual(transaction);
    expect(history.redo('theme-warm-studio')).toEqual(transaction);
    expect(history.snapshot('another-document').canUndo).toBe(false);
  });

  it('merges consecutive edits with the same key into one undo step', () => {
    const history = new InMemoryHistoryAdapter();
    const first = {
      id: 'tx-first',
      documentId: 'theme-warm-studio',
      label: 'Edit value',
      committedAt: 1,
      mergeKey: 'theme.color.primary',
      operations: [
        {
          id: 'op-first',
          documentId: 'theme-warm-studio',
          entityId: 'theme-warm-studio',
          path: 'values.primary',
          before: '#111111',
          after: '#222222',
        },
      ],
    };
    const second = {
      ...first,
      id: 'tx-second',
      committedAt: 2,
      operations: [
        {
          ...first.operations[0],
          id: 'op-second',
          before: '#222222',
          after: '#333333',
        },
      ],
    };

    history.commit(first);
    history.commit(second);

    const merged = history.undo('theme-warm-studio');
    expect(history.snapshot('theme-warm-studio').undoCount).toBe(0);
    expect(merged?.operations[0]).toMatchObject({
      before: '#111111',
      after: '#333333',
    });
  });
});
