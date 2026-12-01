import type {
  ContentBlock,
  ContainerBlock,
  PlaygroundActionAvailability,
  PlaygroundActionKind,
  PlaygroundBlock,
  PlaygroundComposition,
  PlaygroundContextMenuRequest,
  PlaygroundDropRequest,
  SelectionState,
  UiPatternBlock,
} from '@app/workbench-contract';
import { getBlockChildren, getBlockLocation, isBlockDescendant } from './graph';

const ACTIONS: readonly PlaygroundActionKind[] = [
  'add-container', 'add-ui-pattern', 'add-content', 'duplicate', 'cut', 'copy', 'paste',
  'group', 'ungroup', 'delete', 'move-before', 'move-after', 'move-into',
];

function updateParentCollection(
  blocks: Record<string, PlaygroundBlock>,
  parentId: string,
  slotId: string | undefined,
  childBlockIds: readonly string[],
): boolean {
  const parent = blocks[parentId];
  if (parent?.kind === 'container' && !slotId) {
    blocks[parentId] = { ...parent, childBlockIds };
    return true;
  }
  if (parent?.kind === 'ui-pattern' && slotId) {
    const slotIndex = parent.slots.findIndex((slot) => slot.slotId === slotId);
    if (slotIndex < 0) return false;
    blocks[parentId] = {
      ...parent,
      slots: parent.slots.map((slot, index) => index === slotIndex ? { ...slot, childBlockIds } : slot),
    };
    return true;
  }
  return false;
}

function removeReferences(blocks: Record<string, PlaygroundBlock>, blockIds: ReadonlySet<string>): void {
  for (const block of Object.values(blocks)) {
    if (block.kind === 'container') {
      blocks[block.id] = { ...block, childBlockIds: block.childBlockIds.filter((childId) => !blockIds.has(childId)) };
    } else if (block.kind === 'ui-pattern') {
      blocks[block.id] = {
        ...block,
        slots: block.slots.map((slot) => ({
          ...slot,
          childBlockIds: slot.childBlockIds.filter((childId) => !blockIds.has(childId)),
        })),
      };
    }
  }
}

function collectBranchIds(composition: PlaygroundComposition, rootIds: readonly string[]): Set<string> {
  const branchIds = new Set<string>();
  const visit = (blockId: string) => {
    if (branchIds.has(blockId)) return;
    branchIds.add(blockId);
    getBlockChildren(composition, blockId).forEach(visit);
  };
  rootIds.forEach(visit);
  return branchIds;
}

function normalizeRootSelection(composition: PlaygroundComposition, blockIds: readonly string[]): string[] {
  const uniqueIds = [...new Set(blockIds)].filter((blockId) => blockId !== composition.rootBlockId && composition.blocks[blockId]);
  return uniqueIds.filter((candidateId) => !uniqueIds.some((otherId) => isBlockDescendant(composition, candidateId, otherId)));
}

function getSlotForInsertion(parent: PlaygroundBlock | undefined, requestedSlotId?: string): string | undefined {
  if (parent?.kind === 'container') return undefined;
  if (parent?.kind !== 'ui-pattern') return undefined;
  return requestedSlotId ?? parent.slots[0]?.slotId;
}

function canInsertUnder(parent: PlaygroundBlock | undefined, slotId?: string): boolean {
  if (parent?.kind === 'container') return !slotId;
  if (parent?.kind === 'ui-pattern') return Boolean(slotId && parent.slots.some((slot) => slot.slotId === slotId));
  return false;
}

function canInsertBlock(parent: PlaygroundBlock | undefined, child: PlaygroundBlock, slotId?: string): boolean {
  if (!canInsertUnder(parent, slotId)) return false;
  if (parent?.kind !== 'ui-pattern') return true;
  const slot = parent.slots.find(({ slotId: currentSlotId }) => currentSlotId === slotId);
  if (!slot?.allowedAssetIds || child.kind !== 'ui-pattern') return true;
  return slot.allowedAssetIds.includes(child.assetId);
}

