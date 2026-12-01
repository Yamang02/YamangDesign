import type {
  DocumentSummary,
  PersistedDocumentKind,
  StorageAdapter,
  WorkbenchDocument,
} from '@app/workbench-contract/contracts.type';
import { assertWorkbenchDocument } from './workbench-document-codec';
import { CURRENT_DOCUMENT_SCHEMA, migrateDocument } from './document-migrations';

const DATABASE_VERSION = 1;
const DOCUMENT_STORE = 'documents';

export class WorkbenchStorageUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WorkbenchStorageUnavailableError';
  }
}

export class IndexedDbStorageAdapter implements StorageAdapter {
  readonly #databaseName: string;
  readonly #factory: IDBFactory;
  readonly #migrations: Parameters<typeof migrateDocument>[1];
  #databasePromise: Promise<IDBDatabase> | null = null;

  constructor(options: {
    readonly databaseName?: string;
    readonly factory?: IDBFactory;
    readonly migrations?: Parameters<typeof migrateDocument>[1];
  } = {}) {
    const factory = options.factory ?? globalThis.indexedDB;
    if (!factory) throw new WorkbenchStorageUnavailableError('IndexedDB is not available in this browser.');
    this.#databaseName = options.databaseName ?? 'yamang-workbench';
    this.#factory = factory;
    this.#migrations = options.migrations ?? [];
  }

  async read(documentId: string): Promise<WorkbenchDocument | null> {
    const database = await this.#openDatabase();
    const stored = await readRequest<unknown>(database, documentId);
    if (stored === undefined) return null;

    assertWorkbenchDocument(stored);
    const migrated = migrateDocument(stored, this.#migrations);
    if (migrated !== stored) await this.write(migrated);
    return migrated;
  }

  async write(document: WorkbenchDocument): Promise<void> {
    assertWorkbenchDocument(document);
    const current = migrateDocument(document, this.#migrations);
    if (current.schemaVersion !== CURRENT_DOCUMENT_SCHEMA[current.kind]) {
      throw new Error(`Unsupported ${current.kind} document schema ${current.schemaVersion}.`);
    }

    const database = await this.#openDatabase();
    await writeRequest(database, current);
  }

  async delete(documentId: string): Promise<void> {
    const database = await this.#openDatabase();
    await deleteRequest(database, documentId);
  }

  async list(kind?: PersistedDocumentKind): Promise<readonly DocumentSummary[]> {
    const database = await this.#openDatabase();
    const documents = await listRequest<WorkbenchDocument>(database);
    return documents
      .filter((document) => kind === undefined || document.kind === kind)
      .map(({ id, kind: documentKind, title, updatedAt }) => ({
        id,
        kind: documentKind,
        title,
        updatedAt,
      }))
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt) || left.id.localeCompare(right.id));
  }

  async close(): Promise<void> {
    if (!this.#databasePromise) return;
    const database = await this.#databasePromise;
    database.close();
    this.#databasePromise = null;
  }

  #openDatabase(): Promise<IDBDatabase> {
    if (this.#databasePromise) return this.#databasePromise;
    const openPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const request = this.#factory.open(this.#databaseName, DATABASE_VERSION);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(DOCUMENT_STORE)) {
          database.createObjectStore(DOCUMENT_STORE, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('Could not open Workbench storage.'));
      request.onblocked = () => reject(new Error('Workbench storage upgrade is blocked by another tab.'));
    }).catch((error: unknown) => {
      this.#databasePromise = null;
      throw error;
    });
    const databasePromise = openPromise.catch((error: unknown) => {
      this.#databasePromise = null;
      throw error;
    });
    this.#databasePromise = databasePromise;
    return databasePromise;
  }
}

function readRequest<TResult>(database: IDBDatabase, documentId: string): Promise<TResult | undefined> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(DOCUMENT_STORE, 'readonly');
    const request = transaction.objectStore(DOCUMENT_STORE).get(documentId);
    request.onsuccess = () => resolve(request.result as TResult | undefined);
    request.onerror = () => reject(request.error ?? new Error('Could not read Workbench document.'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Workbench document read was aborted.'));
  });
}

function listRequest<TResult>(database: IDBDatabase): Promise<readonly TResult[]> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(DOCUMENT_STORE, 'readonly');
    const request = transaction.objectStore(DOCUMENT_STORE).getAll();
    request.onsuccess = () => resolve(request.result as TResult[]);
    request.onerror = () => reject(request.error ?? new Error('Could not list Workbench documents.'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Workbench document listing was aborted.'));
  });
}

function writeRequest(database: IDBDatabase, document: WorkbenchDocument): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(DOCUMENT_STORE, 'readwrite');
    transaction.objectStore(DOCUMENT_STORE).put(document);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Could not save Workbench document.'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Workbench document save was aborted.'));
  });
}

function deleteRequest(database: IDBDatabase, documentId: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(DOCUMENT_STORE, 'readwrite');
    transaction.objectStore(DOCUMENT_STORE).delete(documentId);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Could not delete Workbench document.'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Workbench document deletion was aborted.'));
  });
}
