import { expect, it } from 'vitest';
import type {
  PaletteDefinition,
  ResolvedTheme,
  ThemeResolutionInput,
} from '../contract/index.js';
import { sliceTokenNames } from '../contract/index.js';
import { expectedPortfolioPublicTheme } from '../fixtures/portfolio-public-slice.expected.js';
import { portfolioPublicSliceInput } from '../fixtures/portfolio-public-slice.fixture.js';
import {
  defaultFoundationDefaults,
  defaultPaletteDefinition,
  defaultThemeDefinition,
  defaultThemePreset,
  densityPresets,
  lightThemeMode,
  spacingScale,
} from './definitions.js';
import { generateThemeCss } from './theme-css-generator.js';
import { resolvePaletteScales } from './palette-scales.js';
import { resolveTheme } from './theme-resolver.js';

const resolve = (input: ThemeResolutionInput) => {
  const result = resolveTheme(input);
  if (result.status === 'invalid') {
    throw new Error(result.diagnostics.map(({ code }) => code).join(', '));
  }
  return result;
};

it('defines the five-color, ten-step default palette and a 4px density scale', () => {
  expect(Object.keys(defaultPaletteDefinition.colors)).toEqual([
    'primary',
    'secondary',
    'accent',
    'neutral',
    'sub',
  ]);
  expect(defaultPaletteDefinition.scales?.primary).toMatchObject({
    strategy: 'generated',
    steps: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'],
  });
  expect(Object.values(resolvePaletteScales(defaultPaletteDefinition).primary)).toEqual([
    '#E6EFE9',
    '#D7E4DB',
    '#B8D0C0',
    '#99BCA5',
    '#7AA88A',
    '#5F9070',
    '#4B7158',
    '#365340',
    '#223428',
    '#0E1510',
  ]);
  expect(spacingScale['1']).toBe('4px');
  expect(spacingScale['3']).toBe('12px');
  expect(densityPresets.default.controlSize).toBe('md');
  expect(defaultThemePreset.id).toBe('preset.default');
  expect(defaultThemeDefinition.preset).toEqual({ ref: defaultThemePreset.id });
  expect(lightThemeMode.id).toBe('light');
  expect(defaultFoundationDefaults.tokens?.['space.baseUnit']).toBe('4px');
});

it('resolves the default Preset, Theme, Light Mode, and spacing scale together', () => {
  const result = resolve({
    foundationDefaults: defaultFoundationDefaults,
    preset: defaultThemePreset,
    theme: defaultThemeDefinition,
    mode: lightThemeMode,
  });

  expect(result.resolvedTheme.themeId).toBe('theme.default');
  expect(result.resolvedTheme.modeId).toBe('light');
  expect(result.resolvedTheme.cssVariables['--ds-spacing-4']).toBe('16px');
  expect(result.resolvedTheme.cssVariables['--ds-size-md']).toBe('40px');
});

it('applies named Density values when a definition selects a built-in density id', () => {
  const result = resolve({
    foundationDefaults: {},
    preset: { id: 'preset.compact', density: { id: 'compact', controlSize: 'sm' } },
    theme: { id: 'theme.compact', preset: { ref: 'preset.compact' } },
  });

  expect(result.resolvedTheme.tokens['density.controlSize'].value).toBe('sm');
  expect(result.resolvedTheme.cssVariables['--ds-size-md']).toBe('36px');
});

it('supports custom color names, custom step counts, and generated, explicit, and hybrid scales', () => {
  const palette: PaletteDefinition = {
    id: 'palette.custom',
    colors: { brand: '#336699', paper: '#F0F0F0', ink: '#111111' },
    scales: {
      brand: { strategy: 'generated', base: '#336699', steps: ['100', '500', '900'] },
      paper: { strategy: 'explicit', values: { '100': '#FFFFFF', '700': '#CCCCCC' } },
      ink: {
        strategy: 'hybrid',
        base: '#111111',
        steps: ['100', '500', '900'],
        overrides: { '500': '#222222' },
      },
    },
  };

  const scales = resolvePaletteScales(palette);

  expect(Object.keys(scales.brand)).toEqual(['100', '500', '900']);
  expect(scales.brand['500']).toBe('#336699');
  expect(scales.paper).toEqual({ '100': '#FFFFFF', '700': '#CCCCCC' });
  expect(scales.ink['500']).toBe('#222222');
  expect(Object.keys(scales.ink)).toEqual(['100', '500', '900']);
});

