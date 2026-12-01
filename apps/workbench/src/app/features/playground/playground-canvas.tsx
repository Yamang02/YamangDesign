import { useState } from 'react';
import type { DragEvent, MouseEvent, ReactNode } from 'react';
import { compositionMetadata } from '@yamang/design/experimental/composition';
import { contentMetadata } from '@yamang/design/experimental/content';
import { recipeMetadata } from '@yamang/design/experimental/recipes';
import type { PlaygroundComposition } from '@app/workbench-contract';
import { getBlockChildren } from './graph';
import { getSafeImageSource } from './preview-document';
import styles from './playground.module.css';

interface DropIndicator {
  readonly blockId: string;
  readonly placement: 'before' | 'after' | 'inside';
}

interface PlaygroundCanvasProps {
  readonly composition: PlaygroundComposition;
  readonly selectedBlockIds: readonly string[];
  readonly onSelect: (blockId: string, isRangeSelection: boolean) => void;
  readonly onClearSelection: () => void;
  readonly onRequestContextMenu: (blockId: string, source: 'canvas', clientX: number, clientY: number, returnFocus: HTMLElement) => void;
  readonly onMoveBlocks: (sourceBlockIds: readonly string[], targetBlockId: string, placement: 'before' | 'after' | 'inside') => void;
}

function patternAttributes(variants: Readonly<Record<string, string>>): Record<string, string> {
  return Object.fromEntries(Object.entries(variants).map(([name, value]) => [`data-variant-${name}`, value]));
}

