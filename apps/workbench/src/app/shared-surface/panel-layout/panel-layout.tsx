import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { Dialog, Modal, ModalOverlay } from 'react-aria-components';
import type {
  PanelId,
  PanelLayoutState,
  PanelState,
} from '@app/workbench-contract/contracts.type';
import {
  DEFAULT_WIDTHS,
  getWorkspaceTier,
  MAIN_MIN_WIDTH,
  MAX_PANEL_WIDTH,
  MIN_WIDTHS,
  RESIZE_STEP,
  resolvePanelLayout,
} from './panel-layout-model';
import styles from './panel-layout.module.css';

export interface PanelLayoutProps {
  readonly surfaceId: string;
  readonly main: ReactNode;
  readonly explorer?: ReactNode;
  readonly controls?: ReactNode;
  readonly inspector?: ReactNode;
  readonly initialState?: PanelLayoutState;
  readonly onLayoutChange?: (layout: PanelLayoutState) => void;
}

interface PanelPreferences {
  readonly explorer: { readonly width: number; readonly isCollapsed: boolean };
  readonly controls: { readonly width: number; readonly isCollapsed: boolean };
  readonly inspector: { readonly width: number; readonly isCollapsed: boolean };
  readonly activeRightPanel: 'controls' | 'inspector' | null;
}

