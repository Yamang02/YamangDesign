export const LEGACY_PAGE_NAMES = [
  'main',
  'landing',
  'dashboard',
  'card-grid',
  'design-settings',
  'palette',
  'style',
  'font',
  'tokens',
  'atoms',
  'molecules',
  'organisms',
  'service',
  'shell',
  'admin-shell',
  'layout-landing',
  'layout-dashboard',
  'layout-article',
  'playground',
  'spacing',
  'grid',
  'motion',
  'responsive',
  'craft',
  'monet-water-lilies',
  'matisse-dance-ii',
  'mondri-composition',
  'golconda',
  'starry-night',
  'specimens',
  'verification',
] as const;

export type LegacyPageName = (typeof LEGACY_PAGE_NAMES)[number];

export type WorkbenchArea = 'home' | 'library' | 'workbench' | 'research';
export type RouteOwner = 'p14' | 'p15' | 'p18' | 'p19' | 'p20' | 'p21' | 'p23' | 'p24';

export interface RouteNavigationRequest {
  readonly level: 0 | 1 | 2;
  readonly parentRouteId?: string;
  readonly showInNavigation: boolean;
}

export interface RouteRegistrationRequest {
  readonly routeId: string;
  readonly owner: RouteOwner;
  readonly path: string;
  readonly area: WorkbenchArea;
  readonly title: string;
  readonly navigation?: RouteNavigationRequest;
  readonly aliases?: readonly string[];
  readonly legacyPageNames?: readonly LegacyPageName[];
  readonly target: 'page' | 'redirect' | 'not-found';
  readonly redirectTo?: string;
}

export interface RouteContractDefinition extends RouteRegistrationRequest {
  readonly status: 'canonical' | 'alias' | 'not-found';
}

export const PANEL_IDS = ['explorer', 'main', 'controls', 'inspector'] as const;
export type PanelId = (typeof PANEL_IDS)[number];
export type PanelDock = 'left' | 'center' | 'right' | 'overlay';
export type PanelPresentation = 'docked' | 'drawer' | 'sheet' | 'hidden';
export type WorkspaceTier = 'wide' | 'medium' | 'narrow';

export interface PanelState {
  readonly id: PanelId;
  readonly dock: PanelDock;
  readonly presentation: PanelPresentation;
  readonly width: number | 'flex';
  readonly minWidth: number;
  readonly isCollapsed: boolean;
}

export interface PanelLayoutState {
  readonly workspaceAvailableWidth: number;
  readonly tier: WorkspaceTier;
  readonly mainMinWidth: number;
  readonly isFocusMode: boolean;
  readonly activeRightPanel: 'controls' | 'inspector' | null;
  readonly panels: Readonly<Record<PanelId, PanelState>>;
}

export type ControlCommitPolicy = 'immediate' | 'on-enter-or-blur' | 'on-interaction-end';
export type ControlScalar = string | number | boolean;

export interface ControlValidation {
  readonly required?: boolean;
  readonly minLength?: number;
  readonly maxLength?: number;
  readonly pattern?: string;
}

export interface ControlDefinitionBase<TKind extends string, TValue extends ControlScalar> {
  readonly id: string;
  readonly kind: TKind;
  readonly label: string;
  readonly description?: string;
  readonly value: TValue;
  readonly commitPolicy: ControlCommitPolicy;
  readonly validation?: ControlValidation;
}

export interface TextControlDefinition extends ControlDefinitionBase<'text', string> {
  readonly multiline?: boolean;
}

export interface NumberControlDefinition extends ControlDefinitionBase<'number', number> {
  readonly unit?: string;
  readonly range?: {
    readonly min: number;
    readonly max: number;
    readonly step: number;
    readonly precision?: number;
  };
  readonly showSlider: boolean;
}

export interface ColorControlDefinition extends ControlDefinitionBase<'color', string> {
  readonly formats: readonly ('hex' | 'rgb' | 'hsl')[];
  readonly showPicker: boolean;
}

export interface SelectControlDefinition extends ControlDefinitionBase<'select', string> {
  readonly options: readonly {
    readonly value: string;
    readonly label: string;
    readonly description?: string;
  }[];
}

export interface ToggleControlDefinition extends ControlDefinitionBase<'toggle', boolean> {
  readonly onLabel?: string;
  readonly offLabel?: string;
}

