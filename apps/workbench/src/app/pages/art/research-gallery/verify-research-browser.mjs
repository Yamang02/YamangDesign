import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(SCRIPT_DIR, '../../../../../');
const REPO_ROOT = path.resolve(APP_ROOT, '../..');
const CHROME_PATH = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const LEGACY_SCREENS = [
  { id: 'craft', group: 'craft', menu: 'CraftLab' },
  { id: 'monet-water-lilies', group: 'art', menu: 'Water Lilies' },
  { id: 'matisse-dance-ii', group: 'art', menu: 'La Danse II' },
  { id: 'mondri-composition', group: 'art', menu: 'Composition' },
  { id: 'golconda', group: 'art', menu: 'Golconda' },
  { id: 'starry-night', group: 'art', menu: 'Starry Night' },
];
const ART_ASSETS = [
  '/art/golconda/background.png',
  '/art/golconda/hero.jpg',
  '/art/matisse-dance-ii/hero.png',
  '/art/mondri-composition/hero.png',
  '/art/monet-water-lilies/hero.png',
  '/art/starry-night/A1%28moon%29.png',
  '/art/starry-night/A2%28tree%29.png',
  '/art/starry-night/Swirl_Halo_A.png',
  '/art/starry-night/Swirl_Halo_B.png',
  '/art/starry-night/Swirl_Halo_small.png',
  '/art/starry-night/hero.jpg',
  '/art/starry-night/seamless_bg.png',
  '/art/starry-night/self-portrait.jpg',
];
const ART_ASSET_SURFACES = {
  '/art/golconda/background.png': 'entry-golconda',
  '/art/golconda/hero.jpg': 'entry-golconda',
  '/art/matisse-dance-ii/hero.png': 'entry-matisse-dance-ii',
  '/art/mondri-composition/hero.png': 'entry-mondri-composition',
  '/art/monet-water-lilies/hero.png': 'entry-monet-water-lilies',
  '/art/starry-night/A1%28moon%29.png': 'entry-starry-night',
  '/art/starry-night/A2%28tree%29.png': 'entry-starry-night',
  '/art/starry-night/Swirl_Halo_A.png': 'entry-starry-night',
  '/art/starry-night/Swirl_Halo_B.png': 'entry-starry-night',
  '/art/starry-night/Swirl_Halo_small.png': 'entry-starry-night',
  '/art/starry-night/hero.jpg': 'entry-starry-night',
  '/art/starry-night/seamless_bg.png': 'entry-starry-night',
  '/art/starry-night/self-portrait.jpg': 'entry-starry-night',
};
const GALLERY_THUMBNAIL_ASSETS = [
  '/art/monet-water-lilies/hero.png',
  '/art/matisse-dance-ii/hero.png',
  '/art/mondri-composition/hero.png',
  '/art/golconda/hero.jpg',
  '/art/starry-night/hero.jpg',
];

function parseArgs(args) {
  const options = { stage: undefined, compareDir: undefined, outputDir: undefined };
  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];
    if (argument === '--stage') options.stage = args[++index];
    else if (argument === '--compare-dir') options.compareDir = args[++index];
    else if (argument === '--output-dir') options.outputDir = args[++index];
    else if (argument === '--help') options.help = true;
    else throw new Error(`Unknown argument: ${argument}`);
  }
  return options;
}

function printUsage() {
  process.stdout.write(
    [
      'Usage:',
      '  node verify-research-browser.mjs --stage baseline [--output-dir <outside-repo-dir>]',
      '  node verify-research-browser.mjs --stage verify --compare-dir <baseline-dir> [--output-dir <outside-repo-dir>]',
      '',
      'Screenshots, JSON evidence, and Chrome profiles are written outside the repository.',
    ].join('\n'),
  );
}

function assertOutsideRepository(targetPath) {
  const relative = path.relative(REPO_ROOT, path.resolve(targetPath));
  if (relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative))) {
    throw new Error(`Evidence output must stay outside the repository: ${targetPath}`);
  }
}

async function findFreePort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const { port } = server.address();
  await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  return port;
}

