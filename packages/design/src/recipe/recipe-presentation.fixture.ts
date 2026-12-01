import { portfolioPublicSliceInput } from '../fixtures/portfolio-public-slice.fixture.js';
import { recipeMetadata, type RecipeName } from './recipe-metadata.js';

type RecipePresentationSample = {
  readonly recipeId: RecipeName;
  readonly presetId?: string;
  readonly variantValues: Readonly<Record<string, string>>;
  readonly stateIds: readonly string[];
};

export const recipePresentationFixture = {
  themeId: portfolioPublicSliceInput.resolution.theme.id,
  modeId: portfolioPublicSliceInput.resolution.mode?.id,
  recipes: recipeMetadata,
  samples: [
    {
      recipeId: 'button',
      presetId: 'primary',
      variantValues: { appearance: 'filled', size: 'md' },
      stateIds: ['focused'],
    },
    {
      recipeId: 'button',
      variantValues: { appearance: 'outline', size: 'lg' },
      stateIds: ['pressed'],
    },
    {
      recipeId: 'link',
      presetId: 'navigation',
      variantValues: { appearance: 'navigation' },
      stateIds: ['hovered'],
    },
    {
      recipeId: 'card',
      variantValues: { emphasis: 'featured' },
      stateIds: ['focused'],
    },
    {
      recipeId: 'badge',
      variantValues: {},
      stateIds: [],
    },
    {
      recipeId: 'input',
      variantValues: { size: 'sm' },
      stateIds: ['invalid', 'focused'],
    },
  ] satisfies readonly RecipePresentationSample[],
} as const;
