import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, KeyboardEvent } from 'react';
import type {
  ColorControlDefinition,
  ControlDefinition,
  ControlScalar,
  ControlValueChange,
  DocumentSummary,
  HistoryAdapter,
  HistoryTransaction,
  NumberControlDefinition,
  PanelLayoutState,
  SelectControlDefinition,
  TextControlDefinition,
  ThemeApplyScope,
  ThemeDocument,
  ThemeStudioSectionId,
  TokenReferenceControlDefinition,
} from '@app/workbench-contract';
import {
  createFixedPanelLayoutState,
  InMemoryHistoryAdapter,
  InMemoryStorageAdapter,
} from '@app/workbench-contract';
import {
  applyThemeTransaction,
  createInitialThemeDocument,
  createNewThemeDocument,
  createThemeTransaction,
  getPresetEditableValues,
  isThemeScopeAppliedToPreview,
  resolveBasePreviewTheme,
  resolveThemeStudioTheme,
  THEME_STUDIO_PRESET_OPTIONS,
} from './theme-studio-model';
import { decodeThemeDocument, encodeThemeDocument } from './theme-document-codec';
import {
  LEGACY_BACKUP_VALUE_KEY,
  LEGACY_DESIGN_SETTINGS_STORAGE_KEY,
  migrateLegacyDesignSettings,
} from './legacy-settings-migration';
import styles from './theme-studio.module.css';

interface FieldMergeSession {
  readonly key: string;
  readonly timerId: number;
}

interface ExportReport {
  readonly status: string;
  readonly encodedContents: string;
  readonly fileName: string;
}

const PREVIEW_ID = 'theme-studio-preview';
const SECTION_LABELS: Readonly<Record<ThemeStudioSectionId, string>> = {
  preset: 'Preset',
  color: 'Color',
  typography: 'Typography',
  'space-and-size': 'Space & Size',
  shape: 'Shape',
  surface: 'Surface',
  motion: 'Motion',
  overrides: 'Overrides',
};
const SECTION_TOKEN_KEYS: Readonly<Record<Exclude<ThemeStudioSectionId, 'preset'>, readonly string[]>> = {
  color: ['--ds-color-action-primary-default', '--ds-color-bg-surface'],
  typography: ['--ds-font-sans'],
  'space-and-size': ['--ds-spacing-4', '--ds-size-md'],
  shape: ['--ds-radius-md'],
  surface: ['--ds-shadow-md'],
  motion: ['--ds-duration-normal'],
  overrides: ['theme.override.border-reference'],
};

const sections: readonly { readonly id: ThemeStudioSectionId; readonly label: string }[] = [
  { id: 'preset', label: SECTION_LABELS.preset },
  { id: 'color', label: SECTION_LABELS.color },
  { id: 'typography', label: SECTION_LABELS.typography },
  { id: 'space-and-size', label: SECTION_LABELS['space-and-size'] },
  { id: 'shape', label: SECTION_LABELS.shape },
  { id: 'surface', label: SECTION_LABELS.surface },
  { id: 'motion', label: SECTION_LABELS.motion },
  { id: 'overrides', label: SECTION_LABELS.overrides },
];

