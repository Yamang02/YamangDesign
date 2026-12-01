import { compositionMetadata } from '@yamang/design/experimental/composition';
import { contentMetadata } from '@yamang/design/experimental/content';
import { recipeMetadata } from '@yamang/design/experimental/recipes';
import type { ComparisonState, ContentBlock, PlaygroundBlock, PlaygroundComposition, PreviewCondition } from '@app/workbench-contract';
import contentStylesUrl from '@yamang/design/experimental/styles/content.css?url';
import compositionStylesUrl from '@yamang/design/experimental/styles/compositions.css?url';
import recipeStylesUrl from '@yamang/design/experimental/styles/recipes.css?url';
import tokenStylesUrl from '@yamang/design/experimental/styles/tokens.css?url';

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Readonly<Record<string, string>> = {
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    };
    return entities[character] ?? character;
  });
}

export function getSafeImageSource(source: string): string | null {
  const normalized = source.trim();
  if (/^(https?:\/\/|\.\/|\/[^/])/i.test(normalized)) return normalized;
  return null;
}

function renderContent(block: ContentBlock): string {
  if (block.content.kind === 'image') {
    const source = getSafeImageSource(block.content.src);
    return source
      ? `<img data-block-id="${escapeHtml(block.id)}" src="${escapeHtml(source)}" alt="${escapeHtml(block.content.alt)}">`
      : `<p data-block-id="${escapeHtml(block.id)}" class="${contentMetadata.find(({ definition }) => definition.kind === 'paragraph')?.rootClassName ?? ''}">Image source is not supported.</p>`;
  }
  if (block.content.kind === 'heading') {
    const headingClass = contentMetadata.find(({ definition }) => definition.kind === 'heading')?.rootClassName ?? '';
    return `<h${block.content.level} data-block-id="${escapeHtml(block.id)}" class="${headingClass}" data-variant-visual-level="${block.content.level}">${escapeHtml(block.content.text)}</h${block.content.level}>`;
  }
  const paragraphClass = contentMetadata.find(({ definition }) => definition.kind === 'paragraph')?.rootClassName ?? '';
  return `<p data-block-id="${escapeHtml(block.id)}" class="${paragraphClass}" data-variant-scale="medium">${escapeHtml(block.content.text)}</p>`;
}

function renderVariantAttributes(block: Extract<PlaygroundBlock, { kind: 'ui-pattern' }>): string {
  return Object.entries(block.variants)
    .filter(([key, value]) => /^[a-z][a-z0-9-]*$/.test(key) && /^[a-z0-9-]+$/.test(value))
    .map(([key, value]) => ` data-variant-${key}="${escapeHtml(value)}"`)
    .join('');
}

