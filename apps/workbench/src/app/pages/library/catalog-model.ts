import type {
  AnatomyMetadata,
  AssetLevel,
  AssetLifecycle,
  AssetReference,
  AssetRegistryEntry,
  ConsumerFormat,
  PatternIdentity,
  VariantAxisMetadata,
  VariantPresetMetadata,
  VisualStateMetadata,
} from '@yamang/design/experimental/contract';
import { compositionMetadata } from '@yamang/design/experimental/composition';
import { contentMetadata } from '@yamang/design/experimental/content';
import manifest from '@yamang/design/experimental/json/manifest.json';
import { recipeMetadata } from '@yamang/design/experimental/recipes';

export type CatalogCategory = 'ui-patterns' | 'design-foundations' | 'themes-presets';

export interface CatalogAsset {
  readonly asset: AssetRegistryEntry;
  readonly category: CatalogCategory;
  readonly identity: PatternIdentity;
  readonly identitySource: 'presentation-metadata' | 'asset-manifest';
  readonly rootClassName: string;
  readonly anatomy: readonly AnatomyMetadata[];
  readonly variantAxes: readonly VariantAxisMetadata[];
  readonly variantPresets: readonly VariantPresetMetadata[];
  readonly visualStates: readonly VisualStateMetadata[];
  readonly constraints: readonly string[];
}

type PresentationMetadata = Readonly<{
  readonly identity: PatternIdentity;
  readonly rootClassName: string;
  readonly anatomy: readonly AnatomyMetadata[];
  readonly variantAxes: readonly VariantAxisMetadata[];
  readonly variantPresets: readonly VariantPresetMetadata[];
  readonly visualStates: readonly VisualStateMetadata[];
  readonly constraints: readonly string[];
}>;

const presentationByAssetId = new Map<string, PresentationMetadata>();

for (const metadata of Object.values(recipeMetadata)) {
  presentationByAssetId.set(metadata.asset.id, {
    identity: metadata.identity,
    rootClassName: metadata.rootClassName,
    anatomy: metadata.anatomy,
    variantAxes: metadata.variantAxes,
    variantPresets: metadata.variantPresets,
    visualStates: metadata.visualStates,
    constraints: metadata.constraints ?? [],
  });
}

for (const metadata of compositionMetadata) {
  presentationByAssetId.set(metadata.definition.asset.id, {
    identity: metadata.definition.identity,
    rootClassName: metadata.rootClassName,
    anatomy: metadata.anatomy,
    variantAxes: metadata.variantAxes,
    variantPresets: [],
    visualStates: metadata.visualStates,
    constraints: metadata.constraints,
  });
}

for (const metadata of contentMetadata) {
  presentationByAssetId.set(metadata.definition.asset.id, {
    identity: metadata.definition.identity,
    rootClassName: metadata.rootClassName,
    anatomy: metadata.anatomy,
    variantAxes: metadata.variantAxes,
    variantPresets: [],
    visualStates: metadata.visualStates,
    constraints: metadata.constraints,
  });
}

function getCategory(asset: AssetRegistryEntry): CatalogCategory {
  if (asset.level !== 'foundation') return 'ui-patterns';
  if (asset.id.startsWith('preset.') || asset.id.startsWith('theme.')) return 'themes-presets';
  return 'design-foundations';
}

function isAssetLevel(value: unknown): value is AssetLevel {
  return value === 'foundation' || value === 'recipe' || value === 'composition' || value === 'content';
}

function isAssetLifecycle(value: unknown): value is AssetLifecycle {
  return value === 'experimental' || value === 'candidate' || value === 'stable';
}

function isConsumerFormat(value: unknown): value is ConsumerFormat {
  return value === 'css' || value === 'typescript' || value === 'json';
}

function isAssetReference(value: unknown): value is AssetReference {
  if (typeof value !== 'object' || value === null) return false;
  if (!('targetId' in value) || typeof value.targetId !== 'string') return false;
  if (!('requiredAt' in value) || (value.requiredAt !== 'build' && value.requiredAt !== 'consumer')) return false;
  return 'formats' in value && Array.isArray(value.formats) && value.formats.every(isConsumerFormat);
}

