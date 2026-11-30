import type {
  AssetRegistryEntry,
  CompositionDefinition,
  ContentDefinition,
  PaletteDefinition,
  RecipeMetadata,
  ThemeResolutionInput,
} from '../contract/index.js';

const palette: PaletteDefinition = {
  id: 'foundation.palette.portfolio-public',
  colors: {
    primary: '#5F9070',
    secondary: '#4F8060',
    accent: '#2F6040',
    neutral: '#6B7280',
    sub: '#A8E6C7',
  },
  scales: {
    primary: { strategy: 'generated', base: '#5F9070', steps: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'] },
    secondary: { strategy: 'generated', base: '#4F8060', steps: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'] },
    accent: { strategy: 'generated', base: '#2F6040', steps: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'] },
    neutral: { strategy: 'generated', base: '#6B7280', steps: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'] },
    sub: { strategy: 'generated', base: '#A8E6C7', steps: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'] },
  },
};

const defaultAsset = <TLevel extends 'recipe' | 'composition' | 'content'>(
  id: string,
  level: TLevel
): AssetRegistryEntry<TLevel> => ({
  id,
  level,
  lifecycle: 'candidate',
  isPublic: false,
  packageIncluded: false,
  references: [],
});

const recipe = (
  id: string,
  variantAxes: RecipeMetadata['variantAxes'],
  anatomy: RecipeMetadata['anatomy'] = []
): RecipeMetadata => ({
  asset: defaultAsset(`recipe.${id}`, 'recipe'),
  identity: {
    name: id,
    purpose: `Portfolio Public ${id} 표현 사례`,
    context: ['Portfolio Public Project List/Detail'],
  },
  rootClassName: `ds-${id}`,
  anatomy,
  variantAxes,
  variantPresets: [],
  visualStates: [{ id: 'focused', attributeName: 'data-state-focused' }],
  constraints: [],
  verification: [],
});

const contentDefinition = (id: string, kind: ContentDefinition['kind']): ContentDefinition => ({
  asset: defaultAsset(`content.${id}`, 'content'),
  identity: {
    name: id,
    purpose: `${kind} 콘텐츠 표현 계약 사례`,
    context: ['Portfolio Public Project Detail'],
  },
  kind,
  options: {},
});

const container: CompositionDefinition = {
  asset: defaultAsset('composition.container', 'composition'),
  identity: {
    name: 'Container',
    purpose: '본문의 읽기 폭과 좌우 여백을 제공한다',
    context: ['Project List', 'Project Detail'],
  },
  primitive: 'container',
  options: { maxInlineSize: 'content-wide', gutter: 'space.4' },
};

const grid: CompositionDefinition = {
  asset: defaultAsset('composition.grid', 'composition'),
  identity: {
    name: 'Grid',
    purpose: '좁은 화면에서 overflow 없이 project card를 재배치한다',
    context: ['Project List', 'Project screenshots'],
  },
  primitive: 'grid',
  options: {
    columns: { sm: 1, md: 2, lg: 3 },
    gap: 'space.6',
    breakpoints: { md: '768px', lg: '1024px' },
  },
};

const stack: CompositionDefinition = {
  asset: defaultAsset('composition.stack', 'composition'),
  identity: {
    name: 'Stack',
    purpose: '본문 section과 기술 카드의 수직 간격을 구성한다',
    context: ['Project Detail'],
  },
  primitive: 'stack',
  options: { direction: 'vertical', gap: 'space.4' },
};

export const portfolioPublicSliceInput = {
  resolution: {
    foundationDefaults: {
      tokens: {
        'space.baseUnit': '4px',
        'density.default.controlSize': 'md',
      },
    },
    preset: {
      id: 'preset.portfolio-public-default',
      palette: { definition: palette },
      systemColorPalette: {
        definition: {
          id: 'foundation.system-color.default',
          colors: {
            error: { strategy: 'explicit', values: { '50': '#FEF2F2', '500': '#EF4444', '700': '#B91C1C' } },
            warning: { strategy: 'explicit', values: { '50': '#FFFBEB', '500': '#F59E0B', '700': '#B45309' } },
            success: { strategy: 'explicit', values: { '50': '#F0FDF4', '500': '#22C55E', '700': '#15803D' } },
            info: { strategy: 'explicit', values: { '50': '#EFF6FF', '500': '#3B82F6', '700': '#1D4ED8' } },
          },
        },
      },
      semanticMapping: {
        'color.background': 'palette.neutral.50',
        'color.text.primary': 'palette.neutral.900',
        'color.action.primary': 'palette.primary.600',
      },
      density: { id: 'default', controlSize: 'md' },
    },
    theme: {
      id: 'theme.portfolio-public',
      preset: { ref: 'preset.portfolio-public-default' },
      tokens: { 'surface.card.radius': 'radius.md' },
    },
    mode: { id: 'light', overrides: {} },
    overrides: { tokens: {} },
  } satisfies ThemeResolutionInput,
  recipes: [
    recipe('button', [{ id: 'appearance', values: ['filled', 'outline'] }, { id: 'size', values: ['sm', 'md', 'lg'] }]),
    recipe('link', [{ id: 'appearance', values: ['inline', 'navigation'] }]),
    recipe('card', [{ id: 'emphasis', values: ['default', 'featured'] }], [{ id: 'title', className: 'ds-card__title' }, { id: 'content', className: 'ds-card__content' }]),
    recipe('badge', [{ id: 'intent', values: ['neutral', 'success', 'warning'] }]),
    recipe('input', [{ id: 'size', values: ['sm', 'md', 'lg'] }]),
  ] satisfies readonly RecipeMetadata[],
  compositions: [container, grid, stack] satisfies readonly CompositionDefinition[],
  content: [
    contentDefinition('heading', 'heading'),
    contentDefinition('paragraph', 'paragraph'),
    contentDefinition('list', 'list'),
    contentDefinition('code-block', 'code-block'),
    contentDefinition('table', 'table'),
  ] satisfies readonly ContentDefinition[],
} as const;