async function waitForServer(serverProcess, requestedPort, outputText) {
  let actualPort = requestedPort;
  const startedAt = Date.now();
  while (Date.now() - startedAt < 60000) {
    if (serverProcess.exitCode !== null) {
      throw new Error(`Vite exited before becoming ready (exit ${serverProcess.exitCode}).\n${outputText()}`);
    }
    const announcedPort = outputText().match(/https?:\/\/(?:127\.0\.0\.1|localhost):(\d+)\//)?.[1];
    if (announcedPort) actualPort = Number(announcedPort);
    try {
      const response = await fetch(`http://127.0.0.1:${actualPort}/`);
      if (response.ok) return `http://127.0.0.1:${actualPort}`;
    } catch {
      // The dev server is still starting.
    }
    await delay(250);
  }
  throw new Error(`Vite did not become ready within 60 seconds.\n${outputText()}`);
}

function createCdpConnection(webSocketUrl, onEvent) {
  const socket = new WebSocket(webSocketUrl);
  const pending = new Map();
  let nextId = 0;

  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(`${message.error.message} (${message.error.code})`));
      else resolve(message.result ?? {});
      return;
    }
    if (message.method) onEvent(message.method, message.params ?? {});
  });

  const ready = new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });

  return {
    socket,
    ready,
    send(method, params = {}) {
      const id = ++nextId;
      const result = new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
      socket.send(JSON.stringify({ id, method, params }));
      return result;
    },
  };
}

async function waitUntil(cdp, expression, label, timeoutMs = 30000) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    const result = await cdp.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result.result?.value) return result.result.value;
    await delay(150);
  }
  throw new Error(`Timed out waiting for ${label}`);
}

async function evaluate(cdp, expression, options = {}) {
  const response = await cdp.send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
    ...options,
  });
  if (response.exceptionDetails) {
    throw new Error(response.exceptionDetails.exception?.description ?? response.exceptionDetails.text);
  }
  return response.result?.value;
}

async function clickMenuItem(cdp, category, itemLabel) {
  const alreadyOpen = await evaluate(cdp, `[...document.querySelectorAll('[role="menuitem"]')]
    .some((item) => item.innerText.trim() === ${JSON.stringify(itemLabel)})`);
  if (!alreadyOpen) {
    const opened = await evaluate(
      cdp,
      `(() => {
        const trigger = [...document.querySelectorAll('button[aria-haspopup="menu"]')]
          .find((button) => button.innerText.trim() === ${JSON.stringify(category)});
        if (!trigger) return false;
        trigger.click();
        return true;
      })()`,
    );
    if (!opened) {
      const available = await evaluate(cdp, '({ url: location.href, title: document.title, text: document.body.innerText.slice(0, 300), buttons: [...document.querySelectorAll("button")].slice(0, 12).map((button) => button.innerText.trim()) })');
      throw new Error(`Navigation menu not found: ${category}; page: ${JSON.stringify(available)}`);
    }
  }
  await waitUntil(
    cdp,
    `Boolean([...document.querySelectorAll('[role="menuitem"]')]
      .find((item) => item.innerText.trim() === ${JSON.stringify(itemLabel)}))`,
    `${category} menu item ${itemLabel}`,
  );
  const selected = await evaluate(
    cdp,
    `(() => {
      const item = [...document.querySelectorAll('[role="menuitem"]')]
        .find((candidate) => candidate.innerText.trim() === ${JSON.stringify(itemLabel)});
      if (!item) return false;
      item.click();
      return true;
    })()`,
  );
  if (!selected) throw new Error(`Navigation item not found: ${itemLabel}`);
}

async function waitForSurface(cdp, screen) {
  const selector = screen.group === 'craft'
    ? 'Boolean(document.getElementById("border-image-slice") && document.getElementById("pretext-layout"))'
    : 'Boolean(document.getElementById("chapter-1") && document.querySelector("main img, main canvas"))';
  await waitUntil(cdp, `Boolean(document.querySelector("main") && ${selector})`, `${screen.id} surface`);
  await evaluate(cdp, `Promise.all([...document.images].map((image) => image.decode().catch(() => undefined)))`);
  await delay(300);
}