function sharedLocation(composition: PlaygroundComposition, selectedBlockIds: readonly string[]) {
  const rootIds = normalizeRootSelection(composition, selectedBlockIds);
  if (rootIds.length === 0) return null;
  const locations = rootIds.map((blockId) => getBlockLocation(composition, blockId));
  const first = locations[0];
  if (!first || locations.some((location) => !location || location.parentId !== first.parentId || location.slotId !== first.slotId)) {
    return null;
  }
  return { rootIds, location: first };
}

export function addBlock(
  composition: PlaygroundComposition,
  parentId: string,
  block: PlaygroundBlock,
  slotId?: string,
): PlaygroundComposition {
  if (composition.blocks[block.id]) return composition;
  const blocks: Record<string, PlaygroundBlock> = { ...composition.blocks };
  const parent = blocks[parentId];
  const resolvedSlotId = getSlotForInsertion(parent, slotId);
  if (!canInsertBlock(parent, block, resolvedSlotId)) return composition;
  const childBlockIds = parent?.kind === 'container'
    ? parent.childBlockIds
    : parent?.kind === 'ui-pattern'
      ? parent.slots.find(({ slotId: currentSlotId }) => currentSlotId === resolvedSlotId)?.childBlockIds ?? []
      : [];
  const parentBlock: PlaygroundBlock = { ...block, parentId };
  blocks[block.id] = parentBlock;
  if (!updateParentCollection(blocks, parentId, resolvedSlotId, [...childBlockIds, block.id])) return composition;
  return { ...composition, blocks };
}

export function deleteBlocks(composition: PlaygroundComposition, selectedBlockIds: readonly string[]): PlaygroundComposition {
  const rootIds = normalizeRootSelection(composition, selectedBlockIds);
  if (rootIds.length === 0) return composition;
  const removedIds = collectBranchIds(composition, rootIds);
  const blocks: Record<string, PlaygroundBlock> = { ...composition.blocks };
  removeReferences(blocks, removedIds);
  removedIds.forEach((blockId) => delete blocks[blockId]);
  return { ...composition, blocks };
}

export function moveBlocks(
  composition: PlaygroundComposition,
  request: PlaygroundDropRequest,
): PlaygroundComposition {
  const sourceBlockIds = normalizeRootSelection(composition, request.sourceBlockIds);
  if (sourceBlockIds.length === 0 || !composition.blocks[request.targetBlockId]) return composition;
  if (sourceBlockIds.includes(request.targetBlockId)) return composition;
  if (sourceBlockIds.some((sourceId) => isBlockDescendant(composition, request.targetBlockId, sourceId))) return composition;

  const targetBlock = composition.blocks[request.targetBlockId];
  const destination = request.placement === 'inside'
    ? { parentId: targetBlock.id, slotId: getSlotForInsertion(targetBlock, request.slotId) }
    : getBlockLocation(composition, targetBlock.id);
  if (!destination) return composition;
  const parent = composition.blocks[destination.parentId];
  if (!canInsertUnder(parent, destination.slotId)) return composition;
  if (sourceBlockIds.some((sourceId) => !canInsertBlock(parent, composition.blocks[sourceId]!, destination.slotId))) return composition;

  const originalDestinationIds = request.placement === 'inside'
    ? getBlockChildren(composition, targetBlock.id)
    : getBlockLocation(composition, targetBlock.id)?.childBlockIds ?? [];
  const targetIndex = request.placement === 'inside'
    ? originalDestinationIds.length
    : originalDestinationIds.indexOf(targetBlock.id) + (request.placement === 'after' ? 1 : 0);
  const sourceIdsSet = new Set(sourceBlockIds);
  const removedBeforeTarget = originalDestinationIds.slice(0, targetIndex).filter((blockId) => sourceIdsSet.has(blockId)).length;
  const insertionIndex = targetIndex - removedBeforeTarget;

  const blocks: Record<string, PlaygroundBlock> = { ...composition.blocks };
  removeReferences(blocks, sourceIdsSet);
  const updatedParent = blocks[destination.parentId];
  const remainingDestinationIds = updatedParent?.kind === 'container'
    ? updatedParent.childBlockIds
    : updatedParent?.kind === 'ui-pattern' && destination.slotId
      ? updatedParent.slots.find(({ slotId }) => slotId === destination.slotId)?.childBlockIds ?? []
      : [];
  const nextDestinationIds = [
    ...remainingDestinationIds.slice(0, Math.max(0, insertionIndex)),
    ...sourceBlockIds,
    ...remainingDestinationIds.slice(Math.max(0, insertionIndex)),
  ];
  sourceBlockIds.forEach((sourceId) => {
    const source = blocks[sourceId];
    if (source) blocks[sourceId] = { ...source, parentId: destination.parentId } as PlaygroundBlock;
  });
  if (!updateParentCollection(blocks, destination.parentId, destination.slotId, nextDestinationIds)) return composition;
  return { ...composition, blocks };
}

