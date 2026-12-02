import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const SCRIPT_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const WORKBENCH_ROOT = resolve(SCRIPT_DIRECTORY, '../../../../../');
const HARNESS_HTML = join(SCRIPT_DIRECTORY, 'browser-harness.html');
const TEMPORARY_ROOT = resolve(tmpdir());
const UNAPPROVED_FIXTURE_MARKER = 'P23_UNAPPROVED_PROJECT_CASE_FIXTURE_91D73C';
const PUBLIC_BUILD_MARKER = 'contexts-public-example-catalog';
const SERVER_TIMEOUT_MS = 30000;
const BROWSER_TIMEOUT_MS = 45000;

function delay(durationMs) {
  return new Promise((resolveDelay) => setTimeout(resolveDelay, durationMs));
}

function findBrowserExecutable() {
  const candidates = [
    process.env.P23_CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
  ].filter(Boolean);
  const browserPath = candidates.find((candidate) => existsSync(candidate));

  if (!browserPath) throw new Error('Chrome was not found. Set P23_CHROME_PATH to its executable.');
  return browserPath;
}

async function reservePort() {
  const portServer = createServer();
  await new Promise((resolveListen, rejectListen) => {
    portServer.once('error', rejectListen);
    portServer.listen(0, '127.0.0.1', resolveListen);
  });
  const address = portServer.address();
  if (!address || typeof address === 'string') throw new Error('Could not reserve a local port.');
  await new Promise((resolveClose, rejectClose) => {
    portServer.close((error) => error ? rejectClose(error) : resolveClose());
  });
  return address.port;
}

function startDevServer(port) {
  const viteEntry = resolve(WORKBENCH_ROOT, 'node_modules/vite/bin/vite.js');
  if (!existsSync(viteEntry)) throw new Error(`Vite CLI not found at ${viteEntry}.`);

  const server = spawn(process.execPath, [viteEntry, '--host', '127.0.0.1', '--port', String(port)], {
    cwd: WORKBENCH_ROOT,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let serverOutput = '';
  server.stdout.on('data', (chunk) => { serverOutput += chunk.toString(); });
  server.stderr.on('data', (chunk) => { serverOutput += chunk.toString(); });

  return { server, getOutput: () => serverOutput };
}

async function waitForDevServer(server, preferredPort, getOutput) {
  const deadline = Date.now() + SERVER_TIMEOUT_MS;
  const htmlUrl = (port) => `http://127.0.0.1:${port}/src/app/pages/context/surface/browser-harness.html`;

  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error(`Vite exited before becoming ready.\n${getOutput()}`);
    const actualPort = Number(getOutput().match(/http:\/\/(?:127\.0\.0\.1|localhost):(\d+)\//)?.[1] ?? preferredPort);

    try {
      const response = await fetch(htmlUrl(actualPort));
      if (response.ok) return actualPort;
    } catch {
      await delay(200);
    }
    await delay(100);
  }

  throw new Error(`Vite did not become ready within ${SERVER_TIMEOUT_MS} ms.\n${getOutput()}`);
}

async function terminateProcessTree(child) {
  if (!child?.pid || child.exitCode !== null) return;

  if (process.platform === 'win32') {
    await new Promise((resolveKill) => {
      const killer = spawn('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], {
        windowsHide: true,
        stdio: 'ignore',
      });
      killer.once('error', resolveKill);
      killer.once('close', resolveKill);
    });
    return;
  }

  child.kill('SIGTERM');
  await Promise.race([
    new Promise((resolveExit) => child.once('close', resolveExit)),
    delay(3000),
  ]);
  if (child.exitCode === null) child.kill('SIGKILL');
}

function runBrowser(browserPath, profilePath, url) {
  const browser = spawn(browserPath, [
    '--headless=new',
    '--disable-gpu',
    '--disable-extensions',
    '--disable-background-networking',
    '--disable-default-apps',
    '--disable-sync',
    '--no-first-run',
    '--no-default-browser-check',
    '--no-sandbox',
    `--user-data-dir=${profilePath}`,
    '--window-size=1440,1000',
    '--virtual-time-budget=12000',
    '--dump-dom',
    url,
  ], {
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let stdout = '';
  let stderr = '';
  browser.stdout.on('data', (chunk) => { stdout += chunk.toString(); });
  browser.stderr.on('data', (chunk) => { stderr += chunk.toString(); });

  const completion = new Promise((resolveCompletion, rejectCompletion) => {
    const timeout = setTimeout(() => {
      void terminateProcessTree(browser).finally(() => rejectCompletion(new Error(`Chrome exceeded ${BROWSER_TIMEOUT_MS} ms.`)));
    }, BROWSER_TIMEOUT_MS);

    browser.once('error', (error) => {
      clearTimeout(timeout);
      rejectCompletion(error);
    });
    browser.once('close', (code, signal) => {
      clearTimeout(timeout);
      if (code !== 0) {
        rejectCompletion(new Error(`Chrome exited with ${code ?? signal}.\n${stderr}`));
        return;
      }
      resolveCompletion({ stdout, stderr });
    });
  });

  return { browser, completion };
}

function readBrowserReport(dumpDom) {
  const outputTag = dumpDom.match(/<output\b[^>]*id="context-browser-result"[^>]*>/)?.[0];
  const outputText = dumpDom.match(/<output\b[^>]*id="context-browser-result"[^>]*>(.*?)<\/output>/)?.[1] ?? '';
  const status = outputTag?.match(/\bdata-status="([^"]+)"/)?.[1];
  const encodedReport = outputTag?.match(/\bdata-report="([^"]*)"/)?.[1];

  assert.ok(outputTag, `dump-dom contains the browser verification result; tail=${dumpDom.slice(-3000)}`);
  assert.equal(status, 'passed', `browser scenario passed; result=${outputTag} ${outputText}`);
  assert.ok(encodedReport, 'dump-dom contains the browser verification report');
  return JSON.parse(Buffer.from(encodedReport, 'base64').toString('utf8'));
}

function listFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? listFiles(path) : [path];
  });
}

