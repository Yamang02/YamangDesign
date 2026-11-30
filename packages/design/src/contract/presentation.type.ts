import type { AssetRegistryEntry, PatternIdentity } from './assets.type.js';
import type { CssCustomPropertyName, DesignValue } from './theme.type.js';

export interface AnatomyMetadata {
  readonly id: string;
  readonly className: string;
}

export interface VariantAxisMetadata {
  readonly id: string;
  readonly values: readonly string[];
}

export interface VariantPresetMetadata {
  readonly id: string;
  readonly values: Readonly<Record<string, string>>;
}

export interface VisualStateMetadata {
  readonly id: string;
  readonly attributeName: string;
}

export interface RecipeMetadata {
  readonly asset: AssetRegistryEntry<'recipe'>;
  readonly identity: PatternIdentity;
  readonly rootClassName: string;
  readonly anatomy: readonly AnatomyMetadata[];
  readonly variantAxes: readonly VariantAxisMetadata[];
  readonly variantPresets: readonly VariantPresetMetadata[];
  readonly visualStates: readonly VisualStateMetadata[];
  readonly constraints?: readonly string[];
  readonly verification?: readonly string[];
}

export interface ResolvedRecipeMetadata {
  readonly assetId: string;
  readonly rootClassName: string;
  readonly anatomyClasses: Readonly<Record<string, string>>;
  readonly variantAttributes: Readonly<Record<string, string>>;
  readonly stateAttributes: Readonly<Record<string, 'true'>>;
}

export type CompositionPrimitive = 'container' | 'grid' | 'stack';

export interface CompositionDefinition {
  readonly asset: AssetRegistryEntry<'composition'>;
  readonly identity: PatternIdentity;
  readonly primitive: CompositionPrimitive;
  readonly options: Readonly<Record<string, DesignValue>>;
}

export interface ResolvedComposition {
  readonly assetId: string;
  readonly className: string;
  readonly cssVariables: Readonly<Record<CssCustomPropertyName, string>>;
}

export type ContentKind = 'heading' | 'paragraph' | 'list' | 'code-block' | 'table';

export interface ContentDefinition {
  readonly asset: AssetRegistryEntry<'content'>;
  readonly identity: PatternIdentity;
  readonly kind: ContentKind;
  readonly options: Readonly<Record<string, DesignValue>>;
}

export interface ResolvedContentPresentation {
  readonly assetId: string;
  readonly className: string;
  readonly semanticElement: string;
}
