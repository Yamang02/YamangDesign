import type {
  HistoryAdapter,
  HistoryCommand,
  HistorySnapshot,
  HistoryTransaction,
} from '@app/workbench-contract/contracts.type';

const MAX_TRANSACTIONS = 100;
const MERGE_WINDOW_MS = 500;

interface DocumentHistory {
  readonly undoStack: HistoryTransaction[];
  readonly redoStack: HistoryTransaction[];
}

export class WorkbenchHistoryService implements HistoryAdapter {
  readonly #histories = new Map<string, DocumentHistory>();
  readonly #maxTransactions: number;
  #activeDocumentId: string | null = null;

  constructor(maxTransactions = MAX_TRANSACTIONS) {
    this.#maxTransactions = Number.isFinite(maxTransactions)
      ? Math.max(1, Math.floor(maxTransactions))
      : MAX_TRANSACTIONS;
  }

  setActiveDocument(documentId: string | null): void {
    if (documentId === this.#activeDocumentId) return;
    if (this.#activeDocumentId) this.clear(this.#activeDocumentId);
    this.#activeDocumentId = documentId;
  }

  commit(transaction: HistoryTransaction): void {
    if (this.#activeDocumentId !== null && transaction.documentId !== this.#activeDocumentId) return;
    if (transaction.operations.some((operation) => operation.documentId !== transaction.documentId)) return;

    const history = this.#getHistory(transaction.documentId);
    const previous = history.undoStack.at(-1);
    if (canMergeTransactions(previous, transaction)) {
      history.undoStack[history.undoStack.length - 1] = mergeTransactions(previous, transaction);
    } else {
      history.undoStack.push(transaction);
      if (history.undoStack.length > this.#maxTransactions) history.undoStack.shift();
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

  clearAll(): void {
    this.#histories.clear();
    this.#activeDocumentId = null;
  }

  #getHistory(documentId: string): DocumentHistory {
    const existing = this.#histories.get(documentId);
    if (existing) return existing;
    const created: DocumentHistory = { undoStack: [], redoStack: [] };
    this.#histories.set(documentId, created);
    return created;
  }
}

function canMergeTransactions(
  previous: HistoryTransaction | undefined,
  next: HistoryTransaction,
): previous is HistoryTransaction {
  if (!previous || !next.mergeKey || previous.documentId !== next.documentId || previous.mergeKey !== next.mergeKey) {
    return false;
  }
  if (next.committedAt < previous.committedAt || next.committedAt - previous.committedAt > MERGE_WINDOW_MS) return false;

  const previousPaths = new Set(previous.operations.map(getOperationPath));
  const nextPaths = new Set(next.operations.map(getOperationPath));
  return previousPaths.size === nextPaths.size && [...previousPaths].every((path) => nextPaths.has(path));
}

function getOperationPath(operation: HistoryCommand): string {
  return [operation.documentId, operation.entityId, operation.path].join('|');
}

function mergeTransactions(
  previous: HistoryTransaction,
  next: HistoryTransaction,
): HistoryTransaction {
  const previousByPath = new Map(previous.operations.map((operation) => [getOperationPath(operation), operation]));
  const operations = next.operations.map((operation) => {
    const previousOperation = previousByPath.get(getOperationPath(operation));
    return previousOperation
      ? { ...operation, id: previousOperation.id, before: previousOperation.before }
      : operation;
  });
  return { ...next, id: previous.id, operations };
}