it('applies Defaults → Preset → Theme → Mode → Override precedence', () => {
  const values = ['#111111', '#222222', '#333333', '#444444', '#555555'];
  const input: ThemeResolutionInput = {
    foundationDefaults: {
      tokens: { 'color.text.primary': values[0] },
    },
    preset: {
      id: 'preset.precedence',
      tokens: { 'color.text.primary': values[1] },
    },
    theme: {
      id: 'theme.precedence',
      preset: { ref: 'preset.precedence' },
      tokens: { 'color.text.primary': values[2] },
    },
    mode: { id: 'light', overrides: { 'color.text.primary': values[3] } },
    overrides: { tokens: { 'color.text.primary': values[4] } },
  };

  for (const [lastLayer, expectedValue] of [
    [{}, values[0]],
    [{ preset: input.preset }, values[1]],
    [{ preset: input.preset, themeTokens: input.theme.tokens }, values[2]],
    [{ preset: input.preset, themeTokens: input.theme.tokens, mode: input.mode }, values[3]],
    [
      {
        preset: input.preset,
        themeTokens: input.theme.tokens,
        mode: input.mode,
        overrides: input.overrides,
      },
      values[4],
    ],
  ] as const) {
    const layers = lastLayer as {
      preset?: ThemeResolutionInput['preset'];
      themeTokens?: ThemeResolutionInput['theme']['tokens'];
      mode?: ThemeResolutionInput['mode'];
      overrides?: ThemeResolutionInput['overrides'];
    };
    const result = resolve({
      foundationDefaults: input.foundationDefaults,
      preset: layers.preset,
      theme: {
        ...input.theme,
        preset: layers.preset ? { ref: layers.preset.id } : undefined,
        tokens: layers.themeTokens,
      },
      mode: layers.mode,
      overrides: layers.overrides,
    });
    expect(result.resolvedTheme.cssVariables['--ds-color-text-primary']).toBe(expectedValue);
  }
});

it('returns deterministic output without mutating the input', () => {
  const input = structuredClone(portfolioPublicSliceInput.resolution);
  const original = structuredClone(input);

  expect(resolveTheme(input)).toEqual(resolveTheme(input));
  expect(input).toEqual(original);
});

it('resolves the shared fixture to the golden theme and emits every contracted CSS variable', () => {
  const result = resolveTheme(portfolioPublicSliceInput.resolution);
  expect(result.status).toBe('resolved');
  if (result.status !== 'resolved') throw new Error('Portfolio fixture must resolve');
  if (expectedPortfolioPublicTheme === null) throw new Error('Golden fixture is not populated');

  expect(result.resolvedTheme).toEqual(expectedPortfolioPublicTheme);
  expect(Object.keys(result.resolvedTheme.cssVariables).sort()).toEqual([...sliceTokenNames].sort());
});

it('returns errors for missing references, invalid mapped values, and cyclic token references', () => {
  const missingRequiredValue = resolveTheme({ foundationDefaults: {}, theme: { id: '' } });
  expect(missingRequiredValue.status).toBe('invalid');
  expect(missingRequiredValue.diagnostics.map(({ code }) => code)).toContain('FOUNDATION_REQUIRED_VALUE');

  const missingReference = resolveTheme({
    foundationDefaults: {},
    theme: { id: 'theme.missing', palette: { ref: 'palette.unknown' } },
  });
  expect(missingReference.status).toBe('invalid');
  expect(missingReference.diagnostics.map(({ code }) => code)).toContain('FOUNDATION_REFERENCE_MISSING');

  const invalidValue = resolveTheme({
    foundationDefaults: {},
    theme: { id: 'theme.invalid', tokens: { 'color.text.primary': { bad: 'value' } } },
  });
  expect(invalidValue.status).toBe('invalid');
  expect(invalidValue.diagnostics.map(({ code }) => code)).toContain('FOUNDATION_INVALID_TYPE');

  const cyclicTokens = resolveTheme({
    foundationDefaults: {},
    theme: { id: 'theme.cycle', tokens: { first: 'token.second', second: 'token.first' } },
  });
  expect(cyclicTokens.status).toBe('invalid');
  expect(cyclicTokens.diagnostics.map(({ code }) => code)).toContain('FOUNDATION_REFERENCE_CYCLE');

  const circularInput: Record<string, unknown> = { foundationDefaults: {}, theme: { id: 'theme.object-cycle' } };
  circularInput.self = circularInput;
  const circularResult = resolveTheme(circularInput as unknown as ThemeResolutionInput);
  expect(circularResult.status).toBe('invalid');
  expect(circularResult.diagnostics.map(({ code }) => code)).toContain('FOUNDATION_REFERENCE_CYCLE');
});

it('keeps contrast risks as warnings and custom scale advice as recommendations', () => {
  const lowContrast = resolveTheme({
    foundationDefaults: {},
    theme: { id: 'theme.low-contrast', tokens: { 'color.text.primary': '#777777' } },
  });
  expect(lowContrast.status).toBe('resolved');
  expect(lowContrast.diagnostics).toContainEqual(
    expect.objectContaining({ severity: 'warning', code: 'FOUNDATION_CONTRAST_LOW' })
  );

  const customScale = resolveTheme({
    foundationDefaults: {},
    preset: {
      id: 'preset.custom-scale',
      palette: {
        definition: {
          id: 'palette.custom-scale',
          colors: { brand: '#336699' },
          scales: { brand: { strategy: 'generated', base: '#336699', steps: ['100', '500', '900'] } },
        },
      },
    },
    theme: { id: 'theme.custom-scale', preset: { ref: 'preset.custom-scale' } },
  });
  expect(customScale.status).toBe('resolved');
  expect(customScale.diagnostics).toContainEqual(
    expect.objectContaining({ severity: 'recommendation', code: 'FOUNDATION_PALETTE_SCALE_RECOMMENDED' })
  );
});