export function ThemeStudio() {
  const [document, setDocument] = useState<ThemeDocument>(() => createInitialThemeDocument());
  const [savedDocument, setSavedDocument] = useState<ThemeDocument>(document);
  const [documents, setDocuments] = useState<readonly DocumentSummary[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApplyScope, setSelectedApplyScope] = useState<ThemeApplyScope>(document.draft.applyScope);
  const [previewSide, setPreviewSide] = useState<'A' | 'B'>('A');
  const [previewWidth, setPreviewWidth] = useState(1024);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'pending' | 'saving' | 'saved' | 'error'>('idle');
  const [migrationMessage, setMigrationMessage] = useState('');
  const [exportReport, setExportReport] = useState<ExportReport>({ status: 'idle', encodedContents: '', fileName: '' });
  const [historyRevision, setHistoryRevision] = useState(0);
  const [historySnapshot, setHistorySnapshot] = useState({ canUndo: false, canRedo: false, undoCount: 0, redoCount: 0 });
  const [storageAdapter] = useState(() => new InMemoryStorageAdapter());
  const [historyAdapter] = useState<HistoryAdapter>(() => new InMemoryHistoryAdapter(100));
  const [panelLayout] = useState<PanelLayoutState>(() => createFixedPanelLayoutState());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editBaselines = useRef(new Map<string, unknown>());
  const fieldMergeSessions = useRef(new Map<string, FieldMergeSession>());
  const transactionSequence = useRef(0);
  const basePreviewTheme = useMemo(() => resolveBasePreviewTheme(), []);
  const draftTheme = useMemo(() => resolveThemeStudioTheme(document), [document]);
  const isDraftApplied = isThemeScopeAppliedToPreview(document.draft.applyScope, PREVIEW_ID, previewSide);
  const previewThemeId = isDraftApplied ? document.id : 'theme-studio-base';
  const isDocumentDirty = document.draft.isDirty;

  const refreshDocumentList = useCallback(async () => {
    setDocuments(await storageAdapter.list('theme'));
  }, [storageAdapter]);

  const saveDocument = useCallback(async (documentToSave: ThemeDocument) => {
    const savedSnapshot: ThemeDocument = {
      ...documentToSave,
      draft: { ...documentToSave.draft, isDirty: false },
    };
    setSaveStatus('saving');
    try {
      await storageAdapter.write(savedSnapshot);
      setSavedDocument(savedSnapshot);
      setDocument((current) => current.id === savedSnapshot.id && current.updatedAt === savedSnapshot.updatedAt
        ? savedSnapshot
        : current);
      await refreshDocumentList();
      setSaveStatus('saved');
    } catch {
      setSaveStatus('error');
    }
  }, [refreshDocumentList, storageAdapter]);

  const hasSeededStorage = useRef(false);
  useEffect(() => {
    if (hasSeededStorage.current) return;
    hasSeededStorage.current = true;
    void storageAdapter.write(savedDocument).then(refreshDocumentList).catch(() => setSaveStatus('error'));
  }, [refreshDocumentList, savedDocument, storageAdapter]);

  useEffect(() => {
    if (!document.draft.isDirty) return undefined;
    const timerId = window.setTimeout(() => { void saveDocument(document); }, 500);
    return () => window.clearTimeout(timerId);
  }, [document, saveDocument]);

  useEffect(() => () => {
    for (const session of fieldMergeSessions.current.values()) window.clearTimeout(session.timerId);
  }, []);

  const createTransactionId = (): string => {
    transactionSequence.current += 1;
    return `theme-edit-${new Date().getTime()}-${transactionSequence.current}`;
  };

  const refreshHistory = (documentId: string): void => {
    setHistorySnapshot(historyAdapter.snapshot(documentId));
  };

  const recordTransaction = (
    transaction: HistoryTransaction,
    direction: 'undo' | 'redo' = 'redo',
    commitToHistory = true,
  ): void => {
    if (commitToHistory) historyAdapter.commit(transaction);
    setDocument((current) => applyThemeTransaction(current, transaction, direction, new Date().toISOString()));
    refreshHistory(transaction.documentId);
  };

  const getFieldMergeKey = (path: string): string => {
    const activeSession = fieldMergeSessions.current.get(path);
    if (activeSession) return activeSession.key;

    const mergeKey = `field:${path}:${new Date().getTime()}`;
    const timerId = window.setTimeout(() => {
      const current = fieldMergeSessions.current.get(path);
      if (current?.key === mergeKey) fieldMergeSessions.current.delete(path);
    }, 500);
    fieldMergeSessions.current.set(path, { key: mergeKey, timerId });
    return mergeKey;
  };

  const handleBeginEdit = (controlId: string): void => {
    editBaselines.current.set(controlId, readCurrentControlValue(document, controlId));
  };

  const handleCommitEdit = (controlId: string, value: ControlScalar, coalesceFieldInput = false): void => {
    if (controlId === 'basePresetId') {
      handlePresetChange(String(value));
      return;
    }
    const path = controlId === 'title' ? 'title' : `values/${controlId}`;
    const before = editBaselines.current.get(controlId);
    const mergeKey = coalesceFieldInput ? getFieldMergeKey(path) : undefined;
    const transaction = createThemeTransaction(document, [{ path, before, after: value }], {
      id: createTransactionId(),
      committedAt: new Date().getTime(),
      ...(mergeKey ? { mergeKey } : {}),
    });
    if (transaction) recordTransaction(transaction);
    editBaselines.current.set(controlId, value);
  };

  const handleControlChange = (change: ControlValueChange): void => {
    if (change.phase === 'commit') {
      handleCommitEdit(change.controlId, change.value, Boolean(change.mergeKey));
      return;
    }
    const updatedAt = new Date().toISOString();
    setDocument((current) => updateDocumentDraft(current, change.controlId, change.value, updatedAt));
    if (change.phase === 'cancel') editBaselines.current.set(change.controlId, change.value);
  };

  const handleCancelEdit = (controlId: string): ControlScalar => {
    const baseline = editBaselines.current.get(controlId);
    const restoredValue = isControlScalar(baseline) ? baseline : readCurrentControlValue(document, controlId);
    handleControlChange({ controlId, value: restoredValue, phase: 'cancel' });
    return restoredValue;
  };

  const handlePresetChange = (presetId: string): void => {
    const presetValues = getPresetEditableValues(presetId);
    const edits = [
      { path: 'basePresetId', after: presetId },
      ...Object.entries(presetValues).map(([tokenName, after]) => ({ path: `values/${tokenName}`, after })),
    ];
    const transaction = createThemeTransaction(document, edits, {
      id: createTransactionId(),
      committedAt: new Date().getTime(),
    });
    if (transaction) recordTransaction(transaction);
  };

  const handleSectionChange = (section: ThemeStudioSectionId): void => {
    setDocument((current) => ({ ...current, draft: { ...current.draft, activeSection: section } }));
  };

  const handleApplyScopeSelection = (event: ChangeEvent<HTMLSelectElement>): void => {
    setSelectedApplyScope(parseApplyScope(event.currentTarget.value));
  };

  const handleApplyScope = (): void => {
    setDocument((current) => ({ ...current, draft: { ...current.draft, applyScope: selectedApplyScope } }));
  };

  const handleUndo = useCallback((): void => {
    const transaction = historyAdapter.undo(document.id);
    if (!transaction) return;
    setDocument((current) => applyThemeTransaction(current, transaction, 'undo', new Date().toISOString()));
    setHistorySnapshot(historyAdapter.snapshot(document.id));
    setHistoryRevision((revision) => revision + 1);
  }, [document.id, historyAdapter]);

  const handleRedo = useCallback((): void => {
    const transaction = historyAdapter.redo(document.id);
    if (!transaction) return;
    setDocument((current) => applyThemeTransaction(current, transaction, 'redo', new Date().toISOString()));
    setHistorySnapshot(historyAdapter.snapshot(document.id));
    setHistoryRevision((revision) => revision + 1);
  }, [document.id, historyAdapter]);

  useEffect(() => {
    const handleKeyboardShortcut = (event: globalThis.KeyboardEvent): void => {
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'z') return;
      event.preventDefault();
      if (event.shiftKey) handleRedo();
      else handleUndo();
    };
    window.addEventListener('keydown', handleKeyboardShortcut);
    return () => window.removeEventListener('keydown', handleKeyboardShortcut);
  }, [handleRedo, handleUndo]);

  const handleResetSection = (): void => {
    const presetId = document.draft.basePresetId;
    if (!presetId || document.draft.activeSection === 'preset') return;
    const presetValues = getPresetEditableValues(presetId);
    const tokenKeys = SECTION_TOKEN_KEYS[document.draft.activeSection];
    const edits = tokenKeys.map((tokenName) => ({
      path: `values/${tokenName}`,
      after: presetValues[tokenName] ?? (tokenName === 'theme.override.border-reference' ? 'color.bg.surface' : ''),
    }));
    const transaction = createThemeTransaction(document, edits, {
      id: createTransactionId(),
      committedAt: new Date().getTime(),
    });
    if (transaction) {
      recordTransaction(transaction);
      setHistoryRevision((revision) => revision + 1);
    }
  };

  const handleResetTheme = (): void => {
    if (!document.draft.isDirty || savedDocument.id !== document.id) return;
    if (!window.confirm('Discard the current draft and restore the last saved Theme snapshot?')) return;
    const edits = [
      { path: 'title', after: savedDocument.title },
      { path: 'basePresetId', after: savedDocument.draft.basePresetId },
      ...Object.entries(savedDocument.draft.values).map(([tokenName, after]) => ({ path: `values/${tokenName}`, after })),
    ];
    const transaction = createThemeTransaction(document, edits, {
      id: createTransactionId(),
      committedAt: new Date().getTime(),
    });
    if (!transaction) return;
    historyAdapter.commit(transaction);
    setDocument((current) => {
      const reset = applyThemeTransaction(current, transaction, 'redo', new Date().toISOString());
      return { ...reset, draft: { ...reset.draft, isDirty: false } };
    });
    setSelectedApplyScope(savedDocument.draft.applyScope);
    refreshHistory(document.id);
    setHistoryRevision((revision) => revision + 1);
    setSaveStatus('saved');
  };

  const handleSelectTheme = async (themeId: string): Promise<void> => {
    if (themeId === document.id) return;
    if (document.draft.isDirty) await saveDocument(document);
    const loadedDocument = await storageAdapter.read(themeId);
    if (!loadedDocument || loadedDocument.kind !== 'theme') return;
    historyAdapter.clear(document.id);
    historyAdapter.clear(loadedDocument.id);
    setDocument(loadedDocument);
    setSavedDocument(loadedDocument);
    setSelectedApplyScope(loadedDocument.draft.applyScope);
    setHistorySnapshot(historyAdapter.snapshot(loadedDocument.id));
    setHistoryRevision((revision) => revision + 1);
  };

  const handleCreateTheme = async (): Promise<void> => {
    if (document.draft.isDirty) await saveDocument(document);
    const createdAt = new Date().toISOString();
    const newDocument = createNewThemeDocument(`theme-${Date.now()}`, 'Untitled Theme', createdAt);
    const savedNewDocument = { ...newDocument, draft: { ...newDocument.draft, isDirty: false } };
    await storageAdapter.write(savedNewDocument);
    await refreshDocumentList();
    historyAdapter.clear(document.id);
    historyAdapter.clear(newDocument.id);
    setDocument(savedNewDocument);
    setSavedDocument(savedNewDocument);
    setSelectedApplyScope(savedNewDocument.draft.applyScope);
    setHistorySnapshot(historyAdapter.snapshot(newDocument.id));
    setHistoryRevision((revision) => revision + 1);
    setSaveStatus('saved');
  };

  const handleImportThemeFile = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const fileInput = event.currentTarget;
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      let importedDocument = decodeThemeDocument(await file.text());
      const existingDocument = await storageAdapter.read(importedDocument.id);
      if (existingDocument) {
        const replaceExisting = window.confirm('A Theme with this ID already exists. Choose OK to replace it; Cancel imports a copy.');
        if (!replaceExisting) {
          const copyId = `${importedDocument.id}-copy-${Date.now()}`;
          importedDocument = {
            ...importedDocument,
            id: copyId,
            title: `${importedDocument.title} Copy`,
            createdAt: new Date().toISOString(),
            draft: { ...importedDocument.draft, documentId: copyId, isDirty: false },
          };
        }
      }
      const savedImport = { ...importedDocument, draft: { ...importedDocument.draft, isDirty: false } };
      await storageAdapter.write(savedImport);
      historyAdapter.clear(document.id);
      historyAdapter.clear(savedImport.id);
      setDocument(savedImport);
      setSavedDocument(savedImport);
      setSelectedApplyScope(savedImport.draft.applyScope);
      setHistorySnapshot(historyAdapter.snapshot(savedImport.id));
      setHistoryRevision((revision) => revision + 1);
      setSaveStatus('saved');
      setMigrationMessage(`Imported ${file.name} as a Theme document.`);
      await refreshDocumentList();
    } catch (error) {
      setMigrationMessage(error instanceof Error ? error.message : 'Theme import failed.');
    } finally {
      fileInput.value = '';
    }
  };

  const handleMigrateLegacySettings = async (): Promise<void> => {
    try {
      const legacyContents = window.localStorage.getItem(LEGACY_DESIGN_SETTINGS_STORAGE_KEY);
      if (!legacyContents) {
        setMigrationMessage('No legacy Design Settings record was found.');
        return;
      }
      let migrated = migrateLegacyDesignSettings(legacyContents);
      if (await storageAdapter.read(migrated.id)) {
        const uniqueId = `${migrated.id}-${Date.now()}`;
        migrated = {
          ...migrated,
          id: uniqueId,
          draft: { ...migrated.draft, documentId: uniqueId },
        };
      }
      const savedMigration = { ...migrated, draft: { ...migrated.draft, isDirty: false } };
      await storageAdapter.write(savedMigration);
      historyAdapter.clear(document.id);
      setDocument(savedMigration);
      setSavedDocument(savedMigration);
      setSelectedApplyScope(savedMigration.draft.applyScope);
      setHistorySnapshot(historyAdapter.snapshot(savedMigration.id));
      setHistoryRevision((revision) => revision + 1);
      setSaveStatus('saved');
      setMigrationMessage('Imported into session storage. The legacy record is retained until durable storage is connected.');
      await refreshDocumentList();
    } catch (error) {
      setMigrationMessage(error instanceof Error ? error.message : 'Legacy settings migration failed.');
    }
  };

  const handleExportTheme = (): void => {
    try {
      const artifact = encodeThemeDocument(document);
      const blob = new Blob([artifact.contents], { type: 'application/json;charset=utf-8' });
      const downloadUrl = URL.createObjectURL(blob);
      const downloadLink = window.document.createElement('a');
      downloadLink.href = downloadUrl;
      downloadLink.download = artifact.fileName;
      downloadLink.click();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
      setExportReport({ status: 'passed', encodedContents: encodeUtf8Base64(artifact.contents), fileName: artifact.fileName });
    } catch {
      setExportReport({ status: 'failed', encodedContents: '', fileName: '' });
    }
  };

  const handleApplyScopeSelectKeyDown = (event: KeyboardEvent<HTMLSelectElement>): void => {
    if (event.key === 'Enter') handleApplyScope();
  };

  const filteredDocuments = documents
    .filter((item) => item.kind === 'theme')
    .filter((item) => item.title.toLowerCase().includes(searchQuery.trim().toLowerCase()));
  const currentSection = document.draft.activeSection;
  const sectionControls = createSectionControls(document, currentSection);
  const scopeSelection = applyScopeToSelectValue(selectedApplyScope);
  const saveStatusLabel = getSaveStatusLabel(saveStatus, isDocumentDirty);
  const previewStyleText = [basePreviewTheme.cssText, draftTheme.cssText].filter(Boolean).join('\n');

  return (
    <div
      className={styles.studio}
      data-layout-tier={panelLayout.tier}
      data-document-id={document.id}
      data-dirty={String(document.draft.isDirty)}
      data-history-revision={historyRevision}
    >
      <aside className={styles.explorer} aria-label="Theme Explorer" data-panel-id={panelLayout.panels.explorer.id}>
        <div className={styles.explorerHeader}>
          <p className={styles.eyebrow}>WORKBENCH / THEMES</p>
          <h1>Theme Studio</h1>
          <p>Design tokens, scoped to a fixed page preview.</p>
        </div>
        <label className={styles.searchLabel} htmlFor="theme-search">Search themes</label>
        <input
          id="theme-search"
          className={styles.textInput}
          type="search"
          placeholder="Search by name"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.currentTarget.value)}
        />
        <div className={styles.listHeading}>
          <span>THEMES</span>
          <button type="button" className={styles.iconButton} onClick={() => void handleCreateTheme()} aria-label="Create new theme">+</button>
        </div>
        <ul className={styles.themeList}>
          {filteredDocuments.map((theme) => (
            <li key={theme.id}>
              <button
                type="button"
                className={theme.id === document.id ? `${styles.themeItem} ${styles.themeItemActive}` : styles.themeItem}
                aria-current={theme.id === document.id ? 'page' : undefined}
                onClick={() => void handleSelectTheme(theme.id)}
              >
                <span className={styles.themeSwatch} aria-hidden="true" />
                <span className={styles.themeItemText}>
                  <span className={styles.themeItemTitle}>{theme.title}</span>
                  <span className={styles.themeItemStatus}>
                    {theme.id === document.id && document.draft.isDirty ? 'Draft · autosave on' : 'Saved'}
                  </span>
                </span>
                {theme.id === document.id && <span className={styles.currentMark} aria-hidden="true">●</span>}
              </button>
            </li>
          ))}
          {filteredDocuments.length === 0 && <li className={styles.emptyList}>No matching themes</li>}
        </ul>
        <div className={styles.explorerFooter}>
          <button type="button" className={styles.subtleButton} onClick={() => void handleMigrateLegacySettings()}>
            Import legacy settings
          </button>
          <button type="button" className={styles.subtleButton} onClick={() => fileInputRef.current?.click()}>
            Import Theme JSON
          </button>
          <input
            ref={fileInputRef}
            className={styles.visuallyHidden}
            type="file"
            accept="application/json,.json"
            aria-label="Import Theme JSON file"
            onChange={(event) => void handleImportThemeFile(event)}
          />
          <p className={styles.adapterNote}>Session mock storage · P21 adapter pending</p>
          {migrationMessage && <p className={styles.migrationMessage} role="status">{migrationMessage}</p>}
          {typeof document.draft.values[LEGACY_BACKUP_VALUE_KEY] === 'string' && (
            <details className={styles.legacyDetails}>
              <summary>Retained legacy settings backup</summary>
              <pre>{document.draft.values[LEGACY_BACKUP_VALUE_KEY]}</pre>
            </details>
          )}
        </div>
      </aside>

      <main className={styles.mainPanel} aria-label="Theme page preview" data-panel-id={panelLayout.panels.main.id}>
        <div className={styles.previewHeader}>
          <div>
            <p className={styles.eyebrow}>FIXED PAGE PREVIEW</p>
            <h2>{document.title}</h2>
          </div>
          <div className={styles.previewSettings}>
            <label>
              <span>Preview side</span>
              <select aria-label="Preview side" value={previewSide} onChange={(event) => setPreviewSide(event.currentTarget.value === 'B' ? 'B' : 'A')}>
                <option value="A">A</option>
                <option value="B">B</option>
              </select>
            </label>
            <label>
              <span>Apply scope</span>
              <select aria-label="Apply scope" value={scopeSelection} onChange={handleApplyScopeSelection} onKeyDown={handleApplyScopeSelectKeyDown}>
                <option value="preview">This preview</option>
                <option value="side-A">Comparison side A</option>
                <option value="side-B">Comparison side B</option>
                <option value="all">All previews</option>
              </select>
            </label>
            <label>
              <span>Viewport</span>
              <select aria-label="Preview viewport width" value={previewWidth} onChange={(event) => setPreviewWidth(Number(event.currentTarget.value))}>
                <option value={640}>640 px</option>
                <option value={768}>768 px</option>
                <option value={1024}>1024 px</option>
              </select>
            </label>
            <button type="button" className={styles.applyButton} onClick={handleApplyScope} aria-label="Apply Theme to selected scope">Apply</button>
          </div>
        </div>
        <div className={styles.previewViewport} data-preview-side={previewSide} data-applied={String(isDraftApplied)}>
          {previewStyleText && <style data-theme-studio-scope-styles>{previewStyleText}</style>}
          <article
            className={styles.pagePreview}
            data-ds-theme={previewThemeId}
            data-ds-mode="light"
            data-preview-id={PREVIEW_ID}
            data-target-id="theme-studio-page"
            data-applied-theme-id={isDraftApplied ? document.id : 'theme-studio-base'}
            style={{ width: `min(100%, ${previewWidth}px)` }}
          >
            <div className={styles.pageNavigation}>
              <a className={styles.previewBrand} href="#preview-home" onClick={(event) => event.preventDefault()}>{document.title}</a>
              <nav aria-label="Preview page navigation">
                <a href="#preview-work" onClick={(event) => event.preventDefault()}>Work</a>
                <a href="#preview-about" onClick={(event) => event.preventDefault()}>About</a>
                <a href="#preview-contact" onClick={(event) => event.preventDefault()}>Contact</a>
              </nav>
              <button type="button" className={styles.navAction}>Let’s talk</button>
            </div>
            <section className={styles.heroSection} id="preview-home">
              <div className={styles.heroCopy}>
                <p className={styles.heroEyebrow}>INDEPENDENT DESIGN STUDIO · 2026</p>
                <h3>Make room for<br />better ideas.</h3>
                <p>Thoughtful digital experiences, shaped around the people who use them.</p>
                <div className={styles.heroActions}>
                  <button type="button" className={styles.primaryAction}>Explore our work <span aria-hidden="true">↗</span></button>
                  <a href="#preview-about" onClick={(event) => event.preventDefault()}>How we work</a>
                </div>
              </div>
              <div className={styles.heroArtwork} aria-label="Abstract studio artwork" role="img">
                <div className={styles.artworkOrb} />
                <div className={styles.artworkCard}><span>FIELD NOTES</span><strong>Ideas grow<br />in good company.</strong><small>VOL. 04 — 2026</small></div>
                <span className={styles.artworkCaption}>FORM / FUNCTION / FEELING</span>
              </div>
            </section>
            <section className={styles.workSection} id="preview-work">
              <div className={styles.sectionHeading}>
                <div><p className={styles.heroEyebrow}>SELECTED WORK</p><h4>Built with purpose.</h4></div>
                <a href="#preview-all" onClick={(event) => event.preventDefault()}>View all projects <span aria-hidden="true">↗</span></a>
              </div>
              <div className={styles.projectGrid}>
                <article className={styles.projectCard}>
                  <div className={`${styles.projectImage} ${styles.projectImageOne}`}><span>01 / DIGITAL PRODUCT</span></div>
                  <h5>Common Ground</h5><p>A simpler way to share what matters.</p>
                </article>
                <article className={styles.projectCard}>
                  <div className={`${styles.projectImage} ${styles.projectImageTwo}`}><span>02 / BRAND SYSTEM</span></div>
                  <h5>Good Form</h5><p>Everyday objects, considered again.</p>
                </article>
              </div>
            </section>
            <section className={styles.contactSection} id="preview-contact">
              <p>HAVE A GOOD ONE IN MIND?</p><h4>Let’s make it real.</h4><button type="button" className={styles.primaryAction}>Start a conversation <span aria-hidden="true">↗</span></button>
            </section>
            <footer className={styles.previewFooter} id="preview-about"><span>Good work, with good people.</span><span>Seoul · Everywhere</span></footer>
          </article>
        </div>
        <div className={styles.previewStatus} aria-live="polite">
          <span>{isDraftApplied ? `Draft applied to ${previewSide === 'A' ? 'side A' : 'side B'} only` : `Draft is not applied to side ${previewSide}`}</span>
          <span>{previewWidth}px logical preview width</span>
        </div>
      </main>

      <aside className={styles.controlsPanel} aria-label="Theme controls" data-panel-id={panelLayout.panels.controls.id}>
        <div className={styles.controlsHeader}>
          <div><p className={styles.eyebrow}>EDIT THEME</p><h2>Controls</h2></div>
          <span className={isDocumentDirty ? styles.dirtyBadge : styles.savedBadge}>{saveStatusLabel}</span>
        </div>
        <nav className={styles.sectionNavigation} aria-label="Theme sections">
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              className={currentSection === section.id ? `${styles.sectionButton} ${styles.sectionButtonActive}` : styles.sectionButton}
              aria-pressed={currentSection === section.id}
              onClick={() => handleSectionChange(section.id)}
            >
              <span>{section.label}</span><span aria-hidden="true">›</span>
            </button>
          ))}
        </nav>
        <section className={styles.controlsBody} aria-labelledby="active-section-title">
          <div className={styles.sectionTitleRow}>
            <div><p className={styles.eyebrow}>THEME TOKENS</p><h3 id="active-section-title">{SECTION_LABELS[currentSection]}</h3></div>
            {currentSection !== 'preset' && <button type="button" className={styles.textButton} onClick={handleResetSection}>Reset section</button>}
          </div>
          <div className={styles.controlList} key={`${document.id}-${historyRevision}`}>
            {sectionControls.map((control) => (
              <ControlRenderer
                key={control.id}
                control={control}
                handlers={{ onBegin: handleBeginEdit, onChange: handleControlChange, onCancel: handleCancelEdit }}
              />
            ))}
          </div>
          <div className={styles.resolverStatus} role="status" aria-live="polite">
            <span className={draftTheme.resolution.status === 'resolved' ? styles.statusDotSuccess : styles.statusDotError} aria-hidden="true" />
            <span>{draftTheme.resolution.status === 'resolved' ? 'Foundation resolver ready' : 'Preset reference needs attention'}</span>
            <span className={styles.diagnosticCount}>{draftTheme.diagnostics.length} diagnostics</span>
          </div>
        </section>
      </aside>

      <div className={styles.actionBar}>
        <div className={styles.actionBarStatus} aria-live="polite">
          <span className={isDocumentDirty ? styles.statusDotPending : styles.statusDotSuccess} aria-hidden="true" />
          <span>{saveStatusLabel}</span>
          <span className={styles.shortcutHint}>Ctrl/Cmd + Z · Ctrl/Cmd + Shift + Z</span>
        </div>
        <div className={styles.actionButtons}>
          <button type="button" className={styles.iconActionButton} onClick={handleUndo} disabled={!historySnapshot.canUndo} aria-label="Undo">↶ Undo</button>
          <button type="button" className={styles.iconActionButton} onClick={handleRedo} disabled={!historySnapshot.canRedo} aria-label="Redo">↷ Redo</button>
          <button type="button" className={styles.secondaryActionButton} onClick={handleResetTheme} disabled={!isDocumentDirty || savedDocument.id !== document.id}>Reset theme</button>
          <button type="button" className={styles.secondaryActionButton} onClick={handleExportTheme} aria-label="Export Theme JSON">Export JSON</button>
          <button type="button" className={styles.primaryActionButton} onClick={() => void saveDocument(document)} aria-label="Save Theme">Save theme</button>
        </div>
      </div>
      <output
        id="theme-studio-export-report"
        className={styles.visuallyHidden}
        data-status={exportReport.status}
        data-contents={exportReport.encodedContents}
        data-file-name={exportReport.fileName}
        aria-live="polite"
      />
    </div>
  );
}

