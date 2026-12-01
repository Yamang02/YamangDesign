import type {
  AssetRegistryEntry,
  ColorScaleDefinition,
  DesignValue,
  PaletteDefinition,
  SliceTokenName,
  ThemePresetDefinition,
} from '../contract/index.js';
import { sliceTokenNames } from '../contract/index.js';
import { cssVariableToTokenPath } from './token-paths.js';
import { migratedFoundationSourceData } from './migrated-foundation-source-data.js';

type PaletteSourceId = keyof typeof migratedFoundationSourceData.palettes;
type StyleSourceId = keyof typeof migratedFoundationSourceData.styles;
type PaletteSource = (typeof migratedFoundationSourceData.palettes)[PaletteSourceId];
type StyleSource = (typeof migratedFoundationSourceData.styles)[StyleSourceId];

const paletteSourceIds = [
  'default',
  'spring-cream-soda-01',
  'oriental-chinese-restaurant-01',
  'bauhaus-classic',
  'art-deco-gold',
  'swiss-mono',
  'vaporwave-neon',
  'memphis-pop',
] as const satisfies readonly PaletteSourceId[];

const styleSourceIds = [
  'minimal',
  'neumorphism',
  'brutalism',
  'glassmorphism',
] as const satisfies readonly StyleSourceId[];

const isSliceTokenName = (name: string): name is SliceTokenName =>
  sliceTokenNames.some((sliceTokenName) => sliceTokenName === name);

const toTokenValues = (
  variables: Readonly<Record<string, string>>,
  select: (name: string) => boolean
): Readonly<Record<string, DesignValue>> => {
  const tokenValues: Record<string, DesignValue> = {};
  for (const [cssName, value] of Object.entries(variables)) {
    if (!select(cssName)) continue;
    if (!isSliceTokenName(cssName)) {
      throw new Error(`Migration data contains a token outside the Slice contract: ${cssName}`);
    }
    tokenValues[cssVariableToTokenPath[cssName]] = value;
  }
  return tokenValues;
};

const foundationAsset = (
  id: string,
  references: AssetRegistryEntry<'foundation'>['references'] = []
): AssetRegistryEntry<'foundation'> => ({
  id,
  level: 'foundation',
  lifecycle: 'candidate',
  isPublic: false,
  packageIncluded: false,
  references,
});

const paletteDefinition = (paletteId: PaletteSourceId): PaletteDefinition => {
  const scaleSnapshot = migratedFoundationSourceData.scales[paletteId];
  const colors: Record<string, string> = {};
  const scales: Record<string, ColorScaleDefinition> = {};

  for (const [scaleName, values] of Object.entries(scaleSnapshot)) {
    const baseColor = values['500'];
    if (!baseColor) throw new Error(`Palette '${paletteId}' has no 500 scale value for '${scaleName}'.`);
    colors[scaleName] = baseColor;
    scales[scaleName] = { strategy: 'explicit', values };
  }

  return {
    id: `foundation.palette.${paletteId}`,
    colors,
    scales,
  };
};

export interface FoundationPalettePresetCandidate {
  readonly asset: AssetRegistryEntry<'foundation'>;
  readonly definition: PaletteDefinition;
  readonly source: PaletteSource;
  readonly sourceDescription: string;
}

export interface FoundationThemePresetCandidate {
  readonly asset: AssetRegistryEntry<'foundation'>;
  readonly definition: ThemePresetDefinition;
  readonly paletteId: PaletteSourceId;
  readonly styleId: StyleSourceId;
  readonly sourceDescription: string;
}

export interface FoundationStylePresetCandidate {
  readonly asset: AssetRegistryEntry<'foundation'>;
  readonly source: StyleSource;
  readonly themePresets: readonly FoundationThemePresetCandidate[];
  readonly sourceDescription: string;
}

const sourceDescription = {
  palette: '기존 팔레트 카탈로그의 표시 정보와 다섯 색상 계열을 보존하고, 기존 50–900 결과를 명시 scale로 옮겼다.',
  style: '기존 스타일 선택지를 모든 팔레트 배경에 적용한 Slice 결과와 함께 보존했다. 동적 그림자와 스타일별 변수를 Resolver 입력 값으로 물질화했다.',
  theme: '기존 Palette × Style 조합의 유효 Slice 결과를 Package ThemePresetDefinition으로 재구성했다. 원본의 CSS 변수 alias는 의미 값으로 해석해 기록했다.',
} as const;

export const foundationPalettePresets: readonly FoundationPalettePresetCandidate[] =
  paletteSourceIds.map((paletteId) => {
    const source = migratedFoundationSourceData.palettes[paletteId];
    const id = `foundation.palette.${paletteId}`;
    return {
      asset: foundationAsset(id),
      definition: paletteDefinition(paletteId),
      source,
      sourceDescription: sourceDescription.palette,
    };
  });

const makeThemePresetCandidate = (
  paletteId: PaletteSourceId,
  styleId: StyleSourceId,
  palette: FoundationPalettePresetCandidate
): FoundationThemePresetCandidate => {
  const id = `foundation.theme.${paletteId}.${styleId}`;
  const styleVariables = migratedFoundationSourceData.stylesByPalette[`${paletteId}::${styleId}`];
  const semanticVariables = migratedFoundationSourceData.semantic[paletteId];
  const sharedVariables = migratedFoundationSourceData.shared;

  const semanticMapping = {
    ...toTokenValues(sharedVariables, (name) => name.startsWith('--ds-focus-ring-')),
    ...toTokenValues(semanticVariables, () => true),
  };
  const style = toTokenValues(styleVariables, () => true);
  const typography = toTokenValues(
    sharedVariables,
    (name) => name.startsWith('--ds-font-') || name.startsWith('--ds-text-')
  );
  const densityValues = toTokenValues(sharedVariables, (name) => name.startsWith('--ds-size-'));
  const tokens = toTokenValues(
    sharedVariables,
    (name) => name.startsWith('--ds-spacing-') || name.startsWith('--ds-breakpoint-')
  );

  return {
    asset: foundationAsset(id, [
      { targetId: palette.asset.id, requiredAt: 'build', formats: ['typescript'] },
      { targetId: `foundation.style.${styleId}`, requiredAt: 'build', formats: ['typescript'] },
    ]),
    definition: {
      id,
      palette: { definition: palette.definition },
      semanticMapping,
      style,
      typography,
      density: {
        id: 'foundation-density-default',
        controlSize: 'md',
        values: densityValues,
      },
      tokens,
    },
    paletteId,
    styleId,
    sourceDescription: sourceDescription.theme,
  };
};

export const foundationThemePresetCandidates: readonly FoundationThemePresetCandidate[] =
  paletteSourceIds.flatMap((paletteId) => {
    const palette = foundationPalettePresets.find((candidate) => candidate.asset.id === `foundation.palette.${paletteId}`);
    if (!palette) throw new Error(`Migrated palette '${paletteId}' is missing.`);
    return styleSourceIds.map((styleId) => makeThemePresetCandidate(paletteId, styleId, palette));
  });

export const foundationStylePresets: readonly FoundationStylePresetCandidate[] =
  styleSourceIds.map((styleId) => ({
    asset: foundationAsset(`foundation.style.${styleId}`, paletteSourceIds.map((paletteId) => ({
      targetId: `foundation.palette.${paletteId}`,
      requiredAt: 'consumer',
      formats: ['typescript'],
    }))),
    source: migratedFoundationSourceData.styles[styleId],
    themePresets: foundationThemePresetCandidates.filter((candidate) => candidate.styleId === styleId),
    sourceDescription: sourceDescription.style,
  }));
