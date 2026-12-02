import type { StorageAdapter, WorkbenchDocument } from '@app/workbench-contract/contracts.type';
import { migrateDocument } from './document-migrations';
import { WorkbenchDocumentCodec } from './workbench-document-codec';

export const MAX_IMPORT_FILE_BYTES = 5 * 1024 * 1024;

export type ImportConflictResolution = 'copy-as-new' | 'replace';

export class WorkbenchDocumentImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WorkbenchDocumentImportError';
  }
}

export async function importWorkbenchFile(
  file: File,
  storage: StorageAdapter,
  resolution: ImportConflictResolution,
  options: {
    readonly codec?: WorkbenchDocumentCodec;
    readonly now?: () => string;
    readonly createId?: () => string;
  } = {},
): Promise<WorkbenchDocument> {
  validateFile(file);
  const codec = options.codec ?? new WorkbenchDocumentCodec();
  const decoded = codec.decode(await file.text());
  const matchesFileKind = (decoded.kind === 'theme' && file.name.endsWith('.yamang-theme.json')) ||
    (decoded.kind === 'composition' && file.name.endsWith('.yamang-composition.json'));
  if (!matchesFileKind) throw new WorkbenchDocumentImportError('The file name does not match the document kind.');
  const document = migrateDocument(decoded);
  await validateThemeReferences(document, storage);

  const existing = await storage.read(document.id);
  if (existing && resolution === 'copy-as-new') {
    const createId = options.createId ?? (() => globalThis.crypto.randomUUID());
    const timestamp = options.now?.() ?? new Date().toISOString();
    const copied = cloneAsNewDocument(document, createId(), timestamp);
    await storage.write(copied);
    return copied;
  }

  await storage.write(document);
  return document;
}

export function downloadWorkbenchDocument(
  document: WorkbenchDocument,
  codec = new WorkbenchDocumentCodec(),
): void {
  const artifact = codec.encode(document);
  const fileUrl = URL.createObjectURL(new Blob([artifact.contents], { type: artifact.mediaType }));
  const link = window.document.createElement('a');
  link.href = fileUrl;
  link.download = artifact.fileName;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(fileUrl), 1000);
}

function validateFile(file: File): void {
  const isThemeFile = file.name.endsWith('.yamang-theme.json');
  const isCompositionFile = file.name.endsWith('.yamang-composition.json');
  if (!isThemeFile && !isCompositionFile) {
    throw new WorkbenchDocumentImportError('Choose a .yamang-theme.json or .yamang-composition.json file.');
  }
  if (file.type.length > 0 && file.type !== 'application/json' && file.type !== 'text/json') {
    throw new WorkbenchDocumentImportError('Workbench documents must be JSON files.');
  }
  if (file.size > MAX_IMPORT_FILE_BYTES) {
    throw new WorkbenchDocumentImportError('Workbench import files are limited to 5 MiB.');
  }
}

async function validateThemeReferences(document: WorkbenchDocument, storage: StorageAdapter): Promise<void> {
  if (document.kind !== 'composition') return;
  const references = new Set([
    document.comparison.conditions.A.themeDocumentId,
    document.comparison.conditions.B.themeDocumentId,
  ].filter((themeDocumentId): themeDocumentId is string => themeDocumentId !== null));
  for (const themeDocumentId of references) {
    if (!await storage.read(themeDocumentId)) {
      throw new WorkbenchDocumentImportError(`Referenced Theme document "${themeDocumentId}" is not stored locally.`);
    }
  }
}

function cloneAsNewDocument(
  document: WorkbenchDocument,
  documentId: string,
  timestamp: string,
): WorkbenchDocument {
  if (document.kind === 'theme') {
    return {
      ...document,
      id: documentId,
      createdAt: timestamp,
      updatedAt: timestamp,
      draft: { ...document.draft, documentId, updatedAt: timestamp },
    };
  }
  return {
    ...document,
    id: documentId,
    createdAt: timestamp,
    updatedAt: timestamp,
    composition: { ...document.composition, id: documentId },
  };
}
