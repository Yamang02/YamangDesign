import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const WORKBENCH_ROOT = resolve(SCRIPT_DIRECTORY, '../../..');
const TEMPORARY_ROOT = resolve(tmpdir());
const SERVER_TIMEOUT_MS = 45000;
const BROWSER_TIMEOUT_MS = 90000;
const ROUTE_TIMEOUT_MS = 12000;
const POLL_INTERVAL_MS = 100;

const LEGACY_PAGE_NAMES = [
  'main', 'landing', 'dashboard', 'card-grid', 'design-settings', 'palette', 'style', 'font',
  'tokens', 'atoms', 'molecules', 'organisms', 'service', 'shell', 'admin-shell',
  'layout-landing', 'layout-dashboard', 'layout-article', 'playground', 'spacing', 'grid',
  'motion', 'responsive', 'craft', 'monet-water-lilies', 'matisse-dance-ii',
  'mondri-composition', 'golconda', 'starry-night', 'specimens', 'verification',
];

function delay(durationMs) {
  return new Promise((resolveDelay) => setTimeout(resolveDelay, durationMs));
}

function findBrowserExecutable() {
  const candidates = [
    process.env.P18_CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  ].filter(Boolean);
  const browserPath = candidates.find((candidate) => existsSync(candidate));
  if (!browserPath) throw new Error('Chrome or Edge was not found. Set P18_CHROME_PATH to its executable.');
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
    [viteEntry, '--host', '127.0.0.1', '--port', String(port)],
    { cwd: WORKBENCH_ROOT, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] },
  );
  let output = '';
  server.stdout.on('data', (chunk) => { output += chunk.toString(); });
  server.stderr.on('data', (chunk) => { output += chunk.toString(); });
  return { server, getOutput: () => output };
}

async function waitForDevServer(server, port, getOutput) {
  const deadline = Date.now() + SERVER_TIMEOUT_MS;
  const url = `http://127.0.0.1:${port}/`;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error(`Vite exited before becoming ready.\n${getOutput()}`);
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      await delay(POLL_INTERVAL_MS);
    }
  }
  throw new Error(`Vite did not become ready within ${SERVER_TIMEOUT_MS} ms.\n${getOutput()}`);
}

function startBrowser(browserPath, profilePath, url) {
  const browser = spawn(browserPath, [
    '--headless=new',
    '--disable-gpu',
    '--disable-extensions',
    '--disable-background-networking',
    '--no-first-run',
    '--no-default-browser-check',
    '--remote-debugging-port=0',
    `--user-data-dir=${profilePath}`,
    '--window-size=1440,1000',
    url,
  ], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });

  let stderr = '';
  browser.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
  return { browser, getStderr: () => stderr };
}

async function connectToPage(profilePath, browser, getStderr) {
  const activePortPath = join(profilePath, 'DevToolsActivePort');
  const deadline = Date.now() + SERVER_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (browser.exitCode !== null) throw new Error(`Chrome exited before DevTools was ready.\n${getStderr()}`);
    if (existsSync(activePortPath)) {
      const [portText] = readFileSync(activePortPath, 'utf8').trim().split(/\r?\n/);
      const targets = await fetch(`http://127.0.0.1:${portText}/json/list`).then((response) => response.json());
      const page = targets.find((target) => target.type === 'page' && target.webSocketDebuggerUrl);
      if (page) return new DevToolsClient(page.webSocketDebuggerUrl);
    }
    await delay(POLL_INTERVAL_MS);
  }
  throw new Error(`Chrome DevTools did not start within ${SERVER_TIMEOUT_MS} ms.\n${getStderr()}`);
}

class DevToolsClient {
  #socket;
  #nextId = 1;
  #pending = new Map();
  #eventHandlers = new Map();
  #ready;