async function collectSnapshot(cdp, screenId, filePath) {
  await evaluate(cdp, 'window.scrollTo(0, 0)');
  await delay(100);
  const screenshot = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: false,
    fromSurface: true,
  });
  await writeFile(filePath, Buffer.from(screenshot.data, 'base64'));
  const summary = await evaluate(cdp, `(() => {
    const style = (selector) => {
      const element = document.querySelector(selector);
      if (!element) return null;
      const computed = getComputedStyle(element);
      const box = element.getBoundingClientRect();
      return {
        display: computed.display,
        position: computed.position,
        width: Math.round(box.width),
        height: Math.round(box.height),
        color: computed.color,
        backgroundColor: computed.backgroundColor,
        fontSize: computed.fontSize,
        fontFamily: computed.fontFamily,
        fontWeight: computed.fontWeight,
        lineHeight: computed.lineHeight,
      };
    };
    return {
      title: document.title,
      heading: document.querySelector('main h1')?.innerText.trim() ?? null,
      main: style('main'),
      headingStyle: style('main h1'),
      firstSection: style('main section'),
      sidebar: style('main aside'),
      chapterCount: document.querySelectorAll('main aside button').length,
      canvasCount: document.querySelectorAll('main canvas').length,
      controls: [...document.querySelectorAll('main input, main select, main textarea')]
        .map((control) => ({ tag: control.tagName, type: control.type ?? null, value: control.value ?? null })),
      imageStates: [...document.querySelectorAll('main img')].map((image) => ({
        src: new URL(image.currentSrc).pathname + new URL(image.currentSrc).search,
        loaded: image.complete && image.naturalWidth > 0,
        width: image.naturalWidth,
        height: image.naturalHeight,
      })),
      researchSections: ['border-image-slice', 'pretext-layout']
        .filter((id) => document.getElementById(id)),
    };
  })()`);
  if (summary.imageStates.some((image) => !image.loaded)) {
    throw new Error(`${screenId} has an image that did not load: ${JSON.stringify(summary.imageStates)}`);
  }
  return summary;
}

async function openLegacyScreen(cdp, screen) {
  if (screen.id === 'craft') {
    await clickMenuItem(cdp, 'Labs', screen.menu);
  } else {
    await clickMenuItem(cdp, 'Art', screen.menu);
  }
  await waitForSurface(cdp, screen);
}

function makeVerificationHarness() {
  const htmlPath = path.join(SCRIPT_DIR, '.research-verification.html');
  const modulePath = path.join(SCRIPT_DIR, '.research-verification.tsx');
  const html = '<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><link rel="icon" href="/favicons/favicon.ico"><title>Research Verification</title></head><body style="margin:0"><div id="root"></div><script type="module" src="/src/app/pages/art/research-gallery/.research-verification.tsx"></script></body></html>';
  const source = `import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '/src/app/providers/ThemeProvider.tsx';
import { LayoutPreviewControlsProvider } from '/src/app/context/LayoutPreviewControlsContext.tsx';
import { ResearchGallery } from './ResearchGallery.tsx';
import { ResearchEntrySurface } from './ResearchEntrySurface.tsx';
import { researchEntries } from './research-entries.ts';
import { researchRouteRegistrationRequests } from './research-route-registration-request.ts';

const query = new URLSearchParams(window.location.search);
const screenId = query.get('screen') ?? 'gallery';
const requestedEntryId = screenId.startsWith('entry-') ? screenId.slice('entry-'.length) : null;
const requestedCategory = screenId.startsWith('category-') ? screenId.slice('category-'.length) : null;
const app = document.getElementById('root');
if (!app) throw new Error('Verification root is missing');
const preview = React.createElement(
  'main',
  { 'data-verification-main': true, style: { minHeight: '100vh', backgroundColor: 'var(--ds-color-bg-base)' } },
  requestedEntryId
    ? React.createElement(ResearchEntrySurface, { entryId: requestedEntryId })
    : React.createElement(ResearchGallery, requestedCategory ? { category: requestedCategory } : undefined),
);
createRoot(app).render(
  React.createElement(StrictMode, null,
    React.createElement(ThemeProvider, null,
      React.createElement(LayoutPreviewControlsProvider, null, preview),
    ),
  ),
);
window.__researchVerification = {
  entries: researchEntries.map(({ id, category, title, path }) => ({ id, category, title, path })),
  routes: researchRouteRegistrationRequests.map(({ routeId, path, target }) => ({ routeId, path, target })),
};
document.documentElement.dataset.researchHarnessReady = 'true';
`;
  return {
    htmlPath,
    modulePath,
    async create() {
      await writeFile(htmlPath, html, 'utf8');
      await writeFile(modulePath, source, 'utf8');
    },
    async remove() {
      await Promise.all([rm(htmlPath, { force: true }), rm(modulePath, { force: true })]);
    },
  };
}

