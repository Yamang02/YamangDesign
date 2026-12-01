import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  defaultFoundationDefaults,
  defaultThemeDefinition,
  defaultThemePreset,
  generateThemeCss,
  lightThemeMode,
  resolveTheme,
} from '@yamang/design/experimental/foundation';
import { sliceTokenNames } from '@yamang/design/experimental/contract';

const SCRIPT_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const REPOSITORY_ROOT = resolve(SCRIPT_DIRECTORY, '../../../../..');
const WORKBENCH_ROOT = resolve(SCRIPT_DIRECTORY, '../../..');
const TEMPORARY_ROOT = resolve(tmpdir());
const SCREENSHOT_ROOT = resolve(TEMPORARY_ROOT, 'yamang-e33-p10-screenshots');
const VIEWPORT_WIDTHS = [375, 768, 1024];
const SERVER_TIMEOUT_MS = 30000;
const BROWSER_TIMEOUT_MS = 45000;

function delay(durationMs) {
  return new Promise((resolveDelay) => setTimeout(resolveDelay, durationMs));
}

function findBrowserExecutable() {
  const candidates = [
    process.env.P10_CHROME_PATH,
    process.env.P08_CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  ].filter(Boolean);
  const browserPath = candidates.find((candidate) => existsSync(candidate));
  if (!browserPath) throw new Error('Chrome or Edge was not found. Set P10_CHROME_PATH to its executable.');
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
  const server = spawn(process.execPath, [viteEntry, '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
    cwd: WORKBENCH_ROOT,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let serverOutput = '';
  server.stdout.on('data', (chunk) => { serverOutput += chunk.toString(); });
  server.stderr.on('data', (chunk) => { serverOutput += chunk.toString(); });
  return { server, getOutput: () => serverOutput };
}

async function waitForDevServer(server, port, getOutput) {
  const deadline = Date.now() + SERVER_TIMEOUT_MS;
  const url = `http://127.0.0.1:${port}/src/app/specimens/standalone.html`;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error(`Vite exited before becoming ready.\n${getOutput()}`);
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      await delay(200);
    }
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

function runBrowser(browserPath, profilePath, url, screenshotPath, width) {
  const browser = spawn(browserPath, [
    '--headless=new',
    '--disable-gpu',
    '--disable-extensions',
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${profilePath}`,
    '--window-size=1440,1100',
    '--virtual-time-budget=10000',
    `--screenshot=${screenshotPath}`,
    '--dump-dom',
    url,
  ], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  let stdout = '';
  let stderr = '';
  browser.stdout.on('data', (chunk) => { stdout += chunk.toString(); });
  browser.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
  const completion = new Promise((resolveCompletion, rejectCompletion) => {
    const timeout = setTimeout(() => {
      void terminateProcessTree(browser).finally(() => rejectCompletion(new Error(`Headless browser exceeded ${BROWSER_TIMEOUT_MS} ms.`)));
    }, BROWSER_TIMEOUT_MS);
    browser.once('error', (error) => {
      clearTimeout(timeout);
      rejectCompletion(error);
    });
    browser.once('close', (code, signal) => {
      clearTimeout(timeout);
      if (code !== 0) {
        rejectCompletion(new Error(`Headless browser exited with ${code ?? signal}.\n${stderr}`));
        return;
      }
      resolveCompletion({ stdout, stderr });
    });
  });
  return { browser, completion };
}

function readAutomationReport(dumpDom) {
  const outputTag = dumpDom.match(/<output\b[^>]*id="p10-browser-report"[^>]*>/)?.[0];
  const status = outputTag?.match(/\bdata-status="([^"]+)"/)?.[1];
  const encodedReport = outputTag?.match(/\bdata-report="([^"]*)"/)?.[1];
  assert.ok(outputTag, 'dump-dom includes the P10 browser report element');
  assert.ok(encodedReport, 'dump-dom includes the encoded P10 report');
  const report = JSON.parse(Buffer.from(encodedReport, 'base64').toString('utf8'));
  assert.equal(status, 'passed', `browser checks pass; report=${JSON.stringify(report)}`);
  return report;
}

function listFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const filePath = join(directory, entry.name);
    return entry.isDirectory() ? listFiles(filePath) : [filePath];
  }).sort();
}

function getPackageBuildEvidence() {
  const packageRoot = resolve(REPOSITORY_ROOT, 'packages/design');
  const packageManifest = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'));
  const artifactRoot = join(packageRoot, 'dist/experimental');
  assert.ok(existsSync(artifactRoot), 'experimental package build exists; build the Library before browser verification');
  const hash = createHash('sha256');
  for (const filePath of listFiles(artifactRoot)) {
    hash.update(relative(artifactRoot, filePath).replaceAll('\\', '/'));
    hash.update('\0');
    hash.update(readFileSync(filePath));
    hash.update('\0');
  }
  return { version: packageManifest.version, buildSha256: hash.digest('hex'), artifactRoot };
}

function verifyNodeThemeCss() {
  const resolution = resolveTheme({
    foundationDefaults: defaultFoundationDefaults,
    preset: defaultThemePreset,
    theme: { ...defaultThemeDefinition, id: 'theme-p10-node' },
    mode: lightThemeMode,
  });
  assert.equal(resolution.status, 'resolved', 'Node Resolver returns a resolved Candidate theme');
  if (resolution.status !== 'resolved') throw new Error('Resolver result narrowing failed.');
  const generated = generateThemeCss({
    resolvedTheme: resolution.resolvedTheme,
    scope: { themeId: 'theme-p10-node', modeId: 'light' },
  });
  assert.equal(generated.diagnostics.length, 0, 'Node generated CSS has no diagnostics');
  assert.ok(generated.cssText.includes('[data-ds-theme="theme-p10-node"][data-ds-mode="light"]'));
  const emittedVariables = [...generated.cssText.matchAll(/^\s*(--ds-[a-z0-9-]+):/gm)].map(([, name]) => name);
  assert.equal(emittedVariables.length, sliceTokenNames.length, 'Node CSS emits the full Slice token set');
  return { cssLength: generated.cssText.length, variableCount: emittedVariables.length };
}

async function runBrowserCase(browserPath, serverPort, surface, width, index) {
  const profilePath = mkdtempSync(join(TEMPORARY_ROOT, 'yamang-p10-chrome-'));
  const screenshotName = `${surface}-${width}.png`;
  const screenshotPath = join(SCREENSHOT_ROOT, screenshotName);
  const url = `http://127.0.0.1:${serverPort}/src/app/specimens/standalone.html?surface=${surface}&expectedWidth=${width}`;
  let browser;
  try {
    const run = runBrowser(browserPath, profilePath, url, screenshotPath, width);
    browser = run.browser;
    const { stdout, stderr } = await run.completion;
    assert.ok(existsSync(screenshotPath), `screenshot exists for ${surface} at ${width}px`);
    const report = readAutomationReport(stdout);
    assert.equal(report.surface, surface);
    assert.equal(report.viewportWidth, width);
    console.log(`[dump-dom] surface=${surface} viewport=${width}px pageScrollWidth=${report.pageScrollWidth}`);
    for (const check of report.checks) console.log(`[dump-dom] ${check.id}=${check.passed} ${check.detail}`);
    console.log(`[screenshot] ${screenshotPath}`);
    if (stderr.trim()) console.log(`[browser stderr] ${stderr.trim()}`);
    return { index, report, screenshotPath };
  } finally {
    await terminateProcessTree(browser);
    const profileAbsolutePath = resolve(profilePath);
    const temporaryRootPrefix = TEMPORARY_ROOT.endsWith(sep) ? TEMPORARY_ROOT : `${TEMPORARY_ROOT}${sep}`;
    if (!profileAbsolutePath.startsWith(temporaryRootPrefix)) throw new Error('Refusing to remove a browser profile outside the temporary directory.');
    rmSync(profileAbsolutePath, { recursive: true, force: true });
  }
}

async function main() {
  const browserPath = findBrowserExecutable();
  const packageEvidence = getPackageBuildEvidence();
  const nodeCssEvidence = verifyNodeThemeCss();
  const serverPort = await reservePort();
  const { server, getOutput } = startDevServer(serverPort);
  mkdirSync(SCREENSHOT_ROOT, { recursive: true });
  const repositoryPrefix = REPOSITORY_ROOT.endsWith(sep) ? REPOSITORY_ROOT : `${REPOSITORY_ROOT}${sep}`;
  assert.ok(!resolve(SCREENSHOT_ROOT).startsWith(repositoryPrefix), 'screenshots are outside the repository');

  try {
    await waitForDevServer(server, serverPort, getOutput);
    const libraryReports = [];
    for (const [index, width] of VIEWPORT_WIDTHS.entries()) {
      libraryReports.push(await runBrowserCase(browserPath, serverPort, 'specimens', width, index));
    }
    const verification = await runBrowserCase(browserPath, serverPort, 'verification', 1024, VIEWPORT_WIDTHS.length);
    console.log(`[package] @yamang/design ${packageEvidence.version} experimental build sha256=${packageEvidence.buildSha256}`);
    console.log(`[Node] generateThemeCss emitted ${nodeCssEvidence.variableCount} variables (${nodeCssEvidence.cssLength} chars)`);
    console.log(`[cleanup] Vite and Chrome process trees terminated; temporary profiles removed; screenshots retained at ${SCREENSHOT_ROOT}`);
    const defaultReport = libraryReports[0].report;
    const contrastRows = defaultReport.evidence.contrastRows;
    console.log(`[contrast] ${contrastRows.length - defaultReport.evidence.contrastFailureCount}/${contrastRows.length} metadata pairs pass; ${defaultReport.evidence.contrastFailureCount} retained as Candidate findings`);
    for (const row of contrastRows) {
      console.log(`[contrast] ${row.pair} | ${row.ratio}:1 | ${row.threshold}:1 | ${row.passes ? 'PASS' : 'FAIL'}`);
    }
    console.log(`[result] ${JSON.stringify({
      viewports: libraryReports.map(({ report }) => ({
        width: report.viewportWidth,
        gridColumns: report.evidence.gridColumns,
        pageScrollWidth: report.pageScrollWidth,
        codeScroll: `${report.evidence.codeScrollWidth}/${report.evidence.codeClientWidth}`,
        tableScroll: `${report.evidence.tableScrollWidth}/${report.evidence.tableClientWidth}`,
        focusVisible: report.evidence.focusMatchesFocusVisible,
      })),
      packageTokens: verification.report.evidence.matchingTokenCount,
      packageTokenCount: verification.report.evidence.expectedTokenCount,
      p08PreviewPanes: verification.report.evidence.p08PreviewPanes,
    })}`);
  } finally {
    await terminateProcessTree(server);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack : String(error));
  process.exitCode = 1;
});
