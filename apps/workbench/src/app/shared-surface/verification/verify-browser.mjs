import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { setTimeout as delay } from 'node:timers/promises';

class DevToolsClient {
  #socket;
  #messageId = 0;
  #pending = new Map();

  constructor(socketUrl) {
    this.#socket = new WebSocket(socketUrl);
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.#socket.addEventListener('open', resolve, { once: true });
      this.#socket.addEventListener('error', reject, { once: true });
      this.#socket.addEventListener('message', (event) => {
        const message = JSON.parse(event.data.toString());
        if (!message.id) return;
        const pending = this.#pending.get(message.id);
        if (!pending) return;
        this.#pending.delete(message.id);
        if (message.error) pending.reject(new Error(message.error.message));
        else pending.resolve(message.result);
      });
    });
  }

  send(method, params = {}) {
    const id = ++this.#messageId;
    this.#socket.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => this.#pending.set(id, { resolve, reject }));
  }

  close() {
    this.#socket.close();
  }
}

const workspaceRoot = path.resolve(process.cwd());
const chromePath = process.env.P21_CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const viteCliPath = path.join(workspaceRoot, 'apps', 'workbench', 'node_modules', 'vite', 'bin', 'vite.js');
await stat(chromePath);
await stat(viteCliPath);
const profileDirectory = await mkdtemp(path.join(os.tmpdir(), 'yamang-p21-chrome-'));
const chrome = spawn(chromePath, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--no-first-run',
  '--no-default-browser-check',
  '--remote-allow-origins=*',
  '--remote-debugging-port=0',
  `--user-data-dir=${profileDirectory}`,
  'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });
let server;
let client;

try {
  const serverUrl = await startViteServer();
  const debugPort = await waitForDebugPort(profileDirectory, chrome);
  const targets = await fetchJson(`http://127.0.0.1:${debugPort}/json/list`);
  const pageTarget = targets.find((target) => target.type === 'page');
  assert(pageTarget?.webSocketDebuggerUrl, 'headless Chrome opened a page target');
  client = new DevToolsClient(pageTarget.webSocketDebuggerUrl);
  await client.connect();
  await client.send('Page.enable');
  await client.send('Runtime.enable');
  await client.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: profileDirectory });

  const databaseName = `yamang-p21-browser-${process.pid}-${Date.now()}`;
  const verificationUrl = `${serverUrl}/src/app/shared-surface/verification/standalone.html?db=${encodeURIComponent(databaseName)}`;
  await setViewport(client, 1440, 1000);
  await client.send('Page.navigate', { url: verificationUrl });
  await waitFor(client, 'Boolean(window.__p21 && document.querySelector("[data-tier=wide]"))');
  await waitFor(client, 'Boolean(window.__p21.getInspection()?.tokens[0]?.actualValue)');

  const storageContractChecks = await evaluate(client, 'window.__p21.runStorageContract()');
  assert(storageContractChecks === 8, `IndexedDB adapter passed ${storageContractChecks} storage contract checks`);
  const exportedFile = path.join(profileDirectory, 'Warm Studio.yamang-theme.json');
  await evaluate(client, 'window.__p21.exportThemeFixture()');
  const exportedContents = await waitForFile(exportedFile);
  const importedDocument = await evaluate(client, `window.__p21.importThemeFile(${JSON.stringify(exportedContents)})`);
  assert(importedDocument?.id === 'browser-imported-theme', 'Theme Export and Import preserve the JSON document through a downloaded file');

  await verifyPanelsAtWide(client);
  await verifyComparisonConditions(client);
  await verifyControlsAndFocus(client);
  await verifyTier(client, 1024, 'medium', 640);
  await verifyOverlay(client, 'drawer');
  await verifyTier(client, 768, 'narrow', 320);
  await verifyOverlay(client, 'sheet');
  await verifyPreviewAndScope(client);

  await evaluate(client, 'window.__p21.saveReloadDocument()');
  const savedPanelWidth = await evaluate(client, 'JSON.parse(localStorage.getItem("yamang-workbench:panel-layout:p21-browser-verification:wide")).explorer.width');
  const previousPageInstance = await evaluate(client, 'window.__p21.pageInstanceId');
  await client.send('Page.reload', { ignoreCache: true });
  await waitFor(client, `Boolean(window.__p21 && window.__p21.pageInstanceId !== ${JSON.stringify(previousPageInstance)} && document.querySelector("[data-tier=narrow]"))`);
  const restoredDocument = await evaluate(client, 'window.__p21.readReloadDocument()');
  assert(restoredDocument?.title === 'Reload persistence', 'IndexedDB document survived a page reload');
  await setViewport(client, 1440, 1000);
  await waitFor(client, 'document.querySelector("[data-tier]")?.getAttribute("data-tier") === "wide"');
  if (!await evaluate(client, 'document.querySelector("[data-panel=explorer]") !== null')) await clickButton(client, 'Explorer');
  const restoredPanelWidth = await evaluate(client, `Number(document.querySelector('[role="separator"][aria-label="Resize Explorer panel"]')?.getAttribute('aria-valuenow'))`);
  assert(savedPanelWidth === restoredPanelWidth, 'panel width preference persisted through reload');

  process.stdout.write(JSON.stringify({
    result: 'passed',
    storageContractChecks,
    fileChecks: ['UTF-8 JSON download', 'validated Theme file import', 'copy-as-new conflict resolution'],
    panelWidths: ['wide 1440', 'medium 1024', 'narrow 768'],
    panelChecks: ['dock', 'collapse', 'keyboard resize', 'focus shortcut', 'drawer close', 'sheet close', 'main minimum width'],
    controlChecks: ['number field to slider', 'slider to number field'],
    comparisonChecks: ['independent A/B conditions', 'Split/Switch side selection'],
    previewChecks: ['iframe innerWidth 768', 'nested scope chain', 'expected/computed match', 'nearest declaration'],
    persistenceChecks: ['IndexedDB storage contract', 'save and restore after reload'],
  }, null, 2) + '\n');
} finally {
  if (client) await client.close();
  if (server) await stopProcess(server);
  await stopProcess(chrome);
  await removeTemporaryProfile(profileDirectory);
}