async function captureVerificationSurface(cdp, baseUrl, activeScreen, screenshotPath) {
  await cdp.send('Page.navigate', { url: `${baseUrl}/src/app/pages/art/research-gallery/.research-verification.html?screen=${encodeURIComponent(activeScreen)}` });
  await waitUntil(cdp, 'document.documentElement.dataset.researchHarnessReady === "true"', `${activeScreen} verification harness`);
  if (activeScreen === 'gallery') {
    await waitUntil(cdp, 'document.querySelectorAll("[data-research-entry]").length === 7', 'seven Research Gallery entries');
    await evaluate(cdp, 'Promise.all([...document.images].map((image) => image.decode().catch(() => undefined)))');
  } else if (activeScreen.startsWith('category-')) {
    const category = activeScreen.slice('category-'.length);
    const expectedCount = category === 'craft' ? 2 : 5;
    await waitUntil(cdp, `document.querySelector("[data-research-gallery]")?.getAttribute("data-research-gallery") === ${JSON.stringify(category)} && document.querySelectorAll("[data-research-entry]").length === ${expectedCount}`, `${category} Research level-one gallery`);
    await evaluate(cdp, 'Promise.all([...document.images].map((image) => image.decode().catch(() => undefined)))');
  } else {
    await waitUntil(cdp, 'Boolean(document.querySelector("[data-research-entry-surface]"))', `${activeScreen} detail surface`);
    await evaluate(cdp, 'Promise.all([...document.images].map((image) => image.decode().catch(() => undefined)))');
  }
  await delay(350);
  const metadata = await evaluate(cdp, 'window.__researchVerification');
  const snapshot = await collectSnapshot(cdp, activeScreen, screenshotPath);
  const linkPaths = await evaluate(cdp, '[...document.querySelectorAll("[data-research-entry]")].map((link) => decodeURI(new URL(link.href).hash.slice(1)))');
  return { snapshot, metadata, linkPaths };
}

async function createChromeConnection(profileDir, baseUrl, state) {
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    '--disable-gpu',
    '--disable-extensions',
    '--disable-background-networking',
    '--no-first-run',
    '--no-default-browser-check',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=1440,1100',
    '--remote-debugging-port=0',
    '--remote-allow-origins=*',
    `--user-data-dir=${profileDir}`,
    baseUrl,
  ], { stdio: 'ignore', windowsHide: true });
  const portFile = path.join(profileDir, 'DevToolsActivePort');
  const startedAt = Date.now();
  let devtoolsPort;
  while (Date.now() - startedAt < 30000) {
    if (chrome.exitCode !== null) throw new Error(`Chrome exited before opening DevTools (${chrome.exitCode})`);
    try {
      const contents = await readFile(portFile, 'utf8');
      devtoolsPort = Number(contents.split(/\r?\n/)[0]);
      break;
    } catch {
      await delay(100);
    }
  }
  if (!devtoolsPort) throw new Error('Chrome DevTools did not become ready');
  const targets = await fetch(`http://127.0.0.1:${devtoolsPort}/json/list`).then((response) => response.json());
  const target = targets.find((candidate) => candidate.type === 'page');
  if (!target?.webSocketDebuggerUrl) throw new Error('Chrome page target was not found');
  const browserVersion = await fetch(`http://127.0.0.1:${devtoolsPort}/json/version`).then((response) => response.json());
  const browserCdp = createCdpConnection(browserVersion.webSocketDebuggerUrl, () => {});
  await browserCdp.ready;
  const cdp = createCdpConnection(target.webSocketDebuggerUrl, (method, params) => {
    if (method === 'Runtime.consoleAPICalled' && params.type === 'error') {
      state.consoleErrors.push({ screen: state.activeScreen, type: 'console', text: params.args?.map((arg) => arg.value ?? arg.description ?? '').join(' ') });
    }
    if (method === 'Runtime.exceptionThrown') {
      state.consoleErrors.push({ screen: state.activeScreen, type: 'exception', text: params.exceptionDetails?.exception?.description ?? params.exceptionDetails?.text });
    }
    if (method === 'Log.entryAdded' && params.entry.level === 'error') {
      state.consoleErrors.push({ screen: state.activeScreen, type: 'log', text: params.entry.text });
    }
    if (method === 'Network.responseReceived' && params.response.url.includes('/art/')) {
      state.assetResponses.push({ screen: state.activeScreen, url: new URL(params.response.url).pathname + new URL(params.response.url).search, status: params.response.status });
    }
    if (method === 'Network.responseReceived' && params.response.status >= 400) {
      state.httpErrors.push({ screen: state.activeScreen, url: params.response.url, status: params.response.status });
    }
    if (method === 'Network.requestWillBeSent') {
      state.requestUrls.set(params.requestId, params.request.url);
    }
    if (method === 'Network.loadingFailed' && params.requestId) {
      if (params.errorText !== 'net::ERR_ABORTED') {
        state.failedRequests.push({ screen: state.activeScreen, url: state.requestUrls.get(params.requestId), error: params.errorText });
      }
    }
  });
  await cdp.ready;
  await Promise.all([
    cdp.send('Page.enable'),
    cdp.send('Runtime.enable'),
    cdp.send('Network.enable'),
    cdp.send('Network.setCacheDisabled', { cacheDisabled: true }),
    cdp.send('Log.enable'),
    cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false }),
  ]);
  await cdp.send('Page.navigate', { url: baseUrl });
  await waitUntil(cdp, 'document.readyState === "complete"', 'Workbench initial document');
  try {
    await waitUntil(cdp, 'document.querySelectorAll("button[aria-haspopup=menu]").length > 0', 'Workbench React navigation');
  } catch (error) {
    const pageState = await evaluate(cdp, '({ url: location.href, body: document.body.innerHTML.slice(0, 1800), overlay: document.querySelector("vite-error-overlay")?.shadowRoot?.textContent?.slice(0, 1800), scripts: [...document.scripts].map((script) => script.src) })');
    throw new Error(`${error.message}; page state: ${JSON.stringify(pageState)}; console: ${JSON.stringify(state.consoleErrors)}`);
  }
  return { chrome, cdp, browserCdp };
}