export interface TokenReferenceControlDefinition extends ControlDefinitionBase<'token-reference', string> {
  readonly allowedTokenNames?: readonly string[];
}

export type ControlDefinition =
  | TextControlDefinition
  | NumberControlDefinition
  | ColorControlDefinition
  | SelectControlDefinition
  | ToggleControlDefinition
  | TokenReferenceControlDefinition;

export interface ControlValueChange<TValue extends ControlScalar = ControlScalar> {
  readonly controlId: string;
  readonly value: TValue;
  readonly phase: 'input' | 'commit' | 'cancel';
  readonly mergeKey?: string;
}

export type PreviewSide = 'A' | 'B';
export type ComparisonMode = 'split' | 'switch';

export interface ScopeTarget {
  readonly previewId: string;
  readonly targetId: string;
  readonly scopeId?: string;
  readonly side?: PreviewSide;
}

export interface ThemeScopeReference {
  readonly scopeId: string;
  readonly themeDocumentId: string;
  readonly modeId: string;
  readonly selector: string;
}

export interface ScopeTokenValue {
  readonly tokenName: string;
  readonly expectedValue?: string;
  readonly actualValue?: string;
  readonly nearestScopeId?: string;
  readonly isMatch?: boolean;
}

export interface ScopeInspectionSnapshot {
  readonly target: ScopeTarget;
  readonly scopeChain: readonly ThemeScopeReference[];
  readonly tokens: readonly ScopeTokenValue[];
}

export interface PreviewCondition {
  readonly themeDocumentId: string | null;
  readonly modeId: string;
  readonly density: string;
  readonly logicalViewportWidth: number;
  readonly localOverrides: Readonly<Record<string, string>>;
}

export interface ComparisonConditions {
  readonly A: PreviewCondition;
  readonly B: PreviewCondition;
}

export interface ComparisonState {
  readonly mode: ComparisonMode;
  readonly activeSide: PreviewSide;
  readonly conditions: ComparisonConditions;
}

export type PersistedDocumentKind = 'theme' | 'composition';

export interface WorkbenchDocumentBase {
  readonly id: string;
  readonly kind: PersistedDocumentKind;
  readonly schemaVersion: number;
  readonly contractVersion?: string;
  readonly title: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export type ThemeStudioSectionId =
  | 'preset'
  | 'color'
  | 'typography'
  | 'space-and-size'
  | 'shape'
  | 'surface'
  | 'motion'
  | 'overrides';

export const THEME_STUDIO_SECTION_IDS: readonly ThemeStudioSectionId[] = [
  'preset',
  'color',
  'typography',
  'space-and-size',
  'shape',
  'surface',
  'motion',
  'overrides',
];

export type ThemeApplyScope =
  | { readonly kind: 'preview'; readonly previewId: string }
  | { readonly kind: 'comparison-side'; readonly side: PreviewSide }
  | { readonly kind: 'all-previews' };

export interface ThemeStudioDraft {
  readonly documentId: string;
  readonly basePresetId: string | null;
  readonly values: Readonly<Record<string, ControlScalar>>;
  readonly activeSection: ThemeStudioSectionId;
  readonly applyScope: ThemeApplyScope;
  readonly isDirty: boolean;
  readonly updatedAt: string;
}

export interface ThemeDocument extends WorkbenchDocumentBase {
  readonly kind: 'theme';
  readonly draft: ThemeStudioDraft;
}

export type ContainerLayoutKind = 'stack' | 'row' | 'grid';
export type ContainerAlignment = 'start' | 'center' | 'end' | 'stretch';

export interface ContainerLayout {
  readonly kind: ContainerLayoutKind;
  readonly gap?: number;
  readonly padding?: number;
  readonly alignItems?: ContainerAlignment;
  readonly justifyContent?: ContainerAlignment;
  readonly wrap?: boolean;
  readonly width?: number | 'auto' | 'full';
  readonly gridColumns?: number;
}

export interface PlaygroundBlockBase {
  readonly id: string;
  readonly parentId: string | null;
  readonly label: string;
}

export interface ContainerBlock extends PlaygroundBlockBase {
  readonly kind: 'container';
  readonly childBlockIds: readonly string[];
  readonly layout: ContainerLayout;
}

export interface PatternChildSlot {
  readonly slotId: string;
  readonly label: string;
  readonly allowedAssetIds?: readonly string[];
  readonly childBlockIds: readonly string[];
}

export interface UiPatternBlock extends PlaygroundBlockBase {
  readonly kind: 'ui-pattern';
  readonly assetId: string;
  readonly variants: Readonly<Record<string, string>>;
  readonly slots: readonly PatternChildSlot[];
}

export type ContentValue =
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'heading'; readonly text: string; readonly level: 1 | 2 | 3 }
  | { readonly kind: 'image'; readonly src: string; readonly alt: string };

