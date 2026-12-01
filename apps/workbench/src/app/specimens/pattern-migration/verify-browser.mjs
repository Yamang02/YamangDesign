import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const REPOSITORY_ROOT = resolve(SCRIPT_DIRECTORY, '../../../../../../');
const WORKBENCH_ROOT = resolve(SCRIPT_DIRECTORY, '../../../../');
const SERVER_TIMEOUT_MS = 30000;
const BROWSER_TIMEOUT_MS = 45000;

function findChromeExecutable() {
  const candidates = [
    process.env.P14_CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
  ].filter(Boolean);
  const chromePath = candidates.find((candidate) => existsSync(candidate));
  if (!chromePath) throw new Error('Chrome was not found. Set P14_CHROME_PATH to its executable.');
  return chromePath;
}

async function reservePort() {
  const server = createServer();
  await new Promise((resolveListen, rejectListen) => {
    server.once('error', rejectListen);
    server.listen(0, '127.0.0.1', resolveListen);
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Could not reserve a local port.');
  await new Promise((resolveClose, rejectClose) => {
    server.close((error) => error ? rejectClose(error) : resolveClose());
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

async function waitForDevServer(server, initialPort, getOutput) {
  const deadline = Date.now() + SERVER_TIMEOUT_MS;
  const entryPath = '/src/app/specimens/pattern-migration/standalone.html';
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error(`Vite exited before becoming ready.\n${getOutput()}`);
    const printedPort = getOutput().match(/https?:\/\/(?:127\.0\.0\.1|localhost):(\d+)\//u)?.[1];
    const port = Number(printedPort ?? initialPort);
    try {
      const response = await fetch(`http://127.0.0.1:${port}${entryPath}`);
      if (response.ok) return port;
    } catch {
      await new Promise((resolveDelay) => setTimeout(resolveDelay, 200));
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
    new Promise((resolveDelay) => setTimeout(resolveDelay, 3000)),
  ]);
  if (child.exitCode === null) child.kill('SIGKILL');
}

function runChrome(chromePath, profilePath, screenshotPath, url) {
  const browser = spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--disable-extensions',
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${profilePath}`,
    '--window-size=1280,1100',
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

function readAutomationReport(dumpDom) {
  const outputTag = dumpDom.match(/<output\b[^>]*id="p14-browser-report"[^>]*>/u)?.[0];
  const status = outputTag?.match(/\bdata-status="([^"]+)"/u)?.[1];
  const encodedReport = outputTag?.match(/\bdata-report="([^"]*)"/u)?.[1];
  assert.ok(outputTag, 'dump-dom includes the P14 browser report element');
  assert.ok(encodedReport, 'dump-dom includes the encoded P14 report');
  const report = JSON.parse(Buffer.from(encodedReport, 'base64').toString('utf8'));
  assert.equal(status, 'passed', `Package computed-style checks pass; report=${JSON.stringify(report)}`);
  return report;
}

async function main() {
  const chromePath = findChromeExecutable();
  const temporaryRoot = mkdtempSync(join(tmpdir(), 'yamang-e33-p14-'));
  const profilePath = join(temporaryRoot, `chrome-${process.pid}-${Date.now()}`);
  const screenshotPath = join(temporaryRoot, 'pattern-migration.png');
  const repositoryPrefix = REPOSITORY_ROOT.endsWith(sep) ? REPOSITORY_ROOT : `${REPOSITORY_ROOT}${sep}`;
  let server;
  let browser;

  try {
    assert.ok(!resolve(temporaryRoot).startsWith(repositoryPrefix), 'browser artifacts are outside the repository');
    mkdirSync(profilePath);
    const reservedPort = await reservePort();
    const startedServer = startDevServer(reservedPort);
    server = startedServer.server;
    const { getOutput } = startedServer;
    const port = await waitForDevServer(server, reservedPort, getOutput);
    const url = `http://127.0.0.1:${port}/src/app/specimens/pattern-migration/standalone.html`;
    const run = runChrome(chromePath, profilePath, screenshotPath, url);
    browser = run.browser;
    const { stdout, stderr } = await run.completion;
    assert.ok(existsSync(screenshotPath), 'headless Chrome produced the comparison specimen screenshot');
    const report = readAutomationReport(stdout);
    assert.ok(report.viewportWidth > 0, 'Chrome reports a usable viewport');
    for (const check of report.checks) console.log(`[computed-style] ${check.id}=${check.passed} ${check.detail}`);
    for (const [asset, values] of Object.entries(report.computedStyles)) {
      console.log(`[computed-style:${asset}] ${JSON.stringify(values)}`);
    }
    if (stderr.trim()) console.log(`[Chrome stderr] ${stderr.trim()}`);
    console.log(`[result] ${report.checks.filter(({ passed }) => passed).length}/${report.checks.length} Package Recipe computed-style checks passed at ${report.viewportWidth}px`);
  } finally {
    await terminateProcessTree(browser);
    await terminateProcessTree(server);
    const temporaryAbsolutePath = resolve(temporaryRoot);
    const temporaryPrefix = resolve(tmpdir()).endsWith(sep) ? resolve(tmpdir()) : `${resolve(tmpdir())}${sep}`;
    if (!temporaryAbsolutePath.startsWith(temporaryPrefix)) throw new Error('Refusing to remove artifacts outside the OS temporary directory.');
    rmSync(temporaryAbsolutePath, { recursive: true, force: true });
    console.log('[cleanup] Vite and Chrome process trees terminated; temporary profile and screenshot removed');
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack : String(error));
  process.exitCode = 1;
});