it('generates a complete scoped token layer and rejects malformed CSS inputs', () => {
  const { resolvedTheme } = resolve(portfolioPublicSliceInput.resolution);
  const generated = generateThemeCss({
    resolvedTheme,
    scope: { themeId: resolvedTheme.themeId, modeId: resolvedTheme.modeId },
  });
  expect(generated.diagnostics).toEqual([]);
  expect(generated.cssText).toContain('@layer ds.tokens');
  expect(generated.cssText).toContain('[data-ds-theme="theme.portfolio-public"][data-ds-mode="light"]');
  expect(generated.cssText.match(/--ds-[a-z0-9-]+:/g)).toHaveLength(sliceTokenNames.length);

  const extraName = {
    ...resolvedTheme,
    cssVariables: { ...resolvedTheme.cssVariables, '--ds-outside-contract': 'red' },
  } as ResolvedTheme;
  const invalidName = generateThemeCss({
    resolvedTheme: extraName,
    scope: { themeId: resolvedTheme.themeId, modeId: resolvedTheme.modeId },
  });
  expect(invalidName.cssText).toBe('');
  expect(invalidName.diagnostics.map(({ code }) => code)).toContain('FOUNDATION_CSS_VARIABLE_INVALID');

  const malformedName = {
    ...resolvedTheme,
    cssVariables: { ...resolvedTheme.cssVariables, '--ds-invalid-name!': 'red' },
  } as ResolvedTheme;
  const invalidSyntax = generateThemeCss({
    resolvedTheme: malformedName,
    scope: { themeId: resolvedTheme.themeId, modeId: resolvedTheme.modeId },
  });
  expect(invalidSyntax.cssText).toBe('');
  expect(invalidSyntax.diagnostics.map(({ code }) => code)).toContain('FOUNDATION_CSS_VARIABLE_INVALID');

  const invalidValue = generateThemeCss({
    resolvedTheme: {
      ...resolvedTheme,
      cssVariables: { ...resolvedTheme.cssVariables, '--ds-color-bg-base': 'white; } body { color: red' },
    },
    scope: { themeId: resolvedTheme.themeId, modeId: resolvedTheme.modeId },
  });
  expect(invalidValue.cssText).toBe('');
  expect(invalidValue.diagnostics.map(({ code }) => code)).toContain('FOUNDATION_CSS_VALUE_INVALID');

  const invalidScope = generateThemeCss({
    resolvedTheme,
    scope: { themeId: 'theme"]{color:red}', modeId: resolvedTheme.modeId },
  });
  expect(invalidScope.cssText).toBe('');
  expect(invalidScope.diagnostics.map(({ code }) => code)).toContain('FOUNDATION_SCOPE_INVALID');

  const mismatchedMode = generateThemeCss({
    resolvedTheme,
    scope: { themeId: resolvedTheme.themeId, modeId: 'dark' },
  });
  expect(mismatchedMode.cssText).toBe('');
  expect(mismatchedMode.diagnostics.map(({ code }) => code)).toContain('FOUNDATION_SCOPE_MODE_MISMATCH');

  const malformedTokens = { ...resolvedTheme, tokens: undefined } as unknown as ResolvedTheme;
  const invalidResolvedInput = generateThemeCss({
    resolvedTheme: malformedTokens,
    scope: { themeId: resolvedTheme.themeId, modeId: resolvedTheme.modeId },
  });
  expect(invalidResolvedInput.cssText).toBe('');
  expect(invalidResolvedInput.diagnostics.map(({ code }) => code)).toContain('FOUNDATION_INVALID_TYPE');
});

it('keeps foundation runtime modules free of browser and framework globals', async () => {
  const nodeFs = await import(
    // @ts-expect-error Node built-in; the test runner executes this in Node without package-level Node typings.
    'node:fs/promises'
  ) as {
    readFile(path: URL, encoding: 'utf8'): Promise<string>;
    readdir(path: URL, options: { withFileTypes: true }): Promise<{
      name: string;
      isDirectory(): boolean;
      isFile(): boolean;
    }[]>;
  };
  const readSources = async (directory: URL): Promise<string[]> => {
    const entries = await nodeFs.readdir(directory, { withFileTypes: true });
    const nestedSources = await Promise.all(entries.map(async (entry) => {
      const entryUrl = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, directory);
      if (entry.isDirectory()) return readSources(entryUrl);
      if (entry.isFile() && entry.name.endsWith('.ts')) return [await nodeFs.readFile(entryUrl, 'utf8')];
      return [];
    }));
    return nestedSources.flat();
  };
  const sources = await readSources(new URL('./', import.meta.url));
  const forbiddenGlobals = new RegExp(`\\b(?:${[['win', 'dow'], ['docu', 'ment'], ['Re', 'act']].map((parts) => parts.join('')).join('|')})\\b`);
  expect(sources.some((source) => forbiddenGlobals.test(source))).toBe(false);
});
