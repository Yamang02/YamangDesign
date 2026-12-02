import type {
  PanelLayoutState,
  PanelPresentation,
  PanelState,
  WorkspaceTier,
} from '@app/workbench-contract/contracts.type';

export const DEFAULT_WIDTHS = { explorer: 240, controls: 320, inspector: 304 } as const;
export const MIN_WIDTHS = { explorer: 208, controls: 288, inspector: 272 } as const;
export const MAX_PANEL_WIDTH = 480;
export const WIDE_TIER_MIN_WIDTH = 1280;
export const MEDIUM_TIER_MIN_WIDTH = 900;
export const MAIN_MIN_WIDTH = 640;
export const NARROW_MAIN_MIN_WIDTH = 320;
export const RESIZE_STEP = 16;

export function getWorkspaceTier(availableWidth: number): WorkspaceTier {
  if (availableWidth >= WIDE_TIER_MIN_WIDTH) return 'wide';
  if (availableWidth >= MEDIUM_TIER_MIN_WIDTH) return 'medium';
  return 'narrow';
}

export function resolvePanelLayout(
  state: PanelLayoutState,
  availableWidth: number,
): PanelLayoutState {
  const tier = getWorkspaceTier(availableWidth);
  const mainMinWidth = tier === 'narrow' ? NARROW_MAIN_MIN_WIDTH : MAIN_MIN_WIDTH;
  const explorer = state.panels.explorer;
  const controls = state.panels.controls;
  const inspector = state.panels.inspector;
  const activeRightPanel = state.activeRightPanel;
  const rightPanel = activeRightPanel === 'controls' ? controls : activeRightPanel === 'inspector' ? inspector : null;
  const rightPanelWidth = rightPanel ? widthOf(rightPanel) : 0;
  const explorerWidth = widthOf(explorer);
  const rightPanelFits = rightPanel !== null && availableWidth - rightPanelWidth >= mainMinWidth;
  const explorerFits = availableWidth - explorerWidth - (rightPanelFits ? rightPanelWidth : 0) >= mainMinWidth;

  return {
    ...state,
    workspaceAvailableWidth: availableWidth,
    tier,
    mainMinWidth,
    activeRightPanel,
    panels: {
      explorer: {
        ...explorer,
        presentation: getPanelPresentation(tier, explorer.isCollapsed, explorerFits, state.isFocusMode),
      },
      main: { ...state.panels.main, minWidth: mainMinWidth, presentation: 'docked' },
      controls: {
        ...controls,
        presentation: getRightPresentation(tier, activeRightPanel === 'controls', rightPanelFits, state.isFocusMode),
      },
      inspector: {
        ...inspector,
        presentation: getRightPresentation(tier, activeRightPanel === 'inspector', rightPanelFits, state.isFocusMode),
      },
    },
  };
}

function getPanelPresentation(
  tier: WorkspaceTier,
  isCollapsed: boolean,
  fits: boolean,
  isFocusMode: boolean,
): PanelPresentation {
  if (isFocusMode || isCollapsed) return 'hidden';
  if (tier === 'wide' && fits) return 'docked';
  return tier === 'narrow' ? 'sheet' : 'drawer';
}

function getRightPresentation(
  tier: WorkspaceTier,
  isActive: boolean,
  fits: boolean,
  isFocusMode: boolean,
): PanelPresentation {
  if (isFocusMode || !isActive) return 'hidden';
  if (tier !== 'narrow' && fits) return 'docked';
  return tier === 'wide' ? 'drawer' : 'sheet';
}

function widthOf(panel: PanelState): number {
  return typeof panel.width === 'number' ? panel.width : panel.minWidth;
}
