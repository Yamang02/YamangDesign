export const classifyAssetChannel = (asset) => {
  if (asset.lifecycle === 'experimental') return 'excluded';
  if (asset.lifecycle === 'candidate') return 'experimental';
  if (asset.lifecycle === 'stable') return asset.packageIncluded ? 'stable' : 'experimental';
  return 'excluded';
};

export const selectAssetsForChannel = (assets, channel) => {
  if (channel !== 'stable' && channel !== 'experimental') {
    throw new TypeError(`Unsupported distribution channel '${channel}'.`);
  }

  return assets.filter((asset) => {
    const classifiedChannel = classifyAssetChannel(asset);
    if (channel === 'stable') return classifiedChannel === 'stable';
    return classifiedChannel === 'stable' || classifiedChannel === 'experimental';
  });
};

export const assertReferenceClosure = ({ assets, includedAssets, channel, resolvedBuildReferences = [] }) => {
  if (channel !== 'stable' && channel !== 'experimental') {
    throw new TypeError(`Unsupported distribution channel '${channel}'.`);
  }
  const assetsById = new Map(assets.map((asset) => [asset.id, asset]));
  if (assetsById.size !== assets.length) throw new Error('Asset registry contains duplicate ids.');

  const selectedIds = new Set(selectAssetsForChannel(assets, channel).map((asset) => asset.id));
  const includedIds = new Set(includedAssets.map((asset) => asset.id));
  if (includedIds.size !== includedAssets.length || includedIds.size !== selectedIds.size) {
    throw new Error(`F-01: supplied ${channel} asset set does not match the registry channel gate.`);
  }
  for (const assetId of includedIds) {
    if (!selectedIds.has(assetId)) throw new Error(`F-01: asset '${assetId}' is not eligible for the ${channel} channel.`);
  }

  const resolvedReferences = new Set(resolvedBuildReferences.map(({ sourceId, targetId }) => `${sourceId}->${targetId}`));

  for (const asset of includedAssets) {
    for (const reference of asset.references) {
      if (reference.requiredAt === 'build') {
        if (!assetsById.has(reference.targetId) || !resolvedReferences.has(`${asset.id}->${reference.targetId}`)) {
          throw new Error(`F-01: included asset '${asset.id}' cannot fully resolve its build reference '${reference.targetId}'.`);
        }
        continue;
      }

      if (!includedIds.has(reference.targetId)) {
        throw new Error(`F-01: included asset '${asset.id}' has an unresolved consumer reference '${reference.targetId}'.`);
      }
    }
  }
};
