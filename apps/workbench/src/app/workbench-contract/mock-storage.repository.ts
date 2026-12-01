import type {
  DocumentSummary,
  PersistedDocumentKind,
  StorageAdapter,
  WorkbenchDocument,
} from './contracts.type';

export class InMemoryStorageAdapter implements StorageAdapter {
  readonly #documents = new Map<string, WorkbenchDocument>();

  async read(documentId: string): Promise<WorkbenchDocument | null> {
    return this.#documents.get(documentId) ?? null;
  }

  async write(document: WorkbenchDocument): Promise<void> {
    this.#documents.set(document.id, document);
  }

  async delete(documentId: string): Promise<void> {
    this.#documents.delete(documentId);
  }

  async list(kind?: PersistedDocumentKind): Promise<readonly DocumentSummary[]> {
    return [...this.#documents.values()]
      .filter((document) => kind === undefined || document.kind === kind)
      .map(({ id, kind: documentKind, title, updatedAt }) => ({
        id,
        kind: documentKind,
        title,
        updatedAt,
      }));
  }
}
