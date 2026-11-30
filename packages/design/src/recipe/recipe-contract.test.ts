import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { sliceTokenNames } from '../contract/slice-token-names.js';
import { portfolioPublicSliceInput } from '../fixtures/portfolio-public-slice.fixture.js';
import { recipeMetadata, type RecipeName } from './recipe-metadata.js';
import { recipePresentationFixture } from './recipe-presentation.fixture.js';

const recipeDirectory = dirname(fileURLToPath(import.meta.url));
const recipeCss = readFileSync(join(recipeDirectory, 'recipes.css'), 'utf8');

type ParsedSelector = {
  readonly recipeId: RecipeName;
  readonly selector: string;
  readonly classes: ReadonlyArray<string>;
  readonly declarations: ReadonlyArray<string>;
  readonly variants: ReadonlyArray<{ readonly axis: string; readonly value: string }>;
  readonly states: ReadonlyArray<string>;
};

type AuthoredCssRule = {
  readonly selectors: ReadonlyArray<string>;
  readonly declarations: ReadonlyArray<string>;
};

type CssBlock = {
  readonly prelude: string;
  readonly isAtRule: boolean;
  readonly declarations: string[];
};

const recipeNames = Object.keys(recipeMetadata) as RecipeName[];

const listRecipeSourceFiles = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(directory, entry.name);
    return entry.isDirectory() ? listRecipeSourceFiles(entryPath) : [entryPath];
  });

const collectStyleRules = (cssText: string): AuthoredCssRule[] => {
  const atLayerNames = [...cssText.matchAll(/@layer\s+([^\s{;]+)/gu)].map((match) => match[1]);
  expect(atLayerNames).toEqual(['ds.recipes']);
  expect(cssText.trimStart()).toMatch(/^@layer\s+ds\.recipes\s*\{/u);
  expect(cssText.trimEnd()).toMatch(/\}\s*$/u);

  const rules: AuthoredCssRule[] = [];
  const blockStack: CssBlock[] = [];
  let segmentStart = 0;

  for (let index = 0; index < cssText.length; index += 1) {
    const character = cssText[index];

    if (character === '{') {
      const prelude = cssText.slice(segmentStart, index).trim();
      expect(prelude.length).toBeGreaterThan(0);

      const isAtRule = prelude.startsWith('@');
      if (!isAtRule) {
        expect(blockStack.some((block) => block.prelude.startsWith('@layer ds.recipes'))).toBe(true);
      }
      blockStack.push({ prelude, isAtRule, declarations: [] });

      segmentStart = index + 1;
      continue;
    }

    if (character === ';') {
      const currentBlock = blockStack.at(-1);
      const declaration = cssText.slice(segmentStart, index).trim();
      if (currentBlock && !currentBlock.isAtRule && declaration.length > 0) {
        currentBlock.declarations.push(declaration);
      }
      segmentStart = index + 1;
      continue;
    }

    if (character === '}') {
      expect(blockStack.length).toBeGreaterThan(0);
      const currentBlock = blockStack.pop();
      const trailingDeclaration = cssText.slice(segmentStart, index).trim();
      if (currentBlock && !currentBlock.isAtRule) {
        if (trailingDeclaration.length > 0) currentBlock.declarations.push(trailingDeclaration);
        rules.push({
          selectors: currentBlock.prelude.split(',').map((selector) => selector.trim()),
          declarations: currentBlock.declarations,
        });
      }
      segmentStart = index + 1;
      continue;
    }
  }

  expect(blockStack).toEqual([]);
  return rules;
};

const parseRecipeSelectors = (rules: ReadonlyArray<AuthoredCssRule>): ParsedSelector[] =>
  rules.flatMap(({ selectors, declarations }) => selectors.map((selector) => {
    const classes = [...selector.matchAll(/\.([a-zA-Z_][a-zA-Z0-9_-]*)/gu)].map((match) => match[1]);
    const matchingRecipeNames = recipeNames.filter((recipeId) =>
      classes.includes(recipeMetadata[recipeId].rootClassName) ||
      recipeMetadata[recipeId].anatomy.some(({ className }) => classes.includes(className))
    );
    expect(matchingRecipeNames, `selector has no matching recipe root: ${selector}`).toHaveLength(1);

    const variantAttributes = [...selector.matchAll(/\[data-variant-[^\]]+\]/gu)].map((match) => match[0]);
    const variants = variantAttributes.map((attribute) => {
      const parsedAttribute = attribute.match(/^\[data-variant-([a-z][a-z0-9-]*)="([a-z][a-z0-9-]*)"\]$/u);
      expect(parsedAttribute).not.toBeNull();
      return { axis: parsedAttribute?.[1] ?? '', value: parsedAttribute?.[2] ?? '' };
    });

    const stateAttributes = [...selector.matchAll(/\[data-state-[^\]]+\]/gu)].map((match) => match[0]);
    const states = stateAttributes.map((attribute) => {
      const parsedAttribute = attribute.match(/^\[data-state-([a-z][a-z0-9-]*)="true"\]$/u);
      expect(parsedAttribute).not.toBeNull();
      return parsedAttribute?.[1] ?? '';
    });

    return {
      recipeId: matchingRecipeNames[0],
      selector,
      classes,
      declarations,
      variants,
      states,
    };
  }));

