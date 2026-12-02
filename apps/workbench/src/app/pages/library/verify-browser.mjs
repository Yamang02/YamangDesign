import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const REPOSITORY_ROOT = resolve(SCRIPT_DIRECTORY, '../../../../../..');
const WORKBENCH_ROOT = resolve(SCRIPT_DIRECTORY, '../../../..');
const BROWSER_TIMEOUT_MS = 45000;
const SERVER_TIMEOUT_MS = 30000;
const VIEWPORT_WIDTHS = [1440, 1024, 768];

function delay(durationMs) {
  return new Promise((resolveDelay) => setTimeout(resolveDelay, durationMs));
}

function findChrome() {
  const browserPath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  if (!existsSync(browserPath)) throw new Error(`Chrome was not found at ${browserPath}.`);
  return browserPath;
}

async function reserveDynamicPort() {
  const server = createServer();
  await new Promise((resolveListen, rejectListen) => {
    server.once('error', rejectListen);
    server.listen(0, '127.0.0.1', resolveListen);
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Could not select a dynamic Vite port.');
  await new Promise((resolveClose, rejectClose) => {
    server.close((error) => error ? rejectClose(error) : resolveClose());
  });
  return address.port;
}

function startVite(port) {
  const viteEntry = resolve(WORKBENCH_ROOT, 'node_modules/vite/bin/vite.js');
  if (!existsSync(viteEntry)) throw new Error(`Vite CLI was not found at ${viteEntry}.`);
  const server = spawn(process.execPath, [viteEntry, '--host', '127.0.0.1', '--port', String(port)], {
    cwd: WORKBENCH_ROOT,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  server.stdout.on('data', (chunk) => { output += chunk.toString(); });
  server.stderr.on('data', (chunk) => { output += chunk.toString(); });
  return { server, getOutput: () => output };
}

function readVitePort(output, fallbackPort) {
  const matches = [...output.matchAll(/http:\/\/127\.0\.0\.1:(\d+)/g)];
  const port = matches.at(-1)?.[1];
  return port ? Number(port) : fallbackPort;
}

async function waitForVite(server, getOutput, initialPort) {
  const deadline = Date.now() + SERVER_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error(`Vite exited before becoming ready.\n${getOutput()}`);
    const port = readVitePort(getOutput(), initialPort);
    try {
      const response = await fetch(`http://127.0.0.1:${port}/src/app/pages/library/catalog-browser.html`);
      if (response.ok) return port;
      await delay(200);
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

function readReport(dumpDom) {
  const outputTag = dumpDom.match(/<output\b[^>]*id="library-browser-report"[^>]*>/)?.[0];
  const status = outputTag?.match(/\bdata-status="([^"]+)"/)?.[1];
  const encodedReport = outputTag?.match(/\bdata-report="([^"]*)"/)?.[1];
  assert.ok(outputTag, 'headless Chrome output includes the Library report');
  assert.ok(encodedReport, `Library report is encoded in the output element. DOM tail: ${dumpDom.slice(-5000)}`);
  const report = JSON.parse(decodeURIComponent(encodedReport));
  assert.equal(status, 'passed', `Library browser checks pass: ${JSON.stringify(report)}`);
  return report;
}

function runChrome(browserPath, profilePath, screenshotPath, url, width) {
  const browser = spawn(browserPath, [
    '--headless=new',
    '--disable-gpu',
    '--disable-extensions',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${profilePath}`,
    `--window-size=${width + 16},1100`,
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

async function verifyViewport(browserPath, serverPort, temporaryRoot, width) {
  const profilePath = mkdtempSync(join(temporaryRoot, `chrome-${width}-`));
  const screenshotPath = join(temporaryRoot, `library-${width}.png`);
  const url = `http://127.0.0.1:${serverPort}/src/app/pages/library/catalog-browser.html?width=${width}`;
  let browser;
  try {
    const run = runChrome(browserPath, profilePath, screenshotPath, url, width);
    browser = run.browser;
    const { stdout } = await run.completion;
    const report = readReport(stdout);
    assert.equal(report.viewportWidth, width);
    assert.ok(existsSync(screenshotPath), `Chrome generated a screenshot at ${width}px`);
    console.log(`[viewport ${width}] ${JSON.stringify(report.evidence)}`);
    for (const check of report.checks) console.log(`[check ${width}] ${check.id}=${check.passed} ${check.detail}`);
  } finally {
    await terminateProcessTree(browser);
    const temporaryPrefix = resolve(temporaryRoot).endsWith(sep) ? resolve(temporaryRoot) : `${resolve(temporaryRoot)}${sep}`;
    if (!resolve(profilePath).startsWith(temporaryPrefix)) throw new Error('Refusing to remove a Chrome profile outside the task temp folder.');
    rmSync(profilePath, { recursive: true, force: true });
  }
}

async function main() {
  const browserPath = findChrome();
  const packageArtifacts = resolve(REPOSITORY_ROOT, 'packages/design/dist/experimental');
  assert.ok(existsSync(packageArtifacts), 'Build @yamang/design before starting browser verification.');

  const temporaryRoot = mkdtempSync(join(tmpdir(), 'yamang-e33-p15-library-'));
  const initialPort = await reserveDynamicPort();
  const { server, getOutput } = startVite(initialPort);
  const repositoryPrefix = REPOSITORY_ROOT.endsWith(sep) ? REPOSITORY_ROOT : `${REPOSITORY_ROOT}${sep}`;
  assert.ok(!resolve(temporaryRoot).startsWith(repositoryPrefix), 'Browser profiles and screenshots stay outside the repository.');

  try {
    const serverPort = await waitForVite(server, getOutput, initialPort);
    console.log(`[vite] dynamic port=${serverPort} (strictPort disabled)`);
    for (const width of VIEWPORT_WIDTHS) await verifyViewport(browserPath, serverPort, temporaryRoot, width);
  } finally {
    await terminateProcessTree(server);
    const temporaryAbsolutePath = resolve(temporaryRoot);
    const temporaryPrefix = resolve(tmpdir()).endsWith(sep) ? resolve(tmpdir()) : `${resolve(tmpdir())}${sep}`;
    if (!temporaryAbsolutePath.startsWith(temporaryPrefix)) throw new Error('Refusing to remove task artifacts outside the operating system temp folder.');
    rmSync(temporaryAbsolutePath, { recursive: true, force: true });
    console.log('[cleanup] Vite and Chrome process trees terminated; unique profiles and screenshots removed.');
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack : String(error));
  process.exitCode = 1;
});
