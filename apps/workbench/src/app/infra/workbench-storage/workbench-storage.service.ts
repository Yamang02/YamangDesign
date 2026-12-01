import type { StorageAdapter, WorkbenchDocument } from '@app/workbench-contract/contracts.type';

export type StorageSaveStatus = 'idle' | 'dirty' | 'saving' | 'saved' | 'error';

export interface StorageStatusEvent {
  readonly documentId: string;
  readonly status: StorageSaveStatus;
  readonly error?: Error;
}

interface PendingSave {
  readonly document: WorkbenchDocument;
  readonly timeoutId: ReturnType<typeof setTimeout>;
}

export class WorkbenchStorageService {
  readonly #adapter: StorageAdapter;
  readonly #debounceMs: number;
  readonly #pending = new Map<string, PendingSave>();
  readonly #inFlight = new Map<string, Promise<void>>();
  readonly #revisions = new Map<string, number>();
  readonly #listeners = new Set<(event: StorageStatusEvent) => void>();
  readonly #statuses = new Map<string, StorageStatusEvent>();

  constructor(adapter: StorageAdapter, debounceMs = 500) {
    this.#adapter = adapter;
    this.#debounceMs = debounceMs;
  }

  getStatus(documentId: string): StorageStatusEvent {
    return this.#statuses.get(documentId) ?? { documentId, status: 'idle' };
  }

  subscribe(listener: (event: StorageStatusEvent) => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  scheduleSave(document: WorkbenchDocument): void {
    const pending = this.#pending.get(document.id);
    if (pending) clearTimeout(pending.timeoutId);
    this.#revisions.set(document.id, (this.#revisions.get(document.id) ?? 0) + 1);
    this.#emit({ documentId: document.id, status: 'dirty' });
    const timeoutId = setTimeout(() => {
      void this.#save(document.id);
    }, this.#debounceMs);
    this.#pending.set(document.id, { document, timeoutId });
  }

  async flush(documentId?: string): Promise<void> {
    const documentIds = documentId === undefined ? [...this.#pending.keys()] : [documentId];
    await Promise.all(documentIds.map((currentId) => this.#save(currentId)));
  }

  cancel(documentId: string): void {
    const pending = this.#pending.get(documentId);
    if (!pending) return;
    clearTimeout(pending.timeoutId);
    this.#pending.delete(documentId);
    this.#emit({ documentId, status: 'idle' });
  }

  async #save(documentId: string): Promise<void> {
    const pending = this.#pending.get(documentId);
    if (!pending) return;
    const activeSave = this.#inFlight.get(documentId);
    if (activeSave) {
      await activeSave;
      if (this.#pending.has(documentId)) await this.#save(documentId);
      return;
    }
    clearTimeout(pending.timeoutId);
    this.#pending.delete(documentId);
    const revision = this.#revisions.get(documentId);
    this.#emit({ documentId, status: 'saving' });
    const savePromise = this.#writeDocument(pending.document, documentId, revision);
    this.#inFlight.set(documentId, savePromise);
    try {
      await savePromise;
    } finally {
      if (this.#inFlight.get(documentId) === savePromise) this.#inFlight.delete(documentId);
    }
  }

  async #writeDocument(document: WorkbenchDocument, documentId: string, revision: number | undefined): Promise<void> {
    try {
      await this.#adapter.write(document);
      if (this.#revisions.get(documentId) === revision && !this.#pending.has(documentId)) {
        this.#emit({ documentId, status: 'saved' });
      }
    } catch (error) {
      if (this.#revisions.get(documentId) === revision) {
        this.#emit({
          documentId,
          status: 'error',
          error: error instanceof Error ? error : new Error('Workbench document could not be saved.'),
        });
      }
    }
  }

  #emit(event: StorageStatusEvent): void {
    this.#statuses.set(event.documentId, event);
    for (const listener of this.#listeners) listener(event);
  }
}
