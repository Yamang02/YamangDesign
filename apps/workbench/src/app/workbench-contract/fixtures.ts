import type {
  ComparisonState,
  CompositionDocument,
  ControlDefinition,
  PanelLayoutState,
  PlaygroundActionAvailability,
  PlaygroundComposition,
  RouteRegistrationRequest,
  SelectionState,
  ScopeInspectionSnapshot,
  ThemeDocument,
  ThemeStudioDraft,
} from './contracts.type';

export const ROUTE_REGISTRATION_FIXTURES = [
  {
    routeId: 'workbench.theme-studio',
    owner: 'p19',
    path: '/workbench/theme-studio',
    area: 'workbench',
    title: 'Theme Studio',
    navigation: { level: 1, parentRouteId: 'workbench', showInNavigation: true },
    legacyPageNames: ['design-settings'],
    target: 'page',
  },
  {
    routeId: 'workbench.playground',
    owner: 'p20',
    path: '/workbench/playground',
    area: 'workbench',
    title: 'Playground',
    navigation: { level: 1, parentRouteId: 'workbench', showInNavigation: true },
    legacyPageNames: ['playground'],
    target: 'page',
  },
  {
    routeId: 'research.craft',
    owner: 'p24',
    path: '/research/craft',
    area: 'research',
    title: 'Craft',
    navigation: { level: 1, parentRouteId: 'research', showInNavigation: true },
    legacyPageNames: ['craft'],
    target: 'page',
  },
] as const satisfies readonly RouteRegistrationRequest[];

export const PANEL_LAYOUT_FIXTURE: PanelLayoutState = {
  workspaceAvailableWidth: 1440,
  tier: 'wide',
  mainMinWidth: 640,
  isFocusMode: false,
  activeRightPanel: 'controls',
  panels: {
    explorer: {
      id: 'explorer',
      dock: 'left',
      presentation: 'docked',
      width: 240,
      minWidth: 208,
      isCollapsed: false,
    },
    main: {
      id: 'main',
      dock: 'center',
      presentation: 'docked',
      width: 'flex',
      minWidth: 640,
      isCollapsed: false,
    },
    controls: {
      id: 'controls',
      dock: 'right',
      presentation: 'docked',
      width: 320,
      minWidth: 288,
      isCollapsed: false,
    },
    inspector: {
      id: 'inspector',
      dock: 'right',
      presentation: 'hidden',
      width: 304,
      minWidth: 272,
      isCollapsed: true,
    },
  },
};

export function createFixedPanelLayoutState(): PanelLayoutState {
  return PANEL_LAYOUT_FIXTURE;
}

export const CONTROL_FIXTURES = [
  {
    id: 'theme.display-name',
    kind: 'text',
    label: 'Theme name',
    value: 'Warm Studio',
    commitPolicy: 'on-enter-or-blur',
    validation: { required: true, maxLength: 80 },
  },
  {
    id: 'layout.gap',
    kind: 'number',
    label: 'Gap',
    value: 16,
    unit: 'px',
    range: { min: 0, max: 64, step: 1, precision: 0 },
    showSlider: true,
    commitPolicy: 'on-interaction-end',
  },
  {
    id: 'theme.action-color',
    kind: 'color',
    label: 'Primary action',
    value: '#4F46E5',
    formats: ['hex', 'rgb'],
    showPicker: true,
    commitPolicy: 'on-interaction-end',
  },
  {
    id: 'theme.mode',
    kind: 'select',
    label: 'Mode',
    value: 'light',
    options: [
      { value: 'light', label: 'Light' },
      { value: 'dark', label: 'Dark' },
    ],
    commitPolicy: 'immediate',
  },
  {
    id: 'preview.show-grid',
    kind: 'toggle',
    label: 'Show grid',
    value: false,
    onLabel: 'On',
    offLabel: 'Off',
    commitPolicy: 'immediate',
  },
  {
    id: 'button.background',
    kind: 'token-reference',
    label: 'Button background',
    value: '--ds-color-action-primary-default',
    allowedTokenNames: ['--ds-color-action-primary-default', '--ds-color-bg-surface'],
    commitPolicy: 'immediate',
  },
] as const satisfies readonly ControlDefinition[];

