import { describe, expect, it } from 'vitest';
import { COMPOSITION_DOCUMENT_FIXTURE, InMemoryHistoryAdapter } from '@app/workbench-contract';
import { createCompositionTransaction, applyHistoryTransaction } from './history';
import { addBlock } from './commands';
import type { ContentBlock } from '@app/workbench-contract';

const CONTENT_BLOCK: ContentBlock = {
  id: 'history-block',
  kind: 'content',
  parentId: 'root',
  label: 'History block',
  content: { kind: 'text', text: 'Undo boundary' },
};

describe('playground composition history', () => {
  it('records one composition change as one undoable transaction', () => {
    const before = COMPOSITION_DOCUMENT_FIXTURE.composition;
    const after = addBlock(before, 'root', CONTENT_BLOCK);
    const history = new InMemoryHistoryAdapter();
    history.commit(createCompositionTransaction('composition-card-example', before, after, 'Add content', 10));

    const undone = history.undo('composition-card-example');
    expect(undone).not.toBeNull();
    expect(applyHistoryTransaction(undone, 'undo', after)).toBe(before);
    expect(history.snapshot('composition-card-example')).toMatchObject({ canRedo: true, undoCount: 0 });

    const redone = history.redo('composition-card-example');
    expect(applyHistoryTransaction(redone, 'redo', before)).toBe(after);
    expect(history.snapshot('composition-card-example')).toMatchObject({ canUndo: true, redoCount: 0 });
  });

  it('stores only composition state so selection and preview conditions stay outside undo', () => {
    const transaction = createCompositionTransaction(
      'composition-card-example',
      COMPOSITION_DOCUMENT_FIXTURE.composition,
      COMPOSITION_DOCUMENT_FIXTURE.composition,
      'No-op',
      11,
    );
    expect(transaction.operations).toHaveLength(1);
    expect(transaction.operations[0]?.path).toBe('composition');
  });

  it('merges consecutive same-field edits into one undo boundary', () => {
    const before = COMPOSITION_DOCUMENT_FIXTURE.composition;
    const first = addBlock(before, 'root', { ...CONTENT_BLOCK, label: 'First edit' });
    const second = addBlock(before, 'root', { ...CONTENT_BLOCK, label: 'Second edit' });
    const history = new InMemoryHistoryAdapter();
    history.commit(createCompositionTransaction('composition-card-example', before, first, 'Edit text', 20, 'content:history-block:text'));
    history.commit(createCompositionTransaction('composition-card-example', first, second, 'Edit text', 21, 'content:history-block:text'));

    expect(history.snapshot('composition-card-example').undoCount).toBe(1);
    expect(applyHistoryTransaction(history.undo('composition-card-example'), 'undo', second)).toBe(before);
  });
});