export function groupBlocks(
  composition: PlaygroundComposition,
  selectedBlockIds: readonly string[],
  groupId: string,
): PlaygroundComposition {
  const selection = sharedLocation(composition, selectedBlockIds);
  if (!selection || selection.rootIds.length < 2 || composition.blocks[groupId]) return composition;
  const { location, rootIds } = selection;
  const parent = composition.blocks[location.parentId];
  const sortedIds = location.childBlockIds.filter((blockId) => rootIds.includes(blockId));
  if (sortedIds.length < 2) return composition;
  const firstSelectedIndex = location.childBlockIds.indexOf(sortedIds[0]!);
  const nextChildren = location.childBlockIds.filter((blockId) => !rootIds.includes(blockId));
  nextChildren.splice(firstSelectedIndex, 0, groupId);

  const group: ContainerBlock = {
    id: groupId,
    kind: 'container',
    parentId: location.parentId,
    label: 'Group',
    childBlockIds: sortedIds,
    layout: { kind: 'stack', gap: 16, padding: 16, alignItems: 'stretch', justifyContent: 'start', wrap: false, width: 'full' },
  };
  const blocks: Record<string, PlaygroundBlock> = { ...composition.blocks, [groupId]: group };
  sortedIds.forEach((childId) => {
    const child = blocks[childId];
    if (child) blocks[childId] = { ...child, parentId: groupId } as PlaygroundBlock;
  });
  if (!parent || !updateParentCollection(blocks, location.parentId, location.slotId, nextChildren)) return composition;
  return { ...composition, blocks };
}

export function ungroupBlock(composition: PlaygroundComposition, blockId: string): PlaygroundComposition {
  const block = composition.blocks[blockId];
  const location = getBlockLocation(composition, blockId);
  if (block?.kind !== 'container' || blockId === composition.rootBlockId || !location) return composition;
  const parentIds = location.childBlockIds.filter((childId) => childId !== blockId);
  const blockIndex = location.childBlockIds.indexOf(blockId);
  parentIds.splice(blockIndex, 0, ...block.childBlockIds);
  const blocks: Record<string, PlaygroundBlock> = { ...composition.blocks };
  block.childBlockIds.forEach((childId) => {
    const child = blocks[childId];
    if (child) blocks[childId] = { ...child, parentId: location.parentId } as PlaygroundBlock;
  });
  delete blocks[blockId];
  if (!updateParentCollection(blocks, location.parentId, location.slotId, parentIds)) return composition;
  return { ...composition, blocks };
}

