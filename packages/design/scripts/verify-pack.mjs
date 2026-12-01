import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, realpathSync } from 'node:fs';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, delimiter, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PACKAGE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const REPO_ROOT = resolve(PACKAGE_ROOT, '../..');
const SCRATCH_ROOT = join(tmpdir(), `yamang-design-pack-${process.pid}-${Date.now()}`);
const IS_WINDOWS = process.platform === 'win32';

const findNodeCli = (programName, packageName, executableName) => {
  const executableNames = IS_WINDOWS ? [`${programName}.cmd`, `${programName}.exe`] : [programName];
  for (const pathEntry of (process.env.PATH ?? '').split(delimiter)) {
    for (const executableNameInPath of executableNames) {
      const executablePath = join(pathEntry, executableNameInPath);
      if (!existsSync(executablePath)) continue;
      const canonicalPath = realpathSync(executablePath);
      if (/\.(?:mjs|cjs|js)$/i.test(canonicalPath)) return canonicalPath;
      const packageCandidates = [
        join(pathEntry, 'node_modules', packageName, 'bin', executableName),
        join(dirname(pathEntry), 'node_modules', packageName, 'bin', executableName),
      ];
      for (const candidate of packageCandidates) if (existsSync(candidate)) return candidate;
    }
  }
  throw new Error(`Could not locate the ${programName} CLI JavaScript file on PATH.`);
};

const PNPM_CLI = findNodeCli('pnpm', 'pnpm', 'pnpm.mjs');
const NPM_CLI = findNodeCli('npm', 'npm', 'npm-cli.js');

