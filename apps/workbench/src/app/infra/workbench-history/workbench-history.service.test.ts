import { describe, expect, it } from 'vitest';
import { InMemoryHistoryAdapter } from '@app/workbench-contract';
import type { HistoryAdapter, HistoryTransaction } from '@app/workbench-contract/contracts.type';
import { WorkbenchHistoryService } from './workbench-history.service';

const contractAdapters: readonly [string, () => HistoryAdapter][] = [
  ['P17 mock', () => new InMemoryHistoryAdapter()],
  ['WorkbenchHistoryService', () => new WorkbenchHistoryService()],
];

describe.each(contractAdapters)('%s HistoryAdapter contract', (_name, createAdapter) => {
  it('keeps undo and redo scoped to the requested document and clears its history', () => {
    const history = createAdapter();
    const themeA = createTransaction('contract-a', 1, undefined, 'values.primary', '#111111', '#222222', 'theme-a');
    const themeB = createTransaction('contract-b', 2, undefined, 'values.primary', '#333333', '#444444', 'theme-b');

    history.commit(themeA);
    history.commit(themeB);
    expect(history.snapshot('theme-a')).toEqual({ canUndo: true, canRedo: false, undoCount: 1, redoCount: 0 });
    expect(history.snapshot('theme-b')).toEqual({ canUndo: true, canRedo: false, undoCount: 1, redoCount: 0 });
    expect(history.undo('theme-a')).toEqual(themeA);
    expect(history.redo('theme-a')).toEqual(themeA);
    history.clear('theme-a');
    expect(history.snapshot('theme-a')).toEqual({ canUndo: false, canRedo: false, undoCount: 0, redoCount: 0 });
    expect(history.snapshot('theme-b').undoCount).toBe(1);
  });

  it('merges a same-key edit into one undo step while preserving the original before value', () => {
    const history = createAdapter();
    history.commit(createTransaction('contract-first', 1, 'color', 'values.primary', '#111111', '#222222'));
    history.commit(createTransaction('contract-second', 2, 'color', 'values.primary', '#222222', '#333333'));

    expect(history.snapshot('theme-a').undoCount).toBe(1);
    expect(history.undo('theme-a')?.operations[0]).toMatchObject({ before: '#111111', after: '#333333' });
  });

  it('retains no more than one hundred transactions by default', () => {
    const history = createAdapter();
    for (let index = 0; index < 101; index += 1) {
      history.commit(createTransaction(`contract-${index}`, index));
    }
    expect(history.snapshot('theme-a').undoCount).toBe(100);
  });
});

describe('WorkbenchHistoryService contract', () => {
  it('supports document-scoped undo and redo with a 100 transaction limit', () => {
    const history = new WorkbenchHistoryService();
    for (let index = 0; index < 101; index += 1) history.commit(createTransaction(`tx-${index}`, index));
    expect(history.snapshot('theme-a')).toEqual({ canUndo: true, canRedo: false, undoCount: 100, redoCount: 0 });
    expect(history.snapshot('theme-b').canUndo).toBe(false);
    expect(history.undo('theme-a')?.id).toBe('tx-100');
    expect(history.redo('theme-a')?.id).toBe('tx-100');
  });

  it('merges short consecutive edits only when document, merge key, and path set match', () => {
    const history = new WorkbenchHistoryService();
    const first = createTransaction('tx-first', 10, 'color', 'values.primary', '#111111', '#222222');
    const second = createTransaction('tx-second', 250, 'color', 'values.primary', '#222222', '#333333');
    const differentPath = createTransaction('tx-third', 300, 'color', 'values.secondary', '#111111', '#222222');
    history.commit(first);
    history.commit(second);
    history.commit(differentPath);

    expect(history.snapshot('theme-a').undoCount).toBe(2);
    expect(history.undo('theme-a')?.operations[0]?.path).toBe('values.secondary');
    expect(history.undo('theme-a')?.operations[0]).toMatchObject({ before: '#111111', after: '#333333' });
  });

  it('clears the previous document on document switches and ignores cross-document commands', () => {
    const history = new WorkbenchHistoryService();
    history.setActiveDocument('theme-a');
    history.commit(createTransaction('tx-a', 1));
    history.commit(createTransaction('tx-b', 2, 'color', 'values.color', 'before', 'after', 'theme-b'));
    expect(history.snapshot('theme-a').undoCount).toBe(1);
    expect(history.snapshot('theme-b').undoCount).toBe(0);

    history.setActiveDocument('theme-b');
    expect(history.snapshot('theme-a').undoCount).toBe(0);
  });
});

function createTransaction(
  id: string,
  committedAt: number,
  mergeKey?: string,
  path = 'values.primary',
  before: unknown = 0,
  after: unknown = 1,
  documentId = 'theme-a',
): HistoryTransaction {
  return {
    id,
    documentId,
    label: 'Update value',
    committedAt,
    mergeKey,
    operations: [{
      id: `${id}-operation`,
      documentId,
      entityId: documentId,
      path,
      before,
      after,
      mergeKey,
    }],
  };
}