export function duplicateBlocks(
  composition: PlaygroundComposition,
  selectedBlockIds: readonly string[],
  createId: () => string,
): PlaygroundComposition {
  const sourceIds = normalizeRootSelection(composition, selectedBlockIds);
  if (sourceIds.length === 0) return composition;
  const blocks: Record<string, PlaygroundBlock> = { ...composition.blocks };
  const duplicatedRoots: { readonly sourceId: string; readonly copyId: string; readonly location: NonNullable<ReturnType<typeof getBlockLocation>> }[] = [];

  const cloneBranch = (sourceId: string, newParentId: string): string => {
    const source = composition.blocks[sourceId];
    if (!source) return sourceId;
    const cloneId = createId();
    if (source.kind === 'container') {
      const childCopies = source.childBlockIds.map((childId) => cloneBranch(childId, cloneId));
      blocks[cloneId] = { ...source, id: cloneId, parentId: newParentId, childBlockIds: childCopies };
    } else if (source.kind === 'ui-pattern') {
      blocks[cloneId] = {
        ...source,
        id: cloneId,
        parentId: newParentId,
        slots: source.slots.map((slot) => ({
          ...slot,
          childBlockIds: slot.childBlockIds.map((childId) => cloneBranch(childId, cloneId)),
        })),
      };
    } else {
      blocks[cloneId] = { ...source, id: cloneId, parentId: newParentId };
    }
    return cloneId;
  };

  for (const sourceId of sourceIds) {
    const location = getBlockLocation(composition, sourceId);
    if (!location) continue;
    duplicatedRoots.push({ sourceId, copyId: cloneBranch(sourceId, location.parentId), location });
  }

  const processedCollections = new Set<string>();
  for (const duplicate of duplicatedRoots) {
    const collectionKey = `${duplicate.location.parentId}:${duplicate.location.slotId ?? ''}`;
    if (processedCollections.has(collectionKey)) continue;
    processedCollections.add(collectionKey);
    const currentIds = duplicate.location.childBlockIds;
    const nextIds = [...currentIds];
    for (const currentDuplicate of duplicatedRoots.filter(({ location }) =>
      location.parentId === duplicate.location.parentId && location.slotId === duplicate.location.slotId)) {
      const sourceIndex = nextIds.indexOf(currentDuplicate.sourceId);
      if (sourceIndex >= 0) nextIds.splice(sourceIndex + 1, 0, currentDuplicate.copyId);
    }
    updateParentCollection(blocks, duplicate.location.parentId, duplicate.location.slotId, nextIds);
  }
  return { ...composition, blocks };
}

export function pasteBlocks(
  composition: PlaygroundComposition,
  parentId: string,
  sourceComposition: PlaygroundComposition,
  sourceBlockIds: readonly string[],
  createId: () => string,
  slotId?: string,
): PlaygroundComposition {
  const parent = composition.blocks[parentId];
  const resolvedSlotId = getSlotForInsertion(parent, slotId);
  if (!canInsertUnder(parent, resolvedSlotId)) return composition;
  const sourceIds = normalizeRootSelection(sourceComposition, sourceBlockIds);
  if (sourceIds.length === 0) return composition;
  const blocks: Record<string, PlaygroundBlock> = { ...composition.blocks };

  const cloneBranch = (sourceId: string, newParentId: string): string | null => {
    const source = sourceComposition.blocks[sourceId];
    if (!source) return null;
    const cloneId = createId();
    if (source.kind === 'container') {
      const childIds = source.childBlockIds.map((childId) => cloneBranch(childId, cloneId)).filter((childId): childId is string => childId !== null);
      blocks[cloneId] = { ...source, id: cloneId, parentId: newParentId, childBlockIds: childIds };
    } else if (source.kind === 'ui-pattern') {
      blocks[cloneId] = {
        ...source,
        id: cloneId,
        parentId: newParentId,
        slots: source.slots.map((slot) => ({
          ...slot,
          childBlockIds: slot.childBlockIds.map((childId) => cloneBranch(childId, cloneId)).filter((childId): childId is string => childId !== null),
        })),
      };
    } else {
      blocks[cloneId] = { ...source, id: cloneId, parentId: newParentId };
    }
    return cloneId;
  };

  const copies = sourceIds.map((sourceId) => cloneBranch(sourceId, parentId)).filter((copyId): copyId is string => copyId !== null);
  if (copies.some((copyId) => !canInsertBlock(parent, blocks[copyId]!, resolvedSlotId))) return composition;
  const childBlockIds = parent?.kind === 'container'
    ? parent.childBlockIds
    : parent?.kind === 'ui-pattern' && resolvedSlotId
      ? parent.slots.find(({ slotId: currentSlotId }) => currentSlotId === resolvedSlotId)?.childBlockIds ?? []
      : [];
  if (!updateParentCollection(blocks, parentId, resolvedSlotId, [...childBlockIds, ...copies])) return composition;
  return { ...composition, blocks };
}