export function PanelLayout({
  surfaceId,
  main,
  explorer,
  controls,
  inspector,
  initialState,
  onLayoutChange,
}: PanelLayoutProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const initialTier = getWorkspaceTier(window.innerWidth);
  const observedTierRef = useRef(initialTier);
  const [availableWidth, setAvailableWidth] = useState(0);
  const [state, setState] = useState<PanelLayoutState>(() =>
    restorePanelPreferences(surfaceId, initialTier, initialState ?? createInitialLayoutState(initialTier)),
  );
  const explorerContent = explorer ?? null;
  const controlsContent = controls ?? null;
  const inspectorContent = inspector ?? null;
  const layoutState = useMemo(() => {
    let activeRightPanel = state.activeRightPanel;
    if (activeRightPanel === 'controls' && !controlsContent) activeRightPanel = inspectorContent ? 'inspector' : null;
    if (activeRightPanel === 'inspector' && !inspectorContent) activeRightPanel = controlsContent ? 'controls' : null;
    return {
      ...state,
      activeRightPanel,
      panels: {
        ...state.panels,
        explorer: { ...state.panels.explorer, isCollapsed: !explorerContent || state.panels.explorer.isCollapsed },
        controls: { ...state.panels.controls, isCollapsed: !controlsContent || activeRightPanel !== 'controls' },
        inspector: { ...state.panels.inspector, isCollapsed: !inspectorContent || activeRightPanel !== 'inspector' },
      },
    };
  }, [controlsContent, explorerContent, inspectorContent, state]);
  const resolved = useMemo(() => resolvePanelLayout(layoutState, availableWidth), [availableWidth, layoutState]);
  const rightContent = resolved.activeRightPanel === 'controls' ? controlsContent : inspectorContent;
  const rightId = resolved.activeRightPanel;

  const updateState = useCallback((update: (current: PanelLayoutState) => PanelLayoutState) => {
    setState((current) => update(current));
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const nextTier = getWorkspaceTier(entry.contentRect.width);
      if (observedTierRef.current !== nextTier) {
        observedTierRef.current = nextTier;
        setState((current) => ({
          ...restorePanelPreferences(surfaceId, nextTier, createInitialLayoutState(nextTier)),
          isFocusMode: current.isFocusMode,
        }));
      }
      setAvailableWidth(entry.contentRect.width);
    });
    observer.observe(host);
    return () => observer.disconnect();
  }, [surfaceId]);

  useEffect(() => {
    if (availableWidth === 0) return;
    const nextLayout = resolvePanelLayout(state, availableWidth);
    onLayoutChange?.(nextLayout);
  }, [availableWidth, onLayoutChange, state]);

  useEffect(() => {
    if (availableWidth === 0) return;
    persistPanelPreferences(surfaceId, resolved.tier, state);
  }, [availableWidth, resolved.tier, state, surfaceId]);

  useEffect(() => {
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'f') {
        event.preventDefault();
        updateState((current) => ({ ...current, isFocusMode: !current.isFocusMode }));
      } else if (event.key === 'Escape' && state.isFocusMode) {
        updateState((current) => ({ ...current, isFocusMode: false }));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.isFocusMode, updateState]);

  const setCollapsed = (panelId: 'explorer' | 'controls' | 'inspector', isCollapsed: boolean) => {
    updateState((current) => ({
      ...current,
      panels: { ...current.panels, [panelId]: { ...current.panels[panelId], isCollapsed } },
      activeRightPanel: panelId === 'explorer' ? current.activeRightPanel : isCollapsed ? null : panelId,
    }));
  };

  const activateRightPanel = (panelId: 'controls' | 'inspector') => {
    updateState((current) => {
      const nextPanel = current.activeRightPanel === panelId ? null : panelId;
      return {
        ...current,
        activeRightPanel: nextPanel,
        panels: {
          ...current.panels,
          controls: { ...current.panels.controls, isCollapsed: nextPanel !== 'controls' },
          inspector: { ...current.panels.inspector, isCollapsed: nextPanel !== 'inspector' },
        },
      };
    });
  };

  const resizePanel = (panelId: 'explorer' | 'controls' | 'inspector', width: number) => {
    const panel = resolved.panels[panelId];
    const maximumWidth = getMaximumPanelWidth(panelId, resolved.workspaceAvailableWidth, resolved);
    const nextWidth = clamp(width, panel.minWidth, Math.max(panel.minWidth, maximumWidth));
    updateState((current) => ({
      ...current,
      panels: { ...current.panels, [panelId]: { ...current.panels[panelId], width: nextWidth } },
    }));
  };

  const handleResizeKeyDown = (event: KeyboardEvent<HTMLDivElement>, panelId: 'explorer' | 'controls' | 'inspector') => {
    const currentWidth = widthOf(resolved.panels[panelId]);
    let nextWidth: number | null = null;
    const direction = panelId === 'explorer' ? 1 : -1;
    if (event.key === 'ArrowRight') nextWidth = currentWidth + RESIZE_STEP * direction;
    if (event.key === 'ArrowLeft') nextWidth = currentWidth - RESIZE_STEP * direction;
    if (event.key === 'Home') nextWidth = resolved.panels[panelId].minWidth;
    if (event.key === 'End') nextWidth = getMaximumPanelWidth(panelId, resolved.workspaceAvailableWidth, resolved);
    if (nextWidth === null) return;
    event.preventDefault();
    resizePanel(panelId, nextWidth);
  };

  const startResize = (event: PointerEvent<HTMLDivElement>, panelId: 'explorer' | 'controls' | 'inspector') => {
    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);
    const startX = event.clientX;
    const startWidth = widthOf(resolved.panels[panelId]);
    const direction = panelId === 'explorer' ? 1 : -1;
    const handlePointerMove = (moveEvent: globalThis.PointerEvent) => {
      resizePanel(panelId, startWidth + (moveEvent.clientX - startX) * direction);
    };
    const handlePointerEnd = () => {
      handle.removeEventListener('pointermove', handlePointerMove);
      handle.removeEventListener('pointerup', handlePointerEnd);
      handle.removeEventListener('pointercancel', handlePointerEnd);
    };
    handle.addEventListener('pointermove', handlePointerMove);
    handle.addEventListener('pointerup', handlePointerEnd, { once: true });
    handle.addEventListener('pointercancel', handlePointerEnd, { once: true });
  };

  const explorerPanel = explorerContent && !resolved.panels.explorer.isCollapsed && resolved.panels.explorer.presentation === 'docked'
    ? <PanelFrame panel={resolved.panels.explorer} panelId="explorer" label="Explorer" maxWidth={getMaximumPanelWidth('explorer', resolved.workspaceAvailableWidth, resolved)} onResizeKeyDown={handleResizeKeyDown} onPointerDown={startResize}>
      {explorerContent}
    </PanelFrame>
    : null;
  const dockedRightPanel = rightContent && rightId && !resolved.panels[rightId].isCollapsed && resolved.panels[rightId].presentation === 'docked'
    ? <PanelFrame panel={resolved.panels[rightId]} panelId={rightId} label={rightId === 'controls' ? 'Controls' : 'Inspector'} maxWidth={getMaximumPanelWidth(rightId, resolved.workspaceAvailableWidth, resolved)} onResizeKeyDown={handleResizeKeyDown} onPointerDown={startResize}>
      {rightContent}
    </PanelFrame>
    : null;
  const explorerSheetOpen = Boolean(explorerContent && !resolved.panels.explorer.isCollapsed && resolved.panels.explorer.presentation !== 'docked');
  const rightSheetOpen = Boolean(rightContent && rightId && !resolved.panels[rightId].isCollapsed && resolved.panels[rightId].presentation !== 'docked');

  return (
    <section
      ref={hostRef}
      className={styles.workspace}
      data-tier={resolved.tier}
      data-focus-mode={String(state.isFocusMode)}
      data-available-width={Math.round(resolved.workspaceAvailableWidth)}
      data-main-min-width={resolved.mainMinWidth}
      aria-label="Workbench workspace"
    >
      <nav className={styles.panelToolbar} aria-label="Workspace panels">
        {explorerContent && <button type="button" aria-controls="panel-explorer" aria-expanded={!resolved.panels.explorer.isCollapsed} onClick={() => setCollapsed('explorer', !resolved.panels.explorer.isCollapsed)}>Explorer</button>}
        {controlsContent && <button type="button" aria-controls="panel-controls" aria-pressed={resolved.activeRightPanel === 'controls'} onClick={() => activateRightPanel('controls')}>Controls</button>}
        {inspectorContent && <button type="button" aria-controls="panel-inspector" aria-pressed={resolved.activeRightPanel === 'inspector'} onClick={() => activateRightPanel('inspector')}>Inspector</button>}
        <button type="button" aria-pressed={state.isFocusMode} onClick={() => updateState((current) => ({ ...current, isFocusMode: !current.isFocusMode }))}>Focus mode</button>
      </nav>

      <div className={styles.panelRow}>
        {explorerPanel}
        <main className={styles.mainSurface} data-panel="main" data-min-width={resolved.mainMinWidth}>
          {main}
        </main>
        {dockedRightPanel}
      </div>

      <ModalOverlay
        isOpen={explorerSheetOpen}
        onOpenChange={(isOpen) => { if (!isOpen) setCollapsed('explorer', true); }}
        isDismissable
        className={styles.sheetOverlay}
      >
        <Modal className={styles.sheetModal} data-panel-presentation={resolved.panels.explorer.presentation}>
          <Dialog aria-label="Explorer panel" className={styles.sheetDialog}>
            <header className={styles.sheetHeader}><h2>Explorer</h2><button type="button" onClick={() => setCollapsed('explorer', true)}>Close</button></header>
            {explorerContent}
          </Dialog>
        </Modal>
      </ModalOverlay>

      <ModalOverlay
        isOpen={rightSheetOpen}
        onOpenChange={(isOpen) => { if (!isOpen && rightId) setCollapsed(rightId, true); }}
        isDismissable
        className={styles.sheetOverlay}
      >
        <Modal className={styles.sheetModal} data-panel-presentation={rightId ? resolved.panels[rightId].presentation : 'sheet'}>
          <Dialog aria-label={rightId === 'controls' ? 'Controls panel' : 'Inspector panel'} className={styles.sheetDialog}>
            <header className={styles.sheetHeader}><h2>{rightId === 'controls' ? 'Controls' : 'Inspector'}</h2><button type="button" onClick={() => { if (rightId) setCollapsed(rightId, true); }}>Close</button></header>
            {rightContent}
          </Dialog>
        </Modal>
      </ModalOverlay>
    </section>
  );
}

