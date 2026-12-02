import type { HistoryAdapter, HistoryCommand, HistoryTransaction, PlaygroundComposition } from '@app/workbench-contract';

export type HistoryDirection = 'undo' | 'redo';

export function createCompositionTransaction(
  documentId: string,
  before: PlaygroundComposition,
  after: PlaygroundComposition,
  label: string,
  committedAt = Date.now(),
  mergeKey?: string,
): HistoryTransaction {
  const operation: HistoryCommand = {
    id: `${documentId}:${committedAt}:composition`,
    documentId,
    entityId: before.id,
    path: 'composition',
    before,
    after,
    mergeKey,
  };
  return {
    id: `${documentId}:${committedAt}`,
    documentId,
    label,
    committedAt,
    mergeKey,
    operations: [operation],
  };
}

function isPlaygroundComposition(value: unknown): value is PlaygroundComposition {
  if (typeof value !== 'object' || value === null || !('id' in value) || !('rootBlockId' in value) || !('blocks' in value)) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return typeof candidate.id === 'string' && typeof candidate.rootBlockId === 'string' &&
    typeof candidate.blocks === 'object' && candidate.blocks !== null;
}

export function applyHistoryTransaction(
  transaction: HistoryTransaction | null,
  direction: HistoryDirection,
  current: PlaygroundComposition,
): PlaygroundComposition {
  if (!transaction) return current;
  const operation = transaction.operations.find(({ path }) => path === 'composition');
  if (!operation) return current;
  const snapshot = direction === 'undo' ? operation.before : operation.after;
  return isPlaygroundComposition(snapshot) ? snapshot : current;
}

export function undoComposition(
  history: HistoryAdapter,
  documentId: string,
  current: PlaygroundComposition,
): PlaygroundComposition {
  return applyHistoryTransaction(history.undo(documentId), 'undo', current);
}

export function redoComposition(
  history: HistoryAdapter,
  documentId: string,
  current: PlaygroundComposition,
): PlaygroundComposition {
  return applyHistoryTransaction(history.redo(documentId), 'redo', current);
}
