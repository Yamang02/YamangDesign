import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { assertReferenceClosure, selectAssetsForChannel } from './asset-export-gate.mjs';

const PACKAGE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE_ROOT = join(PACKAGE_ROOT, 'src');
const DIST_ROOT = join(PACKAGE_ROOT, 'dist');
const SOURCE_BUILD_ROOT = join(DIST_ROOT, '.source');
const CHANNEL_OUTPUTS = [
  { channel: 'stable', outputRoot: join(DIST_ROOT, 'package') },
  { channel: 'experimental', outputRoot: join(DIST_ROOT, 'experimental') },
];
const PACKAGE_VERSION = JSON.parse(await readFile(join(PACKAGE_ROOT, 'package.json'), 'utf8')).version;

const runTypeScript = () => {
  const result = spawnSync(process.execPath, [
    join(PACKAGE_ROOT, 'node_modules', 'typescript', 'bin', 'tsc'),
    '-p',
    'tsconfig.build.json',
    '--outDir',
    SOURCE_BUILD_ROOT,
  ], {
    cwd: PACKAGE_ROOT,
    encoding: 'utf8',
    stdio: 'inherit',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
};

const importOutput = async (path) => import(pathToFileURL(path).href);
const writeJson = async (path, value) => {
  await ensureDirectory(path);
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
};
const ensureDirectory = async (path) => mkdir(dirname(path), { recursive: true });
const safeFileId = (id) => {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(id)) throw new Error(`Asset id '${id}' cannot be used in an output path.`);
  return id;
};

const scanBalancedBlock = (source, openingIndex) => {
  let depth = 0;
  let quote = '';
  let inComment = false;
  for (let index = openingIndex; index < source.length; index += 1) {
    const current = source[index];
    const next = source[index + 1];
    if (inComment) {
      if (current === '*' && next === '/') {
        inComment = false;
        index += 1;
      }
      continue;
    }
    if (quote) {
      if (current === '\\') index += 1;
      else if (current === quote) quote = '';
      continue;
    }
    if (current === '/' && next === '*') {
      inComment = true;
      index += 1;
    } else if (current === '"' || current === "'") quote = current;
    else if (current === '{') depth += 1;
    else if (current === '}') {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  throw new Error('CSS contains an unclosed block.');
};

const splitSelectors = (selectorText) => {
  const selectors = [];
  let start = 0;
  let parentheses = 0;
  let brackets = 0;
  let quote = '';
  for (let index = 0; index < selectorText.length; index += 1) {
    const current = selectorText[index];
    if (quote) {
      if (current === '\\') index += 1;
      else if (current === quote) quote = '';
    } else if (current === '"' || current === "'") quote = current;
    else if (current === '(') parentheses += 1;
    else if (current === ')') parentheses -= 1;
    else if (current === '[') brackets += 1;
    else if (current === ']') brackets -= 1;
    else if (current === ',' && parentheses === 0 && brackets === 0) {
      selectors.push(selectorText.slice(start, index).trim());
      start = index + 1;
    }
  }
  const last = selectorText.slice(start).trim();
  if (last) selectors.push(last);
  return selectors;
};

const selectorUsesIncludedClass = (selector, classNames) => {
  for (const className of classNames) {
    if (new RegExp(`\\.${className}(?![A-Za-z0-9_-])`).test(selector)) return true;
  }
  return false;
};

const filterCssRules = (source, classNames) => {
  let cursor = 0;
  let output = '';
  while (cursor < source.length) {
    const openingIndex = source.indexOf('{', cursor);
    if (openingIndex < 0) {
      const tail = source.slice(cursor);
      if (tail.trim() && tail.trimStart().startsWith('@layer')) output += tail;
      else if (!tail.trim() && output.trim()) output += tail;
      break;
    }
    const semicolonIndex = source.indexOf(';', cursor);
    if (semicolonIndex >= 0 && semicolonIndex < openingIndex) {
      const statement = source.slice(cursor, semicolonIndex + 1);
      if (statement.trim().startsWith('@layer')) output += statement;
      cursor = semicolonIndex + 1;
      continue;
    }
    let headerStart = cursor;
    while (/\s/.test(source[headerStart] ?? '')) headerStart += 1;
    const leadingWhitespace = source.slice(cursor, headerStart);
    const header = source.slice(headerStart, openingIndex).trim();
    const closingIndex = scanBalancedBlock(source, openingIndex);
    const body = source.slice(openingIndex + 1, closingIndex);
    if (header.startsWith('@layer')) {
      output += `${leadingWhitespace}${header} {${filterCssRules(body, classNames)}}`;
    } else if (header.startsWith('@media') || header.startsWith('@container') || header.startsWith('@supports')) {
      const filteredBody = filterCssRules(body, classNames);
      if (filteredBody.trim()) output += `${leadingWhitespace}${header} {${filteredBody}}`;
    } else {
      const keptSelectors = splitSelectors(header).filter((selector) => selectorUsesIncludedClass(selector, classNames));
      if (keptSelectors.length > 0) output += `${leadingWhitespace}${keptSelectors.join(', ')} {${body}}`;
    }
    cursor = closingIndex + 1;
  }
  return output;
};

const filterAssetStyles = async (sourcePath, outputPath, layerName, classNames) => {
  const source = await readFile(sourcePath, 'utf8');
  const filtered = classNames.length > 0 ? filterCssRules(source, classNames) : '';
  const output = filtered.trim() ? filtered : `@layer ${layerName} {}`;
  await ensureDirectory(outputPath);
  await writeFile(outputPath, `${output.trim()}\n`, 'utf8');
};

const assetEntry = (id, level, references = [], isPublic = true) => ({
  id,
  level,
  lifecycle: 'candidate',
  isPublic,
  packageIncluded: false,
  references,
});

const exportRecipeModule = async (recipes, outputRoot) => {
  const jsPath = join(outputRoot, 'recipes', 'index.js');
  const declarationPath = join(outputRoot, 'recipes', 'index.d.ts');
  const values = Object.fromEntries(recipes.map(({ name, metadata }) => [name, metadata]));
  const names = Object.keys(values);
  await ensureDirectory(jsPath);
  await writeFile(jsPath, `export const recipeMetadata = Object.freeze(${JSON.stringify(values, null, 2)});\nexport const recipeNames = Object.freeze(${JSON.stringify(names)});\n`, 'utf8');
  const recipeName = names.length > 0 ? names.map((name) => `'${name}'`).join(' | ') : 'never';
  await writeFile(declarationPath, [
    `import type { RecipeMetadata } from '../contract/index.js';`,
    `export type RecipeName = ${recipeName};`,
    `export declare const recipeMetadata: Readonly<Record<RecipeName, RecipeMetadata>>;`,
    `export declare const recipeNames: readonly RecipeName[];`,
    '',
  ].join('\n'), 'utf8');
};

const exportCompositionModule = async (compositions, outputRoot) => {
  const jsPath = join(outputRoot, 'composition', 'index.js');
  const declarationPath = join(outputRoot, 'composition', 'index.d.ts');
  await ensureDirectory(jsPath);
  await writeFile(jsPath, `export const compositionMetadata = Object.freeze(${JSON.stringify(compositions, null, 2)});\n`, 'utf8');
  await writeFile(declarationPath, [
    `import type { AnatomyMetadata, CompositionDefinition, VariantAxisMetadata, VisualStateMetadata } from '../contract/index.js';`,
    `export interface CompositionPresentationMetadata {`,
    `  readonly definition: CompositionDefinition;`,
    `  readonly rootClassName: string;`,
    `  readonly anatomy: readonly AnatomyMetadata[];`,
    `  readonly variantAxes: readonly VariantAxisMetadata[];`,
    `  readonly visualStates: readonly VisualStateMetadata[];`,
    `  readonly breakpointReferences: readonly ('md' | 'lg')[];`,
    `  readonly constraints: readonly string[];`,
    `}`,
    `export declare const compositionMetadata: readonly CompositionPresentationMetadata[];`,
    '',
  ].join('\n'), 'utf8');
};

const exportContentModule = async (content, outputRoot) => {
  const jsPath = join(outputRoot, 'content', 'index.js');
  const declarationPath = join(outputRoot, 'content', 'index.d.ts');
  await ensureDirectory(jsPath);
  await writeFile(jsPath, `export const contentMetadata = Object.freeze(${JSON.stringify(content, null, 2)});\n`, 'utf8');
  await writeFile(declarationPath, [
    `import type { AnatomyMetadata, ContentDefinition, VariantAxisMetadata, VisualStateMetadata } from '../contract/index.js';`,
    `export interface ContentPresentationMetadata {`,
    `  readonly definition: ContentDefinition;`,
    `  readonly rootClassName: string;`,
    `  readonly anatomy: readonly AnatomyMetadata[];`,
    `  readonly semanticElements: readonly string[];`,
    `  readonly variantAxes: readonly VariantAxisMetadata[];`,
    `  readonly visualStates: readonly VisualStateMetadata[];`,
    `  readonly constraints: readonly string[];`,
    `}`,
    `export declare const contentMetadata: readonly ContentPresentationMetadata[];`,
    '',
  ].join('\n'), 'utf8');
};

const exportFoundationModule = async (definitions, outputRoot, channel) => {
  const jsPath = join(outputRoot, 'foundation', 'index.js');
  const declarationPath = join(outputRoot, 'foundation', 'index.d.ts');
  const apiExports = [
    `export { foundationDiagnosticCodes } from './diagnostic-codes.js';`,
    `export { resolvePaletteScales } from './palette-scales.js';`,
    `export { resolveTheme } from './theme-resolver.js';`,
    `export { generateThemeCss } from './theme-css-generator.js';`,
  ];
  const definitionNames = channel === 'experimental' ? [
    'defaultFoundationDefaults',
    'defaultPaletteDefinition',
    'defaultPaletteSteps',
    'defaultSystemColorPalette',
    'defaultThemeDefinition',
    'defaultThemePreset',
    'densityPresets',
    'lightThemeMode',
    'spacingScale',
  ] : [];
  const definitionExports = definitionNames.length > 0
    ? [`export { ${definitionNames.join(', ')} } from './definitions.js';`]
    : [];
  await ensureDirectory(jsPath);
  await writeFile(jsPath, `${[...apiExports, ...definitionExports].join('\n')}\n`, 'utf8');
  await writeFile(declarationPath, `${[...apiExports, ...definitionExports].join('\n')}\n`, 'utf8');
  void definitions;
};

const createChannelOutput = async ({ channel, outputRoot }, dependencies, registry) => {
  await cp(SOURCE_BUILD_ROOT, outputRoot, { recursive: true });
  const { definitions, recipes, compositions, content, outputs, cssGeneratorModule } = dependencies;
  const includedAssets = selectAssetsForChannel(registry.assets, channel);
  const includedIds = new Set(includedAssets.map(({ id }) => id));
  assertReferenceClosure({
    assets: registry.assets,
    includedAssets,
    channel,
    resolvedBuildReferences: registry.resolvedBuildReferences,
  });

  const selectedRecipes = recipes.filter(({ metadata }) => includedIds.has(metadata.asset.id));
  const selectedCompositions = compositions.filter(({ definition }) => includedIds.has(definition.asset.id));
  const selectedContent = content.filter(({ definition }) => includedIds.has(definition.asset.id));
  const selectedOutputs = outputs.filter(({ themeAssetId, presetAssetId }) => includedIds.has(themeAssetId) || includedIds.has(presetAssetId));

  await exportFoundationModule(definitions, outputRoot, channel);
  await exportRecipeModule(selectedRecipes, outputRoot);
  await exportCompositionModule(selectedCompositions, outputRoot);
  await exportContentModule(selectedContent, outputRoot);

  const styleRoot = join(outputRoot, 'styles');
  const layerOrder = '@layer ds.tokens, ds.content, ds.recipes, ds.compositions;\n';
  await mkdir(styleRoot, { recursive: true });
  await writeFile(join(styleRoot, 'tokens.css'), layerOrder, 'utf8');

  const classesFor = (selected, getAssetId, getRootClass, getAnatomy = () => []) => selected.flatMap((metadata) => {
    const assetId = getAssetId(metadata);
    if (!includedIds.has(assetId)) return [];
    return [getRootClass(metadata), ...getAnatomy(metadata).map(({ className }) => className)];
  });
  await filterAssetStyles(
    join(SOURCE_ROOT, 'recipe', 'recipes.css'),
    join(styleRoot, 'recipes.css'),
    'ds.recipes',
    classesFor(recipes, ({ metadata }) => metadata.asset.id, ({ metadata }) => metadata.rootClassName, ({ metadata }) => metadata.anatomy)
  );
  await filterAssetStyles(
    join(SOURCE_ROOT, 'composition', 'compositions.css'),
    join(styleRoot, 'compositions.css'),
    'ds.compositions',
    classesFor(compositions, ({ definition }) => definition.asset.id, ({ rootClassName }) => rootClassName, ({ anatomy }) => anatomy)
  );
  await filterAssetStyles(
    join(SOURCE_ROOT, 'content', 'content.css'),
    join(styleRoot, 'content.css'),
    'ds.content',
    classesFor(content, ({ definition }) => definition.asset.id, ({ rootClassName }) => rootClassName, ({ anatomy }) => anatomy)
  );

  for (const output of selectedOutputs) {
    const presetId = safeFileId(output.input.preset?.id ?? 'default');
    const cssResult = cssGeneratorModule.generateThemeCss({
      resolvedTheme: output.resolvedTheme,
      scope: { themeId: output.resolvedTheme.themeId, modeId: output.resolvedTheme.modeId ?? 'light' },
    });
    if (cssResult.diagnostics.some(({ severity }) => severity === 'error')) {
      throw new Error(`Preset '${presetId}' CSS generation failed: ${JSON.stringify(cssResult.diagnostics)}`);
    }
    const presetCssPath = join(styleRoot, 'presets', `${presetId}.css`);
    await ensureDirectory(presetCssPath);
    await writeFile(presetCssPath, `${cssResult.cssText}\n`, 'utf8');
    const emittedCss = await readFile(presetCssPath, 'utf8');
    const cssVariables = Object.fromEntries(
      [...emittedCss.matchAll(/^\s*(--ds-[a-z0-9-]+):\s*(.+);$/gm)].map(([, name, value]) => [name, value])
    );
    const tokensPath = join(outputRoot, 'json', 'tokens.json');
    const tokensData = await readJsonIfPresent(tokensPath, { presets: {} });
    tokensData.presets[presetId] = {
      themeId: output.resolvedTheme.themeId,
      modeId: output.resolvedTheme.modeId,
      tokens: output.resolvedTheme.tokens,
      cssVariables: output.resolvedTheme.cssVariables,
    };
    await writeJson(tokensPath, tokensData);
    const tokensArtifact = await readJsonIfPresent(tokensPath, { presets: {} });
    const tokenVariables = tokensArtifact.presets?.[presetId]?.cssVariables;
    assert.deepEqual(cssVariables, output.resolvedTheme.cssVariables, `Preset '${presetId}' CSS declarations differ from resolveTheme().`);
    assert.deepEqual(tokenVariables, output.resolvedTheme.cssVariables, `Preset '${presetId}' tokens.json values differ from resolveTheme().`);
    if (!emittedCss.startsWith('@layer ds.tokens {')) throw new Error(`Preset '${presetId}' CSS is missing the ds.tokens layer.`);
  }

  await writeJson(join(outputRoot, 'json', 'tokens.json'), await readJsonIfPresent(join(outputRoot, 'json', 'tokens.json'), { presets: {} }));
  await writeJson(join(outputRoot, 'json', 'recipes.json'), Object.fromEntries(selectedRecipes.map(({ name, metadata }) => [name, metadata])));
  await writeJson(join(outputRoot, 'json', 'compositions.json'), selectedCompositions);
  await writeJson(join(outputRoot, 'json', 'content.json'), selectedContent);

  const publicFiles = [
    'styles/tokens.css',
    'styles/recipes.css',
    'styles/compositions.css',
    'styles/content.css',
    'json/manifest.json',
    'json/tokens.json',
    'json/recipes.json',
    'json/compositions.json',
    'json/content.json',
    ...selectedOutputs.map(({ input }) => `styles/presets/${safeFileId(input.preset?.id ?? 'default')}.css`),
  ];
  const manifest = {
    package: '@yamang/design',
    packageVersion: PACKAGE_VERSION,
    channel,
    semverGuarantee: channel === 'stable' ? 'semver' : 'none',
    compatibilityNote: channel === 'experimental'
      ? 'Experimental assets may change or be removed in Patch or Minor releases.'
      : undefined,
    assets: includedAssets.toSorted((left, right) => left.id.localeCompare(right.id)),
    files: publicFiles,
  };
  await writeJson(join(outputRoot, 'json', 'manifest.json'), manifest);

  const cleanupPaths = [
    join(outputRoot, 'fixtures'),
    join(outputRoot, 'recipe', 'recipe-metadata.js'),
    join(outputRoot, 'recipe', 'recipe-metadata.d.ts'),
    join(outputRoot, 'recipe', 'recipe-presentation.fixture.js'),
    join(outputRoot, 'recipe', 'recipe-presentation.fixture.d.ts'),
    join(outputRoot, 'composition', 'metadata.js'),
    join(outputRoot, 'composition', 'metadata.d.ts'),
    join(outputRoot, 'content', 'metadata.js'),
    join(outputRoot, 'content', 'metadata.d.ts'),
    join(outputRoot, 'index.js'),
    join(outputRoot, 'index.d.ts'),
  ];
  for (const cleanupPath of cleanupPaths) await rm(cleanupPath, { recursive: true, force: true });

  const files = await listFiles(outputRoot);
  for (const file of files) {
    if (/\.test\.|\.fixture\.|\.expected\./.test(file)) throw new Error(`Test or fixture file leaked into the build: ${file}`);
    const filePath = join(outputRoot, file);
    const extension = filePath.endsWith('.css') || filePath.endsWith('.json') || filePath.endsWith('.js') || filePath.endsWith('.d.ts');
    if (!extension) continue;
    const contentText = await readFile(filePath, 'utf8');
    if (/--ui-/.test(contentText)) throw new Error(`Workbench-only --ui-* variable leaked into ${channel}/${file}.`);
  }

  console.log(JSON.stringify({
    channel,
    outputDirectory: relative(PACKAGE_ROOT, outputRoot).split(sep).join('/'),
    includedAssetCount: includedAssets.length,
    exportedRecipeCount: selectedRecipes.length,
    exportedCompositionCount: selectedCompositions.length,
    exportedContentCount: selectedContent.length,
    presetCssCount: selectedOutputs.length,
    fileCount: files.length,
  }, null, 2));
};

const createBuild = async () => {
  await rm(DIST_ROOT, { recursive: true, force: true });
  await mkdir(DIST_ROOT, { recursive: true });
  runTypeScript();

  const [definitions, recipeModule, compositionModule, contentModule, fixtureModule, resolverModule, cssGeneratorModule] = await Promise.all([
    importOutput(join(SOURCE_BUILD_ROOT, 'foundation', 'definitions.js')),
    importOutput(join(SOURCE_BUILD_ROOT, 'recipe', 'recipe-metadata.js')),
    importOutput(join(SOURCE_BUILD_ROOT, 'composition', 'metadata.js')),
    importOutput(join(SOURCE_BUILD_ROOT, 'content', 'metadata.js')),
    importOutput(join(SOURCE_BUILD_ROOT, 'fixtures', 'portfolio-public-slice.fixture.js')),
    importOutput(join(SOURCE_BUILD_ROOT, 'foundation', 'theme-resolver.js')),
    importOutput(join(SOURCE_BUILD_ROOT, 'foundation', 'theme-css-generator.js')),
  ]);

  const recipes = Object.entries(recipeModule.recipeMetadata).map(([name, metadata]) => ({ name, metadata }));
  const compositions = compositionModule.compositionMetadata;
  const content = contentModule.contentMetadata;
  const fixture = fixtureModule.portfolioPublicSliceInput;
  const builtInAssets = [
    assetEntry('foundation.palette.default', 'foundation'),
    assetEntry('foundation.system-color.default', 'foundation'),
    assetEntry('preset.default', 'foundation', [
      { targetId: 'foundation.palette.default', requiredAt: 'build', formats: ['css', 'json'] },
      { targetId: 'foundation.system-color.default', requiredAt: 'build', formats: ['css', 'json'] },
    ]),
    assetEntry('theme.default', 'foundation', [
      { targetId: 'preset.default', requiredAt: 'build', formats: ['css', 'json'] },
    ]),
    assetEntry('foundation.palette.portfolio-public', 'foundation'),
    assetEntry('preset.portfolio-public-default', 'foundation', [
      { targetId: 'foundation.palette.portfolio-public', requiredAt: 'build', formats: ['css', 'json'] },
      { targetId: 'foundation.system-color.default', requiredAt: 'build', formats: ['css', 'json'] },
    ]),
    assetEntry('theme.portfolio-public', 'foundation', [
      { targetId: 'preset.portfolio-public-default', requiredAt: 'build', formats: ['css', 'json'] },
    ]),
  ];
  const metadataAssets = [
    ...recipes.map(({ metadata }) => metadata.asset),
    ...compositions.map(({ definition }) => definition.asset),
    ...content.map(({ definition }) => definition.asset),
  ];
  const assets = [...builtInAssets, ...metadataAssets];

  const themeCases = [
    {
      themeAssetId: 'theme.default',
      presetAssetId: 'preset.default',
      input: {
        foundationDefaults: definitions.defaultFoundationDefaults,
        preset: definitions.defaultThemePreset,
        theme: definitions.defaultThemeDefinition,
      },
    },
    {
      themeAssetId: 'theme.portfolio-public',
      presetAssetId: 'preset.portfolio-public-default',
      input: fixture.resolution,
    },
  ];
  const resolvedBuildReferences = [];
  const outputs = [];
  for (const themeCase of themeCases) {
    const resolution = resolverModule.resolveTheme(themeCase.input);
    if (resolution.status !== 'resolved') {
      throw new Error(`Theme '${themeCase.themeAssetId}' failed build-time resolution: ${JSON.stringify(resolution.diagnostics)}`);
    }
    resolvedBuildReferences.push({ sourceId: themeCase.themeAssetId, targetId: themeCase.presetAssetId });
    const sourcePreset = themeCase.input.preset;
    const sourcePalette = sourcePreset?.palette && 'definition' in sourcePreset.palette
      ? sourcePreset.palette.definition.id
      : 'foundation.palette.default';
    const sourceSystemPalette = sourcePreset?.systemColorPalette && 'definition' in sourcePreset.systemColorPalette
      ? sourcePreset.systemColorPalette.definition.id
      : 'foundation.system-color.default';
    resolvedBuildReferences.push({ sourceId: themeCase.presetAssetId, targetId: sourcePalette });
    resolvedBuildReferences.push({ sourceId: themeCase.presetAssetId, targetId: sourceSystemPalette });
    outputs.push({ ...themeCase, resolvedTheme: resolution.resolvedTheme });
  }

  const dependencies = { definitions, recipes, compositions, content, outputs, cssGeneratorModule };
  const registry = { assets, resolvedBuildReferences };
  for (const channelOutput of CHANNEL_OUTPUTS) await createChannelOutput(channelOutput, dependencies, registry);
  await rm(SOURCE_BUILD_ROOT, { recursive: true, force: true });
};

const readJsonIfPresent = async (path, fallback) => {
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch {
    return fallback;
  }
};

const listFiles = async (directory, prefix = '') => {
  const entries = await readdir(directory, { withFileTypes: true });
  const paths = [];
  for (const entry of entries) {
    const path = join(prefix, entry.name);
    if (entry.isDirectory()) paths.push(...await listFiles(join(directory, entry.name), path));
    else paths.push(path.split(sep).join('/'));
  }
  return paths.sort();
};

await createBuild();
