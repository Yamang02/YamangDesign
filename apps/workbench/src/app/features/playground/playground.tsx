import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Button as AriaButton,
  Menu,
  MenuItem,
  MenuTrigger,
  Popover,
} from 'react-aria-components';
import '@yamang/design/experimental/styles/tokens.css';
import '@yamang/design/experimental/styles/recipes.css';
import '@yamang/design/experimental/styles/compositions.css';
import '@yamang/design/experimental/styles/content.css';
import {
  COMPOSITION_DOCUMENT_FIXTURE,
  InMemoryHistoryAdapter,
  InMemoryStorageAdapter,
  PLAYGROUND_SELECTION_FIXTURE,
} from '@app/workbench-contract';
import type {
  ComparisonState,
  CompositionDocument,
  PlaygroundActionKind,
  PlaygroundBlock,
  PlaygroundComposition,
  PreviewCondition,
  PreviewSide,
  SelectionSource,
  SelectionState,
} from '@app/workbench-contract';
import {
  addBlock,
  createDefaultContainerBlock,
  createDefaultContentBlock,
  createDefaultPatternBlock,
  createContextMenuRequest,
  deleteBlocks,
  duplicateBlocks,
  getActionAvailability,
  getAdjacentSiblingId,
  getInsertionLocation,
  groupBlocks,
  moveBlocks,
  pasteBlocks,
  ungroupBlock,
} from './commands';
import { ComparisonControls } from './comparison-controls';
import { getBlockOrder } from './graph';
import { createCompositionTransaction, redoComposition, undoComposition } from './history';
import { PlaygroundCanvas } from './playground-canvas';
import { PlaygroundControls } from './playground-controls';
import { PlaygroundTree } from './playground-tree';
import { PreviewFrame } from './preview-frame';
import { clearSelection, selectBlock, toggleBlockSelection } from './selection';
import styles from './playground.module.css';

interface ContextMenuState {
  readonly targetBlockId: string | null;
  readonly selection: SelectionState;
  readonly pointerX: number;
  readonly pointerY: number;
}

interface ClipboardPayload {
  readonly composition: PlaygroundComposition;
  readonly blockIds: readonly string[];
}

const ACTION_LABELS: Readonly<Record<PlaygroundActionKind, string>> = {
  'add-container': 'Add Container',
  'add-ui-pattern': 'Add UI Pattern',
  'add-content': 'Add Content',
  duplicate: 'Duplicate',
  cut: 'Cut',
  copy: 'Copy',
  paste: 'Paste',
  group: 'Group',
  ungroup: 'Ungroup',
  delete: 'Delete',
  'move-before': 'Move up / before',
  'move-after': 'Move down / after',
  'move-into': 'Move into',
};

function isPlaygroundActionKind(value: string): value is PlaygroundActionKind {
  return value in ACTION_LABELS;
}

function createUpdatedDocument(
  currentDocument: CompositionDocument,
  patch: Partial<Pick<CompositionDocument, 'composition' | 'comparison'>>,
): CompositionDocument {
  return { ...currentDocument, ...patch, updatedAt: new Date().toISOString() };
}

