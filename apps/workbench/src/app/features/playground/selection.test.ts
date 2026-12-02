import { describe, expect, it } from 'vitest';
import { selectBlock, toggleBlockSelection, clearSelection } from './selection';
import type { SelectionState } from '@app/workbench-contract';

const EMPTY_SELECTION: SelectionState = {
  selectedBlockIds: [],
  anchorBlockId: null,
  source: 'canvas',
};

describe('playground selection', () => {
  it('shares single selection behavior between canvas and tree sources', () => {
    expect(selectBlock(EMPTY_SELECTION, 'pattern-card', 'tree', ['root', 'pattern-card'])).toEqual({
      selectedBlockIds: ['pattern-card'],
      anchorBlockId: 'pattern-card',
      source: 'tree',
    });
  });

  it('selects the inclusive anchor range on shift selection', () => {
    const anchored = selectBlock(EMPTY_SELECTION, 'root', 'canvas', ['root', 'pattern-card', 'content-title']);
    expect(selectBlock(anchored, 'content-title', 'tree', ['root', 'pattern-card', 'content-title'], true).selectedBlockIds)
      .toEqual(['root', 'pattern-card', 'content-title']);
  });

  it('adds and removes a block with the keyboard toggle gesture', () => {
    const selected = toggleBlockSelection(EMPTY_SELECTION, 'pattern-card', 'tree');
    expect(selected.selectedBlockIds).toEqual(['pattern-card']);
    expect(toggleBlockSelection(selected, 'pattern-card', 'tree').selectedBlockIds).toEqual([]);
  });

  it('clears selection when the canvas background is selected', () => {
    expect(clearSelection('canvas')).toEqual({ selectedBlockIds: [], anchorBlockId: null, source: 'canvas' });
  });
});
