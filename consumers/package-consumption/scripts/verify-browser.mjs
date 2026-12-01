import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const FIXTURE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PACKAGE_ROOT = resolve(FIXTURE_ROOT, 'node_modules/@yamang/design');
const CHROME_PATH = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PROFILE_ROOT = await mkdtemp(join(tmpdir(), `yamang-consumption-chrome-${process.pid}-`));
const ACTIVE_PORT_PATH = join(PROFILE_ROOT, 'DevToolsActivePort');
const PAGE_URL = pathToFileURL(join(FIXTURE_ROOT, 'index.html')).href;
const REQUEST_TIMEOUT_MS = 15000;

class DevToolsClient {
  #socket;
  #nextId = 0;
  #pending = new Map();
  #events = new Map();

  constructor(socket) {
    this.#socket = socket;
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (message.id !== undefined) {
        const pending = this.#pending.get(message.id);
        if (!pending) return;
        clearTimeout(pending.timeout);
        this.#pending.delete(message.id);
        if (message.error) pending.reject(new Error(message.error.message));
        else pending.resolve(message.result ?? {});
        return;
      }
      for (const listener of this.#events.get(message.method) ?? []) listener(message.params ?? {});
    });
  }

  send(method, params = {}) {
    const id = ++this.#nextId;
    return new Promise((resolveRequest, rejectRequest) => {
      const timeout = setTimeout(() => {
        this.#pending.delete(id);
        rejectRequest(new Error(`Chrome DevTools request timed out: ${method}`));
      }, REQUEST_TIMEOUT_MS);
      this.#pending.set(id, { resolve: resolveRequest, reject: rejectRequest, timeout });
      this.#socket.send(JSON.stringify({ id, method, params }));
    });
  }

  waitFor(method) {
    return new Promise((resolveEvent, rejectEvent) => {
      const timeout = setTimeout(() => {
        this.#removeEventListener(method, listener);
        rejectEvent(new Error(`Chrome DevTools event timed out: ${method}`));
      }, REQUEST_TIMEOUT_MS);
      const listener = (params) => {
        clearTimeout(timeout);
        this.#removeEventListener(method, listener);
        resolveEvent(params);
      };
      const listeners = this.#events.get(method) ?? new Set();
      listeners.add(listener);
      this.#events.set(method, listeners);
    });
  }

  #removeEventListener(method, listener) {
    const listeners = this.#events.get(method);
    listeners?.delete(listener);
    if (listeners?.size === 0) this.#events.delete(method);
  }

  close() {
    this.#socket.close();
  }
}

const sleep = (milliseconds) => new Promise((resolveSleep) => setTimeout(resolveSleep, milliseconds));

const waitForDevToolsPort = async (chromeProcess) => {
  const deadline = Date.now() + REQUEST_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (chromeProcess.exitCode !== null) throw new Error(`Chrome exited with ${chromeProcess.exitCode} before DevTools started.`);
    if (existsSync(ACTIVE_PORT_PATH)) {
      const [portText, websocketPath] = (await readFile(ACTIVE_PORT_PATH, 'utf8')).trim().split(/\r?\n/u);
      assert.ok(portText && websocketPath, 'Chrome did not publish its DevTools port.');
      return { port: Number(portText), websocketPath };
    }
    await sleep(100);
  }
  throw new Error('Chrome DevTools did not start in time.');
};

const findPageTarget = async (port) => {
  const deadline = Date.now() + REQUEST_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const response = await fetch(`http://127.0.0.1:${port}/json/list`);
    const targets = await response.json();
    const target = targets.find(({ type }) => type === 'page');
    if (target) return target;
    await sleep(100);
  }
  throw new Error('Chrome did not expose a page target.');
};

const waitForSocketOpen = (socket) => new Promise((resolveOpen, rejectOpen) => {
  socket.addEventListener('open', resolveOpen, { once: true });
  socket.addEventListener('error', rejectOpen, { once: true });
});

