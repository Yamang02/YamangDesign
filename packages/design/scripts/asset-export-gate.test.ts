import { describe, expect, it } from 'vitest';
import { assertReferenceClosure, classifyAssetChannel, selectAssetsForChannel } from './asset-export-gate.mjs';

interface TestAsset {
  readonly id: string;
  readonly lifecycle: 'experimental' | 'candidate' | 'stable';
  readonly packageIncluded: boolean;
  readonly references: readonly {
    readonly targetId: string;
    readonly requiredAt: 'build' | 'consumer';
    readonly formats: readonly ('css' | 'typescript' | 'json')[];
  }[];
}

const asset = (
  id: string,
  lifecycle: TestAsset['lifecycle'],
  packageIncluded: boolean,
  references: TestAsset['references'] = []
): TestAsset => ({ id, lifecycle, packageIncluded, references });

describe('distribution channel gate and F-01 reference closure', () => {
  it('classifies Stable, Candidate, and Experimental lifecycle assets', () => {
    expect(classifyAssetChannel(asset('foundation.palette.stable', 'stable', true))).toBe('stable');
    expect(classifyAssetChannel(asset('recipe.candidate', 'candidate', false))).toBe('experimental');
    expect(classifyAssetChannel(asset('theme.stable-private', 'stable', false))).toBe('experimental');
    expect(classifyAssetChannel(asset('palette.experimental', 'experimental', true))).toBe('excluded');
  });

  it('projects stable assets to both channels and keeps Candidate assets out of the stable channel', () => {
    const assets = [
      asset('foundation.palette.stable', 'stable', true),
      asset('foundation.palette.stable-private', 'stable', false),
      asset('recipe.candidate', 'candidate', false),
      asset('theme.experimental', 'experimental', true),
    ];

    expect(selectAssetsForChannel(assets, 'stable').map(({ id }) => id)).toEqual(['foundation.palette.stable']);
    expect(selectAssetsForChannel(assets, 'experimental').map(({ id }) => id)).toEqual([
      'foundation.palette.stable',
      'foundation.palette.stable-private',
      'recipe.candidate',
    ]);
  });

  it('blocks a direct stable-channel consumer reference to an experimental asset', () => {
    const assets = [
      asset('theme.stable', 'stable', true, [
        { targetId: 'foundation.palette.candidate', requiredAt: 'consumer', formats: ['typescript', 'json'] },
      ]),
      asset('foundation.palette.candidate', 'candidate', false),
    ];
    const includedAssets = selectAssetsForChannel(assets, 'stable');

    expect(() => assertReferenceClosure({ assets, includedAssets, channel: 'stable' })).toThrow(
      "F-01: included asset 'theme.stable' has an unresolved consumer reference 'foundation.palette.candidate'."
    );
    expect(() => assertReferenceClosure({
      assets,
      includedAssets: selectAssetsForChannel(assets, 'experimental'),
      channel: 'experimental',
    })).not.toThrow();
  });

  it('blocks an indirect stable-channel consumer reference and identifies the missing target', () => {
    const assets = [
      asset('theme.stable', 'stable', true, [
        { targetId: 'recipe.stable', requiredAt: 'consumer', formats: ['typescript'] },
      ]),
      asset('recipe.stable', 'stable', true, [
        { targetId: 'foundation.palette.candidate', requiredAt: 'consumer', formats: ['css'] },
      ]),
      asset('foundation.palette.candidate', 'candidate', false),
    ];
    const includedAssets = selectAssetsForChannel(assets, 'stable');

    expect(() => assertReferenceClosure({ assets, includedAssets, channel: 'stable' })).toThrow(
      "F-01: included asset 'recipe.stable' has an unresolved consumer reference 'foundation.palette.candidate'."
    );
  });

  it('allows experimental assets to reference Stable assets in the experimental channel', () => {
    const assets = [
      asset('recipe.candidate', 'candidate', false, [
        { targetId: 'foundation.palette.stable', requiredAt: 'consumer', formats: ['css', 'typescript'] },
      ]),
      asset('foundation.palette.stable', 'stable', true),
    ];
    const includedAssets = selectAssetsForChannel(assets, 'experimental');

    expect(() => assertReferenceClosure({ assets, includedAssets, channel: 'experimental' })).not.toThrow();
  });

  it('allows an excluded Candidate build reference when the result was fully resolved', () => {
    const assets = [
      asset('theme.stable', 'stable', true, [
        { targetId: 'foundation.palette.candidate', requiredAt: 'build', formats: ['css'] },
      ]),
      asset('foundation.palette.candidate', 'candidate', false),
    ];
    const includedAssets = selectAssetsForChannel(assets, 'stable');

    expect(() => assertReferenceClosure({
      assets,
      includedAssets,
      channel: 'stable',
      resolvedBuildReferences: [{ sourceId: 'theme.stable', targetId: 'foundation.palette.candidate' }],
    })).not.toThrow();
    expect(() => assertReferenceClosure({ assets, includedAssets, channel: 'stable' })).toThrow(
      "F-01: included asset 'theme.stable' cannot fully resolve its build reference 'foundation.palette.candidate'."
    );
  });
});
