import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  COMPOSITION_DOCUMENT_FIXTURE,
  COMPARISON_FIXTURE,
  CONTROL_FIXTURES,
  THEME_DOCUMENT_FIXTURE,
} from '@app/workbench-contract/fixtures';
import type { ComparisonConditions, ComparisonMode, ControlValueChange, PreviewCondition, PreviewSide, ScopeInspectionSnapshot, WorkbenchDocument } from '@app/workbench-contract/contracts.type';
import { downloadWorkbenchDocument, importWorkbenchFile, IndexedDbStorageAdapter, WorkbenchDocumentCodec } from '@app/infra/workbench-storage';
import { runStorageAdapterContract } from '@app/infra/workbench-storage/storage-adapter.contract';
import { ControlEditor, PanelLayout, PreviewComparison, PreviewViewport, ScopeInspector, readScopeInspectionSnapshot } from '@app/shared-surface';
import styles from './verification-app.module.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Verification root element is missing.');

const databaseName = new URLSearchParams(window.location.search).get('db') ?? 'yamang-workbench-p21-browser';
const storage = new IndexedDbStorageAdapter({ databaseName });
const codec = new WorkbenchDocumentCodec();

declare global {
  interface Window {
    __p21?: {
      readonly storage: IndexedDbStorageAdapter;
      readonly codec: WorkbenchDocumentCodec;
      readonly pageInstanceId: string;
      readonly runStorageContract: () => Promise<number>;
      readonly exportThemeFixture: () => void;
      readonly importThemeFile: (contents: string) => Promise<WorkbenchDocument>;
      readonly saveReloadDocument: () => Promise<void>;
      readonly readReloadDocument: () => Promise<WorkbenchDocument | null>;
      readonly getInspection: () => ScopeInspectionSnapshot | null;
      readonly getControlChanges: () => readonly ControlValueChange[];
    };
  }
}

const controlChanges: ControlValueChange[] = [];
let latestInspection: ScopeInspectionSnapshot | null = null;
window.__p21 = {
  storage,
  codec,
  pageInstanceId: globalThis.crypto.randomUUID(),
  runStorageContract: () => runStorageAdapterContract(
    storage,
    { ...THEME_DOCUMENT_FIXTURE, id: 'contract-theme', draft: { ...THEME_DOCUMENT_FIXTURE.draft, documentId: 'contract-theme' } },
    { ...COMPOSITION_DOCUMENT_FIXTURE, id: 'contract-composition', composition: { ...COMPOSITION_DOCUMENT_FIXTURE.composition, id: 'contract-composition' } },
  ),
  exportThemeFixture: () => downloadWorkbenchDocument(THEME_DOCUMENT_FIXTURE, codec),
  importThemeFile: async (contents) => {
    await storage.write(THEME_DOCUMENT_FIXTURE);
    const artifact = codec.encode(THEME_DOCUMENT_FIXTURE);
    const file = new File([contents], artifact.fileName, { type: artifact.mediaType });
    return importWorkbenchFile(file, storage, 'copy-as-new', {
      createId: () => 'browser-imported-theme',
      now: () => '2026-12-02T01:00:00.000Z',
    });
  },
  saveReloadDocument: async () => {
    await storage.write({
      ...THEME_DOCUMENT_FIXTURE,
      id: 'reload-persistence-theme',
      title: 'Reload persistence',
      updatedAt: new Date().toISOString(),
      draft: { ...THEME_DOCUMENT_FIXTURE.draft, documentId: 'reload-persistence-theme' },
    });
  },
  readReloadDocument: () => storage.read('reload-persistence-theme'),
  getInspection: () => latestInspection,
  getControlChanges: () => controlChanges,
};

const sourceDocument = `<!doctype html>
<html><head><meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
[data-scope-id="outer-scope"] { --ds-color-action-primary-default: #4F46E5; }
[data-scope-id="nested-scope"] { --ds-color-action-primary-default: #0EA5E9; }
body { margin: 0; font-family: sans-serif; }
</style></head><body>
<div data-scope-id="outer-scope" data-theme-document-id="theme-warm-studio" data-mode-id="light">
  <section data-scope-id="nested-scope" data-theme-document-id="theme-forest" data-mode-id="dark">
    <button id="scope-target">Scoped target</button>
  </section>
</div>
</body></html>`;

export function VerificationApp() {
  const [snapshot, setSnapshot] = useState<ScopeInspectionSnapshot | null>(null);
  const [comparisonMode, setComparisonMode] = useState<ComparisonMode>(COMPARISON_FIXTURE.mode);
  const [activeSide, setActiveSide] = useState<PreviewSide>(COMPARISON_FIXTURE.activeSide);
  const [conditions, setConditions] = useState<ComparisonConditions>(COMPARISON_FIXTURE.conditions);
  useEffect(() => {
    latestInspection = snapshot;
  }, [snapshot]);
  return (
    <div className={styles.verificationShell}>
      <PanelLayout
        surfaceId="p21-browser-verification"
        explorer={<nav aria-label="Explorer fixture"><h2>Explorer</h2><button type="button">Theme document</button></nav>}
        controls={<section aria-label="Controls fixture"><h2>Control definitions</h2><ControlEditor definitions={CONTROL_FIXTURES} onValueChange={(change) => { controlChanges.push(change); }} /></section>}
        inspector={<ScopeInspector snapshot={snapshot} title="Preview Scope Inspector" />}
        main={(
          <section className={styles.mainFixture}>
            <h1>Main Preview</h1>
            <PreviewViewport
              title="P21 independent logical viewport"
              logicalViewportWidth={768}
              height={420}
              srcDoc={sourceDocument}
              onFrameLoad={(frame) => {
                const nextSnapshot = readScopeInspectionSnapshot(frame, {
                  previewId: 'p21-preview-a',
                  targetId: 'scope-target',
                  targetSelector: '#scope-target',
                  tokenNames: ['--ds-color-action-primary-default'],
                  expectedValues: { '--ds-color-action-primary-default': '#0EA5E9' },
                  side: 'A',
                });
                setSnapshot(nextSnapshot);
              }}
            />
            <PreviewComparison
              mode={comparisonMode}
              activeSide={activeSide}
              conditions={conditions}
              onModeChange={setComparisonMode}
              onActiveSideChange={setActiveSide}
              onConditionChange={(side, condition: PreviewCondition) => setConditions((current) => ({ ...current, [side]: condition }))}
              createSourceDocument={(side) => `<!doctype html><html><body><main>Comparison preview ${side}</main></body></html>`}
            />
          </section>
        )}
      />
    </div>
  );
}

createRoot(rootElement).render(<VerificationApp />);
