import type { PlaygroundBlock, PlaygroundComposition } from '@app/workbench-contract';

export interface BlockLocation {
  readonly parentId: string;
  readonly slotId?: string;
  readonly childBlockIds: readonly string[];
}

export function getBlockChildren(composition: PlaygroundComposition, blockId: string): readonly string[] {
  const block = composition.blocks[blockId];
  if (!block) return [];
  if (block.kind === 'container') return block.childBlockIds;
  if (block.kind === 'ui-pattern') return block.slots.flatMap((slot) => slot.childBlockIds);
  return [];
}

export function getBlockOrder(composition: PlaygroundComposition): string[] {
  const order: string[] = [];
  const visited = new Set<string>();
  const visit = (blockId: string) => {
    if (visited.has(blockId) || !composition.blocks[blockId]) return;
    visited.add(blockId);
    order.push(blockId);
    getBlockChildren(composition, blockId).forEach(visit);
  };
  visit(composition.rootBlockId);
  return order;
}

export function getBlockLocation(composition: PlaygroundComposition, childBlockId: string): BlockLocation | null {
  for (const parent of Object.values(composition.blocks)) {
    if (parent.kind === 'container' && parent.childBlockIds.includes(childBlockId)) {
      return { parentId: parent.id, childBlockIds: parent.childBlockIds };
    }
    if (parent.kind === 'ui-pattern') {
      const slot = parent.slots.find(({ childBlockIds }) => childBlockIds.includes(childBlockId));
      if (slot) return { parentId: parent.id, slotId: slot.slotId, childBlockIds: slot.childBlockIds };
    }
  }
  return null;
}

export function isBlockDescendant(
  composition: PlaygroundComposition,
  candidateBlockId: string,
  ancestorBlockId: string,
): boolean {
  if (candidateBlockId === ancestorBlockId) return false;
  const pending = [...getBlockChildren(composition, ancestorBlockId)];
  const visited = new Set<string>();
  while (pending.length > 0) {
    const currentId = pending.pop();
    if (!currentId || visited.has(currentId)) continue;
    if (currentId === candidateBlockId) return true;
    visited.add(currentId);
    pending.push(...getBlockChildren(composition, currentId));
  }
  return false;
}

export function validateComposition(composition: PlaygroundComposition): string[] {
  const issues: string[] = [];
  const rootBlock = composition.blocks[composition.rootBlockId];
  if (!rootBlock || rootBlock.kind !== 'container') issues.push('Composition root must be a Container block.');
  if (rootBlock?.parentId !== null) issues.push('Composition root cannot have a parent.');

  const references = new Map<string, number>();
  for (const [recordId, block] of Object.entries(composition.blocks)) {
    if (recordId !== block.id) issues.push(`Block record ${recordId} does not match its id.`);
    if (block.id !== composition.rootBlockId && !block.parentId) issues.push(`Block ${block.id} has no parent.`);
    for (const childId of getBlockChildren(composition, block.id)) {
      references.set(childId, (references.get(childId) ?? 0) + 1);
      if (!composition.blocks[childId]) issues.push(`Block ${block.id} references missing child ${childId}.`);
    }
  }

  for (const block of Object.values(composition.blocks)) {
    if (block.id === composition.rootBlockId) continue;
    const parentBlock = block.parentId ? composition.blocks[block.parentId] : undefined;
    if (!parentBlock) {
      issues.push(`Block ${block.id} references missing parent ${block.parentId ?? '(none)'}.`);
      continue;
    }
    const location = getBlockLocation(composition, block.id);
    if (!location || location.parentId !== parentBlock.id) issues.push(`Block ${block.id} is not listed by its parent.`);
    if (references.get(block.id) !== 1) issues.push(`Block ${block.id} must appear in exactly one parent collection.`);
  }

  const reachable = new Set(getBlockOrder(composition));
  for (const block of Object.values(composition.blocks)) {
    if (!reachable.has(block.id)) issues.push(`Block ${block.id} is unreachable from the root.`);
  }
  return issues;
}

export function isContainerBlock(block: PlaygroundBlock | undefined): block is Extract<PlaygroundBlock, { kind: 'container' }> {
  return block?.kind === 'container';
}

export function isUiPatternBlock(block: PlaygroundBlock | undefined): block is Extract<PlaygroundBlock, { kind: 'ui-pattern' }> {
  return block?.kind === 'ui-pattern';
}