export function PlaygroundCanvas({
  composition,
  selectedBlockIds,
  onSelect,
  onClearSelection,
  onRequestContextMenu,
  onMoveBlocks,
}: PlaygroundCanvasProps) {
  const [dropIndicator, setDropIndicator] = useState<DropIndicator | null>(null);

  const renderBlock = (blockId: string): ReactNode => {
    const block = composition.blocks[blockId];
    if (!block) return null;
    const children = getBlockChildren(composition, blockId).map((childId) => renderBlock(childId));
    const isSelected = selectedBlockIds.includes(blockId);
    const indicatorClass = dropIndicator?.blockId === blockId
      ? dropIndicator.placement === 'inside' ? styles.dropInside : dropIndicator.placement === 'before' ? styles.dropBefore : styles.dropAfter
      : '';
    const wrapperClass = `${styles.canvasBlock} ${isSelected ? styles.canvasBlockSelected : ''} ${indicatorClass}`;
    let content: ReactNode;

    if (block.kind === 'container') {
      const metadataPrimitive = block.layout.kind === 'grid' ? 'grid' : 'stack';
      const layoutMetadata = compositionMetadata.find(({ definition }) => definition.primitive === metadataPrimitive);
      const containerMetadata = compositionMetadata.find(({ definition }) => definition.primitive === 'container');
      const layoutStyles = {
        gap: block.layout.gap,
        padding: block.layout.padding,
        gridTemplateColumns: block.layout.kind === 'grid' && block.layout.gridColumns
          ? `repeat(${block.layout.gridColumns}, minmax(0, 1fr))`
          : undefined,
      };
      content = (
        <section
          className={containerMetadata?.rootClassName}
          data-variant-width={block.layout.width === 'full' ? 'full' : 'wide'}
          data-layout={block.layout.kind}
        >
          <div
            className={`${containerMetadata?.anatomy[0]?.className ?? ''} ${layoutMetadata?.rootClassName ?? ''}`}
            data-variant-direction={block.layout.kind === 'row' ? 'horizontal' : 'vertical'}
            style={layoutStyles}
          >
            {children}
          </div>
        </section>
      );
    } else if (block.kind === 'ui-pattern') {
      const variantProps = patternAttributes(block.variants);
      if (block.assetId === 'button') {
        content = <button type="button" className={recipeMetadata.button.rootClassName} {...variantProps}>{children.length > 0 ? children : block.label}</button>;
      } else if (block.assetId === 'badge') {
        content = <span className={recipeMetadata.badge.rootClassName} {...variantProps}>{children.length > 0 ? children : block.label}</span>;
      } else if (block.assetId === 'card') {
        content = <article className={recipeMetadata.card.rootClassName} {...variantProps}>{children.length > 0 ? children : <h2 className={recipeMetadata.card.anatomy[0]?.className}>{block.label}</h2>}</article>;
      } else {
        content = <div data-unresolved-pattern={block.assetId}>{block.label}: recipe unavailable</div>;
      }
    } else if (block.content.kind === 'heading') {
      const headingClass = contentMetadata.find(({ definition }) => definition.kind === 'heading')?.rootClassName;
      const HeadingTag = `h${block.content.level}` as 'h1' | 'h2' | 'h3';
      content = <HeadingTag className={headingClass} data-variant-visual-level={block.content.level}>{block.content.text}</HeadingTag>;
    } else if (block.content.kind === 'image') {
      const imageSource = getSafeImageSource(block.content.src);
      content = imageSource ? <img src={imageSource} alt={block.content.alt} /> : <p>Image source is not supported.</p>;
    } else {
      const paragraphClass = contentMetadata.find(({ definition }) => definition.kind === 'paragraph')?.rootClassName;
      content = <p className={paragraphClass} data-variant-scale="medium">{block.content.text}</p>;
    }

    return (
        <div
        key={blockId}
        role="group"
        tabIndex={0}
        aria-label={`${block.label}, ${block.kind}`}
          data-selected={isSelected}
        draggable
        data-block-id={block.id}
        data-block-kind={block.kind}
        className={wrapperClass}
        onClick={(event: MouseEvent<HTMLDivElement>) => {
          event.preventDefault();
          event.stopPropagation();
          onSelect(block.id, event.shiftKey);
        }}
        onContextMenu={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onRequestContextMenu(block.id, 'canvas', event.clientX, event.clientY, event.currentTarget);
        }}
        onDragStart={(event: DragEvent<HTMLDivElement>) => {
          event.stopPropagation();
          const sourceIds = selectedBlockIds.includes(block.id) ? selectedBlockIds : [block.id];
          event.dataTransfer.setData('application/x-yamang-blocks', JSON.stringify(sourceIds));
          event.dataTransfer.effectAllowed = 'move';
        }}
        onDragOver={(event) => {
          event.stopPropagation();
          event.preventDefault();
          const bounds = event.currentTarget.getBoundingClientRect();
          const relativeY = bounds.height > 0 ? (event.clientY - bounds.top) / bounds.height : 0.5;
          const hasChildren = getBlockChildren(composition, block.id).length > 0 || block.kind === 'container' || block.kind === 'ui-pattern';
          const placement = hasChildren && relativeY > 0.25 && relativeY < 0.75
            ? 'inside'
            : relativeY < 0.5 ? 'before' : 'after';
          setDropIndicator({ blockId: block.id, placement });
        }}
        onDragLeave={(event) => {
          event.stopPropagation();
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDropIndicator(null);
        }}
        onDrop={(event) => {
          event.stopPropagation();
          event.preventDefault();
          const serializedIds = event.dataTransfer.getData('application/x-yamang-blocks');
          let sourceIds: unknown;
          try {
            sourceIds = JSON.parse(serializedIds);
          } catch {
            sourceIds = null;
          }
          if (Array.isArray(sourceIds) && sourceIds.every((sourceId) => typeof sourceId === 'string')) {
            const relativeY = event.currentTarget.getBoundingClientRect().height > 0
              ? (event.clientY - event.currentTarget.getBoundingClientRect().top) / event.currentTarget.getBoundingClientRect().height
              : 0.5;
            const placement = dropIndicator?.blockId === block.id
              ? dropIndicator.placement
              : relativeY < 0.25 ? 'before' : relativeY > 0.75 ? 'after' : 'inside';
            onMoveBlocks(sourceIds, block.id, placement);
          }
          setDropIndicator(null);
        }}
      >
        <div className={styles.blockToolbar}>
          <span className={styles.blockLabel}>{block.label}</span>
          <button
            type="button"
            className={styles.moreButton}
            aria-label={`Actions for ${block.label}`}
            onClick={(event) => {
              event.stopPropagation();
              const bounds = event.currentTarget.getBoundingClientRect();
              onRequestContextMenu(block.id, 'canvas', bounds.left, bounds.bottom, event.currentTarget);
            }}
          >
            <span aria-hidden="true">⋯</span>
          </button>
        </div>
        <div className={styles.blockPreview}>{content}</div>
      </div>
    );
  };

  return (
    <div
      className={styles.canvasSurface}
      data-testid="composition-canvas"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClearSelection();
      }}
    >
      <div className={styles.canvasHint}>Click to select · Shift+Click to select a range · Drag to move</div>
      {renderBlock(composition.rootBlockId)}
    </div>
  );
}