  constructor(url) {
    this.#socket = new WebSocket(url);
    this.#ready = new Promise((resolveReady, rejectReady) => {
      this.#socket.addEventListener('open', resolveReady, { once: true });
      this.#socket.addEventListener('error', rejectReady, { once: true });
    });
    this.#socket.addEventListener('message', (event) => this.#handleMessage(event.data));
    this.#socket.addEventListener('close', () => {
      for (const pending of this.#pending.values()) pending.reject(new Error('Chrome DevTools connection closed.'));
      this.#pending.clear();
    });
  }

  on(method, handler) {
    const handlers = this.#eventHandlers.get(method) ?? new Set();
    handlers.add(handler);
    this.#eventHandlers.set(method, handlers);
  }

  async send(method, params = {}) {
    await this.#ready;
    const id = this.#nextId;
    this.#nextId += 1;
    return new Promise((resolveResponse, rejectResponse) => {
      const timeout = setTimeout(() => {
        this.#pending.delete(id);
        rejectResponse(new Error(`Chrome DevTools command timed out: ${method}`));
      }, BROWSER_TIMEOUT_MS);
      this.#pending.set(id, {
        method,
        resolve: (result) => {
          clearTimeout(timeout);
          resolveResponse(result);
        },
        reject: (error) => {
          clearTimeout(timeout);
          rejectResponse(error);
        },
      });
      this.#socket.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const response = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
      userGesture: true,
    });
    if (response.exceptionDetails) {
      throw new Error(response.exceptionDetails.exception?.description ?? response.exceptionDetails.text);
    }
    return response.result?.value;
  }

  async close() {
    if (this.#socket.readyState === WebSocket.CLOSED) return;
    await new Promise((resolveClose) => {
      const timeout = setTimeout(resolveClose, 1000);
      this.#socket.addEventListener('close', () => {
        clearTimeout(timeout);
        resolveClose();
      }, { once: true });
      this.#socket.close();
    });
  }

  #handleMessage(rawMessage) {
    const message = JSON.parse(rawMessage);
    if (message.id) {
      const pending = this.#pending.get(message.id);
      if (!pending) return;
      this.#pending.delete(message.id);
      if (message.error) pending.reject(new Error(`${pending.method}: ${message.error.message}`));
      else pending.resolve(message.result ?? {});
      return;
    }
    for (const handler of this.#eventHandlers.get(message.method) ?? []) handler(message.params);
  }
}

function collectConsoleErrors(devToolsClient) {
  const errors = [];
  devToolsClient.on('Runtime.exceptionThrown', ({ exceptionDetails }) => {
    errors.push(exceptionDetails.exception?.description ?? exceptionDetails.text);
  });
  devToolsClient.on('Runtime.consoleAPICalled', ({ type, args }) => {
    if (type === 'error') errors.push(args.map(({ value, description }) => value ?? description ?? '').join(' '));
  });
  devToolsClient.on('Log.entryAdded', ({ entry }) => {
    if (entry.level === 'error') errors.push(entry.text);
  });
  return errors;
}

async function waitFor(devToolsClient, expression, description, timeoutMs = ROUTE_TIMEOUT_MS) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const result = await devToolsClient.evaluate(expression);
    if (result) return result;
    await delay(POLL_INTERVAL_MS);
  }
  throw new Error(`Timed out waiting for ${description}.`);
}

