import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const FIXTURE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PACKAGE_ROOT = resolve(FIXTURE_ROOT, 'node_modules/@yamang/design');
const channelRoots = {
  stable: join(PACKAGE_ROOT, 'dist/package'),
  experimental: join(PACKAGE_ROOT, 'dist/experimental'),
};
const packageManifest = JSON.parse(await readFile(join(PACKAGE_ROOT, 'package.json'), 'utf8'));

const readJson = async (channel, name) => JSON.parse(await readFile(join(channelRoots[channel], 'json', `${name}.json`), 'utf8'));
const normalizeRecord = (record) => Object.fromEntries(Object.entries(record).sort(([left], [right]) => left.localeCompare(right)));
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const walkFiles = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? walkFiles(path) : [path];
  }));
  return nested.flat();
};

test('the tarball installs as an extracted package and every public subpath resolves', async () => {
  assert.equal(packageManifest.name, '@yamang/design');
  assert.equal(packageManifest.private, true);
  assert.equal(packageManifest.version, '0.0.0');
  assert.deepEqual(packageManifest.dependencies ?? {}, {});
  assert.deepEqual(packageManifest.peerDependencies ?? {}, {});
  assert.equal((await lstat(PACKAGE_ROOT)).isSymbolicLink(), false);

  const exportKeys = Object.keys(packageManifest.exports);
  const declarationSubpaths = exportKeys.filter((subpath) => typeof packageManifest.exports[subpath] === 'object');
  assert.equal(declarationSubpaths.length, 10);
  const checkedPresetSpecifiers = [];

  for (const subpath of exportKeys) {
    const bareSpecifier = `@yamang/design/${subpath.slice(2)}`;
    if (subpath.includes('/styles/presets/*.css')) {
      const channel = subpath.startsWith('./experimental/') ? 'experimental' : 'stable';
      const directory = join(channelRoots[channel], 'styles/presets');
      if (!existsSync(directory)) continue;
      const prefix = subpath.slice(0, subpath.indexOf('*'));
      for (const fileName of (await readdir(directory)).filter((entry) => entry.endsWith('.css'))) {
        const presetSpecifier = `@yamang/design/${prefix.slice(2)}${fileName}`;
        assert.ok(existsSync(fileURLToPath(import.meta.resolve(presetSpecifier))), presetSpecifier);
        checkedPresetSpecifiers.push(presetSpecifier);
      }
    } else if (subpath.includes('/styles/')) {
      assert.ok(existsSync(fileURLToPath(import.meta.resolve(bareSpecifier))), bareSpecifier);
    } else if (subpath.includes('/json/')) {
      await import(bareSpecifier, { with: { type: 'json' } });
    } else {
      assert.equal(typeof packageManifest.exports[subpath].import, 'string', `${bareSpecifier} has an ESM export`);
      await import(bareSpecifier);
    }
  }

  assert.ok(checkedPresetSpecifiers.includes('@yamang/design/experimental/styles/presets/preset.default.css'));
  assert.ok(checkedPresetSpecifiers.includes('@yamang/design/experimental/styles/presets/preset.portfolio-public-default.css'));
});

test('stable and experimental manifests expose their declared channel coverage', async () => {
  const stableManifest = await readJson('stable', 'manifest');
  const experimentalManifest = await readJson('experimental', 'manifest');

  assert.equal(stableManifest.channel, 'stable');
  assert.equal(stableManifest.semverGuarantee, 'semver');
  assert.equal(stableManifest.packageVersion, packageManifest.version);
  assert.deepEqual(stableManifest.assets, []);
  assert.equal(experimentalManifest.channel, 'experimental');
  assert.equal(experimentalManifest.semverGuarantee, 'none');
  assert.equal(experimentalManifest.packageVersion, packageManifest.version);
  assert.equal(experimentalManifest.assets.length, 20);
  assert.ok(experimentalManifest.assets.every(({ lifecycle }) => lifecycle === 'candidate'));
});

