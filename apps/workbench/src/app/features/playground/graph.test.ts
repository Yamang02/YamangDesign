import { describe, expect, it } from 'vitest';
import { PLAYGROUND_COMPOSITION_FIXTURE } from '@app/workbench-contract';
import { getBlockChildren, getBlockOrder, isBlockDescendant, validateComposition } from './graph';

describe('playground block graph', () => {
  it('accepts the P17 composition fixture and keeps the root container first', () => {
    expect(validateComposition(PLAYGROUND_COMPOSITION_FIXTURE)).toEqual([]);
    expect(getBlockOrder(PLAYGROUND_COMPOSITION_FIXTURE)).toEqual(['root', 'pattern-card', 'content-title']);
  });

  it('returns children across the declared pattern slots', () => {
    expect(getBlockChildren(PLAYGROUND_COMPOSITION_FIXTURE, 'pattern-card')).toEqual(['content-title']);
  });

  it('detects descendants without treating a block as its own descendant', () => {
    expect(isBlockDescendant(PLAYGROUND_COMPOSITION_FIXTURE, 'content-title', 'root')).toBe(true);
    expect(isBlockDescendant(PLAYGROUND_COMPOSITION_FIXTURE, 'root', 'root')).toBe(false);
  });
});
