import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { sliceTokenNames, type SliceTokenName } from '../contract/index.js';
import { defaultFoundationDefaults } from './definitions.js';
import { foundationPalettePresets, foundationStylePresets, foundationThemePresetCandidates } from './migrated-presets.js';
import { resolveTheme } from './theme-resolver.js';
const paritySnapshot = JSON.parse(
  await readFile(new URL('./workbench-foundation-parity.json', import.meta.url), 'utf8')
) as Readonly<Record<string, Readonly<Record<SliceTokenName, string>>>>;

it('registers migrated palette, style, and composed theme presets as unshipped candidates', () => {
  expect(foundationPalettePresets).toHaveLength(8);
  expect(foundationStylePresets).toHaveLength(4);
  expect(foundationThemePresetCandidates).toHaveLength(32);

  const assets = [
    ...foundationPalettePresets.map(({ asset }) => asset),
    ...foundationStylePresets.map(({ asset }) => asset),
    ...foundationThemePresetCandidates.map(({ asset }) => asset),
  ];
  const assetIds = new Set(assets.map(({ id }) => id));
  expect(assetIds.size).toBe(assets.length);

  for (const asset of assets) {
    expect(asset.id.startsWith('foundation.')).toBe(true);
    expect(asset.level).toBe('foundation');
    expect(asset.lifecycle).toBe('candidate');
    expect(asset.isPublic).toBe(false);
    expect(asset.packageIncluded).toBe(false);
    for (const reference of asset.references) expect(assetIds.has(reference.targetId)).toBe(true);
  }
});

it('resolves every migrated Palette × Style candidate to all 72 legacy Slice values', () => {
  expect(sliceTokenNames).toHaveLength(72);

  for (const candidate of foundationThemePresetCandidates) {
    const key = `${candidate.paletteId}::${candidate.styleId}`;
    const expected = paritySnapshot[key];
    expect(expected, key).toBeDefined();
    if (!expected) continue;
    const result = resolveTheme({
      foundationDefaults: defaultFoundationDefaults,
      preset: candidate.definition,
      theme: {
        id: `theme.${candidate.paletteId}.${candidate.styleId}`,
        preset: { ref: candidate.definition.id },
      },
    });

    expect(result.status, key).toBe('resolved');
    if (result.status !== 'resolved') continue;

    expect(Object.keys(result.resolvedTheme.cssVariables).sort(), key).toEqual(
      [...sliceTokenNames].sort()
    );
    expect(result.resolvedTheme.cssVariables, key).toEqual(expected);
  }
});