export function Playground() {
  const [compositionDocument, setCompositionDocument] = useState<CompositionDocument>(() => structuredClone(COMPOSITION_DOCUMENT_FIXTURE));
  const compositionDocumentRef = useRef(compositionDocument);
  const selectionRef = useRef<SelectionState>(PLAYGROUND_SELECTION_FIXTURE);
  const [selection, setSelection] = useState<SelectionState>(PLAYGROUND_SELECTION_FIXTURE);
  const [focusedBlockId, setFocusedBlockId] = useState<string>(PLAYGROUND_SELECTION_FIXTURE.anchorBlockId ?? 'root');
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');
  const [previewEpoch, setPreviewEpoch] = useState(0);
  const [menuState, setMenuState] = useState<ContextMenuState | null>(null);
  const [clipboardPayload, setClipboardPayload] = useState<ClipboardPayload | null>(null);
  const [saveStatus, setSaveStatus] = useState<'dirty' | 'saving' | 'saved' | 'error'>('saved');
  const [storageAdapter] = useState(() => new InMemoryStorageAdapter());
  const [historyAdapter] = useState(() => new InMemoryHistoryAdapter(100));
  const createIdCounter = useRef(0);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const comparison = compositionDocument.comparison;
  const currentComposition = compositionDocument.composition;

  const createBlockId = useCallback(() => {
    createIdCounter.current += 1;
    return `block-${Date.now().toString(36)}-${createIdCounter.current.toString(36)}`;
  }, []);

  const commitComposition = useCallback((nextComposition: PlaygroundComposition, label: string, mergeKey?: string) => {
    const currentDocument = compositionDocumentRef.current;
    if (nextComposition === currentDocument.composition) return;
    historyAdapter.commit(createCompositionTransaction(
      currentDocument.id,
      currentDocument.composition,
      nextComposition,
      label,
      Date.now(),
      mergeKey,
    ));
    const nextDocument = createUpdatedDocument(currentDocument, { composition: nextComposition });
    compositionDocumentRef.current = nextDocument;
    setSaveStatus('dirty');
    setCompositionDocument(nextDocument);
  }, [historyAdapter]);

  const updateDocumentWithoutHistory = useCallback((nextComposition: PlaygroundComposition) => {
    const currentDocument = compositionDocumentRef.current;
    const nextDocument = createUpdatedDocument(currentDocument, { composition: nextComposition });
    compositionDocumentRef.current = nextDocument;
    setSaveStatus('dirty');
    setCompositionDocument(nextDocument);
  }, []);

  const updateComparison = useCallback((nextComparison: ComparisonState) => {
    const currentDocument = compositionDocumentRef.current;
    const nextDocument = createUpdatedDocument(currentDocument, { comparison: nextComparison });
    compositionDocumentRef.current = nextDocument;
    setSaveStatus('dirty');
    setCompositionDocument(nextDocument);
  }, []);

  const handleConditionChange = useCallback((side: PreviewSide, patch: Partial<PreviewCondition>) => {
    const currentComparison = compositionDocumentRef.current.comparison;
    updateComparison({
      ...currentComparison,
      conditions: {
        ...currentComparison.conditions,
        [side]: { ...currentComparison.conditions[side], ...patch },
      },
    });
  }, [updateComparison]);

  const handleComparisonModeChange = useCallback((nextMode: ComparisonState['mode']) => {
    updateComparison({ ...compositionDocumentRef.current.comparison, mode: nextMode });
  }, [updateComparison]);

  const handleActivateSide = useCallback((side: PreviewSide) => {
    updateComparison({ ...compositionDocumentRef.current.comparison, activeSide: side });
  }, [updateComparison]);

  const handleModeChange = useCallback((nextMode: 'edit' | 'preview') => {
    if (nextMode === mode) return;
    if (nextMode === 'preview') setPreviewEpoch((currentEpoch) => currentEpoch + 1);
    setMode(nextMode);
  }, [mode]);

  useEffect(() => {
    let isCurrent = true;
    const timeout = window.setTimeout(() => {
      setSaveStatus('saving');
      void storageAdapter.write(compositionDocument).then(() => {
        if (isCurrent) setSaveStatus('saved');
      }).catch(() => {
        if (isCurrent) setSaveStatus('error');
      });
    }, 500);
    return () => {
      isCurrent = false;
      window.clearTimeout(timeout);
    };
  }, [compositionDocument, storageAdapter]);

  const canUndo = historyAdapter.snapshot(compositionDocument.id).canUndo;
  const canRedo = historyAdapter.snapshot(compositionDocument.id).canRedo;

  const handleUndo = useCallback(() => {
    const currentDocument = compositionDocumentRef.current;
    const nextComposition = undoComposition(historyAdapter, currentDocument.id, currentDocument.composition);
    if (nextComposition !== currentDocument.composition) updateDocumentWithoutHistory(nextComposition);
  }, [historyAdapter, updateDocumentWithoutHistory]);

  const handleRedo = useCallback(() => {
    const currentDocument = compositionDocumentRef.current;
    const nextComposition = redoComposition(historyAdapter, currentDocument.id, currentDocument.composition);
    if (nextComposition !== currentDocument.composition) updateDocumentWithoutHistory(nextComposition);
  }, [historyAdapter, updateDocumentWithoutHistory]);

  useEffect(() => {
    const handleHistoryShortcut = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'z') return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
      event.preventDefault();
      if (event.shiftKey) handleRedo();
      else handleUndo();
    };
    window.addEventListener('keydown', handleHistoryShortcut);
    return () => window.removeEventListener('keydown', handleHistoryShortcut);
  }, [handleRedo, handleUndo]);

  const updateSelection = useCallback((nextSelection: SelectionState) => {
    selectionRef.current = nextSelection;
    setSelection(nextSelection);
  }, []);

  const handleSelect = useCallback((blockId: string, source: SelectionSource, isRangeSelection: boolean, isToggleSelection: boolean) => {
    const blockOrder = getBlockOrder(compositionDocumentRef.current.composition);
    const nextSelection = isToggleSelection
      ? toggleBlockSelection(selectionRef.current, blockId, source)
      : selectBlock(selectionRef.current, blockId, source, blockOrder, isRangeSelection);
    updateSelection(nextSelection);
    setFocusedBlockId(blockId);
  }, [updateSelection]);

  const handleClearSelection = useCallback(() => updateSelection(clearSelection('canvas')), [updateSelection]);

  const openContextMenu = useCallback((
    targetBlockId: string | null,
    source: 'tree' | 'canvas',
    pointerX: number,
    pointerY: number,
    returnFocus: HTMLElement,
  ) => {
    const currentSelection = selectionRef.current;
    const menuSelection = targetBlockId && !currentSelection.selectedBlockIds.includes(targetBlockId)
      ? selectBlock(currentSelection, targetBlockId, source, getBlockOrder(compositionDocumentRef.current.composition))
      : currentSelection;
    updateSelection(menuSelection);
    if (targetBlockId) setFocusedBlockId(targetBlockId);
    returnFocusRef.current = returnFocus;
    setMenuState({ targetBlockId, selection: menuSelection, pointerX, pointerY });
  }, [updateSelection]);

  const handleMenuOpenChange = useCallback((isOpen: boolean) => {
    if (isOpen) return;
    setMenuState(null);
    window.setTimeout(() => returnFocusRef.current?.focus(), 0);
  }, []);

  const handleAddBlock = useCallback((blockKind: 'container' | 'ui-pattern' | 'content', targetBlockId = selectionRef.current.selectedBlockIds.at(-1) ?? null) => {
    const currentDocument = compositionDocumentRef.current;
    const insertionLocation = getInsertionLocation(currentDocument.composition, targetBlockId);
    if (!insertionLocation) return;
    const parentBlock = currentDocument.composition.blocks[insertionLocation.parentId];
    const newBlock: PlaygroundBlock = blockKind === 'container'
      ? createDefaultContainerBlock(createBlockId(), insertionLocation.parentId)
      : blockKind === 'ui-pattern'
        ? createDefaultPatternBlock(createBlockId(), insertionLocation.parentId)
        : createDefaultContentBlock(createBlockId(), insertionLocation.parentId);
    if (!parentBlock) return;
    const nextComposition = addBlock(currentDocument.composition, insertionLocation.parentId, newBlock, insertionLocation.slotId);
    commitComposition(nextComposition, `Add ${blockKind}`);
    if (nextComposition !== currentDocument.composition) {
      updateSelection({ selectedBlockIds: [newBlock.id], anchorBlockId: newBlock.id, source: 'tree' });
      setFocusedBlockId(newBlock.id);
    }
  }, [commitComposition, createBlockId, updateSelection]);

  const handleCanvasMove = useCallback((sourceBlockIds: readonly string[], targetBlockId: string, placement: 'before' | 'after' | 'inside') => {
    const currentDocument = compositionDocumentRef.current;
    const nextComposition = moveBlocks(currentDocument.composition, { sourceBlockIds, targetBlockId, placement });
    commitComposition(nextComposition, 'Move blocks');
  }, [commitComposition]);

  const handleMenuAction = useCallback((action: PlaygroundActionKind) => {
    if (!menuState) return;
    const currentDocument = compositionDocumentRef.current;
    const current = currentDocument.composition;
    const selectedIds = menuState.selection.selectedBlockIds;
    const targetBlockId = menuState.targetBlockId;
    setMenuState(null);

    if (action === 'add-container' || action === 'add-ui-pattern' || action === 'add-content') {
      const blockKind = action === 'add-container' ? 'container' : action === 'add-ui-pattern' ? 'ui-pattern' : 'content';
      handleAddBlock(blockKind, targetBlockId);
      return;
    }
    if (action === 'copy' || action === 'cut') {
      setClipboardPayload({ composition: current, blockIds: selectedIds });
      if (action === 'cut') {
        const nextComposition = deleteBlocks(current, selectedIds);
        commitComposition(nextComposition, 'Cut blocks');
        updateSelection(clearSelection('tree'));
      }
      return;
    }
    if (action === 'paste' && clipboardPayload) {
      const insertionLocation = getInsertionLocation(current, targetBlockId);
      if (!insertionLocation) return;
      const nextComposition = pasteBlocks(current, insertionLocation.parentId, clipboardPayload.composition, clipboardPayload.blockIds, createBlockId, insertionLocation.slotId);
      const addedIds = Object.keys(nextComposition.blocks).filter((blockId) => !current.blocks[blockId]);
      commitComposition(nextComposition, 'Paste blocks');
      const rootCopies = addedIds.filter((blockId) => !addedIds.includes(nextComposition.blocks[blockId]?.parentId ?? ''));
      if (rootCopies.length > 0) updateSelection({ selectedBlockIds: rootCopies, anchorBlockId: rootCopies[0] ?? null, source: 'tree' });
      return;
    }
    if (action === 'duplicate') {
      const nextComposition = duplicateBlocks(current, selectedIds, createBlockId);
      const addedIds = Object.keys(nextComposition.blocks).filter((blockId) => !current.blocks[blockId]);
      commitComposition(nextComposition, 'Duplicate blocks');
      const duplicateRoots = addedIds.filter((blockId) => !addedIds.includes(nextComposition.blocks[blockId]?.parentId ?? ''));
      if (duplicateRoots.length > 0) updateSelection({ selectedBlockIds: duplicateRoots, anchorBlockId: duplicateRoots[0] ?? null, source: 'tree' });
      return;
    }
    if (action === 'group') {
      const groupId = createBlockId();
      const nextComposition = groupBlocks(current, selectedIds, groupId);
      commitComposition(nextComposition, 'Group blocks');
      if (nextComposition !== current) updateSelection({ selectedBlockIds: [groupId], anchorBlockId: groupId, source: 'tree' });
      return;
    }
    if (action === 'ungroup') {
      const selectedContainer = selectedIds.find((blockId) => current.blocks[blockId]?.kind === 'container');
      if (!selectedContainer) return;
      const formerChildren = current.blocks[selectedContainer]?.kind === 'container' ? current.blocks[selectedContainer].childBlockIds : [];
      const nextComposition = ungroupBlock(current, selectedContainer);
      commitComposition(nextComposition, 'Ungroup blocks');
      if (nextComposition !== current) updateSelection({ selectedBlockIds: formerChildren, anchorBlockId: formerChildren[0] ?? null, source: 'tree' });
      return;
    }
    if (action === 'delete') {
      const nextComposition = deleteBlocks(current, selectedIds);
      commitComposition(nextComposition, 'Delete blocks');
      if (nextComposition !== current) updateSelection(clearSelection('tree'));
      return;
    }
    if (action === 'move-before' || action === 'move-after' || action === 'move-into') {
      if (!targetBlockId) return;
      const movingSelectionTarget = selectedIds.length === 1 && selectedIds[0] === targetBlockId;
      const siblingTargetId = movingSelectionTarget
        ? getAdjacentSiblingId(current, targetBlockId, action === 'move-before' ? 'previous' : 'next')
        : null;
      const destinationTargetId = siblingTargetId ?? targetBlockId;
      const placement = action === 'move-into' ? 'inside' : action === 'move-before' ? 'before' : 'after';
      const nextComposition = moveBlocks(current, { sourceBlockIds: selectedIds, targetBlockId: destinationTargetId, placement });
      commitComposition(nextComposition, 'Move blocks');
    }
  }, [clipboardPayload, commitComposition, createBlockId, handleAddBlock, menuState, updateSelection]);

  const contextMenuRequest = useMemo(() => menuState
    ? createContextMenuRequest(currentComposition, menuState.selection, menuState.targetBlockId, clipboardPayload !== null)
    : null, [clipboardPayload, currentComposition, menuState]);

  const handleExport = useCallback(() => {
    const exportDocument: CompositionDocument = { ...compositionDocumentRef.current, schemaVersion: 1 };
    const fileBlob = new Blob([JSON.stringify(exportDocument, null, 2)], { type: 'application/json' });
    const downloadUrl = URL.createObjectURL(fileBlob);
    const downloadAnchor = window.document.createElement('a');
    downloadAnchor.href = downloadUrl;
    downloadAnchor.download = `${exportDocument.id}.yamang-composition.json`;
    downloadAnchor.click();
    URL.revokeObjectURL(downloadUrl);
  }, []);

  const saveMessage = saveStatus === 'dirty'
    ? 'Unsaved changes'
    : saveStatus === 'saving' ? 'Saving to in-memory mock' : saveStatus === 'error' ? 'Save failed' : 'Saved to in-memory mock';

  return (
    <div
      className={styles.playground}
      data-testid="playground"
      data-mode={mode}
      data-composition-id={currentComposition.id}
      data-block-count={Object.keys(currentComposition.blocks).length}
    >
      <header className={styles.playgroundHeader}>
        <div>
          <p className={styles.eyebrow}>Workbench · Composition</p>
          <h1>Playground</h1>
        </div>
        <div className={styles.modeControls} role="group" aria-label="Playground mode">
          <button type="button" aria-pressed={mode === 'edit'} className={mode === 'edit' ? styles.activeButton : ''} onClick={() => handleModeChange('edit')} data-testid="mode-edit">Edit</button>
          <button type="button" aria-pressed={mode === 'preview'} className={mode === 'preview' ? styles.activeButton : ''} onClick={() => handleModeChange('preview')} data-testid="mode-preview">Preview</button>
        </div>
      </header>

      <div className={styles.workspace}>
        <aside className={`${styles.explorerPanel} ${mode === 'preview' ? styles.explorerCollapsed : ''}`} aria-label="Explorer">
          <div className={styles.panelHeading}>
            <div><p className={styles.panelEyebrow}>Explorer</p><h2>Structure</h2></div>
            {mode === 'edit' && <button type="button" className={styles.compactButton} onClick={() => openContextMenu(selection.selectedBlockIds.at(-1) ?? null, selection.source, 28, 96, document.activeElement instanceof HTMLElement ? document.activeElement : document.body)}>Actions</button>}
          </div>
          {mode === 'edit' && (
            <>
              <div className={styles.addBlockButtons} aria-label="Add blocks">
                <button type="button" onClick={() => handleAddBlock('container')} data-testid="add-container">+ Container</button>
                <button type="button" onClick={() => handleAddBlock('ui-pattern')} data-testid="add-pattern">+ UI Pattern</button>
                <button type="button" onClick={() => handleAddBlock('content')} data-testid="add-content">+ Content</button>
              </div>
              <PlaygroundTree
                composition={currentComposition}
                selection={selection}
                focusedBlockId={focusedBlockId}
                onFocusBlock={setFocusedBlockId}
                onSelect={(blockId, isRangeSelection, isToggleSelection) => handleSelect(blockId, 'tree', isRangeSelection, isToggleSelection)}
                onRequestContextMenu={openContextMenu}
              />
            </>
          )}
        </aside>

        <main className={styles.mainPanel} aria-label="Playground canvas">
          <div className={styles.comparisonToolbar}>
            <span className={styles.panelEyebrow}>Comparison conditions</span>
            <div className={styles.comparisonModeButtons} role="group" aria-label="A/B comparison layout">
              <button type="button" aria-pressed={comparison.mode === 'split'} className={comparison.mode === 'split' ? styles.activeButton : ''} onClick={() => handleComparisonModeChange('split')} data-testid="comparison-split">Split</button>
              <button type="button" aria-pressed={comparison.mode === 'switch'} className={comparison.mode === 'switch' ? styles.activeButton : ''} onClick={() => handleComparisonModeChange('switch')} data-testid="comparison-switch">Switch</button>
            </div>
          </div>
          <ComparisonControls
            comparison={comparison}
            activeSide={comparison.activeSide}
            onChange={handleConditionChange}
            onActivateSide={handleActivateSide}
          />
          {mode === 'edit' ? (
            <PlaygroundCanvas
              composition={currentComposition}
              selectedBlockIds={selection.selectedBlockIds}
              onSelect={(blockId, isRangeSelection) => handleSelect(blockId, 'canvas', isRangeSelection, false)}
              onClearSelection={handleClearSelection}
              onRequestContextMenu={openContextMenu}
              onMoveBlocks={handleCanvasMove}
            />
          ) : (
            <section className={styles.previewArea} aria-label="Actual composition preview" data-testid="preview-area">
              {comparison.mode === 'split' ? (
                <div className={styles.previewSplit}>
                  {(['A', 'B'] as const).map((side) => (
                    <div key={side} className={`${styles.previewPane} ${comparison.activeSide === side ? styles.previewPaneActive : ''}`} onClick={() => handleActivateSide(side)}>
                      <div className={styles.previewPaneHeading}><strong>Side {side}</strong><span>{comparison.conditions[side].logicalViewportWidth}px logical viewport</span></div>
                      <PreviewFrame key={`${side}-${previewEpoch}`} composition={currentComposition} comparison={comparison} side={side} previewEpoch={previewEpoch} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className={styles.previewSingle}>
                  <div className={styles.previewSideTabs} role="tablist" aria-label="Preview side">
                    {(['A', 'B'] as const).map((side) => (
                      <button key={side} type="button" role="tab" aria-selected={comparison.activeSide === side} onClick={() => handleActivateSide(side)} data-testid={`preview-side-${side}`}>Side {side}</button>
                    ))}
                  </div>
                  <div className={styles.previewPaneHeading}><strong>Side {comparison.activeSide}</strong><span>{comparison.conditions[comparison.activeSide].logicalViewportWidth}px logical viewport</span></div>
                  <PreviewFrame key={`${comparison.activeSide}-${previewEpoch}`} composition={currentComposition} comparison={comparison} side={comparison.activeSide} previewEpoch={previewEpoch} />
                </div>
              )}
            </section>
          )}
        </main>

        <aside className={`${styles.controlsAside} ${mode === 'preview' ? styles.controlsCollapsed : ''}`} aria-label="Controls">
          {mode === 'edit' && <PlaygroundControls composition={currentComposition} selectedBlockIds={selection.selectedBlockIds} onCommit={commitComposition} />}
        </aside>
      </div>

      <footer className={styles.editorToolbar}>
        <div className={styles.toolbarGroup}>
          <button type="button" onClick={handleUndo} disabled={!canUndo} aria-label="Undo" data-testid="undo">Undo</button>
          <button type="button" onClick={handleRedo} disabled={!canRedo} aria-label="Redo" data-testid="redo">Redo</button>
          <button
            type="button"
            onClick={(event) => {
              const bounds = event.currentTarget.getBoundingClientRect();
              openContextMenu(selection.selectedBlockIds.at(-1) ?? null, selection.source, bounds.left, bounds.bottom, event.currentTarget);
            }}
            data-testid="selected-actions"
          >
            Block actions
          </button>
        </div>
        <div className={styles.toolbarGroup}>
          <span className={styles.saveStatus} role="status" data-testid="save-status">{saveMessage}</span>
          <button type="button" onClick={handleExport} data-testid="export-composition">Export JSON</button>
        </div>
      </footer>

      <MenuTrigger isOpen={menuState !== null} onOpenChange={handleMenuOpenChange}>
        <AriaButton
          className={styles.menuAnchor}
          style={{ left: menuState?.pointerX ?? 0, top: menuState?.pointerY ?? 0 }}
          aria-label="Block action menu anchor"
        />
        <Popover className={styles.contextMenuPopover} placement="bottom start" shouldFlip>
          <Menu
            aria-label="Block actions"
            onAction={(actionId) => {
              if (typeof actionId === 'string' && isPlaygroundActionKind(actionId)) handleMenuAction(actionId);
            }}
          >
            {(contextMenuRequest?.availableActions ?? getActionAvailability(currentComposition, selection, null, clipboardPayload !== null)).map((availability) => {
              const isMovingSelectedBlock = availability.action === 'move-before' || availability.action === 'move-after';
              const actionLabel = isMovingSelectedBlock && menuState?.selection.selectedBlockIds.length === 1 &&
                menuState.selection.selectedBlockIds[0] === menuState.targetBlockId
                ? availability.action === 'move-before' ? 'Move up' : 'Move down'
                : ACTION_LABELS[availability.action];
              return (
                <MenuItem
                  key={availability.action}
                  id={availability.action}
                  data-playground-action={availability.action}
                  textValue={actionLabel}
                  isDisabled={!availability.isEnabled}
                  aria-label={availability.disabledReason ? `${actionLabel}. ${availability.disabledReason}` : actionLabel}
                >
                  {actionLabel}{!availability.isEnabled ? ` — ${availability.disabledReason}` : ''}
                </MenuItem>
              );
            })}
          </Menu>
        </Popover>
      </MenuTrigger>
    </div>
  );
}

export default Playground;
