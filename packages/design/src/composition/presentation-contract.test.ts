import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { portfolioPublicSliceInput } from '../fixtures/portfolio-public-slice.fixture.js';
import { sliceTokenNames } from '../contract/slice-token-names.js';
import { contentMetadata } from '../content/metadata.js';
import { compositionMetadata } from './metadata.js';
import { publicBreakpointDefinition } from './breakpoints.js';
const compositionCss = readFileSync(new URL('./compositions.css', import.meta.url), 'utf8');
const contentCss = readFileSync(new URL('../content/content.css', import.meta.url), 'utf8');
const breakpointSource = readFileSync(new URL('./breakpoints.ts', import.meta.url), 'utf8');
const compositionMetadataSource = readFileSync(new URL('./metadata.ts', import.meta.url), 'utf8');
const contentMetadataSource = readFileSync(new URL('../content/metadata.ts', import.meta.url), 'utf8');

const styleSheets = [
  { css: compositionCss, layer: 'ds.compositions' },
  { css: contentCss, layer: 'ds.content' },
] as const;

const presentationMetadata = [...compositionMetadata, ...contentMetadata];

const cssClasses = (css: string): ReadonlySet<string> => {
  const withoutLayerName = css.replace(/@layer\s+[^{]+\{/, '');
  return new Set(Array.from(withoutLayerName.matchAll(/\.([a-zA-Z][a-zA-Z0-9_-]*)/g), (match) => match[1]));
};

const declaredClasses = (): ReadonlySet<string> =>
  new Set(
    presentationMetadata.flatMap((metadata) => [
      metadata.rootClassName,
      ...metadata.anatomy.map((anatomy) => anatomy.className),
    ])
  );

const variantSelectors = (css: string): ReadonlySet<string> =>
  new Set(
    Array.from(
      css.matchAll(/\[data-variant-([a-z-]+)="([^"]+)"\]/g),
      (match: RegExpMatchArray) => match[1] + '=' + match[2]
    )
  );

const stateSelectors = (css: string): ReadonlySet<string> =>
  new Set(
    Array.from(css.matchAll(/\[(data-state-[a-z-]+)(?:="true")?\]/g), (match: RegExpMatchArray) => match[1])
  );

const declaredVariants = (): ReadonlySet<string> =>
  new Set(
    presentationMetadata.flatMap((metadata) =>
      metadata.variantAxes.flatMap((axis) => axis.values.map((value) => axis.id + '=' + value))
    )
  );

const declaredStates = (): ReadonlySet<string> =>
  new Set(presentationMetadata.flatMap((metadata) => metadata.visualStates.map((state) => state.attributeName)));

describe('P07 composition and content presentation contracts', () => {
  it('keeps the public breakpoint keys and media/container query values aligned', () => {
    expect(Object.keys(publicBreakpointDefinition)).toEqual(['md', 'lg']);
    expect(Object.values(publicBreakpointDefinition)).toEqual(['768px', '1024px']);

    const compositionQueries = Array.from(
      compositionCss.matchAll(/@(media|container)\s+[^{}]*\(min-width:\s*([^)]+)\)/g),
      (match: RegExpMatchArray) => ({ kind: match[1], value: match[2].trim() })
    );

    for (const kind of ['media', 'container']) {
      const values = compositionQueries
        .filter((query) => query.kind === kind)
        .map((query) => query.value);
      expect(new Set(values)).toEqual(new Set(Object.values(publicBreakpointDefinition)));
    }
    expect(compositionCss).not.toMatch(/@(media|container)[^{]*var\s*\(/);
  });

  it('defines only the metadata classes and variant values used by authored CSS', () => {
    const declared = declaredClasses();
    const used = new Set(styleSheets.flatMap(({ css }) => [...cssClasses(css)]));
    expect(used).toEqual(declared);
    expect(variantSelectors(compositionCss + contentCss)).toEqual(declaredVariants());
    expect(stateSelectors(compositionCss + contentCss)).toEqual(declaredStates());

    for (const metadata of presentationMetadata) {
      expect(metadata.definition.asset.lifecycle).toBe('candidate');
      expect(metadata.definition.asset.id).toMatch(/^(composition|content)\.[a-z-]+$/);
      expect(metadata.rootClassName).toBe('ds-' + metadata.definition.asset.id.split('.')[1]);
    }
  });

  it('keeps each stylesheet in its contract cascade layer', () => {
    for (const { css, layer } of styleSheets) {
      expect(
        Array.from(css.matchAll(/@layer\s+([a-z.]+)\s*\{/g), (match: RegExpMatchArray) => match[1])
      ).toEqual([layer]);
    }
  });

  it('references only slice tokens and preserves semantic content elements', () => {
    const tokenNames: ReadonlySet<string> = new Set(sliceTokenNames);
    for (const { css } of styleSheets) {
      const references = Array.from(
        css.matchAll(/var\(\s*(--ds-[a-z0-9-]+)/g),
        (match: RegExpMatchArray) => match[1]
      );
      expect(references.every((tokenName) => tokenNames.has(tokenName))).toBe(true);
    }

    expect(contentMetadata[0].semanticElements).toEqual(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']);
    expect(contentMetadata[0].variantAxes[0].id).toBe('visual-level');
    expect(contentMetadata[0].constraints[0]).toContain('HTML h1–h6');
    expect(contentMetadata[2].semanticElements).toEqual(['ul', 'ol', 'li']);
    expect(contentMetadata[3].semanticElements).toEqual(['pre', 'code']);
    expect(contentMetadata[4].semanticElements).toEqual(['table', 'caption', 'thead', 'tbody', 'th', 'td']);
    expect(contentMetadata[4].constraints.join(' ')).toContain('scope=col');
    for (const heading of ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']) {
      expect(contentCss).toContain(heading + '.ds-heading');
    }
    expect(contentCss).toContain('pre.ds-code-block');
    expect(contentCss).toContain('.ds-code-block__code');
    expect(contentCss).toContain('.ds-table__head');
    expect(contentCss).toContain('.ds-table__body');
    expect(contentCss).toContain('.ds-table__header-cell');
    expect(contentCss).toContain('.ds-table__cell');
  });

  it('provides the portfolio 1/2/3 column grid from base, md, and lg values', () => {
    const grid = compositionMetadata.find((metadata) => metadata.definition.primitive === 'grid');
    expect(grid?.definition.options.columns).toEqual({ base: 1, md: 2, lg: 3 });
    expect(portfolioPublicSliceInput.compositions[1].options.columns).toEqual({
      sm: 1,
      md: 2,
      lg: 3,
    });
    expect(portfolioPublicSliceInput.compositions[1].options.breakpoints).toEqual({
      md: publicBreakpointDefinition.md,
      lg: publicBreakpointDefinition.lg,
    });
    expect(compositionCss).toContain('grid-template-columns: minmax(0, 1fr)');
    expect(compositionCss).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))');
    expect(compositionCss).toContain('grid-template-columns: repeat(3, minmax(0, 1fr))');
  });

  it('isolates narrow code and table overflow in their scroll wrapper anatomy', () => {
    expect(contentCss).toMatch(/\.ds-code-block__scroll\s*\{[^}]*overflow-x:\s*auto/s);
    expect(contentCss).toMatch(/\.ds-table__scroll\s*\{[^}]*overflow-x:\s*auto/s);
    expect(contentCss).toMatch(/\.ds-paragraph\s*\{[^}]*overflow-wrap:\s*anywhere/s);
    expect(contentCss).toMatch(/\.ds-table__header-cell,\s*\.ds-table__cell\s*\{[^}]*overflow-wrap:\s*anywhere/s);
    expect(contentMetadata[3].constraints.join(' ')).toContain('공백과 긴 토큰을 유지');
    expect(contentMetadata[4].constraints.join(' ')).toContain('긴 단어와 URL');
  });

  it('keeps presentation sources free from React and DOM runtime imports', () => {
    expect([breakpointSource, compositionMetadataSource, contentMetadataSource].join('\n')).not.toMatch(
      /from\s+['"](?:react|react-dom|@headlessui\/[^'"]+)['"]|\b(?:window|document|HTMLElement)\b/
    );
  });
});
