import * as StableContract from '@yamang/design/contract';
import * as StableFoundation from '@yamang/design/foundation';
import * as StableRecipes from '@yamang/design/recipes';
import * as StableComposition from '@yamang/design/composition';
import * as StableContent from '@yamang/design/content';
import * as ExperimentalContract from '@yamang/design/experimental/contract';
import * as ExperimentalFoundation from '@yamang/design/experimental/foundation';
import * as ExperimentalRecipes from '@yamang/design/experimental/recipes';
import * as ExperimentalComposition from '@yamang/design/experimental/composition';
import * as ExperimentalContent from '@yamang/design/experimental/content';
import type { ThemeResolutionInput } from '@yamang/design/contract';
import type { RecipeName } from '@yamang/design/recipes';
import type { CompositionPresentationMetadata } from '@yamang/design/composition';
import type { ContentPresentationMetadata } from '@yamang/design/content';
import type { RecipeName as ExperimentalRecipeName } from '@yamang/design/experimental/recipes';

const input: ThemeResolutionInput = {
  foundationDefaults: {},
  theme: { id: 'consumer-types' },
};
const stableResult = StableFoundation.resolveTheme(input);
const experimentalResult = ExperimentalFoundation.resolveTheme(input);
if (stableResult.status === 'resolved') {
  StableFoundation.generateThemeCss({
    resolvedTheme: stableResult.resolvedTheme,
    scope: { themeId: 'consumer-types' },
  });
}

const stableRecipeName: RecipeName | undefined = StableRecipes.recipeNames[0];
const experimentalRecipeName: ExperimentalRecipeName | undefined = ExperimentalRecipes.recipeNames[0];
const composition: CompositionPresentationMetadata | undefined = ExperimentalComposition.compositionMetadata[0];
const content: ContentPresentationMetadata | undefined = ExperimentalContent.contentMetadata[0];

void [
  StableContract,
  StableRecipes.recipeMetadata,
  StableComposition.compositionMetadata,
  StableContent.contentMetadata,
  ExperimentalContract,
  ExperimentalRecipes.recipeMetadata,
  ExperimentalContent.contentMetadata,
  stableRecipeName,
  experimentalRecipeName,
  composition,
  content,
  experimentalResult,
];
