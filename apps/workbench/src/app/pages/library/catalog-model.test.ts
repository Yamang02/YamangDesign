import { describe, expect, it } from 'vitest';
import { compositionMetadata } from '@yamang/design/experimental/composition';
import { contentMetadata } from '@yamang/design/experimental/content';
import { recipeMetadata } from '@yamang/design/experimental/recipes';
import { catalogAssets, catalogManifest, getCatalogAssets } from './catalog-model';

describe('Library catalog SSOT projection', () => {
  it('shows every experimental manifest asset exactly once and has no hand-added entries', () => {
    const manifestIds = catalogManifest.assets.map(({ id }) => id).sort();
    const catalogIds = catalogAssets.map(({ asset }) => asset.id).sort();
    const presentationIds = [
      ...Object.values(recipeMetadata).map(({ asset }) => asset.id),
      ...compositionMetadata.map(({ definition }) => definition.asset.id),
      ...contentMetadata.map(({ definition }) => definition.asset.id),
    ];

    expect(catalogAssets).toHaveLength(catalogManifest.assets.length);
    expect(new Set(catalogIds).size).toBe(catalogIds.length);
    expect(catalogIds).toEqual(manifestIds);
    expect(presentationIds.sort()).toEqual(
      catalogManifest.assets.filter(({ level }) => level !== 'foundation').map(({ id }) => id).sort()
    );
  });

  it('projects assets into the approved Library categories from metadata fields', () => {
    const uiPatterns = getCatalogAssets('ui-patterns');
    const foundations = getCatalogAssets('design-foundations');
    const themesAndPresets = getCatalogAssets('themes-presets');
    const categorizedIds = [...uiPatterns, ...foundations, ...themesAndPresets]
      .map(({ asset }) => asset.id)
      .sort();

    expect(categorizedIds).toEqual(catalogManifest.assets.map(({ id }) => id).sort());
    expect(uiPatterns.every(({ asset }) => asset.level !== 'foundation')).toBe(true);
    expect(foundations.every(({ asset }) => asset.level === 'foundation' && !asset.id.startsWith('preset.') && !asset.id.startsWith('theme.'))).toBe(true);
    expect(themesAndPresets.every(({ asset }) => asset.level === 'foundation' && (asset.id.startsWith('preset.') || asset.id.startsWith('theme.')))).toBe(true);
  });
});
