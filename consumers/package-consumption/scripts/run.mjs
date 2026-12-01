import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, realpathSync } from 'node:fs';
import { cp, mkdir, mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, delimiter, dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const FIXTURE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const REPO_ROOT = resolve(FIXTURE_ROOT, '../..');
const SCRATCH_ROOT = await mkdtemp(join(tmpdir(), `yamang-consumption-${process.pid}-`));
const PACK_DIRECTORY = join(SCRATCH_ROOT, 'tarball');
const CONSUMER_ROOT = join(SCRATCH_ROOT, 'consumer');
const IS_WINDOWS = process.platform === 'win32';

const findNodeCli = (programName, packageName, executableName) => {
  const executableNames = IS_WINDOWS ? [`${programName}.cmd`, `${programName}.exe`] : [programName];
  for (const pathEntry of (process.env.PATH ?? '').split(delimiter)) {
    for (const executableNameInPath of executableNames) {
      const executablePath = join(pathEntry, executableNameInPath);
      if (!existsSync(executablePath)) continue;
      const canonicalPath = realpathSync(executablePath);
      if (/\.(?:mjs|cjs|js)$/iu.test(canonicalPath)) return canonicalPath;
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

const run = (command, args, cwd, label) => {
  console.log(`\n> ${label}`);
  const result = spawnSync(command, args, { cwd, encoding: 'utf8', shell: false, stdio: 'inherit', windowsHide: true });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${label} exited with code ${result.status ?? result.signal}.`);
};

const isOutsideRepository = (path) => {
  const relativePath = relative(REPO_ROOT, path);
  return relativePath === '..' || relativePath.startsWith(`..${process.platform === 'win32' ? '\\' : '/'}`) || isAbsolute(relativePath);
};

const verifyWorkspaceBoundary = async () => {
  const workspaceText = await readFile(join(REPO_ROOT, 'pnpm-workspace.yaml'), 'utf8');
  const workspacePatterns = [...workspaceText.matchAll(/^\s+-\s+([^\r\n]+)$/gmu)].map((match) => match[1].trim());
  assert.ok(workspacePatterns.includes('apps/*'));
  assert.ok(workspacePatterns.includes('packages/*'));
  assert.equal(workspacePatterns.some((pattern) => pattern.includes('consumers') || pattern === '*'), false);
  assert.equal(isOutsideRepository(SCRATCH_ROOT), true, 'the npm consumer install must be outside the repository');
};

const verifyConsumption = async () => {
  let summary;
  const verificationFailures = [];
  try {
    await verifyWorkspaceBoundary();
    await mkdir(PACK_DIRECTORY, { recursive: true });

    run(process.execPath, [PNPM_CLI, '--filter', '@yamang/design', 'build'], REPO_ROOT, 'pnpm --filter @yamang/design build');
    run(process.execPath, [PNPM_CLI, '--filter', '@yamang/design', 'pack', '--pack-destination', PACK_DIRECTORY], REPO_ROOT,
      'pnpm --filter @yamang/design pack');

    const tarballs = (await readdir(PACK_DIRECTORY)).filter((fileName) => fileName.endsWith('.tgz'));
    assert.equal(tarballs.length, 1, 'expected one package tarball');
    const tarballPath = join(PACK_DIRECTORY, tarballs[0]);
    const tarballBytes = await readFile(tarballPath);
    const tarballSha256 = createHash('sha256').update(tarballBytes).digest('hex');

    await cp(FIXTURE_ROOT, CONSUMER_ROOT, { recursive: true });
    assert.equal(isOutsideRepository(realpathSync(CONSUMER_ROOT)), true);
    run(process.execPath, [NPM_CLI,
      'install', '--ignore-scripts', '--no-audit', '--no-fund', '--no-save', '--no-package-lock', tarballPath], CONSUMER_ROOT,
    'npm install of the candidate tarball and fixture TypeScript dependency');

    const installedPackageRoot = join(CONSUMER_ROOT, 'node_modules', '@yamang', 'design');
    assert.ok(existsSync(installedPackageRoot), 'npm must extract the candidate tarball under node_modules');
    assert.equal(existsSync(join(CONSUMER_ROOT, 'package-lock.json')), false, 'the transient fixture must not create a lockfile');
    const installedManifest = JSON.parse(await readFile(join(installedPackageRoot, 'package.json'), 'utf8'));
    assert.equal(installedManifest.private, true, 'packing a private package is local verification only');

    const collectFailure = (command, args, cwd, label) => {
      try {
        run(command, args, cwd, label);
      } catch (error) {
        verificationFailures.push({ check: label, result: error.message });
        console.error(`\nRecorded verification failure: ${error.message}`);
      }
    };
    collectFailure(process.execPath, ['--test', 'scripts/consumer.test.mjs'], CONSUMER_ROOT, 'Node consumer assertions');
    collectFailure(process.execPath, [join(CONSUMER_ROOT, 'node_modules/typescript/bin/tsc'), '--project', 'tsconfig.json'], CONSUMER_ROOT,
      'strict TypeScript declaration consumer (ES2022 lib; no DOM types)');
    collectFailure(process.execPath, ['scripts/verify-browser.mjs'], CONSUMER_ROOT, 'headless Chrome with page JavaScript disabled');

    const stableManifest = JSON.parse(await readFile(join(installedPackageRoot, 'dist/package/json/manifest.json'), 'utf8'));
    const experimentalManifest = JSON.parse(await readFile(join(installedPackageRoot, 'dist/experimental/json/manifest.json'), 'utf8'));
    const repoCommit = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8', shell: false });
    assert.equal(repoCommit.status, 0, 'git rev-parse HEAD must succeed');

    summary = {
      command: 'pnpm verify:consumption',
      packageVersion: installedManifest.version,
      tarball: { fileName: basename(tarballPath), sizeBytes: tarballBytes.byteLength, sha256: tarballSha256 },
      fixtureTargetCommit: repoCommit.stdout.trim(),
      fixtureChangesIncludedInCommit: false,
      packageChannels: {
        stableAssets: stableManifest.assets.length,
        experimentalAssets: experimentalManifest.assets.length,
        experimentalPresetCssFiles: (await readdir(join(installedPackageRoot, 'dist/experimental/styles/presets'))).length,
        exportedSubpaths: Object.keys(installedManifest.exports).length,
      },
      installation: {
        method: 'npm install <tarball> --no-save --no-package-lock in OS temporary directory',
        workspaceLink: false,
        fixtureLockfile: 'none; temporary install is recreated on every run',
        locationOutsideRepository: true,
      },
      verificationFailures,
    };
  } finally {
    await rm(SCRATCH_ROOT, { recursive: true, force: true });
  }

  summary.temporaryConsumerDirectoryRemoved = !existsSync(SCRATCH_ROOT);
  assert.equal(summary.temporaryConsumerDirectoryRemoved, true);
  console.log('\nConsumption verification result:');
  console.log(JSON.stringify(summary, null, 2));
  if (verificationFailures.length > 0) process.exitCode = 1;
};

await verifyConsumption();