test('Node runs both pure resolver channels and reports invalid inputs with diagnostics', async () => {
  assert.equal('document' in globalThis, false);
  assert.equal('window' in globalThis, false);

  for (const channel of ['stable', 'experimental']) {
    const specifier = channel === 'stable' ? '@yamang/design/foundation' : '@yamang/design/experimental/foundation';
    const foundation = await import(specifier);
    const resolved = foundation.resolveTheme({ foundationDefaults: {}, theme: { id: `node-${channel}` } });
    assert.equal(resolved.status, 'resolved');
    const generated = foundation.generateThemeCss({
      resolvedTheme: resolved.resolvedTheme,
      scope: { themeId: resolved.resolvedTheme.themeId, modeId: resolved.resolvedTheme.modeId },
    });
    assert.equal(generated.diagnostics.length, 0);
    assert.match(generated.cssText, /@layer ds\.tokens/);

    const invalid = foundation.resolveTheme({ foundationDefaults: {}, theme: { id: '' } });
    assert.equal(invalid.status, 'invalid');
    assert.ok(invalid.diagnostics.some(({ severity, code, message }) => severity === 'error' && code && message));
  }
});

test('one resolved preset agrees across resolver output, scoped preset CSS, and token JSON', async () => {
  const foundation = await import('@yamang/design/experimental/foundation');
  const tokens = await readJson('experimental', 'tokens');
  const presetId = 'preset.default';
  const jsonPreset = tokens.presets[presetId];
  const result = foundation.resolveTheme({
    foundationDefaults: foundation.defaultFoundationDefaults,
    preset: foundation.defaultThemePreset,
    theme: foundation.defaultThemeDefinition,
    mode: foundation.lightThemeMode,
  });

  assert.ok(jsonPreset);
  assert.equal(result.status, 'resolved');
  assert.deepEqual(normalizeRecord(result.resolvedTheme.cssVariables), normalizeRecord(jsonPreset.cssVariables));
  const cssPath = join(channelRoots.experimental, 'styles/presets', `${presetId}.css`);
  const cssText = await readFile(cssPath, 'utf8');
  const selector = `[data-ds-theme="${jsonPreset.themeId}"][data-ds-mode="${jsonPreset.modeId}"]`;
  const declarationBlock = cssText.match(new RegExp(`${escapeRegex(selector)}\\s*\\{([\\s\\S]*?)\\}`))?.[1];
  assert.ok(declarationBlock, `missing preset scope selector ${selector}`);
  const cssVariables = Object.fromEntries(
    [...declarationBlock.matchAll(/^\s*(--[\w-]+):\s*(.*);\s*$/gmu)].map((match) => [match[1], match[2]]),
  );
  assert.deepEqual(normalizeRecord(cssVariables), normalizeRecord(result.resolvedTheme.cssVariables));
  assert.deepEqual(normalizeRecord(jsonPreset.cssVariables), normalizeRecord(result.resolvedTheme.cssVariables));
});

