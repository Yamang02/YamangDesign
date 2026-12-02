import type { PlaygroundComposition } from '@app/workbench-contract';
import { updateBlock } from './commands';
import { getBlockChildren } from './graph';
import styles from './playground.module.css';

interface PlaygroundControlsProps {
  readonly composition: PlaygroundComposition;
  readonly selectedBlockIds: readonly string[];
  readonly onCommit: (composition: PlaygroundComposition, label: string, mergeKey?: string) => void;
}

function numberValue(inputValue: string, fallback: number, maximum: number): number {
  const parsedValue = Number.parseFloat(inputValue);
  return Number.isFinite(parsedValue) ? Math.max(0, Math.min(maximum, parsedValue)) : fallback;
}

export function PlaygroundControls({ composition, selectedBlockIds, onCommit }: PlaygroundControlsProps) {
  const selectedBlocks = selectedBlockIds.map((blockId) => composition.blocks[blockId]).filter(Boolean);
  const block = selectedBlocks.length === 1 ? selectedBlocks[0] : undefined;

  const commitBlock = (blockId: string, label: string, update: Parameters<typeof updateBlock>[2], mergeKey?: string) => {
    onCommit(updateBlock(composition, blockId, update), label, mergeKey);
  };

  if (!block) {
    return (
      <section className={styles.controlsEmpty} aria-labelledby="playground-controls-heading">
        <h2 id="playground-controls-heading">Controls</h2>
        {selectedBlocks.length > 1
          ? <p>{selectedBlocks.length} blocks selected. Use the block menu to group, move, or delete them.</p>
          : <p>Select a block in the tree or canvas to edit its properties.</p>}
      </section>
    );
  }

  const labelId = `playground-label-${block.id}`;
  return (
    <section className={styles.controlsPanel} aria-labelledby="playground-controls-heading" data-testid="block-controls">
      <h2 id="playground-controls-heading">Controls</h2>
      <p className={styles.controlsBlockType}>{block.kind === 'ui-pattern' ? 'UI Pattern' : block.kind}</p>
      <div className={styles.fieldGroup}>
        <label htmlFor={labelId}>Block label</label>
        <input
          id={labelId}
          type="text"
          maxLength={80}
          value={block.label}
          onChange={(event) => commitBlock(block.id, 'Edit block label', (current) => ({ ...current, label: event.target.value }), `block:${block.id}:label`)}
        />
      </div>

      {block.kind === 'container' && (
        <>
          <div className={styles.fieldGroup}>
            <label htmlFor="playground-layout-kind">Layout</label>
            <select
              id="playground-layout-kind"
              value={block.layout.kind}
              onChange={(event) => {
                const layoutKind = event.target.value;
                if (layoutKind !== 'stack' && layoutKind !== 'row' && layoutKind !== 'grid') return;
                commitBlock(block.id, 'Change container layout', (current) => current.kind === 'container'
                  ? { ...current, layout: { ...current.layout, kind: layoutKind } }
                  : current);
              }}
            >
              <option value="stack">Stack</option>
              <option value="row">Row</option>
              <option value="grid">Grid</option>
            </select>
          </div>
          <div className={styles.fieldGroup}>
            <label htmlFor="playground-layout-gap">Gap (px)</label>
            <input
              id="playground-layout-gap"
              type="number"
              min={0}
              max={128}
              step={1}
              value={block.layout.gap ?? 0}
              onChange={(event) => commitBlock(block.id, 'Change container gap', (current) => current.kind === 'container'
                ? { ...current, layout: { ...current.layout, gap: numberValue(event.target.value, current.layout.gap ?? 0, 128) } }
                : current, `block:${block.id}:layout-gap`)}
            />
          </div>
          <div className={styles.fieldGroup}>
            <label htmlFor="playground-layout-padding">Padding (px)</label>
            <input
              id="playground-layout-padding"
              type="number"
              min={0}
              max={128}
              step={1}
              value={block.layout.padding ?? 0}
              onChange={(event) => commitBlock(block.id, 'Change container padding', (current) => current.kind === 'container'
                ? { ...current, layout: { ...current.layout, padding: numberValue(event.target.value, current.layout.padding ?? 0, 128) } }
                : current, `block:${block.id}:layout-padding`)}
            />
          </div>
          {block.layout.kind === 'grid' && (
            <div className={styles.fieldGroup}>
              <label htmlFor="playground-grid-columns">Columns</label>
              <input
                id="playground-grid-columns"
                type="number"
                min={1}
                max={12}
                value={block.layout.gridColumns ?? 2}
                onChange={(event) => commitBlock(block.id, 'Change grid columns', (current) => current.kind === 'container'
                  ? { ...current, layout: { ...current.layout, gridColumns: Math.max(1, Math.min(12, Math.round(numberValue(event.target.value, current.layout.gridColumns ?? 2, 12)))) } }
                  : current, `block:${block.id}:layout-columns`)}
              />
            </div>
          )}
        </>
      )}

      {block.kind === 'ui-pattern' && (
        <>
          <div className={styles.fieldGroup}>
            <label htmlFor="playground-pattern-recipe">Recipe</label>
            <select
              id="playground-pattern-recipe"
              value={block.assetId}
              disabled={getBlockChildren(composition, block.id).length > 0}
              onChange={(event) => {
                const assetId = event.target.value;
                if (assetId !== 'card' && assetId !== 'button' && assetId !== 'badge') return;
                const variants: Readonly<Record<string, string>> = assetId === 'card'
                  ? { emphasis: 'default' }
                  : assetId === 'button' ? { appearance: 'filled', size: 'md' } : {};
                commitBlock(block.id, 'Change UI Pattern recipe', (current) => current.kind === 'ui-pattern'
                  ? {
                    ...current,
                    assetId,
                    label: assetId === 'card' ? 'Card' : assetId === 'button' ? 'Button' : 'Badge',
                    variants,
                    slots: assetId === 'card' ? [{ slotId: 'content', label: 'Content', childBlockIds: [] }] : [],
                  }
                  : current);
              }}
            >
              <option value="card">Card</option>
              <option value="button">Button</option>
              <option value="badge">Badge</option>
            </select>
          </div>
          {block.assetId === 'card' && (
            <div className={styles.fieldGroup}>
              <label htmlFor="playground-pattern-emphasis">Emphasis</label>
              <select
                id="playground-pattern-emphasis"
                value={block.variants.emphasis ?? 'default'}
                onChange={(event) => commitBlock(block.id, 'Change Card emphasis', (current) => current.kind === 'ui-pattern'
                  ? { ...current, variants: { ...current.variants, emphasis: event.target.value } }
                  : current)}
              >
                <option value="default">Default</option>
                <option value="featured">Featured</option>
              </select>
            </div>
          )}
          {block.assetId === 'button' && (
            <div className={styles.fieldGroup}>
              <label htmlFor="playground-button-appearance">Appearance</label>
              <select
                id="playground-button-appearance"
                value={block.variants.appearance ?? 'filled'}
                onChange={(event) => commitBlock(block.id, 'Change Button appearance', (current) => current.kind === 'ui-pattern'
                  ? { ...current, variants: { ...current.variants, appearance: event.target.value } }
                  : current)}
              >
                <option value="filled">Filled</option>
                <option value="outline">Outline</option>
              </select>
            </div>
          )}
          {getBlockChildren(composition, block.id).length > 0 && <p className={styles.fieldHelp}>Remove slot children before changing this recipe.</p>}
        </>
      )}

      {block.kind === 'content' && (
        <div className={styles.fieldGroup}>
          <label htmlFor="playground-content-text">Content</label>
          <textarea
            id="playground-content-text"
            rows={5}
            maxLength={500}
            value={block.content.kind === 'image' ? block.content.alt : block.content.text}
            onChange={(event) => commitBlock(block.id, 'Edit content', (current) => current.kind === 'content'
              ? {
                ...current,
                content: current.content.kind === 'image'
                  ? { ...current.content, alt: event.target.value }
                  : { ...current.content, text: event.target.value },
              }
              : current, `block:${block.id}:content`)}
          />
          {block.content.kind === 'heading' && (
            <>
              <label htmlFor="playground-heading-level">Heading level</label>
              <select
                id="playground-heading-level"
                value={block.content.level}
                onChange={(event) => {
                  const level = Number(event.target.value);
                  if (level !== 1 && level !== 2 && level !== 3) return;
                  commitBlock(block.id, 'Change heading level', (current) => current.kind === 'content' && current.content.kind === 'heading'
                    ? { ...current, content: { ...current.content, level } }
                    : current);
                }}
              >
                <option value="1">Heading 1</option>
                <option value="2">Heading 2</option>
                <option value="3">Heading 3</option>
              </select>
            </>
          )}
        </div>
      )}
    </section>
  );
}