async function navigateToHash(devToolsClient, path, expectedRouteId, expectedHashPath = path) {
  await devToolsClient.evaluate(`window.location.hash = ${JSON.stringify(`#${path}`)}; true`);
  return waitFor(
    devToolsClient,
    `(() => {
      const route = document.querySelector('[data-route-id]');
      const hashPath = window.location.hash.slice(1);
      const routeId = route?.getAttribute('data-route-id');
      return route && hashPath === ${JSON.stringify(expectedHashPath)} && routeId === ${JSON.stringify(expectedRouteId)}
        ? { routeId, hashPath, text: route.innerText.trim() }
        : null;
    })()`,
    `route render for ${path}`,
  );
}

async function getRouteManifest(devToolsClient) {
  const encodedManifest = await devToolsClient.evaluate(`(async () => {
    const { routeRegistry } = await import('/src/app/routing/routes.ts');
    return JSON.stringify(routeRegistry.map(({ routeId, path, status, target, redirectTo }) => ({
      routeId, path, status, target, redirectTo,
    })));
  })()`);
  return JSON.parse(encodedManifest);
}

async function verifyLegacyRoutes(devToolsClient, manifest) {
  const routeByPath = new Map(manifest.map((route) => [route.path, route]));
  const legacyRoutes = manifest.filter((route) => route.path.startsWith('/legacy/'));
  assert.equal(legacyRoutes.length, LEGACY_PAGE_NAMES.length, 'all 31 legacy aliases are registered');
  assert.deepEqual(
    legacyRoutes.map(({ path }) => path.slice('/legacy/'.length)).sort(),
    [...LEGACY_PAGE_NAMES].sort(),
    'legacy registry matches every PageName',
  );

  let verifiedCount = 0;
  for (const alias of legacyRoutes) {
    try {
      const expectedPath = alias.target === 'redirect' ? alias.redirectTo : alias.path;
      const expectedRoute = routeByPath.get(expectedPath);
      assert.ok(expectedRoute, `canonical route exists for ${alias.path}`);
      const route = await navigateToHash(devToolsClient, alias.path, expectedRoute.routeId, expectedPath);
      assert.equal(route.hashPath, expectedPath, `${alias.path} normalizes to its canonical path`);
      assert.equal(route.routeId, expectedRoute.routeId, `${alias.path} renders ${expectedRoute.routeId}`);
      assert.ok(route.text.length > 0, `${alias.path} renders visible screen content`);
      verifiedCount += 1;
    } catch (error) {
      console.error(`[browser] legacy aliases checked before failure: ${verifiedCount}/${legacyRoutes.length}; route=${alias.path}`);
      throw error;
    }
  }
  return legacyRoutes.length;
}

async function verifyCanonicalRoutes(devToolsClient, manifest) {
  const canonicalRoutes = manifest.filter((route) => route.status === 'canonical' && route.target === 'page');
  for (const canonical of canonicalRoutes) {
    const route = await navigateToHash(devToolsClient, canonical.path, canonical.routeId);
    assert.equal(route.hashPath, canonical.path, `${canonical.path} stays canonical on direct entry`);
    assert.equal(route.routeId, canonical.routeId, `${canonical.path} renders ${canonical.routeId}`);
    assert.ok(route.text.length > 0, `${canonical.path} renders visible screen content`);
  }
  await devToolsClient.evaluate(`window.location.hash = '#/home'; true`);
  const homeAliasState = await waitFor(devToolsClient, `(() => {
    const route = document.querySelector('[data-route-id="home"]');
    return route && window.location.hash === '#/' ? route.getAttribute('data-route-id') : null;
  })()`, '#/home replace redirect');
  assert.equal(homeAliasState, 'home');
  return canonicalRoutes.length;
}

async function verifyNotFoundRoute(devToolsClient) {
  await devToolsClient.evaluate(`window.location.hash = '#/unknown-route'; true`);
  const notFoundTitle = await waitFor(
    devToolsClient,
    `document.querySelector('h1')?.textContent === '페이지를 찾을 수 없습니다' ? document.querySelector('h1').textContent : null`,
    'unknown route not-found page',
  );
  assert.equal(notFoundTitle, '페이지를 찾을 수 없습니다');
  const recoveryLinks = await devToolsClient.evaluate(`(() => [...document.querySelectorAll('a')]
    .map((link) => link.getAttribute('href'))
    .filter((href) => href === '#/' || href === '#/library'))()`);
  assert.deepEqual(recoveryLinks, ['#/', '#/library'], 'not-found page links back to Home and Library');
}

async function verifyHistoryAndRefresh(devToolsClient) {
  await navigateToHash(devToolsClient, '/workbench', 'workbench-root');
  await navigateToHash(devToolsClient, '/research/craft', 'research-craft');
  await devToolsClient.evaluate('window.history.back(); true');
  const backState = await waitFor(devToolsClient, `window.location.hash === '#/workbench' ? window.location.hash : null`, 'browser back navigation');
  assert.equal(backState, '#/workbench');
  await devToolsClient.evaluate('window.history.forward(); true');
  const forwardState = await waitFor(devToolsClient, `window.location.hash === '#/research/craft' ? window.location.hash : null`, 'browser forward navigation');
  assert.equal(forwardState, '#/research/craft');

  await devToolsClient.send('Page.reload', { ignoreCache: true });
  const refreshState = await waitFor(devToolsClient, `(() => {
    const route = document.querySelector('[data-route-id="research-craft"]');
    return route && window.location.hash === '#/research/craft' ? route.getAttribute('data-route-id') : null;
  })()`, 'deep-link refresh');
  assert.equal(refreshState, 'research-craft');
}

async function getShellSnapshot(devToolsClient) {
  return devToolsClient.evaluate(`(() => {
    const header = document.querySelector('header');
    const footer = document.querySelector('footer');
    const logo = header?.querySelector('button');
    const navigation = header?.querySelector('nav[aria-label="주 메뉴"]');
    const settingsButton = navigation?.querySelector('button[aria-label="Design Settings"]');
    const footerBrand = footer?.querySelector('span');
    if (!header || !footer || !logo || !settingsButton || !footerBrand) return null;
    const headerStyle = getComputedStyle(header);
    const footerStyle = getComputedStyle(footer);
    return {
      headerBackground: headerStyle.backgroundColor,
      headerBorder: headerStyle.borderBottomColor,
      logoColor: getComputedStyle(logo).color,
      navigationColor: getComputedStyle(settingsButton).color,
      footerBackground: footerStyle.backgroundImage,
      footerBorder: footerStyle.borderTopColor,
      footerText: getComputedStyle(footerBrand).color,
    };
  })()`);
}

async function verifyThemeIsolation(devToolsClient) {
  await navigateToHash(devToolsClient, '/', 'home');
  const shellBefore = await getShellSnapshot(devToolsClient);
  assert.ok(shellBefore, 'Shell styles can be read before changing the theme');
  const contentColorBefore = await devToolsClient.evaluate(
    `getComputedStyle(document.documentElement).getPropertyValue('--ds-color-action-primary-default').trim()`,
  );

  await devToolsClient.evaluate(`(() => {
    const settingsButton = document.querySelector('button[aria-label="Design Settings"]');
    if (!settingsButton) throw new Error('Design Settings button is missing.');
    settingsButton.click();
    return true;
  })()`);
  await waitFor(devToolsClient, `window.location.hash === '#/workbench/theme-studio'
    && Boolean(document.querySelector('[data-route-id="theme-studio"]'))`, 'Design Settings route');

  const selectedPreset = await devToolsClient.evaluate(`(() => {
    const candidates = [...document.querySelectorAll('[role="tabpanel"] button')].filter((button) => {
      const visible = !button.closest('[hidden]') && button.getClientRects().length > 0;
      return visible && button.className.includes('presetItem') && !button.className.includes('presetItemApplied');
    });
    if (candidates.length === 0) throw new Error('No unselected theme preset is available.');
    const candidate = candidates.at(-1);
    const label = candidate.innerText.trim();
    candidate.click();
    return label;
  })()`);
  assert.ok(selectedPreset, 'Theme Studio exposes an unselected preset');
  await waitFor(devToolsClient, `(() => {
    const applyButton = document.querySelector('button[aria-label="적용"]');
    return applyButton && !applyButton.disabled;
  })()`, 'Theme Studio apply action');
  await devToolsClient.evaluate(`(() => {
    document.querySelector('button[aria-label="적용"]').click();
    return true;
  })()`);

  const contentColorAfter = await waitFor(
    devToolsClient,
    `(() => {
      const color = getComputedStyle(document.documentElement).getPropertyValue('--ds-color-action-primary-default').trim();
      return color && color !== ${JSON.stringify(contentColorBefore)} ? color : null;
    })()`,
    'user-selected content theme update',
  );
  const shellAfter = await getShellSnapshot(devToolsClient);
  assert.deepEqual(shellAfter, shellBefore, 'Shell computed colors stay fixed after theme change');
  assert.notEqual(contentColorAfter, contentColorBefore, 'content theme token changes after Apply');

  return { selectedPreset, contentColorBefore, contentColorAfter, shellSnapshot: shellAfter };
}

async function verifyMobileMenu(devToolsClient, baseUrl) {
  await devToolsClient.send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true,
  });
  await devToolsClient.send('Page.navigate', { url: `${baseUrl}/#/workbench` });
  await waitFor(devToolsClient, `Boolean(document.querySelector('button[aria-controls="shell-nav-menu"]'))`, 'mobile menu button');
  const menuClosed = await devToolsClient.evaluate(`(() => {
    const button = document.querySelector('button[aria-controls="shell-nav-menu"]');
    return button?.getAttribute('aria-expanded') === 'false';
  })()`);
  assert.equal(menuClosed, true, 'mobile menu starts closed');
  await devToolsClient.evaluate(`document.querySelector('button[aria-controls="shell-nav-menu"]').click(); true`);
  const menuOpen = await waitFor(devToolsClient, `(() => {
    const button = document.querySelector('button[aria-controls="shell-nav-menu"]');
    const menu = document.getElementById('shell-nav-menu');
    return button?.getAttribute('aria-expanded') === 'true' && menu?.getClientRects().length > 0;
  })()`, 'mobile navigation drawer');
  assert.equal(menuOpen, true, 'mobile navigation drawer opens');
  await devToolsClient.send('Emulation.clearDeviceMetricsOverride');
  return true;
}

