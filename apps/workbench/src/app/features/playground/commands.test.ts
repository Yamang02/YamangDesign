import { describe, expect, it } from 'vitest';
import { PLAYGROUND_COMPOSITION_FIXTURE } from '@app/workbench-contract';
import { addBlock, deleteBlocks, getActionAvailability, groupBlocks, moveBlocks, ungroupBlock } from './commands';
import type { ContentBlock, SelectionState } from '@app/workbench-contract';

const CONTENT_BLOCK: ContentBlock = {
  id: 'content-description',
  kind: 'content',
  parentId: 'root',
  label: 'Description',
  content: { kind: 'text', text: 'Composition preview text.' },
};

describe('playground commands', () => {
  it('adds content to a container and updates both sides of the graph', () => {
    const result = addBlock(PLAYGROUND_COMPOSITION_FIXTURE, 'root', CONTENT_BLOCK);
    expect(result.blocks.root?.kind === 'container' && result.blocks.root.childBlockIds).toContain('content-description');
    expect(result.blocks['content-description']?.parentId).toBe('root');
    expect(result.blocks).not.toBe(PLAYGROUND_COMPOSITION_FIXTURE.blocks);
  });

  it('rejects moving a container into its own descendant', () => {
    expect(moveBlocks(PLAYGROUND_COMPOSITION_FIXTURE, {
      sourceBlockIds: ['pattern-card'], targetBlockId: 'content-title', placement: 'inside',
    })).toEqual(PLAYGROUND_COMPOSITION_FIXTURE);
  });

  it('moves a sibling after the requested target', () => {
    const withSibling = addBlock(PLAYGROUND_COMPOSITION_FIXTURE, 'root', CONTENT_BLOCK);
    const moved = moveBlocks(withSibling, {
      sourceBlockIds: ['pattern-card'], targetBlockId: 'content-description', placement: 'after',
    });
    expect(moved.blocks.root?.kind === 'container' && moved.blocks.root.childBlockIds)
      .toEqual(['content-description', 'pattern-card']);
  });

  it('moves a block into a nested Container and updates its parent link', () => {
    const withContainer = addBlock(PLAYGROUND_COMPOSITION_FIXTURE, 'root', {
      id: 'container-nested',
      kind: 'container',
      parentId: 'root',
      label: 'Nested',
      childBlockIds: [],
      layout: { kind: 'stack', gap: 16, padding: 16, alignItems: 'stretch', justifyContent: 'start', wrap: false, width: 'full' },
    });
    const withContent = addBlock(withContainer, 'root', CONTENT_BLOCK);
    const moved = moveBlocks(withContent, {
      sourceBlockIds: ['content-description'], targetBlockId: 'container-nested', placement: 'inside',
    });
    expect(moved.blocks['container-nested']?.kind === 'container' && moved.blocks['container-nested'].childBlockIds)
      .toEqual(['content-description']);
    expect(moved.blocks['content-description']?.parentId).toBe('container-nested');
  });

  it('groups siblings into a container and can ungroup them atomically', () => {
    const withSibling = addBlock(PLAYGROUND_COMPOSITION_FIXTURE, 'root', CONTENT_BLOCK);
    const grouped = groupBlocks(withSibling, ['pattern-card', 'content-description'], 'group-one');
    expect(grouped.blocks.root?.kind === 'container' && grouped.blocks.root.childBlockIds).toEqual(['group-one']);
    const ungrouped = ungroupBlock(grouped, 'group-one');
    const rootBlock = ungrouped.blocks.root;
    expect(rootBlock?.kind === 'container' ? rootBlock.childBlockIds : []).toEqual(['pattern-card', 'content-description']);
  });

  it('keeps the root container undeletable and exposes the reason in context actions', () => {
    const rootSelection: SelectionState = { selectedBlockIds: ['root'], anchorBlockId: 'root', source: 'tree' };
    const availability = getActionAvailability(PLAYGROUND_COMPOSITION_FIXTURE, rootSelection, 'root');
    expect(availability.find(({ action }) => action === 'delete')).toMatchObject({
      isEnabled: false,
      disabledReason: expect.any(String),
    });
    expect(deleteBlocks(PLAYGROUND_COMPOSITION_FIXTURE, ['root'])).toEqual(PLAYGROUND_COMPOSITION_FIXTURE);
  });
});