export const SCOPE_INSPECTION_FIXTURE: ScopeInspectionSnapshot = {
  target: {
    previewId: 'preview-a',
    targetId: 'button.primary',
    scopeId: 'theme-studio-preview',
    side: 'A',
  },
  scopeChain: [
    {
      scopeId: 'theme-studio-preview',
      themeDocumentId: 'theme-warm-studio',
      modeId: 'light',
      selector: '[data-ds-theme="warm-studio"][data-ds-mode="light"]',
    },
    {
      scopeId: 'theme-local-override',
      themeDocumentId: 'theme-warm-studio',
      modeId: 'light',
      selector: '.button-preview-override',
    },
  ],
  tokens: [
    {
      tokenName: '--ds-color-action-primary-default',
      expectedValue: '#4F46E5',
      actualValue: '#4338CA',
      nearestScopeId: 'theme-local-override',
      isMatch: false,
    },
  ],
};

export const PREVIEW_CONDITION_FIXTURE = {
  A: {
    themeDocumentId: 'theme-warm-studio',
    modeId: 'light',
    density: 'comfortable',
    logicalViewportWidth: 768,
    localOverrides: {},
  },
  B: {
    themeDocumentId: 'theme-forest',
    modeId: 'dark',
    density: 'compact',
    logicalViewportWidth: 1024,
    localOverrides: { '--ds-color-bg-surface': '#10231D' },
  },
} as const satisfies ComparisonState['conditions'];

export const COMPARISON_FIXTURE: ComparisonState = {
  mode: 'split',
  activeSide: 'A',
  conditions: PREVIEW_CONDITION_FIXTURE,
};

export const PLAYGROUND_COMPOSITION_FIXTURE: PlaygroundComposition = {
  id: 'composition-card-example',
  rootBlockId: 'root',
  blocks: {
    root: {
      id: 'root',
      kind: 'container',
      parentId: null,
      label: 'Root Container',
      childBlockIds: ['pattern-card'],
      layout: {
        kind: 'stack',
        gap: 16,
        padding: 24,
        alignItems: 'stretch',
        justifyContent: 'start',
        wrap: false,
        width: 'full',
      },
    },
    'pattern-card': {
      id: 'pattern-card',
      kind: 'ui-pattern',
      parentId: 'root',
      label: 'Card',
      assetId: 'card',
      variants: { appearance: 'elevated' },
      slots: [
        {
          slotId: 'content',
          label: 'Content',
          childBlockIds: ['content-title'],
        },
      ],
    },
    'content-title': {
      id: 'content-title',
      kind: 'content',
      parentId: 'pattern-card',
      label: 'Card title',
      content: { kind: 'heading', text: 'A reusable pattern', level: 2 },
    },
  },
};

export const PLAYGROUND_SELECTION_FIXTURE = {
  selectedBlockIds: ['pattern-card'],
  anchorBlockId: 'pattern-card',
  source: 'canvas',
} as const satisfies SelectionState;

export const PLAYGROUND_ACTION_AVAILABILITY_FIXTURE = [
  { action: 'duplicate', isEnabled: true },
  { action: 'group', isEnabled: false, disabledReason: '그룹화하려면 둘 이상의 형제 블록을 선택하세요.' },
  { action: 'delete', isEnabled: true },
  { action: 'move-into', isEnabled: false, disabledReason: '대상 slot이 자식 블록을 허용하지 않습니다.' },
] as const satisfies readonly PlaygroundActionAvailability[];

export const THEME_STUDIO_DRAFT_FIXTURE: ThemeStudioDraft = {
  documentId: 'theme-warm-studio',
  basePresetId: 'preset-warm',
  values: {
    '--ds-color-action-primary-default': '#4F46E5',
    '--ds-spacing-4': 16,
    '--ds-radius-md': 8,
  },
  activeSection: 'color',
  applyScope: { kind: 'comparison-side', side: 'A' },
  isDirty: true,
  updatedAt: '2026-12-02T00:00:00.000Z',
};

export const THEME_DOCUMENT_FIXTURE: ThemeDocument = {
  id: 'theme-warm-studio',
  kind: 'theme',
  schemaVersion: 1,
  contractVersion: 'workbench-surface-v1',
  title: 'Warm Studio',
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-02T00:00:00.000Z',
  draft: THEME_STUDIO_DRAFT_FIXTURE,
};

export const COMPOSITION_DOCUMENT_FIXTURE: CompositionDocument = {
  id: 'composition-card-example',
  kind: 'composition',
  schemaVersion: 1,
  contractVersion: 'workbench-surface-v1',
  title: 'Card example',
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-02T00:00:00.000Z',
  composition: PLAYGROUND_COMPOSITION_FIXTURE,
  comparison: COMPARISON_FIXTURE,
};