export function getAdjacentSiblingId(
  composition: PlaygroundComposition,
  blockId: string,
  direction: 'previous' | 'next',
): string | null {
  const location = getBlockLocation(composition, blockId);
  if (!location) return null;
  const currentIndex = location.childBlockIds.indexOf(blockId);
  const targetIndex = direction === 'previous' ? currentIndex - 1 : currentIndex + 1;
  return location.childBlockIds[targetIndex] ?? null;
}

export function getInsertionLocation(
  composition: PlaygroundComposition,
  targetBlockId: string | null,
): { readonly parentId: string; readonly slotId?: string } | null {
  if (!targetBlockId) return { parentId: composition.rootBlockId };
  const target = composition.blocks[targetBlockId];
  if (target?.kind === 'container') return { parentId: target.id };
  if (target?.kind === 'ui-pattern') {
    const slot = target.slots[0];
    return slot ? { parentId: target.id, slotId: slot.slotId } : null;
  }
  return getBlockLocation(composition, targetBlockId);
}

export function updateBlock(
  composition: PlaygroundComposition,
  blockId: string,
  update: (block: PlaygroundBlock) => PlaygroundBlock,
): PlaygroundComposition {
  const current = composition.blocks[blockId];
  if (!current) return composition;
  const updated = update(current);
  if (updated.id !== current.id || updated.kind !== current.kind || updated.parentId !== current.parentId) return composition;
  return { ...composition, blocks: { ...composition.blocks, [blockId]: updated } };
}

