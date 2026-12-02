export { CURRENT_DOCUMENT_SCHEMA, DocumentMigrationError, migrateDocument } from './document-migrations';
export {
  assertWorkbenchDocument,
  InvalidWorkbenchDocumentError,
  WorkbenchDocumentCodec,
} from './workbench-document-codec';
export {
  IndexedDbStorageAdapter,
  WorkbenchStorageUnavailableError,
} from './indexed-db-storage.adapter';
export {
  importWorkbenchFile,
  downloadWorkbenchDocument,
  MAX_IMPORT_FILE_BYTES,
  WorkbenchDocumentImportError,
} from './workbench-document-import';
export type { ImportConflictResolution } from './workbench-document-import';
export { WorkbenchStorageService } from './workbench-storage.service';
export type { StorageSaveStatus, StorageStatusEvent } from './workbench-storage.service';