export interface ContentBlock extends PlaygroundBlockBase {
  readonly kind: 'content';
  readonly content: ContentValue;
}

export type PlaygroundBlock = ContainerBlock | UiPatternBlock | ContentBlock;

export interface PlaygroundComposition {
  readonly id: string;
  readonly rootBlockId: string;
  readonly blocks: Readonly<Record<string, PlaygroundBlock>>;
}

export interface CompositionDocument extends WorkbenchDocumentBase {
  readonly kind: 'composition';
  readonly composition: PlaygroundComposition;
  readonly comparison: ComparisonState;
}

export type WorkbenchDocument = ThemeDocument | CompositionDocument;

export interface DocumentSummary {
  readonly id: string;
  readonly kind: PersistedDocumentKind;
  readonly title: string;
  readonly updatedAt: string;
}

export interface StorageAdapter {
  read(documentId: string): Promise<WorkbenchDocument | null>;
  write(document: WorkbenchDocument): Promise<void>;
  delete(documentId: string): Promise<void>;
  list(kind?: PersistedDocumentKind): Promise<readonly DocumentSummary[]>;
}

export interface DocumentMigration {
  readonly kind: PersistedDocumentKind;
  readonly fromSchemaVersion: number;
  readonly toSchemaVersion: number;
  migrate(document: WorkbenchDocument): WorkbenchDocument;
}

export interface ExportArtifact {
  readonly fileName: string;
  readonly mediaType: 'application/json';
  readonly contents: string;
}

export interface DocumentCodec {
  encode(document: WorkbenchDocument): ExportArtifact;
  decode(contents: string): WorkbenchDocument;
}

export interface HistoryCommand {
  readonly id: string;
  readonly documentId: string;
  readonly entityId: string;
  readonly path: string;
  readonly before: unknown;
  readonly after: unknown;
  readonly mergeKey?: string;
}

export interface HistoryTransaction {
  readonly id: string;
  readonly documentId: string;
  readonly label: string;
  readonly committedAt: number;
  readonly mergeKey?: string;
  readonly operations: readonly HistoryCommand[];
}

export interface HistorySnapshot {
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  readonly undoCount: number;
  readonly redoCount: number;
}

export interface HistoryAdapter {
  commit(transaction: HistoryTransaction): void;
  undo(documentId: string): HistoryTransaction | null;
  redo(documentId: string): HistoryTransaction | null;
  snapshot(documentId: string): HistorySnapshot;
  clear(documentId: string): void;
}

export type SelectionSource = 'canvas' | 'tree';

export interface SelectionState {
  readonly selectedBlockIds: readonly string[];
  readonly anchorBlockId: string | null;
  readonly source: SelectionSource;
}

export type PlaygroundActionKind =
  | 'add-container'
  | 'add-ui-pattern'
  | 'add-content'
  | 'duplicate'
  | 'cut'
  | 'copy'
  | 'paste'
  | 'group'
  | 'ungroup'
  | 'delete'
  | 'move-before'
  | 'move-after'
  | 'move-into';

export interface PlaygroundActionAvailability {
  readonly action: PlaygroundActionKind;
  readonly isEnabled: boolean;
  readonly disabledReason?: string;
}

export interface PlaygroundContextMenuRequest {
  readonly targetBlockId: string | null;
  readonly selection: SelectionState;
  readonly availableActions: readonly PlaygroundActionAvailability[];
}

export type DropPlacement = 'before' | 'after' | 'inside';

export interface PlaygroundDropRequest {
  readonly sourceBlockIds: readonly string[];
  readonly targetBlockId: string;
  readonly placement: DropPlacement;
  readonly slotId?: string;
}

export type PlaygroundMode = 'edit' | 'preview';

export interface PlaygroundEditorState {
  readonly mode: PlaygroundMode;
  readonly selection: SelectionState;
  readonly comparison: ComparisonState;
  readonly compositionId: string;
}