async function startViteServer() {
  server = spawn(process.execPath, [viteCliPath, '--host', '127.0.0.1', '--port', '0'], {
    cwd: path.join(workspaceRoot, 'apps', 'workbench'),
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  const append = (chunk) => { output += chunk.toString(); };
  server.stdout.on('data', append);
  server.stderr.on('data', append);
  for (let attempt = 0; attempt < 150; attempt += 1) {
    const match = output.match(/http:\/\/127\.0\.0\.1:(\d+)\//);
    if (match) return `http://127.0.0.1:${match[1]}`;
    if (server.exitCode !== null) throw new Error(`Vite exited before starting: ${output}`);
    await delay(100);
  }
  throw new Error(`Timed out waiting for a Vite URL: ${output}`);
}

async function waitForDebugPort(directory, child) {
  const portFile = path.join(directory, 'DevToolsActivePort');
  for (let attempt = 0; attempt < 150; attempt += 1) {
    try {
      const contents = await readFile(portFile, 'utf8');
      const port = Number(contents.split(/\r?\n/)[0]);
      if (Number.isInteger(port) && port > 0) return port;
    } catch {}
    if (child.exitCode !== null) throw new Error(`Chrome exited before opening its debugging port (${child.exitCode}).`);
    await delay(100);
  }
  throw new Error('Timed out waiting for Chrome DevTools.');
}

async function setViewport(devtools, width, height) {
  await devtools.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  await delay(200);
}

async function verifyPanelsAtWide(devtools) {
  const panels = await evaluate(devtools, `({
    tier: document.querySelector('[data-tier]')?.getAttribute('data-tier'),
    explorer: document.querySelector('[data-panel=explorer]')?.getAttribute('data-presentation'),
    controls: document.querySelector('[data-panel=controls]')?.getAttribute('data-presentation'),
    mainWidth: document.querySelector('[data-panel=main]')?.getBoundingClientRect().width,
  })`);
  assert(panels.tier === 'wide' && panels.explorer === 'docked' && panels.controls === 'docked', 'wide tier docks Explorer and Controls');
  assert(panels.mainWidth >= 640, `wide Main width is at least 640px (got ${panels.mainWidth})`);

  await clickButton(devtools, 'Explorer');
  assert(await evaluate(devtools, 'document.querySelector("[data-panel=explorer]") === null'), 'Explorer collapses independently');
  await clickButton(devtools, 'Explorer');
  assert(await evaluate(devtools, 'document.querySelector("[data-panel=explorer]")?.getAttribute("data-presentation") === "docked"'), 'Explorer reopens docked');

  const resizeBefore = await evaluate(devtools, `Number(document.querySelector('[role="separator"][aria-label="Resize Explorer panel"]')?.getAttribute('aria-valuenow'))`);
  await evaluate(devtools, `document.querySelector('[role="separator"][aria-label="Resize Explorer panel"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))`);
  const resizeAfter = await evaluate(devtools, `Number(document.querySelector('[role="separator"][aria-label="Resize Explorer panel"]')?.getAttribute('aria-valuenow'))`);
  assert(resizeAfter === resizeBefore + 16, `keyboard resize moved Explorer by 16px (${resizeBefore} to ${resizeAfter})`);
}

async function verifyControlsAndFocus(devtools) {
  await setInputValue(devtools, '[data-control-id="layout.gap"] input[type="number"]', '27');
  const sliderAfterField = await evaluate(devtools, `document.querySelector('[data-control-id="layout.gap"] input[type=range]')?.value`);
  assert(sliderAfterField === '27', 'number field updates its range slider');
  await setInputValue(devtools, '[data-control-id="layout.gap"] input[type="range"]', '33');
  const fieldAfterSlider = await evaluate(devtools, `document.querySelector('[data-control-id="layout.gap"] input[type=number]')?.value`);
  assert(fieldAfterSlider === '33', 'range slider updates its number field');

  await clickButton(devtools, 'Focus mode');
  assert(await evaluate(devtools, 'document.querySelector("[data-focus-mode]")?.getAttribute("data-focus-mode") === "true"'), 'Focus mode hides secondary panels');
  await evaluate(devtools, 'document.dispatchEvent(new KeyboardEvent("keydown", { key: "f", ctrlKey: true, shiftKey: true, bubbles: true }))');
  assert(await evaluate(devtools, 'document.querySelector("[data-focus-mode]")?.getAttribute("data-focus-mode") === "false"'), 'Ctrl+Shift+F restores saved panel state');
}

async function verifyComparisonConditions(devtools) {
  const initial = await evaluate(devtools, `({
    mode: document.querySelector('[data-comparison-mode]')?.getAttribute('data-comparison-mode'),
    sideA: document.querySelector('[data-preview-pane="A"]')?.getAttribute('data-logical-width'),
    sideB: document.querySelector('[data-preview-pane="B"]')?.getAttribute('data-logical-width'),
  })`);
  assert(initial.mode === 'split' && initial.sideA === '768' && initial.sideB === '1024', 'A and B begin with independent logical viewport conditions');
  await setInputValue(devtools, '[data-preview-pane="A"] input[type="number"]', '900');
  const changed = await evaluate(devtools, `({
    sideA: document.querySelector('[data-preview-pane="A"]')?.getAttribute('data-logical-width'),
    sideB: document.querySelector('[data-preview-pane="B"]')?.getAttribute('data-logical-width'),
  })`);
  assert(changed.sideA === '900' && changed.sideB === '1024', 'editing A preserves B conditions');
  await clickButton(devtools, 'Switch');
  await clickButton(devtools, 'B');
  assert(await evaluate(devtools, 'document.querySelector("[data-preview-pane]")?.getAttribute("data-preview-pane") === "B"'), 'A/B Switch mode selects the requested side');
  assert(await evaluate(devtools, 'document.querySelector("[data-preview-pane=B]")?.getAttribute("data-logical-width") === "1024"'), 'Switch mode retains B logical viewport');
  await clickButton(devtools, 'Split');
}

async function verifyTier(devtools, width, expectedTier, minimumMainWidth) {
  await setViewport(devtools, width, 1000);
  await waitFor(devtools, `document.querySelector('[data-tier]')?.getAttribute('data-tier') === '${expectedTier}'`);
  const sizes = await evaluate(devtools, `({
    tier: document.querySelector('[data-tier]')?.getAttribute('data-tier'),
    minWidth: Number(document.querySelector('[data-main-min-width]')?.getAttribute('data-main-min-width')),
    mainWidth: document.querySelector('[data-panel=main]')?.getBoundingClientRect().width,
  })`);
  assert(sizes.minWidth === minimumMainWidth, `${expectedTier} declares ${minimumMainWidth}px Main minimum`);
  assert(sizes.mainWidth >= minimumMainWidth, `${expectedTier} Main surface retains its minimum (${sizes.mainWidth}px)`);
}

async function verifyOverlay(devtools, presentation) {
  const openerLabel = presentation === 'drawer' ? 'Explorer' : 'Controls';
  await clickButton(devtools, openerLabel);
  await waitFor(devtools, `document.querySelector('[data-panel-presentation="${presentation}"]') !== null`);
  const explorerPresentation = await evaluate(devtools, 'document.querySelector("[data-panel-presentation]")?.getAttribute("data-panel-presentation")');
  assert(explorerPresentation === presentation, `${presentation} overlay is rendered`);

  await clickButton(devtools, 'Close');
  await clickButton(devtools, openerLabel);
  await devtools.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await devtools.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await delay(100);
  const dialogsAfterEscape = await evaluate(devtools, `Array.from(document.querySelectorAll('[role="dialog"]')).map((dialog) => ({ hidden: dialog.hidden, ariaHidden: dialog.getAttribute('aria-hidden'), exiting: dialog.closest('[data-exiting]') !== null, height: dialog.getBoundingClientRect().height }))`);
  assert(dialogsAfterEscape.length === 0, `${presentation} closes on Escape (${JSON.stringify(dialogsAfterEscape)})`);
  assert(await evaluate(devtools, `document.activeElement?.textContent.trim() === ${JSON.stringify(openerLabel)}`), `${presentation} returns keyboard focus to its opener`);

  if (presentation === 'sheet') {
    await clickButton(devtools, 'Inspector');
    await waitFor(devtools, '[...document.querySelectorAll("[data-panel-presentation]")].some((panel) => panel.getAttribute("data-panel-presentation") === "sheet")');
    await clickButton(devtools, 'Close');
    await delay(100);
    assert(await evaluate(devtools, 'document.querySelector("[role=dialog]") === null'), 'Sheet close button dismisses the Inspector');
  }
}

async function verifyPreviewAndScope(devtools) {
  const evidence = await evaluate(devtools, `(() => {
    const frame = document.querySelector('iframe[title="P21 independent logical viewport"]');
    const snapshot = window.__p21.getInspection();
    return {
      logicalWidth: Number(frame?.getAttribute('width')),
      iframeWidth: frame?.contentWindow?.innerWidth,
      scopeCount: snapshot?.scopeChain.length,
      scopeIds: snapshot?.scopeChain.map((scope) => scope.scopeId),
      expected: snapshot?.tokens[0]?.expectedValue,
      actual: snapshot?.tokens[0]?.actualValue,
      nearest: snapshot?.tokens[0]?.nearestScopeId,
      match: snapshot?.tokens[0]?.isMatch,
    };
  })()`);
  assert(evidence.logicalWidth === 768 && evidence.iframeWidth === 768, `iframe keeps its 768px logical width when displayed in ${await evaluate(devtools, 'window.innerWidth')}px`);
  assert(evidence.scopeCount === 2 && evidence.scopeIds.join(',') === 'outer-scope,nested-scope', 'scope inspector reads nested scope values from the iframe');
  assert(evidence.expected === evidence.actual && evidence.match === true, 'expected and computed values are presented separately and match');
  assert(evidence.nearest === 'nested-scope', 'scope inspector identifies the nearest token declaration');
}

async function setInputValue(devtools, selector, value) {
  await evaluate(devtools, `(() => {
    const input = document.querySelector(${JSON.stringify(selector)});
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, ${JSON.stringify(value)});
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await delay(80);
}

async function clickButton(devtools, label) {
  await evaluate(devtools, `(() => {
    const button = Array.from(document.querySelectorAll('button')).find((candidate) => candidate.textContent.trim() === ${JSON.stringify(label)});
    if (!button) throw new Error('Could not find button: ' + ${JSON.stringify(label)});
    button.focus();
    button.click();
  })()`);
  await delay(80);
}

async function waitFor(devtools, expression) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (await evaluate(devtools, expression)) return;
    await delay(50);
  }
  throw new Error(`Timed out waiting for browser condition: ${expression}`);
}

async function evaluate(devtools, expression) {
  const result = await devtools.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) {
    const exception = result.exceptionDetails.exception?.description ?? result.exceptionDetails.text;
    throw new Error(`Browser evaluation failed: ${exception}`);
  }
  return result.result.value;
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`DevTools endpoint returned HTTP ${response.status}.`);
  return response.json();
}

async function waitForFile(filePath) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      return await readFile(filePath, 'utf8');
    } catch {
      await delay(50);
    }
  }
  throw new Error(`Timed out waiting for the exported file: ${filePath}`);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function stopProcess(child) {
  if (child.exitCode !== null) return;
  if (process.platform === 'win32' && child.pid) {
    const terminator = spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore', windowsHide: true });
    await new Promise((resolve) => terminator.once('exit', resolve));
  }
  else child.kill('SIGTERM');
  await Promise.race([
    new Promise((resolve) => child.once('exit', resolve)),
    delay(3000),
  ]);
  if (child.exitCode === null) child.kill('SIGKILL');
}

async function removeTemporaryProfile(directory) {
  let lastError;
  for (let attempt = 0; attempt < 20; attempt += 1) {
    try {
      await rm(directory, { recursive: true, force: true, maxRetries: 2, retryDelay: 100 });
      return;
    } catch (error) {
      lastError = error;
      await delay(150);
    }
  }
  throw lastError;
}