interface ControlRenderHandlers {
  readonly onBegin: (controlId: string) => void;
  readonly onChange: (change: ControlValueChange) => void;
  readonly onCancel: (controlId: string) => ControlScalar;
}

function ControlRenderer({ control, handlers }: { readonly control: ControlDefinition; readonly handlers: ControlRenderHandlers }) {
  switch (control.kind) {
    case 'color':
      return (
        <ColorControl
          control={control}
          onBegin={handlers.onBegin}
          onDraft={(value) => handlers.onChange({ controlId: control.id, value, phase: 'input' })}
          onCommit={(value, coalesce) => handlers.onChange({ controlId: control.id, value, phase: 'commit', ...(coalesce ? { mergeKey: 'field' } : {}) })}
          onCancel={() => handlers.onCancel(control.id)}
        />
      );
    case 'number':
      return (
        <NumberControl
          control={control}
          onBegin={handlers.onBegin}
          onDraft={(value) => handlers.onChange({ controlId: control.id, value, phase: 'input' })}
          onCommit={(value, coalesce) => handlers.onChange({ controlId: control.id, value, phase: 'commit', ...(coalesce ? { mergeKey: 'field' } : {}) })}
          onCancel={() => handlers.onCancel(control.id)}
        />
      );
    case 'text':
      return (
        <TextControl
          control={control}
          onBegin={handlers.onBegin}
          onDraft={(value) => handlers.onChange({ controlId: control.id, value, phase: 'input' })}
          onCommit={(value) => handlers.onChange({ controlId: control.id, value, phase: 'commit', mergeKey: 'field' })}
          onCancel={() => handlers.onCancel(control.id)}
        />
      );
    case 'select':
      return (
        <SelectControl
          control={control}
          onChange={(value) => handlers.onChange({ controlId: control.id, value, phase: 'commit' })}
        />
      );
    case 'token-reference':
      return (
        <TokenReferenceControl
          control={control}
          onChange={(value) => handlers.onChange({ controlId: control.id, value, phase: 'commit' })}
        />
      );
    case 'toggle':
      return null;
  }
}