const run = (command, args, options = {}) => {
  const result = spawnSync(command, args, {
    cwd: options.cwd ?? REPO_ROOT,
    encoding: 'utf8',
    shell: false,
    stdio: options.capture ? 'pipe' : 'inherit',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    const output = result.stderr || result.stdout || '';
    throw new Error(`${command} exited with code ${result.status}: ${output}`);
  }
  return result.stdout ?? '';
};

const assertCleanPack = (entries) => {
  for (const entry of entries) {
    if (/\.test\.|\.fixture\.|\.expected\./i.test(entry)) throw new Error(`Private test/fixture file was packed: ${entry}`);
    if (/^package\/(?:src|scripts)\//.test(entry)) throw new Error(`Source or build script was packed: ${entry}`);
  }
  for (const requiredFile of [
    'package/dist/package/json/manifest.json',
    'package/dist/experimental/json/manifest.json',
    'package/dist/package/styles/content.css',
    'package/dist/experimental/styles/content.css',
  ]) {
    if (!entries.includes(requiredFile)) throw new Error(`Tarball is missing '${requiredFile}'.`);
  }
};

const createConsumer = async (consumerRoot, tarballPath) => {
  await mkdir(consumerRoot, { recursive: true });
  await writeFile(join(consumerRoot, 'package.json'), JSON.stringify({ name: 'clean-consumer', private: true, type: 'module' }, null, 2), 'utf8');
  run(process.execPath, [NPM_CLI,
    'install',
    '--ignore-scripts',
    '--no-audit',
    '--no-fund',
    '--no-save',
    tarballPath,
    'typescript@~5.9.3',
  ], { cwd: consumerRoot });

  const packageRoot = join(consumerRoot, 'node_modules', '@yamang', 'design');
  const packageManifest = JSON.parse(await readFile(join(packageRoot, 'package.json'), 'utf8'));
  assert.equal(packageManifest.private, true, 'The package must remain private.');
  assert.deepEqual(packageManifest.sideEffects, [
    './dist/package/styles/**/*.css',
    './dist/experimental/styles/**/*.css',
  ]);
  assert.equal(packageManifest.dependencies?.react, undefined);
  assert.equal(packageManifest.peerDependencies?.react, undefined);

  const runtimeChecks = [];
  const exportKeys = Object.keys(packageManifest.exports);
  for (const exportKey of exportKeys) {
    const specifier = `@yamang/design/${exportKey.slice(2)}`;
    if (exportKey.includes('/styles/presets/*.css')) continue;
    if (exportKey.includes('/styles/')) {
      runtimeChecks.push(`assert.ok(existsSync(fileURLToPath(import.meta.resolve(${JSON.stringify(specifier)}))));`);
    } else if (exportKey.includes('/json/')) {
      runtimeChecks.push(`await import(${JSON.stringify(specifier)}, { with: { type: 'json' } });`);
    } else {
      runtimeChecks.push(`await import(${JSON.stringify(specifier)});`);
    }
  }
  for (const channel of ['package', 'experimental']) {
    const presetDirectory = join(packageRoot, 'dist', channel, 'styles', 'presets');
    if (!existsSync(presetDirectory)) continue;
    for (const presetFile of await readdir(presetDirectory)) {
      const cssSpecifier = `@yamang/design/${channel === 'package' ? '' : 'experimental/'}styles/presets/${presetFile}`;
      runtimeChecks.push(`assert.ok(existsSync(fileURLToPath(import.meta.resolve(${JSON.stringify(cssSpecifier)}))));`);
    }
  }
  const runtimeSource = [
    `import assert from 'node:assert/strict';`,
    `import { existsSync } from 'node:fs';`,
    `import { readFile } from 'node:fs/promises';`,
    `import { fileURLToPath } from 'node:url';`,
    ...runtimeChecks,
    `const stableFoundation = await import('@yamang/design/foundation');`,
    `const experimentalFoundation = await import('@yamang/design/experimental/foundation');`,
    `assert.equal(typeof stableFoundation.resolveTheme, 'function');`,
    `assert.equal(typeof experimentalFoundation.resolveTheme, 'function');`,
    `assert.equal('defaultPaletteDefinition' in stableFoundation, false);`,
    `assert.equal('defaultPaletteDefinition' in experimentalFoundation, true);`,
    `assert.equal('document' in globalThis, false);`,
    `assert.equal('window' in globalThis, false);`,
    `assert.equal((await stableFoundation.resolveTheme({ foundationDefaults: {}, theme: { id: 'stable-consumer' } })).status, 'resolved');`,
    `assert.equal((await experimentalFoundation.resolveTheme({ foundationDefaults: {}, theme: { id: 'experimental-consumer' } })).status, 'resolved');`,
    `const stableManifest = JSON.parse(await readFile(fileURLToPath(import.meta.resolve('@yamang/design/json/manifest.json')), 'utf8'));`,
    `const experimentalManifest = JSON.parse(await readFile(fileURLToPath(import.meta.resolve('@yamang/design/experimental/json/manifest.json')), 'utf8'));`,
    `assert.equal(stableManifest.channel, 'stable');`,
    `assert.equal(stableManifest.semverGuarantee, 'semver');`,
    `assert.equal(stableManifest.assets.length, 0);`,
    `assert.equal(experimentalManifest.channel, 'experimental');`,
    `assert.equal(experimentalManifest.semverGuarantee, 'none');`,
    `assert.equal(experimentalManifest.assets.length, 20);`,
    '',
  ].join('\n');
  await writeFile(join(consumerRoot, 'consumer.mjs'), runtimeSource, 'utf8');
  run(process.execPath, ['consumer.mjs'], { cwd: consumerRoot });

  const declarationConsumer = [
    `import { sliceTokenNames, type RecipeMetadata, type ThemeResolutionInput } from '@yamang/design/contract';`,
    `import { resolveTheme, generateThemeCss } from '@yamang/design/foundation';`,
    `import { recipeMetadata, recipeNames, type RecipeName } from '@yamang/design/recipes';`,
    `import { compositionMetadata, type CompositionPresentationMetadata } from '@yamang/design/composition';`,
    `import { contentMetadata, type ContentPresentationMetadata } from '@yamang/design/content';`,
    `import { resolveTheme as resolveExperimentalTheme } from '@yamang/design/experimental/foundation';`,
    `import { recipeMetadata as experimentalRecipeMetadata, recipeNames as experimentalRecipeNames, type RecipeName as ExperimentalRecipeName } from '@yamang/design/experimental/recipes';`,
    `import { compositionMetadata as experimentalCompositionMetadata } from '@yamang/design/experimental/composition';`,
    `import { contentMetadata as experimentalContentMetadata } from '@yamang/design/experimental/content';`,
    `const input: ThemeResolutionInput = { foundationDefaults: {}, theme: { id: 'types-consumer' } };`,
    `const result = resolveTheme(input);`,
    `const experimentalResult = resolveExperimentalTheme(input);`,
    `if (result.status === 'resolved') generateThemeCss({ resolvedTheme: result.resolvedTheme, scope: { themeId: 'types-consumer' } });`,
    `const stableName: RecipeName | undefined = recipeNames[0];`,
    `const candidateName: ExperimentalRecipeName | undefined = experimentalRecipeNames[0];`,
    `const stableMetadata: RecipeMetadata | undefined = undefined;`,
    `const composition: CompositionPresentationMetadata | undefined = compositionMetadata[0];`,
    `const contentEntry: ContentPresentationMetadata | undefined = contentMetadata[0];`,
    `void [sliceTokenNames, recipeMetadata, stableName, candidateName, experimentalRecipeMetadata, experimentalCompositionMetadata, experimentalContentMetadata, stableMetadata, composition, contentEntry, experimentalResult];`,
    '',
  ].join('\n');
  await writeFile(join(consumerRoot, 'consumer.mts'), declarationConsumer, 'utf8');
  run(process.execPath, [
    join(consumerRoot, 'node_modules', 'typescript', 'bin', 'tsc'),
    '--noEmit',
    '--strict',
    '--skipLibCheck',
    '--target', 'ES2022',
    '--module', 'NodeNext',
    '--moduleResolution', 'NodeNext',
    'consumer.mts',
  ], { cwd: consumerRoot });
};

const verifyPack = async () => {
  await rm(SCRATCH_ROOT, { recursive: true, force: true });
  await mkdir(SCRATCH_ROOT, { recursive: true });
  try {
    run(process.execPath, [PNPM_CLI, '--filter', '@yamang/design', 'build']);
    const packDirectory = join(SCRATCH_ROOT, 'tarball');
    await mkdir(packDirectory, { recursive: true });
    run(process.execPath, [PNPM_CLI, '--filter', '@yamang/design', 'pack', '--pack-destination', packDirectory]);
    const tarballs = (await readdir(packDirectory)).filter((file) => file.endsWith('.tgz'));
    assert.equal(tarballs.length, 1, 'Expected one package archive containing both channels.');
    const tarballPath = join(packDirectory, tarballs[0]);
    // GNU tar treats `C:\...` as a remote host, so list by relative name from the archive directory.
    const entriesText = run('tar', ['-tzf', tarballs[0]], { cwd: packDirectory, capture: true });
    const entries = entriesText.split(/\r?\n/).filter(Boolean);
    assertCleanPack(entries);

    const consumerRoot = join(SCRATCH_ROOT, 'consumer');
    await createConsumer(consumerRoot, tarballPath);
    const bytes = await readFile(tarballPath);
    console.log(JSON.stringify({
      buildMode: 'single-package',
      channels: ['stable', 'experimental'],
      fileName: basename(tarballPath),
      sizeBytes: bytes.byteLength,
      sha256: createHash('sha256').update(bytes).digest('hex'),
      tarballFiles: entries.length,
    }, null, 2));
  } finally {
    await rm(SCRATCH_ROOT, { recursive: true, force: true });
  }
};

await verifyPack();