function isAssetRegistryEntry(value: unknown): value is AssetRegistryEntry {
  if (typeof value !== 'object' || value === null) return false;
  if (!('id' in value) || typeof value.id !== 'string') return false;
  if (!('level' in value) || !isAssetLevel(value.level)) return false;
  if (!('lifecycle' in value) || !isAssetLifecycle(value.lifecycle)) return false;
  if (!('isPublic' in value) || typeof value.isPublic !== 'boolean') return false;
  if (!('packageIncluded' in value) || typeof value.packageIncluded !== 'boolean') return false;
  return 'references' in value && Array.isArray(value.references) && value.references.every(isAssetReference);
}

function titleFromAssetId(assetId: string): string {
  return assetId
    .split('.')
    .map((segment) => segment.replaceAll('-', ' '))
    .join(' · ');
}

function getFoundationIdentity(asset: AssetRegistryEntry): PatternIdentity {
  const context = asset.references.length > 0
    ? asset.references.map(({ requiredAt, targetId }) => `${requiredAt} reference · ${targetId}`)
    : ['Foundation defaults → theme resolution and scoped CSS tokens'];
  let purpose = 'Provides a definition consumed by theme resolution.';

  if (asset.id.includes('.palette.')) {
    purpose = 'Defines named color resources and scales used by theme resolution.';
  } else if (asset.id.includes('.system-color.')) {
    purpose = 'Defines feedback color resources used by theme resolution.';
  } else if (asset.id.startsWith('preset.')) {
    purpose = 'Combines palette, typography, density, and style values for theme resolution.';
  } else if (asset.id.startsWith('theme.')) {
    purpose = 'Selects a preset and can add theme-specific token overrides.';
  }

  return {
    name: titleFromAssetId(asset.id),
    purpose,
    context,
  };
}

const rawPackageAssets: readonly unknown[] = manifest.assets;
const packageAssets = rawPackageAssets.filter(isAssetRegistryEntry);
if (packageAssets.length !== rawPackageAssets.length) {
  throw new Error('The experimental package manifest contains an invalid asset entry.');
}

export const catalogAssets: readonly CatalogAsset[] = packageAssets.map((asset) => {
  const presentation = presentationByAssetId.get(asset.id);
  if (asset.level !== 'foundation' && !presentation) {
    throw new Error(`Package manifest asset '${asset.id}' is missing its presentation metadata.`);
  }

  return {
    asset,
    category: getCategory(asset),
    identity: presentation?.identity ?? getFoundationIdentity(asset),
    identitySource: presentation ? 'presentation-metadata' : 'asset-manifest',
    rootClassName: presentation?.rootClassName ?? '',
    anatomy: presentation?.anatomy ?? [],
    variantAxes: presentation?.variantAxes ?? [],
    variantPresets: presentation?.variantPresets ?? [],
    visualStates: presentation?.visualStates ?? [],
    constraints: presentation?.constraints ?? [],
  };
});

export const catalogManifest = manifest;

export function getCatalogAssets(category: CatalogCategory): readonly CatalogAsset[] {
  return catalogAssets.filter((asset) => asset.category === category);
}

export function getCatalogAssetPath(asset: CatalogAsset): string {
  return `/library/${asset.category}/${asset.asset.id.replaceAll('.', '-')}`;
}

export function getCatalogAsset(category: CatalogCategory, slug: string): CatalogAsset | undefined {
  return getCatalogAssets(category).find((asset) => asset.asset.id.replaceAll('.', '-') === slug);
}

export function getAssetLevelLabel(level: AssetLevel): string {
  switch (level) {
    case 'foundation': return 'Foundation';
    case 'recipe': return 'Recipe';
    case 'composition': return 'Composition';
    case 'content': return 'Content';
  }
}