function compareSnapshots(baseline, current) {
  const differences = [];
  for (const screen of LEGACY_SCREENS) {
    const before = baseline.legacyScreens?.[screen.id];
    const after = current.legacyScreens?.[screen.id];
    if (!before || !after) {
      differences.push({ screen: screen.id, issue: 'baseline or current summary is missing' });
    } else if (JSON.stringify(before) !== JSON.stringify(after)) {
      differences.push({ screen: screen.id, before, after });
    }
  }
  return differences;
}

async function run() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printUsage();
    return;
  }
  if (!['baseline', 'verify'].includes(options.stage)) throw new Error('Pass --stage baseline or --stage verify.');
  if (options.stage === 'verify' && !options.compareDir) throw new Error('Pass --compare-dir with --stage verify.');
  if (options.outputDir) assertOutsideRepository(options.outputDir);
  if (options.compareDir) assertOutsideRepository(options.compareDir);
  if (options.stage === 'verify' && !options.outputDir) throw new Error('Pass --output-dir with --stage verify to keep evidence from each run separate.');

  const evidenceDir = options.outputDir
    ? path.resolve(options.outputDir)
    : await mkdtemp(path.join(os.tmpdir(), 'yamang-research-baseline-'));
  await mkdir(evidenceDir, { recursive: true });
  const baseline = options.stage === 'verify'
    ? JSON.parse(await readFile(path.join(path.resolve(options.compareDir), 'summary.json'), 'utf8'))
    : null;
  const profileDir = await mkdtemp(path.join(os.tmpdir(), 'yamang-research-chrome-'));
  const requestedPort = await findFreePort();
  const requireFromApp = createRequire(path.join(APP_ROOT, 'package.json'));
  const viteCli = path.resolve(path.dirname(requireFromApp.resolve('vite')), '../../bin/vite.js');
  const server = spawn(process.execPath, [viteCli, '--host', '127.0.0.1', '--port', String(requestedPort)], {
    cwd: APP_ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });
  let serverOutput = '';
  const appendServerOutput = (chunk) => { serverOutput = `${serverOutput}${chunk}`.slice(-12000); };
  server.stdout.on('data', appendServerOutput);
  server.stderr.on('data', appendServerOutput);
  const serverOutputText = () => serverOutput;
  let chrome;
  let cdp;
  let browserCdp;
  let harness;
  const state = { activeScreen: 'startup', consoleErrors: [], failedRequests: [], assetResponses: [], httpErrors: [], requestUrls: new Map() };

  try {
    const baseUrl = await waitForServer(server, requestedPort, serverOutputText);
    ({ chrome, cdp, browserCdp } = await createChromeConnection(profileDir, baseUrl, state));
    const legacyScreens = {};

    for (const screen of LEGACY_SCREENS) {
      state.activeScreen = screen.id;
      await openLegacyScreen(cdp, screen);
      legacyScreens[screen.id] = await collectSnapshot(cdp, screen.id, path.join(evidenceDir, `${options.stage}-${screen.id}.png`));
      if (screen.group === 'art') {
        const interactions = await evaluate(cdp, `(() => {
          const chapterButtons = [...document.querySelectorAll('main aside button')];
          if (chapterButtons.length < 3) return { ok: false, reason: 'Art chapter navigation is incomplete' };
          chapterButtons[1].click();
          return { ok: Boolean(document.getElementById('chapter-2')), chapterCount: chapterButtons.length };
        })()`);
        if (!interactions.ok) throw new Error(`${screen.id} chapter navigation did not respond`);
        await evaluate(cdp, 'window.scrollTo(0, 0)');
      } else {
        const craftSections = await evaluate(cdp, 'Boolean(document.getElementById("border-image-slice") && document.getElementById("pretext-layout"))');
        if (!craftSections) throw new Error('CraftLab no longer exposes both technique sections');
      }
    }

    const current = { stage: options.stage, legacyScreens };
    if (options.stage === 'verify') {
      harness = makeVerificationHarness();
      await harness.create();
      state.activeScreen = 'gallery';
      const galleryResult = await captureVerificationSurface(cdp, baseUrl, 'gallery', path.join(evidenceDir, 'verify-research-gallery.png'));
      current.gallery = galleryResult.snapshot;
      current.entries = galleryResult.metadata.entries;
      current.routes = galleryResult.metadata.routes;
      current.galleryLinkPaths = galleryResult.linkPaths;

      current.categoryScreens = {};
      for (const category of ['craft', 'art']) {
        state.activeScreen = `category-${category}`;
        const result = await captureVerificationSurface(cdp, baseUrl, `category-${category}`, path.join(evidenceDir, `verify-category-${category}.png`));
        current.categoryScreens[category] = result.snapshot;
        current.categoryLinkPaths ??= {};
        current.categoryLinkPaths[category] = result.linkPaths;
        const expectedCount = category === 'craft' ? 2 : 5;
        if (result.linkPaths.length !== expectedCount) throw new Error(`${category} Research surface should contain ${expectedCount} entries; found ${result.linkPaths.length}`);
      }

      const entryIds = galleryResult.metadata.entries.map((entry) => entry.id);
      for (const entryId of entryIds) {
        state.activeScreen = `entry-${entryId}`;
        const result = await captureVerificationSurface(cdp, baseUrl, `entry-${entryId}`, path.join(evidenceDir, `verify-entry-${entryId}.png`));
        current.entryScreens ??= {};
        current.entryScreens[entryId] = result.snapshot;
      }

      const galleryImageCount = galleryResult.snapshot.imageStates.length;
      if (galleryImageCount !== 5) throw new Error(`Gallery should load all five artwork thumbnails; found ${galleryImageCount}`);
      if (galleryResult.linkPaths.length !== 7) throw new Error(`Gallery should contain seven entry links; found ${galleryResult.linkPaths.length}`);
      if (entryIds.length !== 7) throw new Error(`Research entry definition should contain seven items; found ${entryIds.length}`);
      const missingGalleryAssets = GALLERY_THUMBNAIL_ASSETS.filter((assetPath) => !state.assetResponses.some((response) => response.screen === 'gallery' && response.url.toLowerCase() === assetPath.toLowerCase() && response.status === 200));
      if (missingGalleryAssets.length) throw new Error(`Gallery artwork thumbnails without HTTP 200: ${missingGalleryAssets.join(', ')}`);
      const missingSurfaceAssets = ART_ASSETS.filter((assetPath) => !state.assetResponses.some((response) => response.screen === ART_ASSET_SURFACES[assetPath] && response.url.toLowerCase() === assetPath.toLowerCase() && response.status === 200));
      if (missingSurfaceAssets.length) throw new Error(`Art assets without HTTP 200 on their artwork surface: ${missingSurfaceAssets.join(', ')}`);
      const non200Assets = state.assetResponses.filter((response) => ART_ASSETS.some((assetPath) => response.url.toLowerCase() === assetPath.toLowerCase()) && response.status !== 200);
      if (non200Assets.length) throw new Error(`Art assets returned a non-200 status: ${JSON.stringify(non200Assets)}`);
      current.assetResponses = state.assetResponses;
      current.assetPaths = ART_ASSETS;
      current.consoleErrors = state.consoleErrors;
      current.failedRequests = state.failedRequests;
      current.httpErrors = state.httpErrors;
      current.legacyStyleDifferences = compareSnapshots(baseline, current);
      if (current.legacyStyleDifferences.length) throw new Error(`Legacy surface computed styles changed: ${JSON.stringify(current.legacyStyleDifferences)}`);
      if (state.consoleErrors.length) throw new Error(`Browser console errors were recorded: ${JSON.stringify(state.consoleErrors)}; HTTP errors: ${JSON.stringify(state.httpErrors)}`);
      if (state.httpErrors.length) throw new Error(`Browser HTTP errors were recorded: ${JSON.stringify(state.httpErrors)}`);
      if (state.failedRequests.some((request) => request.url?.includes('/art/'))) {
        throw new Error(`Art asset requests failed: ${JSON.stringify(state.failedRequests.filter((request) => request.url?.includes('/art/')))}`);
      }
    }

    current.assetResponses ??= state.assetResponses;
    current.consoleErrors ??= state.consoleErrors;
    current.failedRequests ??= state.failedRequests;
    current.httpErrors ??= state.httpErrors;
    current.summaryFile = path.join(evidenceDir, 'summary.json');
    await writeFile(current.summaryFile, `${JSON.stringify(current, null, 2)}\n`, 'utf8');
    const verifiedArtAssetCount = new Set(state.assetResponses
      .filter((response) => response.status === 200 && ART_ASSETS.some((assetPath) => assetPath.toLowerCase() === response.url.toLowerCase()))
      .map((response) => response.url.toLowerCase())).size;
    const verifiedGalleryThumbnailCount = new Set(state.assetResponses
      .filter((response) => response.screen === 'gallery' && response.status === 200 && GALLERY_THUMBNAIL_ASSETS.some((assetPath) => assetPath.toLowerCase() === response.url.toLowerCase()))
      .map((response) => response.url.toLowerCase())).size;
    process.stdout.write(`${JSON.stringify({
      stage: options.stage,
      evidenceDir,
      summaryFile: current.summaryFile,
      legacyScreens: Object.keys(legacyScreens),
      entryCount: current.entries?.length ?? 0,
      artAssetCount: options.stage === 'verify' ? ART_ASSETS.length : 0,
      artAssetStatusCount: options.stage === 'verify' ? verifiedArtAssetCount : 0,
      galleryThumbnailStatusCount: options.stage === 'verify' ? verifiedGalleryThumbnailCount : 0,
      categoryEntryCounts: options.stage === 'verify'
        ? Object.fromEntries(Object.entries(current.categoryLinkPaths ?? {}).map(([category, paths]) => [category, paths.length]))
        : {},
      consoleErrorCount: state.consoleErrors.length,
      httpErrorCount: state.httpErrors.length,
      failedRequestCount: state.failedRequests.length,
      legacyStyleDifferences: current.legacyStyleDifferences?.length ?? null,
    }, null, 2)}\n`);
  } catch (error) {
    throw new Error(`${error.stack ?? error}\nVite output:\n${serverOutput}`);
  } finally {
    if (harness) await harness.remove();
    if (chrome?.pid && process.platform === 'win32' && chrome.exitCode === null) {
      spawnSync('taskkill', ['/PID', String(chrome.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
      await Promise.race([new Promise((resolve) => chrome.once('exit', resolve)), delay(5000)]);
    } else if (browserCdp?.socket.readyState === WebSocket.OPEN) {
      try { await browserCdp.send('Browser.close'); } catch { /* Chrome may already be closing. */ }
      if (chrome && chrome.exitCode === null) {
        await Promise.race([new Promise((resolve) => chrome.once('exit', resolve)), delay(5000)]);
        if (chrome.exitCode === null) chrome.kill();
      }
    }
    if (server.exitCode === null) server.kill();
    await delay(300);
    await rm(profileDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 250 });
  }
}

run().catch((error) => {
  process.stderr.write(`${error.stack ?? error}\n`);
  process.exitCode = 1;
});