function ColorControl({
  control,
  onBegin,
  onDraft,
  onCommit,
  onCancel,
}: {
  readonly control: ColorControlDefinition;
  readonly onBegin: (controlId: string) => void;
  readonly onDraft: (value: string) => void;
  readonly onCommit: (value: string, coalesceFieldInput: boolean) => void;
  readonly onCancel: () => ControlScalar;
}) {
  const [textDraft, setTextDraft] = useState(control.value.toUpperCase());
  const isValid = /^#[0-9A-F]{6}$/i.test(textDraft);
  const colorValue = control.value.toLowerCase();
  const errorId = `${control.id}-error`;

  const handleTextChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const nextValue = event.currentTarget.value;
    setTextDraft(nextValue);
    if (/^#[0-9A-F]{6}$/i.test(nextValue)) onDraft(nextValue.toUpperCase());
  };

  const handleTextKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Enter' && isValid) {
      event.preventDefault();
      onCommit(textDraft.toUpperCase(), true);
    }
    if (event.key === 'Escape') {
      const restoredValue = onCancel();
      if (typeof restoredValue === 'string') setTextDraft(restoredValue);
    }
  };

  return (
    <div className={styles.controlField}>
      <label className={styles.controlLabel} htmlFor={`${control.id}-field`}>{control.label}</label>
      {control.description && <p className={styles.controlDescription}>{control.description}</p>}
      <div className={styles.colorInputRow}>
        {control.showPicker && (
          <input
            className={styles.colorPicker}
            id={`${control.id}-picker`}
            type="color"
            value={colorValue}
            aria-label={`${control.label} color picker`}
            onFocus={() => onBegin(control.id)}
            onPointerDown={() => onBegin(control.id)}
            onChange={(event) => {
              const nextValue = event.currentTarget.value.toUpperCase();
              setTextDraft(nextValue);
              onDraft(nextValue);
            }}
            onPointerUp={() => onCommit(textDraft.toUpperCase(), false)}
            onBlur={() => onCommit(textDraft.toUpperCase(), false)}
          />
        )}
        <input
          className={styles.textInput}
          id={`${control.id}-field`}
          type="text"
          inputMode="text"
          autoComplete="off"
          spellCheck={false}
          maxLength={7}
          value={textDraft}
          aria-label={control.label}
          aria-invalid={!isValid}
          aria-describedby={!isValid ? errorId : undefined}
          onFocus={() => onBegin(control.id)}
          onChange={handleTextChange}
          onKeyDown={handleTextKeyDown}
          onBlur={() => { if (isValid) onCommit(textDraft.toUpperCase(), true); }}
        />
      </div>
      {!isValid && <p className={styles.validationMessage} id={errorId}>Enter a six digit hex color.</p>}
    </div>
  );
}