function verifyContextBuildOutput(buildDirectory) {
  const outputFiles = listFiles(buildDirectory);
  assert.ok(outputFiles.length > 0, 'standalone Contexts build produced files');
  const output = Buffer.concat(outputFiles.map((path) => readFileSync(path)));

  assert.ok(output.includes(Buffer.from(PUBLIC_BUILD_MARKER)), 'the Contexts public catalog is present in the checked bundle');
  assert.equal(output.includes(Buffer.from(UNAPPROVED_FIXTURE_MARKER)), false, 'the unapproved Project Case fixture is absent from the checked bundle');
  console.log(`Build exclusion: checked ${outputFiles.length} Contexts harness output files; marker ${UNAPPROVED_FIXTURE_MARKER} absent.`);
}

async function buildContextsHarness(outputDirectory) {
  await build({
    configFile: resolve(WORKBENCH_ROOT, 'vite.config.ts'),
    root: WORKBENCH_ROOT,
    logLevel: 'warn',
    build: {
      outDir: outputDirectory,
      emptyOutDir: true,
      rollupOptions: { input: HARNESS_HTML },
    },
  });
  verifyContextBuildOutput(outputDirectory);
}

function removeTemporaryDirectory(path) {
  const absolutePath = resolve(path);
  const temporaryRootPrefix = TEMPORARY_ROOT.endsWith(sep) ? TEMPORARY_ROOT : `${TEMPORARY_ROOT}${sep}`;
  if (!absolutePath.startsWith(temporaryRootPrefix)) throw new Error(`Refusing to remove a path outside temporary storage: ${absolutePath}`);
  rmSync(absolutePath, { recursive: true, force: true });
}

async function main() {
  const browserPath = findBrowserExecutable();
  const buildDirectory = mkdtempSync(join(TEMPORARY_ROOT, 'yamang-p23-build-'));
  const profileRoot = mkdtempSync(join(TEMPORARY_ROOT, 'yamang-p23-chrome-'));
  const port = await reservePort();
  const { server, getOutput } = startDevServer(port);
  const browserProcesses = [];

  try {
    await buildContextsHarness(buildDirectory);
    const actualPort = await waitForDevServer(server, port, getOutput);
    const routes = ['/workbench/contexts'];
    let exampleIds = [];

    for (const [index, route] of routes.entries()) {
      const profilePath = join(profileRoot, `run-${index}`);
      const url = `http://127.0.0.1:${actualPort}/src/app/pages/context/surface/browser-harness.html#${route}`;
      const run = runBrowser(browserPath, profilePath, url);
      browserProcesses.push(run.browser);
      const { stdout, stderr } = await run.completion;
      const report = readBrowserReport(stdout);
      const isRoot = route === '/workbench/contexts';

      assert.equal(report.route, route);
      if (isRoot) {
        exampleIds = report.renderedCaseIds;
        assert.ok(exampleIds.length > 0, 'Contexts root reports its catalog examples');
      }
      assert.equal(report.legacyContentMatches, !isRoot, 'detail preview matches the corresponding legacy screen content');
      assert.equal(report.controlsChangedPreview, report.supportsThemeControls, 'layout controls are local and interactive when present');
      assert.equal(report.editorControlsFound, false, 'no product editor or execution controls are exposed');
      console.log(`Chrome: ${route} rendered; cases=${report.renderedCaseIds.length}; legacyMatch=${report.legacyContentMatches}; controlsChanged=${report.controlsChangedPreview}; editorControls=${report.editorControlsFound}.`);
      if (stderr.trim()) console.log(`Chrome stderr: ${stderr.trim()}`);
    }

    for (const [index, contextId] of exampleIds.entries()) {
      const route = `/workbench/contexts/${contextId}`;
      const profilePath = join(profileRoot, `detail-${index}`);
      const url = `http://127.0.0.1:${actualPort}/src/app/pages/context/surface/browser-harness.html#${route}`;
      const run = runBrowser(browserPath, profilePath, url);
      browserProcesses.push(run.browser);
      const { stdout, stderr } = await run.completion;
      const report = readBrowserReport(stdout);

      assert.equal(report.route, route);
      assert.deepEqual(report.renderedCaseIds, [contextId]);
      assert.equal(report.legacyContentMatches, true, `legacy screen text matches in ${contextId}`);
      assert.equal(report.controlsChangedPreview, report.supportsThemeControls, `local Controls behavior matches the catalog in ${contextId}`);
      assert.equal(report.editorControlsFound, false, 'no product editor or execution controls are exposed');
      console.log(`Chrome: ${route} rendered; cases=1; legacyMatch=${report.legacyContentMatches}; controlsChanged=${report.controlsChangedPreview}; editorControls=${report.editorControlsFound}.`);
      if (stderr.trim()) console.log(`Chrome stderr: ${stderr.trim()}`);
    }

    console.log(`Browser: ${browserPath}`);
    console.log(`Contexts browser verification passed for root and ${exampleIds.length} examples.`);
  } finally {
    for (const browser of browserProcesses) await terminateProcessTree(browser);
    await terminateProcessTree(server);
    removeTemporaryDirectory(buildDirectory);
    removeTemporaryDirectory(profileRoot);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack : String(error));
  process.exitCode = 1;
});
