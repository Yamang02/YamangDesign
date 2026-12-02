import { describe, expect, it, vi } from 'vitest';
import {
  COMPOSITION_DOCUMENT_FIXTURE,
  THEME_DOCUMENT_FIXTURE,
} from '@app/workbench-contract/fixtures';
import { InMemoryStorageAdapter } from '@app/workbench-contract/mock-storage.repository';
import { DocumentMigrationError, migrateDocument } from './document-migrations';
import { runStorageAdapterContract } from './storage-adapter.contract';
import { WorkbenchStorageService } from './workbench-storage.service';
import { WorkbenchDocumentCodec, InvalidWorkbenchDocumentError } from './workbench-document-codec';
import { importWorkbenchFile, WorkbenchDocumentImportError } from './workbench-document-import';

describe('Workbench StorageAdapter implementation contract', () => {
  it('runs the storage adapter contract suite against the reference adapter', async () => {
    const writes = await runStorageAdapterContract(
      new InMemoryStorageAdapter(),
      THEME_DOCUMENT_FIXTURE,
      COMPOSITION_DOCUMENT_FIXTURE,
    );
    expect(writes).toBe(8);
  });
});

describe('document migrations', () => {
  it('applies each migration in sequence before returning a document', () => {
    const oldDocument = { ...THEME_DOCUMENT_FIXTURE, schemaVersion: 1 };
    const migrations = [
      { kind: 'theme' as const, fromSchemaVersion: 1, toSchemaVersion: 2, migrate: (document: typeof oldDocument) => ({ ...document, schemaVersion: 2 }) },
      { kind: 'theme' as const, fromSchemaVersion: 2, toSchemaVersion: 3, migrate: (document: { readonly schemaVersion: number } & typeof oldDocument) => ({ ...document, schemaVersion: 3 }) },
    ];
    expect(migrateDocument(oldDocument, migrations, 3).schemaVersion).toBe(3);
  });

  it('refuses missing migrations and future schemas without changing the source document', () => {
    const oldDocument = { ...THEME_DOCUMENT_FIXTURE, schemaVersion: 0 };
    expect(() => migrateDocument(oldDocument, [], 1)).toThrow(DocumentMigrationError);
    expect(() => migrateDocument(THEME_DOCUMENT_FIXTURE, [], 0)).toThrow(DocumentMigrationError);
    expect(oldDocument.schemaVersion).toBe(0);
  });
});

describe('Workbench document codec', () => {
  it('round trips UTF-8 JSON exports using the agreed document file names', () => {
    const codec = new WorkbenchDocumentCodec();
    const artifact = codec.encode(THEME_DOCUMENT_FIXTURE);
    expect(artifact.fileName).toBe('Warm Studio.yamang-theme.json');
    expect(artifact.mediaType).toBe('application/json');
    expect(codec.decode(artifact.contents)).toEqual(THEME_DOCUMENT_FIXTURE);
  });

  it('rejects malformed content and unknown future schemas', () => {
    const codec = new WorkbenchDocumentCodec();
    expect(() => codec.decode('{broken')).toThrow(InvalidWorkbenchDocumentError);
    expect(() => codec.decode(JSON.stringify({ ...THEME_DOCUMENT_FIXTURE, schemaVersion: 2 }))).toThrow(InvalidWorkbenchDocumentError);
  });
});