function renderBlock(composition: PlaygroundComposition, blockId: string): string {
  const block = composition.blocks[blockId];
  if (!block) return '';
  if (block.kind === 'content') return renderContent(block);

  if (block.kind === 'container') {
    const primitiveName = block.layout.kind === 'grid' ? 'grid' : block.layout.kind === 'row' ? 'stack' : 'stack';
    const metadata = compositionMetadata.find(({ definition }) => definition.primitive === primitiveName);
    const layoutVariant = primitiveName === 'stack'
      ? ` data-variant-direction="${block.layout.kind === 'row' ? 'horizontal' : 'vertical'}"`
      : '';
    const layoutStyles = [
      Number.isFinite(block.layout.gap) ? `gap:${block.layout.gap}px` : '',
      Number.isFinite(block.layout.padding) ? `padding:${block.layout.padding}px` : '',
      block.layout.kind === 'grid' && Number.isFinite(block.layout.gridColumns)
        ? `grid-template-columns:repeat(${Math.max(1, Math.min(12, block.layout.gridColumns ?? 1))},minmax(0,1fr))`
        : '',
    ].filter(Boolean).join(';');
    const children = block.childBlockIds.map((childId) => renderBlock(composition, childId)).join('');
    const contentClass = compositionMetadata.find(({ definition }) => definition.primitive === 'container')?.anatomy[0]?.className;
    return `<section data-block-id="${escapeHtml(block.id)}" class="${metadata?.rootClassName ?? ''}"${layoutVariant}${layoutStyles ? ` style="${layoutStyles}"` : ''}><div class="${contentClass ?? ''}">${children}</div></section>`;
  }

  const children = block.slots.flatMap((slot) => slot.childBlockIds).map((childId) => renderBlock(composition, childId)).join('');
  const label = escapeHtml(block.label);
  const commonAttributes = `data-block-id="${escapeHtml(block.id)}"${renderVariantAttributes(block)}`;
  if (block.assetId === 'button') {
    const buttonClass = recipeMetadata.button.rootClassName;
    return `<button type="button" class="${buttonClass}" ${commonAttributes} data-preview-action="true" aria-pressed="false">${children || label}</button>`;
  }
  if (block.assetId === 'badge') {
    return `<span class="${recipeMetadata.badge.rootClassName}" ${commonAttributes}>${children || label}</span>`;
  }
  if (block.assetId === 'card') {
    return `<article class="${recipeMetadata.card.rootClassName}" ${commonAttributes}>${children || `<h2 class="${recipeMetadata.card.anatomy[0]?.className ?? ''}">${label}</h2>`}</article>`;
  }
  return `<div ${commonAttributes} data-unresolved-pattern="${escapeHtml(block.assetId)}">${label}: recipe is not available in this build.</div>`;
}

function renderLocalOverrides(condition: PreviewCondition): string {
  return Object.entries(condition.localOverrides)
    .filter(([name, value]) => /^--ds-[a-z0-9-]+$/.test(name) && /^(#[\da-f]{3,8}|-?\d+(?:\.\d+)?(?:px|rem|em|%)?|var\(--ds-[a-z0-9-]+\))$/i.test(value))
    .map(([name, value]) => `${name}:${value}`)
    .join(';');
}

export function renderPreviewDocument(
  composition: PlaygroundComposition,
  comparison: ComparisonState,
  side: 'A' | 'B',
): string {
  const condition = comparison.conditions[side];
  const content = renderBlock(composition, composition.rootBlockId);
  const overrides = renderLocalOverrides(condition);
  const themeId = condition.themeDocumentId ?? '';
  const mode = escapeHtml(condition.modeId);
  const density = escapeHtml(condition.density);
  const colorScheme = mode === 'dark' ? 'dark' : 'light';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=${condition.logicalViewportWidth}, initial-scale=1"><title>Composition preview ${side}</title><link rel="stylesheet" href="${escapeHtml(tokenStylesUrl)}"><link rel="stylesheet" href="${escapeHtml(contentStylesUrl)}"><link rel="stylesheet" href="${escapeHtml(recipeStylesUrl)}"><link rel="stylesheet" href="${escapeHtml(compositionStylesUrl)}"><style>${overrides ? `:root{${overrides}}` : ''}body{margin:0;padding:24px;box-sizing:border-box;min-height:100vh;color-scheme:${colorScheme}}body[data-density="compact"]{--ds-spacing-4:var(--ds-spacing-3)}[data-preview-action][aria-pressed="true"]{filter:brightness(.88)}</style></head><body data-preview-side="${side}" data-theme-document-id="${escapeHtml(themeId)}" data-mode="${mode}" data-density="${density}" data-logical-viewport="${condition.logicalViewportWidth}"><main>${content}</main><script>document.addEventListener('click',function(event){var target=event.target instanceof Element?event.target.closest('[data-preview-action]'):null;if(!target)return;var pressed=target.getAttribute('aria-pressed')==='true';target.setAttribute('aria-pressed',String(!pressed));target.setAttribute('data-state-pressed',String(!pressed));});</script></body></html>`;
}