interface PanelFrameProps {
  readonly panel: PanelState;
  readonly panelId: 'explorer' | 'controls' | 'inspector';
  readonly label: string;
  readonly maxWidth: number;
  readonly children: ReactNode;
  readonly onResizeKeyDown: (event: KeyboardEvent<HTMLDivElement>, panelId: 'explorer' | 'controls' | 'inspector') => void;
  readonly onPointerDown: (event: PointerEvent<HTMLDivElement>, panelId: 'explorer' | 'controls' | 'inspector') => void;
}

function PanelFrame({ panel, panelId, label, maxWidth, children, onResizeKeyDown, onPointerDown }: PanelFrameProps) {
  return (
    <aside id={`panel-${panelId}`} className={styles.panel} data-panel={panelId} data-presentation={panel.presentation} style={{ width: widthOf(panel) }} aria-label={`${label} panel`}>
      <div className={styles.panelContent}>{children}</div>
      <div
        role="separator"
        aria-label={`Resize ${label} panel`}
        aria-controls={`panel-${panelId}`}
        aria-orientation="vertical"
        aria-valuenow={typeof panel.width === 'number' ? panel.width : undefined}
        aria-valuemin={panel.minWidth}
        aria-valuemax={maxWidth}
        tabIndex={0}
        className={panelId === 'explorer' ? styles.resizeHandleLeft : styles.resizeHandleRight}
        onKeyDown={(event) => onResizeKeyDown(event, panelId)}
        onPointerDown={(event) => onPointerDown(event, panelId)}
      />
    </aside>
  );
}

