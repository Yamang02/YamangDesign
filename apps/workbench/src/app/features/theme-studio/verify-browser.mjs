import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const REPOSITORY_ROOT = resolve(SCRIPT_DIRECTORY, '../../../../../..');
const WORKBENCH_ROOT = resolve(SCRIPT_DIRECTORY, '../../../../');
const TEMPORARY_ROOT = resolve(tmpdir());
const SERVER_TIMEOUT_MS = 30000;
const BROWSER_TIMEOUT_MS = 45000;

function delay(durationMs) {
  return new Promise((resolveDelay) => setTimeout(resolveDelay, durationMs));
}

function findBrowserExecutable() {
  const candidates = [
    process.env.P19_CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  ].filter(Boolean);
  const browserPath = candidates.find((candidate) => existsSync(candidate));
  if (!browserPath) throw new Error('Chrome or Edge was not found. Set P19_CHROME_PATH to its executable.');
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

async function waitForDevServer(server, requestedPort, getOutput) {
  const deadline = Date.now() + SERVER_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error(`Vite exited before becoming ready.\n${getOutput()}`);
    const port = getServerPort(getOutput()) ?? requestedPort;
    const url = `http://127.0.0.1:${port}/src/app/features/theme-studio/standalone.html?verify=1`;
    try {
      const response = await fetch(url);
      if (response.ok) return { port, url };
    } catch {
      await delay(200);
    }
  }
  throw new Error(`Vite did not become ready within ${SERVER_TIMEOUT_MS} ms.\n${getOutput()}`);
}

function getServerPort(output) {
  return output.match(/http:\/\/127\.0\.0\.1:(\d+)\//)?.[1]
    ? Number(output.match(/http:\/\/127\.0\.0\.1:(\d+)\//)?.[1])
    : undefined;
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
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${profilePath}`,
    '--window-size=1600,1200',
    '--virtual-time-budget=10000',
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

function readBrowserReport(dumpDom) {
  const outputTag = dumpDom.match(/<output\b[^>]*id="theme-studio-browser-report"[^>]*>/)?.[0];
  const status = outputTag?.match(/\bdata-status="([^"]+)"/)?.[1];
  const encodedReport = outputTag?.match(/\bdata-report="([^"]*)"/)?.[1];
  assert.ok(outputTag, 'dump-dom includes the Theme Studio browser report element');
  assert.ok(encodedReport, 'dump-dom includes the encoded Theme Studio report');
  const report = JSON.parse(Buffer.from(encodedReport, 'base64').toString('utf8'));
  assert.equal(status, 'passed', `browser checks pass; report=${JSON.stringify(report)}`);
  assert.equal(report.failedCount, 0, `browser report has no failed checks; report=${JSON.stringify(report)}`);
  return report;
}

async function runBrowserCase(browserPath, url) {
  const profilePath = mkdtempSync(join(TEMPORARY_ROOT, 'yamang-e33-p19-chrome-'));
  const profileAbsolutePath = resolve(profilePath);
  const temporaryRootPrefix = TEMPORARY_ROOT.endsWith(sep) ? TEMPORARY_ROOT : `${TEMPORARY_ROOT}${sep}`;
  if (!profileAbsolutePath.startsWith(temporaryRootPrefix)) throw new Error('Refusing to use a browser profile outside the temporary directory.');
  let browser;
  try {
    const run = runBrowser(browserPath, profilePath, url);
    browser = run.browser;
    const { stdout, stderr } = await run.completion;
    let report;
    try {
      report = readBrowserReport(stdout);
    } catch (error) {
      console.error(`[browser dump tail] ${stdout.slice(-4000)}`);
      throw error;
    }
    for (const check of report.checks) console.log(`[browser] ${check.id}=${check.passed} ${check.detail}`);
    if (stderr.trim()) console.log(`[browser stderr] ${stderr.trim()}`);
    return report;
  } finally {
    await terminateProcessTree(browser);
    rmSync(profileAbsolutePath, { recursive: true, force: true });
  }
}

async function main() {
  const browserPath = findBrowserExecutable();
  const requestedPort = await reservePort();
  const { server, getOutput } = startDevServer(requestedPort);
  try {
    const { port, url } = await waitForDevServer(server, requestedPort, getOutput);
    const report = await runBrowserCase(browserPath, url);
    console.log(`[server] http://127.0.0.1:${port} (dynamic port; strictPort disabled)`);
    console.log(`[result] ${JSON.stringify({ passed: report.passedCount, failed: report.failedCount })}`);
    console.log('[cleanup] Vite and Chrome process trees terminated; temporary browser profile removed.');
  } finally {
    await terminateProcessTree(server);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack : String(error));
  process.exitCode = 1;
});