async function terminateProcessTree(child) {
  if (!child?.pid || child.exitCode !== null) return;
  if (process.platform === 'win32') {
    const childClosed = new Promise((resolveClose) => child.once('close', resolveClose));
    await new Promise((resolveKill) => {
      const killer = spawn('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], {
        windowsHide: true,
        stdio: 'ignore',
      });
      killer.once('error', resolveKill);
      killer.once('close', resolveKill);
    });
    await Promise.race([childClosed, delay(5000)]);
    return;
  }
  child.kill('SIGTERM');
  await Promise.race([
    new Promise((resolveExit) => child.once('close', resolveExit)),
    delay(3000),
  ]);
  if (child.exitCode === null) child.kill('SIGKILL');
}

async function main() {
  const browserPath = findBrowserExecutable();
  const port = await reservePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const { server, getOutput: getServerOutput } = startDevServer(port);
  let profilePath;
  let browser;
  let getBrowserStderr = () => '';
  let devToolsClient;
  let runError;
  const timeout = setTimeout(() => {
    void terminateProcessTree(browser);
    void terminateProcessTree(server);
  }, BROWSER_TIMEOUT_MS);

  try {
    await waitForDevServer(server, port, getServerOutput);
    profilePath = mkdtempSync(join(TEMPORARY_ROOT, 'yamang-p18-chrome-'));
    const browserRun = startBrowser(browserPath, profilePath, `${baseUrl}/`);
    browser = browserRun.browser;
    getBrowserStderr = browserRun.getStderr;
    devToolsClient = await connectToPage(profilePath, browser, getBrowserStderr);
    const consoleErrors = collectConsoleErrors(devToolsClient);
    await devToolsClient.send('Runtime.enable');
    await devToolsClient.send('Page.enable');
    await devToolsClient.send('Log.enable');
    await waitFor(devToolsClient, `Boolean(document.querySelector('[data-route-id="home"]'))`, 'Home root route');
    await waitFor(devToolsClient, `window.location.hash === '#/'`, 'empty hash normalization');

    const routeManifest = await getRouteManifest(devToolsClient);
    const legacyCount = await verifyLegacyRoutes(devToolsClient, routeManifest);
    const canonicalCount = await verifyCanonicalRoutes(devToolsClient, routeManifest);
    await verifyNotFoundRoute(devToolsClient);
    await verifyHistoryAndRefresh(devToolsClient);
    const themeEvidence = await verifyThemeIsolation(devToolsClient);
    await verifyMobileMenu(devToolsClient, baseUrl);
    await delay(250);

    console.log(`[browser] legacy aliases rendered: ${legacyCount}/${LEGACY_PAGE_NAMES.length}`);
    console.log(`[browser] canonical routes opened directly: ${canonicalCount}`);
    console.log('[browser] back, forward, refresh, and mobile navigation passed');
    console.log(`[theme] preset=${themeEvidence.selectedPreset} content=${themeEvidence.contentColorBefore} -> ${themeEvidence.contentColorAfter}`);
    console.log(`[theme] fixed shell=${JSON.stringify(themeEvidence.shellSnapshot)}`);
    console.log(`[console] ${consoleErrors.length} errors`);
    assert.deepEqual(consoleErrors, [], `browser console has no errors: ${consoleErrors.join('\n')}`);
  } catch (error) {
    runError = error;
  } finally {
    clearTimeout(timeout);
    try {
      await devToolsClient?.close();
      await terminateProcessTree(browser);
      await terminateProcessTree(server);
      if (profilePath) {
        const profileAbsolutePath = resolve(profilePath);
        const temporaryRootPrefix = TEMPORARY_ROOT.endsWith(sep) ? TEMPORARY_ROOT : `${TEMPORARY_ROOT}${sep}`;
        if (!profileAbsolutePath.startsWith(temporaryRootPrefix)) {
          throw new Error('Refusing to remove a browser profile outside the temporary directory.');
        }
        let removalError;
        for (let attempt = 0; attempt < 8; attempt += 1) {
          try {
            rmSync(profileAbsolutePath, { recursive: true, force: true });
            removalError = undefined;
            break;
          } catch (error) {
            removalError = error;
            await delay(250);
          }
        }
        if (removalError) throw removalError;
      }
      console.log('[cleanup] Vite and Chrome process trees terminated; temporary profile removed');
    } catch (cleanupError) {
      if (!runError) runError = cleanupError;
      else console.error(`Cleanup error: ${cleanupError instanceof Error ? cleanupError.message : String(cleanupError)}`);
    }
  }
  if (runError) throw runError;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack : String(error));
  process.exitCode = 1;
});