function createInitialLayoutState(tier: PanelLayoutState['tier']): PanelLayoutState {
  const isNarrow = tier === 'narrow';
  const hasExplorerCollapsed = tier !== 'wide';
  const panel = (id: PanelId, dock: PanelState['dock'], width: number | 'flex', minWidth: number, isCollapsed: boolean): PanelState => ({
    id,
    dock,
    presentation: isCollapsed ? 'hidden' : 'docked',
    width,
    minWidth,
    isCollapsed,
  });
  return {
    workspaceAvailableWidth: 0,
    tier: 'wide',
    mainMinWidth: MAIN_MIN_WIDTH,
    isFocusMode: false,
    activeRightPanel: isNarrow ? null : 'controls',
    panels: {
      explorer: panel('explorer', 'left', DEFAULT_WIDTHS.explorer, MIN_WIDTHS.explorer, hasExplorerCollapsed),
      main: panel('main', 'center', 'flex', MAIN_MIN_WIDTH, false),
      controls: panel('controls', 'right', DEFAULT_WIDTHS.controls, MIN_WIDTHS.controls, isNarrow),
      inspector: panel('inspector', 'right', DEFAULT_WIDTHS.inspector, MIN_WIDTHS.inspector, true),
    },
  };
}

function getMaximumPanelWidth(
  panelId: 'explorer' | 'controls' | 'inspector',
  availableWidth: number,
  layout: PanelLayoutState,
): number {
  const rightPanelWidth = layout.activeRightPanel && layout.activeRightPanel !== panelId
    ? widthOf(layout.panels[layout.activeRightPanel])
    : 0;
  const explorerWidth = panelId === 'explorer' || layout.panels.explorer.presentation !== 'docked'
    ? 0
    : widthOf(layout.panels.explorer);
  return Math.max(
    layout.panels[panelId].minWidth,
    Math.min(MAX_PANEL_WIDTH, availableWidth - layout.mainMinWidth - explorerWidth - rightPanelWidth),
  );
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(Math.max(value, minimum), maximum);
}

function restorePanelPreferences(
  surfaceId: string,
  tier: PanelLayoutState['tier'],
  fallback: PanelLayoutState,
): PanelLayoutState {
  try {
    const serialized = window.localStorage.getItem(getPreferenceKey(surfaceId, tier));
    if (!serialized) return fallback;
    const preferences = JSON.parse(serialized) as Partial<PanelPreferences>;
    const panels = { ...fallback.panels };
    for (const panelId of ['explorer', 'controls', 'inspector'] as const) {
      const preference = preferences[panelId];
      if (!preference) continue;
      const minWidth = MIN_WIDTHS[panelId];
      panels[panelId] = {
        ...panels[panelId],
        width: typeof preference.width === 'number' ? clamp(preference.width, minWidth, MAX_PANEL_WIDTH) : panels[panelId].width,
        isCollapsed: typeof preference.isCollapsed === 'boolean' ? preference.isCollapsed : panels[panelId].isCollapsed,
      };
    }
    return {
      ...fallback,
      activeRightPanel: preferences.activeRightPanel === 'inspector' || preferences.activeRightPanel === 'controls'
        ? preferences.activeRightPanel
        : fallback.activeRightPanel,
      panels,
    };
  } catch {
    return fallback;
  }
}

function persistPanelPreferences(surfaceId: string, tier: PanelLayoutState['tier'], state: PanelLayoutState): void {
  const preferences: PanelPreferences = {
    explorer: { width: widthOf(state.panels.explorer), isCollapsed: state.panels.explorer.isCollapsed },
    controls: { width: widthOf(state.panels.controls), isCollapsed: state.panels.controls.isCollapsed },
    inspector: { width: widthOf(state.panels.inspector), isCollapsed: state.panels.inspector.isCollapsed },
    activeRightPanel: state.activeRightPanel,
  };
  try {
    window.localStorage.setItem(getPreferenceKey(surfaceId, tier), JSON.stringify(preferences));
  } catch {
    return;
  }
}

function widthOf(panel: PanelState): number {
  return typeof panel.width === 'number' ? panel.width : panel.minWidth;
}

function getPreferenceKey(surfaceId: string, tier: PanelLayoutState['tier']): string {
  return `yamang-workbench:panel-layout:${encodeURIComponent(surfaceId)}:${tier}`;
}