const getNodeId = async (client, selector) => {
  const { root } = await client.send('DOM.getDocument', { depth: -1, pierce: true });
  const { nodeId } = await client.send('DOM.querySelector', { nodeId: root.nodeId, selector });
  assert.ok(nodeId, `HTML fixture is missing selector ${selector}`);
  return nodeId;
};

const getStyle = async (client, selector) => {
  const nodeId = await getNodeId(client, selector);
  const { computedStyle } = await client.send('CSS.getComputedStyleForNode', { nodeId });
  return new Map(computedStyle.map(({ name, value }) => [name, value]));
};

const getBoxWidth = async (client, selector) => {
  const nodeId = await getNodeId(client, selector);
  const { model } = await client.send('DOM.getBoxModel', { nodeId });
  const [left, top, right, bottom] = [model.content[0], model.content[1], model.content[2], model.content[5]];
  return Math.hypot(right - left, bottom - top);
};

const stopChrome = async (chromeProcess) => {
  if (chromeProcess.exitCode !== null || chromeProcess.signalCode !== null) return;
  if (process.platform === 'win32') {
    spawnSync('taskkill.exe', ['/PID', String(chromeProcess.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
  } else {
    chromeProcess.kill('SIGTERM');
  }
  await Promise.race([
    new Promise((resolveExit) => chromeProcess.once('exit', resolveExit)),
    sleep(3000),
  ]);
};

const verifyBrowser = async () => {
  assert.ok(existsSync(CHROME_PATH), `Chrome executable not found: ${CHROME_PATH}`);
  assert.ok(existsSync(join(PACKAGE_ROOT, 'dist/experimental/styles/presets/preset.default.css')));
  const layerCss = await readFile(join(PACKAGE_ROOT, 'dist/experimental/styles/tokens.css'), 'utf8');
  assert.match(layerCss, /@layer\s+ds\.tokens\s*,\s*ds\.content\s*,\s*ds\.recipes\s*,\s*ds\.compositions\s*;/u);
  const foundation = await import('@yamang/design/experimental/foundation');
  const nestedTheme = foundation.resolveTheme({
    foundationDefaults: foundation.defaultFoundationDefaults,
    theme: { id: 'theme.nested' },
    mode: foundation.lightThemeMode,
    overrides: { tokens: { 'color.bg.base': '#FFFFFF' } },
  });
  assert.equal(nestedTheme.status, 'resolved');
  const nestedCss = foundation.generateThemeCss({
    resolvedTheme: nestedTheme.resolvedTheme,
    scope: { themeId: 'theme.nested', modeId: 'light' },
  });
  assert.equal(nestedCss.diagnostics.length, 0);
  const generatedDirectory = join(FIXTURE_ROOT, 'generated');
  await mkdir(generatedDirectory, { recursive: true });
  await writeFile(join(generatedDirectory, 'nested-theme.css'), nestedCss.cssText, 'utf8');

  const chromeProcess = spawn(CHROME_PATH, [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-background-networking',
    '--remote-allow-origins=*',
    '--remote-debugging-port=0',
    `--user-data-dir=${PROFILE_ROOT}`,
    '--blink-settings=scriptEnabled=false',
    '--window-size=1280,900',
    'about:blank',
  ], { stdio: 'ignore', windowsHide: true });
  let client;

  try {
    const { port } = await waitForDevToolsPort(chromeProcess);
    const target = await findPageTarget(port);
    const socket = new WebSocket(target.webSocketDebuggerUrl);
    await waitForSocketOpen(socket);
    client = new DevToolsClient(socket);
    await client.send('Page.enable');
    await client.send('DOM.enable');
    await client.send('CSS.enable');

    const loaded = client.waitFor('Page.loadEventFired');
    await client.send('Page.navigate', { url: PAGE_URL });
    await loaded;

    const buttonStyle = await getStyle(client, '#outer-scope .ds-button');
    const cardStyle = await getStyle(client, '#outer-scope .ds-card');
    const inputStyle = await getStyle(client, '#outer-scope .ds-input');
    assert.equal(buttonStyle.get('display'), 'inline-flex');
    assert.notEqual(buttonStyle.get('background-color'), 'rgba(0, 0, 0, 0)');
    assert.notEqual(cardStyle.get('background-color'), 'rgba(0, 0, 0, 0)');
    assert.ok(inputStyle.get('border-top-width'));

    const responsiveGrid = [];
    for (const width of [375, 768, 1024]) {
      await client.send('Emulation.setDeviceMetricsOverride', {
        width,
        height: 900,
        deviceScaleFactor: 1,
        mobile: false,
      });
      await client.send('Page.getLayoutMetrics');
      const gridStyle = await getStyle(client, '#responsive-grid');
      const columnTemplate = gridStyle.get('grid-template-columns');
      const columnCount = columnTemplate.split(/\s+/u).filter(Boolean).length;
      const expectedColumns = width < 768 ? 1 : width < 1024 ? 2 : 3;
      assert.equal(gridStyle.get('display'), 'grid');
      assert.equal(columnCount, expectedColumns, `${width}px viewport grid columns`);
      responsiveGrid.push({ width, columnCount, columnTemplate });
    }

    await client.send('Emulation.setDeviceMetricsOverride', { width: 375, height: 900, deviceScaleFactor: 1, mobile: false });
    await client.send('Page.getLayoutMetrics');
    const tableScrollStyle = await getStyle(client, '#table-scroll');
    const tableStyle = await getStyle(client, '#responsive-table');
    const tableViewportWidth = await getBoxWidth(client, '#table-scroll');
    const tableContentWidth = Number.parseFloat(tableStyle.get('width'));
    const tableHorizontallyScrollable = tableScrollStyle.get('overflow-x') === 'auto' && tableContentWidth > tableViewportWidth;
    assert.equal(tableHorizontallyScrollable, true);

    const outerStyle = await getStyle(client, '#outer-scope');
    const outsideStyle = await getStyle(client, '#outside-scope');
    const nestedStyle = await getStyle(client, '#nested-scope');
    const outerBackground = outerStyle.get('--ds-color-bg-base') ?? '';
    const nestedBackground = nestedStyle.get('--ds-color-bg-base') ?? '';
    const outsideBackground = outsideStyle.get('--ds-color-bg-base') ?? '';
    assert.ok(outerBackground);
    assert.ok(nestedBackground);
    assert.notEqual(outerBackground, nestedBackground);
    assert.equal(outsideBackground, '');

    return {
      browser: 'Chrome headless via Chrome DevTools Protocol',
      javascript: 'page has no script element; Chrome launched with --blink-settings=scriptEnabled=false',
      packageStylesApplied: {
        buttonBackground: buttonStyle.get('background-color'),
        cardBackground: cardStyle.get('background-color'),
        inputBorderWidth: inputStyle.get('border-top-width'),
      },
      responsiveGrid,
      table: {
        viewportWidth: 375,
        scrollViewportWidth: Math.round(tableViewportWidth),
        tableWidth: tableContentWidth,
        overflowX: tableScrollStyle.get('overflow-x'),
        horizontallyScrollable: tableHorizontallyScrollable,
      },
      scopes: {
        outsideHasPackageVariable: outsideBackground !== '',
        outerBackground,
        nestedBackground,
        nestedScopeHasIndependentValue: outerBackground !== nestedBackground,
      },
      layerOrder: '@layer ds.tokens, ds.content, ds.recipes, ds.compositions',
    };
  } finally {
    client?.close();
    await stopChrome(chromeProcess);
    await rm(PROFILE_ROOT, { recursive: true, force: true });
  }
};

console.log(JSON.stringify(await verifyBrowser(), null, 2));