test('manifest ids, metadata lifecycle and references, and CSS selector contracts are valid', async () => {
  const manifest = await readJson('experimental', 'manifest');
  const manifestById = new Map(manifest.assets.map((asset) => [asset.id, asset]));
  assert.equal(manifestById.size, manifest.assets.length, 'manifest asset ids must be unique');

  const groups = [
    ['recipe', Object.values(await readJson('experimental', 'recipes')), join(channelRoots.experimental, 'styles/recipes.css')],
    ['composition', await readJson('experimental', 'compositions'), join(channelRoots.experimental, 'styles/compositions.css')],
    ['content', await readJson('experimental', 'content'), join(channelRoots.experimental, 'styles/content.css')],
  ];
  const requiredReferences = [];

  for (const [level, records, cssPath] of groups) {
    const css = await readFile(cssPath, 'utf8');
    assert.ok(records.length > 0, `${level} JSON metadata is present`);
    for (const record of records) {
      const asset = level === 'recipe' ? record.asset : record.definition.asset;
      assert.ok(asset, `${level} metadata has an asset registry entry`);
      assert.equal(asset.level, level);
      assert.equal(asset.lifecycle, 'candidate');
      const manifestAsset = manifestById.get(asset.id);
      assert.ok(manifestAsset, `${asset.id} exists in the manifest`);
      assert.equal(manifestAsset.lifecycle, asset.lifecycle);
      assert.equal(manifestAsset.packageIncluded, asset.packageIncluded);
      for (const reference of asset.references) {
        assert.ok(reference.targetId);
        assert.ok(reference.requiredAt === 'build' || reference.requiredAt === 'consume');
        assert.ok(reference.formats.length > 0);
        requiredReferences.push([asset.id, reference.targetId]);
      }

      const classNames = [record.rootClassName, ...(record.anatomy ?? []).map(({ className }) => className)].filter(Boolean);
      for (const className of classNames) assert.match(css, new RegExp(`\\.${escapeRegex(className)}(?![\\w-])`), `${asset.id} class ${className}`);
      for (const state of record.visualStates ?? []) {
        assert.ok(css.includes(`[${state.attributeName}="true"]`), `${asset.id} state ${state.attributeName}`);
      }
      for (const axis of record.variantAxes ?? []) {
        for (const value of axis.values) assert.ok(css.includes(`[data-variant-${axis.id}="${value}"]`), `${asset.id} ${axis.id}=${value}`);
      }
    }
  }

  for (const asset of manifest.assets) {
    for (const reference of asset.references) requiredReferences.push([asset.id, reference.targetId]);
  }
  for (const [sourceId, targetId] of requiredReferences) assert.ok(manifestById.has(targetId), `${sourceId} references unresolved ${targetId}`);
});

test('the no-JavaScript page links only installed package CSS assets', async () => {
  const html = await readFile(join(FIXTURE_ROOT, 'index.html'), 'utf8');
  const links = [...html.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"\s*>/gu)].map((match) => match[1]);
  assert.equal(/<script\b/iu.test(html), false);
  assert.equal(links.length, 7);
  assert.ok(links.slice(0, 6).every((href) => href.startsWith('./node_modules/@yamang/design/dist/experimental/')));
  assert.equal(links[6], './generated/nested-theme.css');
  for (const suffix of [
    'styles/tokens.css',
    'styles/content.css',
    'styles/recipes.css',
    'styles/compositions.css',
    'styles/presets/preset.default.css',
    'styles/presets/preset.portfolio-public-default.css',
  ]) assert.ok(links.some((href) => href.endsWith(suffix)), `missing ${suffix}`);
});

test('the installed package contains no Workbench reset, shell variables, font face, or framework imports', async () => {
  const files = await walkFiles(PACKAGE_ROOT);
  const frameworkImport = /(?:from\s*|import\s*\(?\s*)['"](?:react|react-dom|react-aria(?:\/[^'"]*)?)['"]/iu;
  const forbiddenText = [
    /(?:apps\\workbench|apps\/workbench|workbench\/src|@yamang\/workbench|@app\/|@domain\/|@shared\/)/iu,
    /--ui-[a-z0-9-]+/iu,
    /--(?:shell|workbench|wb)-[a-z0-9-]+/iu,
    /@font-face/iu,
  ];
  const violations = [];
  for (const filePath of files) {
    const content = await readFile(filePath, 'utf8');
    if (frameworkImport.test(content)) violations.push(`${relative(PACKAGE_ROOT, filePath)}: React/React Aria import`);
    for (const expression of forbiddenText) {
      const match = content.match(expression)?.[0];
      if (match) violations.push(`${relative(PACKAGE_ROOT, filePath)} contains "${match}"`);
    }
    if (filePath.endsWith('.css') && /(?:^|[},\s])(?:\*|html|body|:root|#(?:root|app))\s*(?:::\s*(?:before|after))?\s*(?:,|\{)/imu.test(content)) {
      violations.push(`${relative(PACKAGE_ROOT, filePath)}: global reset selector`);
    }
  }
  assert.deepEqual(violations, []);
});
