import type { SelectionSource, SelectionState } from '@app/workbench-contract';

export function clearSelection(source: SelectionSource): SelectionState {
  return { selectedBlockIds: [], anchorBlockId: null, source };
}

export function selectBlock(
  current: SelectionState,
  blockId: string,
  source: SelectionSource,
  blockOrder: readonly string[],
  isRangeSelection = false,
): SelectionState {
  if (!isRangeSelection || !current.anchorBlockId) {
    return { selectedBlockIds: [blockId], anchorBlockId: blockId, source };
  }

  const anchorIndex = blockOrder.indexOf(current.anchorBlockId);
  const targetIndex = blockOrder.indexOf(blockId);
  if (anchorIndex < 0 || targetIndex < 0) {
    return { selectedBlockIds: [blockId], anchorBlockId: blockId, source };
  }
  const rangeStart = Math.min(anchorIndex, targetIndex);
  const rangeEnd = Math.max(anchorIndex, targetIndex);
  return {
    selectedBlockIds: blockOrder.slice(rangeStart, rangeEnd + 1),
    anchorBlockId: current.anchorBlockId,
    source,
  };
}

export function toggleBlockSelection(
  current: SelectionState,
  blockId: string,
  source: SelectionSource,
): SelectionState {
  const selectedBlockIds = current.selectedBlockIds.includes(blockId)
    ? current.selectedBlockIds.filter((selectedId) => selectedId !== blockId)
    : [...current.selectedBlockIds, blockId];
  return {
    selectedBlockIds,
    anchorBlockId: current.anchorBlockId ?? blockId,
    source,
  };
}