function NumberControl({
  control,
  onBegin,
  onDraft,
  onCommit,
  onCancel,
}: {
  readonly control: NumberControlDefinition;
  readonly onBegin: (controlId: string) => void;
  readonly onDraft: (value: number) => void;
  readonly onCommit: (value: number, coalesceFieldInput: boolean) => void;
  readonly onCancel: () => ControlScalar;
}) {
  const range = control.range ?? { min: 0, max: 100, step: 1 };
  const numberValue = typeof control.value === 'number' ? control.value : 0;
  const boundedValue = Math.min(range.max, Math.max(range.min, numberValue));
  const handleNumberChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const parsed = Number(event.currentTarget.value);
    if (!Number.isFinite(parsed)) return;
    onDraft(Math.min(range.max, Math.max(range.min, parsed)));
  };
  const handleFieldKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Enter') {
      event.preventDefault();
      onCommit(boundedValue, true);
    }
    if (event.key === 'Escape') onCancel();
  };

  return (
    <div className={styles.controlField}>
      <label className={styles.controlLabel} htmlFor={`${control.id}-field`}>{control.label}</label>
      {control.description && <p className={styles.controlDescription}>{control.description}</p>}
      <div className={styles.numberInputRow}>
        {control.showSlider && (
          <input
            className={styles.rangeInput}
            id={`${control.id}-range`}
            type="range"
            min={range.min}
            max={range.max}
            step={range.step}
            value={boundedValue}
            aria-label={`${control.label} slider`}
            onFocus={() => onBegin(control.id)}
            onPointerDown={() => onBegin(control.id)}
            onChange={handleNumberChange}
            onPointerUp={() => onCommit(boundedValue, false)}
            onBlur={() => onCommit(boundedValue, false)}
          />
        )}
        <div className={styles.numberFieldWrap}>
          <input
            className={styles.numberInput}
            id={`${control.id}-field`}
            type="number"
            min={range.min}
            max={range.max}
            step={range.step}
            value={boundedValue}
            aria-label={control.label}
            onFocus={() => onBegin(control.id)}
            onChange={handleNumberChange}
            onKeyDown={handleFieldKeyDown}
            onBlur={() => onCommit(boundedValue, true)}
          />
          {control.unit && <span className={styles.inputUnit}>{control.unit}</span>}
        </div>
      </div>
      <div className={styles.rangeLimits}><span>{range.min}{control.unit}</span><span>{range.max}{control.unit}</span></div>
    </div>
  );
}

