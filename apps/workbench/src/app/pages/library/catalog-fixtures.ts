import { recipeMetadata } from '@yamang/design/experimental/recipes';

const browserRecipe = recipeMetadata.button;
const browserVariantAxis = browserRecipe.variantAxes.find(({ values }) => values.length > 1);

if (!browserVariantAxis) {
  throw new Error('The browser fixture requires a recipe variant with at least two values.');
}

export const LIBRARY_BROWSER_FIXTURE = {
  assetId: browserRecipe.asset.id,
  category: 'ui-patterns',
  slug: browserRecipe.asset.id.replaceAll('.', '-'),
  variantAttribute: `data-variant-${browserVariantAxis.id}`,
  initialVariant: browserVariantAxis.values[0],
  nextVariant: browserVariantAxis.values[1],
  viewportWidths: [1440, 1024, 768],
} as const;
