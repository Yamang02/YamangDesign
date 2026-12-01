import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { portfolioPublicSliceInput } from '../src/fixtures/portfolio-public-slice.fixture.js';

const packageRoot = resolve(import.meta.dirname, '..');
const outputRoot = resolve(packageRoot, 'dist');
const readJson = async (path: string): Promise<Record<string, unknown>> => JSON.parse(await readFile(path, 'utf8')) as Record<string, unknown>;
const parseCssVariables = (css: string): Record<string, string> => Object.fromEntries(
  [...css.matchAll(/^\s*(--ds-[a-z0-9-]+):\s*(.+);$/gm)].map(([, name, value]) => [name, value])
);

describe('generated package artifacts', () => {
  it('keeps candidate assets out of the stable channel while exposing resolver code', async () => {
    const manifest = await readJson(resolve(outputRoot, 'package/json/manifest.json'));
    expect(manifest.channel).toBe('stable');
    expect(manifest.semverGuarantee).toBe('semver');
    expect(manifest.assets).toEqual([]);

    const foundation = await import(pathToFileURL(resolve(outputRoot, 'package/foundation/index.js')).href);
    expect(typeof foundation.resolveTheme).toBe('function');
    expect(foundation).not.toHaveProperty('defaultPaletteDefinition');
    expect(foundation).not.toHaveProperty('defaultThemePreset');

    const css = await readFile(resolve(outputRoot, 'package/styles/recipes.css'), 'utf8');
    const recipes = await readJson(resolve(outputRoot, 'package/json/recipes.json'));
    expect(css).toBe('@layer ds.recipes {}\n');
    expect(recipes).toEqual({});
  });

  it('includes Candidate assets and documents the experimental compatibility boundary', async () => {
    const experimentalRoot = resolve(outputRoot, 'experimental');
    const manifest = await readJson(resolve(experimentalRoot, 'json/manifest.json'));
    expect(manifest.channel).toBe('experimental');
    expect(manifest.semverGuarantee).toBe('none');
    expect(manifest.compatibilityNote).toContain('Patch or Minor');
    expect(manifest.assets).toHaveLength(20);

    const recipeModule = await import(pathToFileURL(resolve(experimentalRoot, 'recipes/index.js')).href);
    expect(recipeModule.recipeNames).toHaveLength(5);
    expect(recipeModule.recipeMetadata.button.asset.lifecycle).toBe('candidate');
  });

  it('matches resolver, preset CSS and tokens.json values for the same experimental input', async () => {
    const experimentalRoot = resolve(outputRoot, 'experimental');

    const resolver = await import(pathToFileURL(resolve(experimentalRoot, 'foundation/theme-resolver.js')).href);
    const resolution = resolver.resolveTheme(portfolioPublicSliceInput.resolution);
    expect(resolution.status).toBe('resolved');
    if (resolution.status !== 'resolved') throw new Error('Experimental fixture failed to resolve.');

    const css = await readFile(resolve(experimentalRoot, 'styles/presets/preset.portfolio-public-default.css'), 'utf8');
    const tokens = await readJson(resolve(experimentalRoot, 'json/tokens.json'));
    const presetTokens = (tokens.presets as Record<string, { cssVariables: Record<string, string> }>)[
      'preset.portfolio-public-default'
    ];

    expect(css.startsWith('@layer ds.tokens {')).toBe(true);
    expect(parseCssVariables(css)).toEqual(resolution.resolvedTheme.cssVariables);
    expect(presetTokens.cssVariables).toEqual(resolution.resolvedTheme.cssVariables);
  });

  it('keeps generated public artifacts free of UI variables, fixtures and tests', async () => {
    for (const channelDirectory of ['package', 'experimental']) {
      const modeRoot = resolve(outputRoot, channelDirectory);
      const manifest = await readJson(resolve(modeRoot, 'json/manifest.json'));
      const files = manifest.files as string[];
      expect(files.some((file) => /\.test\.|\.fixture\.|\.expected\./.test(file))).toBe(false);
      for (const file of files) {
        const text = await readFile(resolve(modeRoot, file), 'utf8');
        expect(text).not.toMatch(/--ui-/);
      }
    }
  });
});