describe('Workbench document file import', () => {
  it('copies a conflicting Theme document under a new id and updates its draft reference', async () => {
    const storage = new InMemoryStorageAdapter();
    await storage.write(THEME_DOCUMENT_FIXTURE);
    const codec = new WorkbenchDocumentCodec();
    const artifact = codec.encode(THEME_DOCUMENT_FIXTURE);
    const file = new File([artifact.contents], artifact.fileName, { type: artifact.mediaType });
    const imported = await importWorkbenchFile(file, storage, 'copy-as-new', {
      createId: () => 'theme-copy',
      now: () => '2026-12-02T01:00:00.000Z',
    });

    expect(imported.id).toBe('theme-copy');
    expect(imported.kind === 'theme' && imported.draft.documentId).toBe('theme-copy');
    expect(await storage.read('theme-copy')).toEqual(imported);
  });

  it('requires existing Theme references before importing a Composition', async () => {
    const composition = {
      ...COMPOSITION_DOCUMENT_FIXTURE,
      comparison: {
        ...COMPOSITION_DOCUMENT_FIXTURE.comparison,
        conditions: {
          A: { ...COMPOSITION_DOCUMENT_FIXTURE.comparison.conditions.A, themeDocumentId: 'missing-theme' },
          B: { ...COMPOSITION_DOCUMENT_FIXTURE.comparison.conditions.B, themeDocumentId: null },
        },
      },
    };
    const artifact = new WorkbenchDocumentCodec().encode(composition);
    const file = new File([artifact.contents], artifact.fileName, { type: artifact.mediaType });
    await expect(importWorkbenchFile(file, new InMemoryStorageAdapter(), 'replace')).rejects.toThrow(WorkbenchDocumentImportError);
  });

  it('rejects a document whose JSON kind does not match its file suffix', async () => {
    const artifact = new WorkbenchDocumentCodec().encode(COMPOSITION_DOCUMENT_FIXTURE);
    const file = new File([artifact.contents], 'wrong-kind.yamang-theme.json', { type: artifact.mediaType });
    await expect(importWorkbenchFile(file, new InMemoryStorageAdapter(), 'replace')).rejects.toThrow('file name does not match');
  });
});

describe('autosave status and debounce', () => {
  it('waits 500 ms after the last edit and emits dirty, saving, and saved states', async () => {
    vi.useFakeTimers();
    const storage = new InMemoryStorageAdapter();
    const service = new WorkbenchStorageService(storage);
    const events: string[] = [];
    service.subscribe(({ status }) => events.push(status));

    service.scheduleSave(THEME_DOCUMENT_FIXTURE);
    await vi.advanceTimersByTimeAsync(499);
    expect(await storage.read(THEME_DOCUMENT_FIXTURE.id)).toBeNull();
    await vi.advanceTimersByTimeAsync(1);
    await service.flush(THEME_DOCUMENT_FIXTURE.id);

    expect(events).toEqual(['dirty', 'saving', 'saved']);
    expect(await storage.read(THEME_DOCUMENT_FIXTURE.id)).toEqual(THEME_DOCUMENT_FIXTURE);
    vi.useRealTimers();
  });

  it('reports write errors instead of silently switching to memory-only storage', async () => {
    vi.useFakeTimers();
    const storage = new InMemoryStorageAdapter();
    vi.spyOn(storage, 'write').mockRejectedValue(new Error('quota exceeded'));
    const service = new WorkbenchStorageService(storage);
    service.scheduleSave(THEME_DOCUMENT_FIXTURE);
    await vi.advanceTimersByTimeAsync(500);
    await Promise.resolve();
    expect(service.getStatus(THEME_DOCUMENT_FIXTURE.id)).toMatchObject({ status: 'error' });
    vi.useRealTimers();
  });

  it('does not report an older in-flight write as saved after a newer edit', async () => {
    vi.useFakeTimers();
    const storage = new InMemoryStorageAdapter();
    const writes: Array<{ readonly document: typeof THEME_DOCUMENT_FIXTURE; readonly finish: () => void }> = [];
    vi.spyOn(storage, 'write').mockImplementation((document) => new Promise<void>((resolve) => {
      writes.push({ document: document as typeof THEME_DOCUMENT_FIXTURE, finish: resolve });
    }));
    const service = new WorkbenchStorageService(storage);
    const events: string[] = [];
    service.subscribe(({ status }) => events.push(status));
    const updatedDocument = { ...THEME_DOCUMENT_FIXTURE, title: 'Changed title' };

    service.scheduleSave(THEME_DOCUMENT_FIXTURE);
    await vi.advanceTimersByTimeAsync(500);
    service.scheduleSave(updatedDocument);
    const flushing = service.flush(THEME_DOCUMENT_FIXTURE.id);
    writes[0]?.finish();
    await Promise.resolve();
    await Promise.resolve();
    expect(writes[1]?.document.title).toBe('Changed title');
    expect(events).not.toContain('saved');
    writes[1]?.finish();
    await flushing;
    expect(events.at(-1)).toBe('saved');
    vi.useRealTimers();
  });
});
