import { useRef } from 'react';
import type { PlaygroundComposition, SelectionState } from '@app/workbench-contract';
import { getBlockChildren, getBlockOrder } from './graph';
import styles from './playground.module.css';

interface PlaygroundTreeProps {
  readonly composition: PlaygroundComposition;
  readonly selection: SelectionState;
  readonly focusedBlockId: string;
  readonly onFocusBlock: (blockId: string) => void;
  readonly onSelect: (blockId: string, isRangeSelection: boolean, isToggleSelection: boolean) => void;
  readonly onRequestContextMenu: (blockId: string, source: 'tree', clientX: number, clientY: number, returnFocus: HTMLElement) => void;
}

function getBlockName(composition: PlaygroundComposition, blockId: string): string {
  const block = composition.blocks[blockId];
  if (!block) return blockId;
  return block.kind === 'ui-pattern' ? `${block.label} · UI Pattern` : `${block.label} · ${block.kind}`;
}

export function PlaygroundTree({
  composition,
  selection,
  focusedBlockId,
  onFocusBlock,
  onSelect,
  onRequestContextMenu,
}: PlaygroundTreeProps) {
  const treeItemRefs = useRef(new Map<string, HTMLButtonElement>());
  const blockOrder = getBlockOrder(composition);

  const focusAdjacentBlock = (blockId: string, direction: -1 | 1) => {
    const currentIndex = blockOrder.indexOf(blockId);
    const nextId = blockOrder[currentIndex + direction];
    if (nextId) {
      onFocusBlock(nextId);
      treeItemRefs.current.get(nextId)?.focus();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, blockId: string) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      focusAdjacentBlock(blockId, event.key === 'ArrowDown' ? 1 : -1);
      return;
    }
    if (event.key === ' ' || event.key === 'Spacebar') {
      event.preventDefault();
      onSelect(blockId, false, event.shiftKey);
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      onSelect(blockId, event.shiftKey, false);
      return;
    }
    if (event.key === 'F10' && event.shiftKey || event.key === 'ContextMenu') {
      event.preventDefault();
      const bounds = event.currentTarget.getBoundingClientRect();
      onRequestContextMenu(blockId, 'tree', bounds.left + 12, bounds.bottom, event.currentTarget);
    }
  };

  const renderTreeBlock = (blockId: string): React.ReactNode => {
    const childBlockIds = getBlockChildren(composition, blockId);
    const isSelected = selection.selectedBlockIds.includes(blockId);
    return (
      <li className={styles.treeItem} key={blockId}>
        <div className={styles.treeItemRow}>
          <button
            ref={(element) => {
              if (element) treeItemRefs.current.set(blockId, element);
              else treeItemRefs.current.delete(blockId);
            }}
            type="button"
            role="treeitem"
            aria-selected={isSelected}
            aria-expanded={childBlockIds.length > 0 ? true : undefined}
            aria-label={getBlockName(composition, blockId)}
            tabIndex={focusedBlockId === blockId ? 0 : -1}
            data-treeitem-id={blockId}
            data-parent-block-id={composition.blocks[blockId]?.parentId ?? ''}
            className={`${styles.treeItemButton} ${isSelected ? styles.treeItemSelected : ''}`}
            onFocus={() => onFocusBlock(blockId)}
            onClick={(event) => onSelect(blockId, event.shiftKey, false)}
            onContextMenu={(event) => {
              event.preventDefault();
              onRequestContextMenu(blockId, 'tree', event.clientX, event.clientY, event.currentTarget);
            }}
            onKeyDown={(event) => handleKeyDown(event, blockId)}
          >
            <span className={styles.treeBlockKind}>{composition.blocks[blockId]?.kind === 'ui-pattern' ? 'Pattern' : composition.blocks[blockId]?.kind}</span>
            <span className={styles.treeBlockLabel} data-testid="tree-block-label">{composition.blocks[blockId]?.label}</span>
          </button>
          <button
            type="button"
            className={styles.moreButton}
            aria-label={`Actions for ${composition.blocks[blockId]?.label ?? 'block'}`}
            onClick={(event) => {
              event.stopPropagation();
              const bounds = event.currentTarget.getBoundingClientRect();
              onRequestContextMenu(blockId, 'tree', bounds.left, bounds.bottom, event.currentTarget);
            }}
          >
            <span aria-hidden="true">⋯</span>
          </button>
        </div>
        {childBlockIds.length > 0 && (
          <ul role="group" className={styles.treeGroup}>
            {childBlockIds.map(renderTreeBlock)}
          </ul>
        )}
      </li>
    );
  };

  return (
    <ul role="tree" aria-label="Composition structure" aria-multiselectable="true" className={styles.tree}>
      {renderTreeBlock(composition.rootBlockId)}
    </ul>
  );
}