function TextControl({
  control,
  onBegin,
  onDraft,
  onCommit,
  onCancel,
}: {
  readonly control: TextControlDefinition;
  readonly onBegin: (controlId: string) => void;
  readonly onDraft: (value: string) => void;
  readonly onCommit: (value: string) => void;
  readonly onCancel: () => ControlScalar;
}) {
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    if (event.key === 'Enter' && !control.multiline) {
      event.preventDefault();
      onCommit(control.value);
    }
    if (event.key === 'Escape') onCancel();
  };
  const commonProps = {
    id: control.id,
    className: styles.textInput,
    value: control.value,
    maxLength: control.validation?.maxLength,
    required: control.validation?.required,
    'aria-label': control.label,
    onFocus: () => onBegin(control.id),
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onDraft(event.currentTarget.value),
    onKeyDown: handleKeyDown,
    onBlur: () => onCommit(control.value),
  };
  return (
    <div className={styles.controlField}>
      <label className={styles.controlLabel} htmlFor={control.id}>{control.label}</label>
      {control.description && <p className={styles.controlDescription}>{control.description}</p>}
      {control.multiline ? <textarea {...commonProps} rows={3} /> : <input {...commonProps} type="text" />}
    </div>
  );
}

function SelectControl({
  control,
  onChange,
}: {
  readonly control: SelectControlDefinition;
  readonly onChange: (value: string) => void;
}) {
  return (
    <div className={styles.controlField}>
      <label className={styles.controlLabel} htmlFor={control.id}>{control.label}</label>
      {control.description && <p className={styles.controlDescription}>{control.description}</p>}
      <select id={control.id} className={styles.textInput} value={control.value} aria-label={control.label} onChange={(event) => onChange(event.currentTarget.value)}>
        {control.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </div>
  );
}

function TokenReferenceControl({
  control,
  onChange,
}: {
  readonly control: TokenReferenceControlDefinition;
  readonly onChange: (value: string) => void;
}) {
  const tokenOptions = control.allowedTokenNames ?? [];
  const options = [
    { value: 'color.bg.surface', label: 'Surface color' },
    { value: 'color.action.primary.default', label: 'Primary action color' },
  ].filter((option) => tokenOptions.length === 0 || tokenOptions.includes(option.value));
  return (
    <div className={styles.controlField}>
      <label className={styles.controlLabel} htmlFor={control.id}>{control.label}</label>
      {control.description && <p className={styles.controlDescription}>{control.description}</p>}
      <select id={control.id} className={styles.textInput} value={control.value} aria-label={control.label} onChange={(event) => onChange(event.currentTarget.value)}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      <p className={styles.controlDescription}>The reference resolves through the foundation token graph.</p>
    </div>
  );
}

function createSectionControls(document: ThemeDocument, section: ThemeStudioSectionId): readonly ControlDefinition[] {
  const fallbackValues = readPresetFallbackValues(document.draft.basePresetId);
  const stringValue = (key: string): string => {
    const value = document.draft.values[key];
    if (typeof value === 'string') return value;
    const fallback = fallbackValues[key];
    return typeof fallback === 'string' ? fallback : '';
  };
  const numberValue = (key: string): number => {
    const value = document.draft.values[key];
    if (typeof value === 'number') return value;
    const fallback = fallbackValues[key];
    return typeof fallback === 'number' ? fallback : 0;
  };

  if (section === 'preset') {
    const presetId = document.draft.basePresetId ?? '';
    const options: { value: string; label: string }[] = THEME_STUDIO_PRESET_OPTIONS.map((option) => ({ value: option.id, label: option.label }));
    if (presetId && !options.some((option) => option.value === presetId)) {
      options.unshift({ value: presetId, label: `Unavailable preset · ${presetId}` });
    }
    return [
      {
        id: 'basePresetId',
        kind: 'select',
        label: 'Base preset',
        value: presetId,
        options,
        commitPolicy: 'immediate',
      },
      {
        id: 'title',
        kind: 'text',
        label: 'Theme name',
        value: document.title,
        commitPolicy: 'on-enter-or-blur',
        validation: { required: true, maxLength: 80 },
      },
    ];
  }
  if (section === 'color') {
    return [
      createColorControl('--ds-color-action-primary-default', 'Primary action', stringValue('--ds-color-action-primary-default')),
      createColorControl('--ds-color-bg-surface', 'Surface', stringValue('--ds-color-bg-surface')),
    ];
  }
  if (section === 'typography') {
    return [{
      id: '--ds-font-sans',
      kind: 'text',
      label: 'Sans font family',
      description: 'Font stack applied to the preview page.',
      value: stringValue('--ds-font-sans'),
      commitPolicy: 'on-enter-or-blur',
      validation: { maxLength: 240 },
    }];
  }
  if (section === 'space-and-size') {
    return [
      createNumberControl('--ds-spacing-4', 'Content spacing', numberValue('--ds-spacing-4'), 0, 64, 'px'),
      createNumberControl('--ds-size-md', 'Medium control height', numberValue('--ds-size-md'), 24, 64, 'px'),
    ];
  }
  if (section === 'shape') {
    return [createNumberControl('--ds-radius-md', 'Medium corner radius', numberValue('--ds-radius-md'), 0, 32, 'px')];
  }
  if (section === 'surface') {
    return [{
      id: '--ds-shadow-md',
      kind: 'text',
      label: 'Medium elevation shadow',
      value: stringValue('--ds-shadow-md'),
      commitPolicy: 'on-enter-or-blur',
      validation: { maxLength: 160 },
    }];
  }
  if (section === 'motion') {
    return [createNumberControl('--ds-duration-normal', 'Normal duration', numberValue('--ds-duration-normal'), 0, 1000, 'ms')];
  }
  return [
    {
      id: 'theme.override.border-reference',
      kind: 'token-reference',
      label: 'Border reference',
      value: stringValue('theme.override.border-reference') || 'color.bg.surface',
      allowedTokenNames: ['color.bg.surface', 'color.action.primary.default'],
      commitPolicy: 'immediate',
    },
  ];
}

function createColorControl(id: string, label: string, value: string): ColorControlDefinition {
  return { id, kind: 'color', label, value, formats: ['hex'], showPicker: true, commitPolicy: 'on-interaction-end' };
}

function createNumberControl(id: string, label: string, value: number, min: number, max: number, unit: string): NumberControlDefinition {
  return {
    id,
    kind: 'number',
    label,
    value,
    unit,
    range: { min, max, step: 1, precision: 0 },
    showSlider: true,
    commitPolicy: 'on-interaction-end',
  };
}

function readPresetFallbackValues(presetId: string | null): Readonly<Record<string, ControlScalar>> {
  if (!presetId) return {};
  try {
    return getPresetEditableValues(presetId);
  } catch {
    return {};
  }
}

function readCurrentControlValue(document: ThemeDocument, controlId: string): ControlScalar {
  if (controlId === 'title') return document.title;
  if (controlId === 'basePresetId') return document.draft.basePresetId ?? '';
  const value = document.draft.values[controlId];
  return isControlScalar(value) ? value : '';
}

function updateDocumentDraft(document: ThemeDocument, controlId: string, value: ControlScalar, updatedAt: string): ThemeDocument {
  if (controlId === 'title') {
    return {
      ...document,
      title: String(value),
      updatedAt,
      draft: { ...document.draft, isDirty: true, updatedAt },
    };
  }
  return {
    ...document,
    updatedAt,
    draft: {
      ...document.draft,
      values: { ...document.draft.values, [controlId]: value },
      isDirty: true,
      updatedAt,
    },
  };
}

function applyScopeToSelectValue(scope: ThemeApplyScope): string {
  if (scope.kind === 'all-previews') return 'all';
  if (scope.kind === 'preview') return 'preview';
  return scope.side === 'A' ? 'side-A' : 'side-B';
}

function parseApplyScope(value: string): ThemeApplyScope {
  if (value === 'all') return { kind: 'all-previews' };
  if (value === 'side-A') return { kind: 'comparison-side', side: 'A' };
  if (value === 'side-B') return { kind: 'comparison-side', side: 'B' };
  return { kind: 'preview', previewId: PREVIEW_ID };
}

function getSaveStatusLabel(status: 'idle' | 'pending' | 'saving' | 'saved' | 'error', isDirty: boolean): string {
  if (status === 'saving') return 'Saving…';
  if (status === 'pending' || (isDirty && status !== 'error')) return 'Autosaving in 500 ms';
  if (status === 'error') return 'Save failed';
  if (status === 'saved' || !isDirty) return 'Saved';
  return 'Ready';
}

function isControlScalar(value: unknown): value is ControlScalar {
  return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean';
}

function encodeUtf8Base64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return window.btoa(binary);
}