const styleRules = collectStyleRules(recipeCss);
const parsedSelectors = parseRecipeSelectors(styleRules);

describe('recipe presentation contract', () => {
  it('keeps every authored CSS token inside the frozen slice token contract', () => {
    const allowedTokens = new Set<string>(sliceTokenNames);
    const authoredTokens = [...recipeCss.matchAll(/var\(\s*(--ds-[a-zA-Z0-9_-]+)\s*\)/gu)].map(
      (match) => match[1]
    );

    expect(authoredTokens.length).toBeGreaterThan(0);
    expect([...new Set(authoredTokens)].filter((tokenName) => !allowedTokens.has(tokenName))).toEqual([]);
  });

  it('uses token values for colors and dimensions and disables transitions for reduced motion', () => {
    const colorDeclarations = [...recipeCss.matchAll(/^\s*(?:color|background-color|border-color)\s*:\s*([^;]+);/gmu)]
      .map((match) => match[1].trim());

    expect(colorDeclarations.length).toBeGreaterThan(0);
    expect(colorDeclarations.every((value) => /^var\(--ds-[a-zA-Z0-9_-]+\)$/u.test(value))).toBe(true);
    expect(recipeCss).not.toMatch(/#[0-9a-f]{3,8}\b|(?:rgba?|hsla?)\(/iu);
    expect(recipeCss).not.toMatch(/(?:^|[\s:(,])(?:0|1)(?:\.\d+)?(?:px|rem|em|%|vh|vw|ch|s|ms)\b/imu);
    expect(recipeCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(recipeCss).toMatch(/transition:\s*none;/u);
  });

  it('matches CSS selectors to metadata and distinguishes every value on each variant axis', () => {
    for (const recipeId of recipeNames) {
      const metadata = recipeMetadata[recipeId];
      const recipeSelectors = parsedSelectors.filter(({ recipeId: selectorRecipeId }) => selectorRecipeId === recipeId);
      expect(recipeSelectors.length).toBeGreaterThan(0);
      expect(recipeSelectors.some(({ classes }) => classes.includes(metadata.rootClassName))).toBe(true);

      const declaredClasses = new Set<string>([
        metadata.rootClassName,
        ...metadata.anatomy.map(({ className }) => className),
      ]);
      for (const parsedSelector of recipeSelectors) {
        for (const className of parsedSelector.classes) expect(declaredClasses.has(className)).toBe(true);

        for (const { axis, value } of parsedSelector.variants) {
          const declaredAxis = metadata.variantAxes.find(({ id }) => id === axis);
          expect(declaredAxis?.values).toContain(value);
        }

        for (const stateId of parsedSelector.states) {
          expect(metadata.visualStates.some(({ id }) => id === stateId)).toBe(true);
        }
      }

      for (const anatomy of metadata.anatomy) {
        expect(
          recipeSelectors.some(({ classes }) => classes.includes(anatomy.className))
        ).toBe(true);
      }

      for (const axis of metadata.variantAxes) {
        const authoredValues = new Set(
          recipeSelectors.flatMap(({ variants }) =>
            variants.filter(({ axis: selectorAxis }) => selectorAxis === axis.id).map(({ value }) => value)
          )
        );
        expect([...authoredValues].sort()).toEqual([...axis.values].sort());

        const declarationSignatures = axis.values.map((value) => {
          const declarations = new Set(
            recipeSelectors
              .filter(({ variants }) =>
                variants.some((variant) => variant.axis === axis.id && variant.value === value)
              )
              .flatMap(({ declarations }) => declarations)
          );
          expect(declarations.size, `${recipeId}.${axis.id}=${value} must have authored declarations`).toBeGreaterThan(0);
          return [...declarations].sort().join('\n');
        });
        expect(
          new Set(declarationSignatures).size,
          `${recipeId}.${axis.id} values must have distinct declaration sets`
        ).toBe(axis.values.length);
      }

      const nativePseudoByState: Readonly<Record<string, string>> = {
        hovered: ':hover',
        focused: ':focus-visible',
        pressed: ':active',
        disabled: ':disabled',
        invalid: ':invalid',
      };

      for (const state of metadata.visualStates) {
        expect(
          recipeSelectors.some(({ selector }) => selector.includes(`[${state.attributeName}="true"]`))
        ).toBe(true);
        const nativePseudo = nativePseudoByState[state.id];
        if (nativePseudo) {
          expect(
            recipeSelectors.some(({ selector }) => selector.includes(nativePseudo))
          ).toBe(true);
        }
      }
    }
  });

  it('validates free variant combinations, recommended presets, and the shared recipe fixture', () => {
    expect(recipePresentationFixture.themeId).toBe(portfolioPublicSliceInput.resolution.theme.id);
    expect(recipePresentationFixture.modeId).toBe(portfolioPublicSliceInput.resolution.mode?.id);

    for (const recipeId of recipeNames) {
      const { asset } = recipeMetadata[recipeId];
      expect(asset).toMatchObject({
        id: `recipe.${recipeId}`,
        level: 'recipe',
        lifecycle: 'candidate',
        isPublic: true,
        packageIncluded: false,
        references: [],
      });
    }

    for (const sharedRecipe of portfolioPublicSliceInput.recipes) {
      const recipeId = sharedRecipe.asset.id.replace('recipe.', '') as RecipeName;
      const metadata = recipeMetadata[recipeId];
      expect(metadata).toBeDefined();

      if (recipeId === 'badge') {
        expect(metadata.variantAxes).toEqual([]);
        expect(metadata.variantPresets).toEqual([]);
        continue;
      }

      for (const sharedAxis of sharedRecipe.variantAxes) {
        const localAxis = metadata.variantAxes.find(({ id }) => id === sharedAxis.id);
        expect(localAxis?.values).toEqual(sharedAxis.values);
      }
    }

    for (const sample of recipePresentationFixture.samples) {
      const metadata = recipeMetadata[sample.recipeId];
      for (const [axisId, value] of Object.entries(sample.variantValues)) {
        const axis = metadata.variantAxes.find(({ id }) => id === axisId);
        expect(axis?.values).toContain(value);
        expect(
          parsedSelectors.some(
            ({ recipeId, variants }) =>
              recipeId === sample.recipeId && variants.some((variant) => variant.axis === axisId && variant.value === value)
          )
        ).toBe(true);
      }

      for (const stateId of sample.stateIds) {
        expect(metadata.visualStates.some(({ id }) => id === stateId)).toBe(true);
      }

      if (sample.presetId) {
        const preset = metadata.variantPresets.find(({ id }) => id === sample.presetId);
        expect(preset).toBeDefined();
        expect(preset?.values).toEqual(sample.variantValues);
      }
    }

    for (const recipeId of recipeNames) {
      const metadata = recipeMetadata[recipeId];
      for (const preset of metadata.variantPresets) {
        for (const [axisId, value] of Object.entries(preset.values)) {
          expect(metadata.variantAxes.find(({ id }) => id === axisId)?.values).toContain(value);
        }
      }
    }
  });

  it('declares contrast pairs while leaving numeric contrast verification to P10', () => {
    const allowedTokens = new Set<string>(sliceTokenNames);
    const contrastPairPattern = /Contrast pair: foreground (--ds-[a-zA-Z0-9_-]+) \/ background (--ds-[a-zA-Z0-9_-]+);/u;

    for (const recipeId of recipeNames) {
      const verification = recipeMetadata[recipeId].verification ?? [];
      const contrastEntries = verification.filter((entry) => entry.startsWith('Contrast pair:'));
      expect(contrastEntries.length).toBeGreaterThan(0);

      for (const entry of contrastEntries) {
        const contrastPair = entry.match(contrastPairPattern);
        expect(contrastPair).not.toBeNull();
        expect(allowedTokens.has(contrastPair?.[1] ?? '')).toBe(true);
        expect(allowedTokens.has(contrastPair?.[2] ?? '')).toBe(true);
        expect(entry).toContain('수치 검증은 P05 값 확정 후 P10에서 수행한다.');
      }
    }
  });

  it('keeps all CSS rules inside ds.recipes and imports no React, RAC, or DOM modules', () => {
    const sourceFiles = listRecipeSourceFiles(recipeDirectory).filter((filePath) => /\.(?:[cm]?js|[cm]?ts)$/u.test(filePath));
    const forbiddenImportPattern = /(?:^|[/@-])(?:react(?:-dom)?|react-aria|dom|jsdom)(?:$|[/@-])/iu;
    const importPattern = /(?:\bfrom\s*|\bimport\s*(?:\(\s*)?|\brequire\s*\()\s*['"]([^'"]+)['"]/gu;

    for (const filePath of sourceFiles) {
      const source = readFileSync(filePath, 'utf8');
      const importSpecifiers = [...source.matchAll(importPattern)].map((match) => match[1]);
      expect(importSpecifiers.filter((specifier) => forbiddenImportPattern.test(specifier))).toEqual([]);
    }

    expect(styleRules.length).toBeGreaterThan(0);
  });
});
