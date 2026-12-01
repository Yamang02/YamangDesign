import type {
  HistoryAdapter,
  HistoryCommand,
  HistorySnapshot,
  HistoryTransaction,
} from './contracts.type';

interface DocumentHistory {
  readonly undoStack: HistoryTransaction[];
  readonly redoStack: HistoryTransaction[];
}

export class InMemoryHistoryAdapter implements HistoryAdapter {
  readonly #histories = new Map<string, DocumentHistory>();
  readonly maxTransactions: number;

  constructor(maxTransactions = 100) {
    this.maxTransactions = maxTransactions;
  }

  commit(transaction: HistoryTransaction): void {
    const history = this.#getHistory(transaction.documentId);
    const previous = history.undoStack.at(-1);

    if (previous && transaction.mergeKey && previous.mergeKey === transaction.mergeKey) {
      const merged = mergeTransactions(previous, transaction);
      history.undoStack[history.undoStack.length - 1] = merged;
    } else {
      history.undoStack.push(transaction);
      if (history.undoStack.length > this.maxTransactions) history.undoStack.shift();
    }

    history.redoStack.length = 0;
  }

  undo(documentId: string): HistoryTransaction | null {
    const history = this.#getHistory(documentId);
    const transaction = history.undoStack.pop() ?? null;
    if (transaction) history.redoStack.push(transaction);
    return transaction;
  }

  redo(documentId: string): HistoryTransaction | null {
    const history = this.#getHistory(documentId);
    const transaction = history.redoStack.pop() ?? null;
    if (transaction) history.undoStack.push(transaction);
    return transaction;
  }

  snapshot(documentId: string): HistorySnapshot {
    const history = this.#getHistory(documentId);
    return {
      canUndo: history.undoStack.length > 0,
      canRedo: history.redoStack.length > 0,
      undoCount: history.undoStack.length,
      redoCount: history.redoStack.length,
    };
  }

  clear(documentId: string): void {
    this.#histories.delete(documentId);
  }

  #getHistory(documentId: string): DocumentHistory {
    const existing = this.#histories.get(documentId);
    if (existing) return existing;

    const created: DocumentHistory = { undoStack: [], redoStack: [] };
    this.#histories.set(documentId, created);
    return created;
  }
}

function mergeTransactions(
  previous: HistoryTransaction,
  next: HistoryTransaction,
): HistoryTransaction {
  const previousByPath = new Map<string, HistoryCommand>();
  for (const operation of previous.operations) {
    previousByPath.set([operation.documentId, operation.entityId, operation.path].join('|'), operation);
  }
  const operations = next.operations.map((operation) => {
    const key = [operation.documentId, operation.entityId, operation.path].join('|');
    const previousOperation = previousByPath.get(key);
    return previousOperation
      ? { ...operation, id: previousOperation.id, before: previousOperation.before }
      : operation;
  });

  return { ...next, id: previous.id, operations };
}
