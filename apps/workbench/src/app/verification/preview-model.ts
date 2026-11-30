import { PREVIEW_RESOLVER_FIXTURE, PREVIEW_TOKEN_NAMES } from './fixtures/preview-fixture';

export const LOGICAL_VIEWPORT_WIDTHS = [375, 768, 1024, 1440] as const;
export const PREVIEW_SIDE_IDS = ['A', 'B'] as const;

export type LogicalViewportWidth = (typeof LOGICAL_VIEWPORT_WIDTHS)[number];
export type PreviewSideId = (typeof PREVIEW_SIDE_IDS)[number];
export type ComparisonMode = 'split' | 'switch';
export type ResponsiveTier = 'base' | 'md' | 'lg';
export type TokenValues = Readonly<Record<string, string>>;

export interface PreviewCondition {
  readonly viewportWidth: LogicalViewportWidth;
  readonly isNestedThemeEnabled: boolean;
  readonly isLocalOverrideEnabled: boolean;
  readonly isFixtureMismatchEnabled: boolean;
}

export type SideConditions = Readonly<Record<PreviewSideId, PreviewCondition>>;

export interface ScopeDescriptor {
  readonly theme: string;
  readonly mode: string;
  readonly selector: string;
}

export interface ScopeChain {
  readonly chain: readonly ScopeDescriptor[];
  readonly nearest: ScopeDescriptor | null;
}

export interface TokenComparison {
  readonly variableName: string;
  readonly expectedValue: string;
  readonly actualValue: string;
  readonly isMatch: boolean;
}

export interface MediaQueryExpectations {
  readonly md: boolean;
  readonly lg: boolean;
}

export function createInitialSideConditions(): SideConditions {
  return {
    A: {
      viewportWidth: 768,
      isNestedThemeEnabled: false,
      isLocalOverrideEnabled: false,
      isFixtureMismatchEnabled: false,
    },
    B: {
      viewportWidth: 1024,
      isNestedThemeEnabled: true,
      isLocalOverrideEnabled: true,
      isFixtureMismatchEnabled: false,
    },
  };
}

export function updateSideConditions(
  current: SideConditions,
  side: PreviewSideId,
  changes: Partial<PreviewCondition>,
): SideConditions {
  return {
    ...current,
    [side]: { ...current[side], ...changes },
  };
}

export function getVisibleSides(
  mode: ComparisonMode,
  selectedSide: PreviewSideId,
): readonly PreviewSideId[] {
  return mode === 'split' ? PREVIEW_SIDE_IDS : [selectedSide];
}

export function getDefaultComparisonMode(shellViewportWidth: number): ComparisonMode {
  return shellViewportWidth < 768 ? 'switch' : 'split';
}

export function getResponsiveTier(logicalViewportWidth: number): ResponsiveTier {
  if (logicalViewportWidth >= 1024) return 'lg';
  if (logicalViewportWidth >= 768) return 'md';
  return 'base';
}

export function getExpectedMediaMatches(logicalViewportWidth: number): MediaQueryExpectations {
  return {
    md: logicalViewportWidth >= 768,
    lg: logicalViewportWidth >= 1024,
  };
}

export function getDisplayScale(logicalViewportWidth: number, availableWidth: number): number {
  if (availableWidth <= 0) return 1;
  return Math.min(1, availableWidth / logicalViewportWidth);
}

export function buildScopeChain(ancestors: readonly ScopeDescriptor[]): ScopeChain {
  const chain = ancestors.filter(({ theme, mode }) => theme.length > 0 && mode.length > 0);

  return {
    chain,
    nearest: chain.at(-1) ?? null,
  };
}

export function getExpectedTokenValues(condition: PreviewCondition): TokenValues {
  const themeValues = condition.isNestedThemeEnabled
    ? PREVIEW_RESOLVER_FIXTURE.nestedTheme
    : PREVIEW_RESOLVER_FIXTURE.baseTheme;

  return condition.isLocalOverrideEnabled
    ? { ...themeValues, ...PREVIEW_RESOLVER_FIXTURE.localOverride }
    : themeValues;
}

export function compareTokenValues(
  expected: TokenValues,
  actual: TokenValues,
): readonly TokenComparison[] {
  return PREVIEW_TOKEN_NAMES.map((variableName) => {
    const expectedValue = normalizeTokenValue(expected[variableName] ?? '');
    const actualValue = normalizeTokenValue(actual[variableName] ?? '');

    return {
      variableName,
      expectedValue,
      actualValue,
      isMatch: expectedValue === actualValue,
    };
  });
}

function normalizeTokenValue(tokenValue: string): string {
  return tokenValue.trim().replace(/\s+/g, ' ');
}
