import type { StorageAdapter, WorkbenchDocument } from '@app/workbench-contract/contracts.type';

export async function runStorageAdapterContract(
  storage: StorageAdapter,
  themeDocument: WorkbenchDocument,
  compositionDocument: WorkbenchDocument,
): Promise<number> {
  assert(themeDocument.kind === 'theme', 'The storage contract requires a Theme document.');
  assert(compositionDocument.kind === 'composition', 'The storage contract requires a Composition document.');

  await storage.write(themeDocument);
  await storage.write(compositionDocument);
  assert(equal(await storage.read(themeDocument.id), themeDocument), 'read returns the written Theme document.');
  assert(equal(await storage.read(compositionDocument.id), compositionDocument), 'read returns the written Composition document.');

  const themeSummaries = await storage.list('theme');
  assert(themeSummaries.length === 1, 'list(kind) filters to documents of that kind.');
  assert(themeSummaries[0]?.id === themeDocument.id, 'list(kind) returns the Theme document summary.');
  assert((await storage.list()).length === 2, 'list() returns all stored documents.');

  await storage.delete(themeDocument.id);
  assert(await storage.read(themeDocument.id) === null, 'delete removes the selected document.');
  assert((await storage.list()).length === 1, 'delete leaves unrelated documents intact.');
  await storage.delete(compositionDocument.id);
  assert((await storage.list()).length === 0, 'delete can clear the remaining document.');
  return 8;
}

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(`StorageAdapter contract failed: ${message}`);
}

function equal(left: unknown, right: unknown): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}