export function getActionAvailability(
  composition: PlaygroundComposition,
  selection: SelectionState,
  targetBlockId: string | null,
  canPaste = false,
): PlaygroundActionAvailability[] {
  const selectedIds = normalizeRootSelection(composition, selection.selectedBlockIds);
  const targetBlock = targetBlockId ? composition.blocks[targetBlockId] : undefined;
  const insertParent = targetBlock?.kind === 'container' || targetBlock?.kind === 'ui-pattern'
    ? targetBlock
    : targetBlockId ? composition.blocks[getBlockLocation(composition, targetBlockId)?.parentId ?? ''] : composition.blocks[composition.rootBlockId];
  const insertSlot = insertParent?.kind === 'ui-pattern' ? getSlotForInsertion(insertParent) : undefined;
  const isSelectionSiblingGroup = Boolean(sharedLocation(composition, selectedIds) && selectedIds.length >= 2);
  const canDelete = selectedIds.length > 0;
  const canMove = selectedIds.length > 0 && Boolean(targetBlock && targetBlockId !== composition.rootBlockId &&
    !selectedIds.includes(targetBlock.id) && !selectedIds.some((sourceId) => isBlockDescendant(composition, targetBlock.id, sourceId)));
  const canMoveInto = Boolean(targetBlock && canInsertUnder(targetBlock, getSlotForInsertion(targetBlock)) &&
    selectedIds.length > 0 && !selectedIds.includes(targetBlock.id) &&
    !selectedIds.some((sourceId) => isBlockDescendant(composition, targetBlock.id, sourceId)));
  const canUngroup = selectedIds.some((blockId) => composition.blocks[blockId]?.kind === 'container' && blockId !== composition.rootBlockId);

  const movingSelectionTarget = selectedIds.length === 1 && selectedIds[0] === targetBlockId;
  const previousSiblingId = movingSelectionTarget && targetBlockId ? getAdjacentSiblingId(composition, targetBlockId, 'previous') : null;
  const nextSiblingId = movingSelectionTarget && targetBlockId ? getAdjacentSiblingId(composition, targetBlockId, 'next') : null;

  return ACTIONS.map((action) => {
    let isEnabled = false;
    let disabledReason = '현재 선택에서는 사용할 수 없습니다.';
    if (action.startsWith('add-')) {
      isEnabled = canInsertUnder(insertParent, insertSlot);
      disabledReason = '블록을 추가할 수 있는 Container 또는 slot을 선택하세요.';
    } else if (action === 'duplicate' || action === 'copy' || action === 'cut') {
      isEnabled = selectedIds.length > 0;
      disabledReason = '복사할 블록을 선택하세요.';
    } else if (action === 'paste') {
      isEnabled = canPaste && canInsertUnder(insertParent, insertSlot);
      disabledReason = '붙여넣을 수 있는 위치와 복사한 블록이 필요합니다.';
    } else if (action === 'group') {
      isEnabled = isSelectionSiblingGroup;
      disabledReason = '그룹화하려면 같은 Container 또는 slot의 블록을 둘 이상 선택하세요.';
    } else if (action === 'ungroup') {
      isEnabled = canUngroup;
      disabledReason = '해제할 중첩 Container를 선택하세요.';
    } else if (action === 'delete') {
      isEnabled = canDelete;
      disabledReason = selection.selectedBlockIds.includes(composition.rootBlockId)
        ? 'Root Container는 삭제할 수 없습니다.'
        : '삭제할 블록을 선택하세요.';
    } else if (action === 'move-before' || action === 'move-after') {
      isEnabled = movingSelectionTarget
        ? action === 'move-before' ? previousSiblingId !== null : nextSiblingId !== null
        : canMove;
      disabledReason = '이동할 블록과 다른 대상 블록을 선택하세요.';
    } else if (action === 'move-into') {
      isEnabled = canMoveInto;
      disabledReason = '자식 블록을 받을 수 있는 Container 또는 slot을 선택하세요.';
    }
    return { action, isEnabled, disabledReason: isEnabled ? undefined : disabledReason };
  });
}

export function createContextMenuRequest(
  composition: PlaygroundComposition,
  selection: SelectionState,
  targetBlockId: string | null,
  canPaste = false,
): PlaygroundContextMenuRequest {
  return {
    targetBlockId,
    selection,
    availableActions: getActionAvailability(composition, selection, targetBlockId, canPaste),
  };
}

export function createDefaultContentBlock(id: string, parentId: string | null, label = 'Text'): ContentBlock {
  return { id, kind: 'content', parentId, label, content: { kind: 'text', text: 'Write your content' } };
}

export function createDefaultContainerBlock(id: string, parentId: string | null, label = 'Container'): ContainerBlock {
  return {
    id,
    kind: 'container',
    parentId,
    label,
    childBlockIds: [],
    layout: { kind: 'stack', gap: 16, padding: 16, alignItems: 'stretch', justifyContent: 'start', wrap: false, width: 'full' },
  };
}

export function createDefaultPatternBlock(id: string, parentId: string | null, assetId = 'card'): UiPatternBlock {
  const isCardPattern = assetId === 'card';
  return {
    id,
    kind: 'ui-pattern',
    parentId,
    label: assetId === 'button' ? 'Button' : assetId === 'badge' ? 'Badge' : 'Card',
    assetId,
    variants: assetId === 'button' ? { appearance: 'filled', size: 'md' } : assetId === 'card' ? { emphasis: 'default' } : {},
    slots: isCardPattern ? [{ slotId: 'content', label: 'Content', childBlockIds: [] }] : [],
  };
}
