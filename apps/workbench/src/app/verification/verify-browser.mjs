import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const REPOSITORY_ROOT = resolve(SCRIPT_DIRECTORY, '../../../../..');
const WORKBENCH_ROOT = resolve(SCRIPT_DIRECTORY, '../../..');
const TEMPORARY_ROOT = resolve(tmpdir());
const WIDTHS = [375, 768, 1024, 1440];
const SERVER_TIMEOUT_MS = 30000;
const BROWSER_TIMEOUT_MS = 45000;

function delay(durationMs) {
  return new Promise((resolveDelay) => setTimeout(resolveDelay, durationMs));
}

function findBrowserExecutable() {
  const candidates = [
    process.env.P08_CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  ].filter(Boolean);
  const browserPath = candidates.find((candidate) => existsSync(candidate));

  if (!browserPath) {
    throw new Error('Chrome or Edge was not found. Set P08_CHROME_PATH to its executable.');
  }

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

  const server = spawn(
    process.execPath,
    [viteEntry, '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
    {
      cwd: WORKBENCH_ROOT,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );
  let serverOutput = '';
  server.stdout.on('data', (chunk) => { serverOutput += chunk.toString(); });
  server.stderr.on('data', (chunk) => { serverOutput += chunk.toString(); });

  return { server, getOutput: () => serverOutput };
}

async function waitForDevServer(server, port, getOutput) {
  const deadline = Date.now() + SERVER_TIMEOUT_MS;
  const url = `http://127.0.0.1:${port}/src/app/verification/standalone.html`;

  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`Vite exited before becoming ready.\n${getOutput()}`);
    }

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

function runBrowser(browserPath, profilePath, url) {
  const browser = spawn(browserPath, [
    '--headless=new',
    '--disable-gpu',
    '--disable-extensions',
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${profilePath}`,
    '--window-size=1456,1000',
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
      void terminateProcessTree(browser).finally(() => {
        rejectCompletion(new Error(`Headless browser exceeded ${BROWSER_TIMEOUT_MS} ms.`));
      });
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
  const outputTag = dumpDom.match(/<output\b[^>]*id="verification-automation-result"[^>]*>/)?.[0];
  const status = outputTag?.match(/\bdata-status="([^"]+)"/)?.[1];
  const encodedReport = outputTag?.match(/\bdata-report="([^"]*)"/)?.[1];

  assert.ok(outputTag, 'dump-dom contains the automation output element');
  assert.ok(encodedReport, 'dump-dom contains the encoded verification report');
  const report = JSON.parse(Buffer.from(encodedReport, 'base64').toString('utf8'));
  assert.equal(status, 'passed', `browser scenario passes; report=${JSON.stringify(report)}`);

  return report;
}

function assertViewportEvidence(report) {
  assert.equal(report.hostWindowWidth, 1440, 'host window width is 1440');
  assert.equal(report.viewportCases.length, WIDTHS.length, 'all four logical widths were inspected');

  for (const [index, logicalWidth] of WIDTHS.entries()) {
    const evidence = report.viewportCases[index];
    const expectedMd = logicalWidth >= 768;
    const expectedLg = logicalWidth >= 1024;
    const expectedTier = expectedLg ? 'lg' : expectedMd ? 'md' : 'base';

    assert.equal(evidence.logicalWidth, logicalWidth);
    assert.equal(evidence.frameWidth, logicalWidth, `iframe innerWidth is ${logicalWidth}`);
    assert.equal(evidence.hostWidth, 1440, 'host window remains 1440');
    assert.deepEqual(evidence.mediaMatches, { md: expectedMd, lg: expectedLg });
    assert.equal(evidence.cssTier, expectedTier, `CSS @media tier is ${expectedTier}`);
  }

  const scaledEvidence = report.viewportCases.find(({ logicalWidth }) => logicalWidth === 1440);
  assert.ok(scaledEvidence.displayScale < 1, '1440 logical viewport is visually scaled down');
}

function assertScopeEvidence(report) {
  const matchingScope = report.splitBeforeSwitch.A;
  const matchingToken = matchingScope.tokens['--ds-color-text-primary'];
  assert.equal(matchingScope.logicalWidth, 375);
  assert.equal(matchingScope.nestedTheme, true);
  assert.equal(matchingScope.localOverride, true);
  assert.equal(matchingScope.nearestTheme, 'fixture-nested');
  assert.ok(matchingScope.scopeChain.includes('fixture-base/light'));
  assert.ok(matchingScope.scopeChain.includes('fixture-nested/dark'));
  assert.equal(matchingToken.expectedValue, '#3730A3');
  assert.equal(matchingToken.actualValue, '#3730A3');
  assert.equal(matchingToken.isMatch, true);
  assert.ok(matchingToken.declarationLocation.includes('.verification-specimen--local-override'));

  const mismatchScope = report.splitBeforeSwitch.B;
  const mismatchToken = mismatchScope.tokens['--ds-color-text-primary'];
  assert.equal(mismatchScope.nearestTheme, 'fixture-nested');
  assert.equal(mismatchScope.fixtureMismatch, true);
  assert.equal(mismatchToken.expectedValue, '#3730A3');
  assert.equal(mismatchToken.actualValue, '#6D28D9');
  assert.equal(mismatchToken.isMatch, false);
  assert.ok(mismatchToken.declarationLocation.includes('.verification-specimen--fixture-mismatch'));
}

function assertModeRetention(report) {
  assert.equal(report.splitBeforeSwitch.A.logicalWidth, 375);
  assert.equal(report.splitBeforeSwitch.B.logicalWidth, 1024);
  assert.equal(report.switchA.logicalWidth, 375);
  assert.equal(report.switchA.nearestTheme, 'fixture-nested');
  assert.equal(report.switchA.localOverride, true);
  assert.equal(report.switchB.logicalWidth, 1024);
  assert.equal(report.switchB.nearestTheme, 'fixture-nested');
  assert.equal(report.switchB.localOverride, true);
  assert.equal(report.switchB.fixtureMismatch, true);
  assert.equal(report.splitAfterSwitch.A.logicalWidth, 375);
  assert.equal(report.splitAfterSwitch.B.logicalWidth, 1024);
  assert.equal(report.splitAfterSwitch.A.localOverride, true);
  assert.equal(report.splitAfterSwitch.B.localOverride, true);
  assert.equal(report.splitAfterSwitch.B.fixtureMismatch, true);
}

function printDomEvidence(report) {
  for (const evidence of report.viewportCases) {
    console.log(
      `[dump-dom] data-logical-width="${evidence.logicalWidth}" data-frame-width="${evidence.frameWidth}" ` +
      `data-host-window-width="${evidence.hostWidth}" data-match-media-md="${evidence.mediaMatches.md}" ` +
      `data-match-media-lg="${evidence.mediaMatches.lg}" data-css-media-tier="${evidence.cssTier}" ` +
      `data-display-scale="${evidence.displayScale.toFixed(3)}"`,
    );
  }

  for (const [side, evidence] of Object.entries(report.splitBeforeSwitch)) {
    const token = evidence.tokens['--ds-color-text-primary'];
    console.log(
      `[dump-dom] data-preview-pane="${side}" data-logical-width="${evidence.logicalWidth}" ` +
      `data-nearest-theme="${evidence.nearestTheme}" data-scope-chain="${evidence.scopeChain}" ` +
      `data-expected-value="${token.expectedValue}" data-actual-value="${token.actualValue}" ` +
      `data-match="${token.isMatch}" data-declaration-location="${token.declarationLocation}"`,
    );
  }

  console.log(
    `[dump-dom] switch retention: A ${report.switchA.logicalWidth}px nested=${report.switchA.nestedTheme} override=${report.switchA.localOverride} / ` +
    `B ${report.switchB.logicalWidth}px nested=${report.switchB.nestedTheme} override=${report.switchB.localOverride} mismatch=${report.switchB.fixtureMismatch}; ` +
    `returned Split A ${report.splitAfterSwitch.A.logicalWidth}px / B ${report.splitAfterSwitch.B.logicalWidth}px`,
  );
}

async function main() {
  const browserPath = findBrowserExecutable();
  const port = await reservePort();
  const { server, getOutput } = startDevServer(port);
  const profilePath = mkdtempSync(join(TEMPORARY_ROOT, 'yamang-p08-chrome-'));
  let browser;

  try {
    await waitForDevServer(server, port, getOutput);
    const query = [
      'scenario=full-suite',
      'mode=split',
      'side=A',
      'aWidth=375',
      'aNested=true',
      'aOverride=true',
      'bWidth=1024',
      'bNested=true',
      'bOverride=true',
      'bMismatch=true',
    ].join('&');
    const url = `http://127.0.0.1:${port}/src/app/verification/standalone.html?${query}`;
    const run = runBrowser(browserPath, profilePath, url);
    browser = run.browser;
    const { stdout, stderr } = await run.completion;
    const report = readAutomationReport(stdout);

    assertViewportEvidence(report);
    assertScopeEvidence(report);
    assertModeRetention(report);
    console.log(`Browser: ${browserPath}`);
    console.log(`URL: ${url}`);
    console.log(`dump-dom exit: 0`);
    printDomEvidence(report);
    if (stderr.trim()) console.log(`Browser stderr: ${stderr.trim()}`);
  } finally {
    await terminateProcessTree(browser);
    await terminateProcessTree(server);

    const profileAbsolutePath = resolve(profilePath);
    const temporaryRootPrefix = TEMPORARY_ROOT.endsWith(sep) ? TEMPORARY_ROOT : `${TEMPORARY_ROOT}${sep}`;
    if (!profileAbsolutePath.startsWith(temporaryRootPrefix)) {
      throw new Error('Refusing to remove a browser profile outside the temporary directory.');
    }
    rmSync(profileAbsolutePath, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack : String(error));
  process.exitCode = 1;
});
