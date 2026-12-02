import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIRECTORY = dirname(fileURLToPath(import.meta.url));
const WORKBENCH_ROOT = resolve(SCRIPT_DIRECTORY, '../../../..');
const TEMPORARY_ROOT = resolve(tmpdir());
const SERVER_TIMEOUT_MS = 30000;
const BROWSER_TIMEOUT_MS = 60000;
const FRAME_TIMEOUT_MS = 10000;

function delay(durationMs) {
  return new Promise((resolveDelay) => setTimeout(resolveDelay, durationMs));
}

function findBrowserExecutable() {
  const candidates = [
    process.env.P20_CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  ].filter(Boolean);
  const browserPath = candidates.find((candidate) => existsSync(candidate));
  if (!browserPath) throw new Error('Chrome or Edge was not found. Set P20_CHROME_PATH to its executable.');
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
  let output = '';
  server.stdout.on('data', (chunk) => { output += chunk.toString(); });
  server.stderr.on('data', (chunk) => { output += chunk.toString(); });
  return { server, getOutput: () => output };
}

async function waitForDevServer(server, requestedPort, getOutput) {
  const deadline = Date.now() + SERVER_TIMEOUT_MS;
  let currentPort = requestedPort;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error(`Vite exited before becoming ready.\n${getOutput()}`);
    const reportedPort = getOutput().match(/http:\/\/127\.0\.0\.1:(\d+)/)?.[1];
    if (reportedPort) currentPort = Number(reportedPort);
    try {
      const response = await fetch(`http://127.0.0.1:${currentPort}/src/app/features/playground/standalone.html`);
      if (response.ok) return currentPort;
    } catch {
      await delay(200);
    }
  }
  throw new Error(`Vite did not become ready within ${SERVER_TIMEOUT_MS} ms.\n${getOutput()}`);
}

function startBrowser(browserPath, profilePath, url) {
  const browser = spawn(browserPath, [
    '--headless=new',
    '--disable-gpu',
    '--disable-extensions',
    '--no-first-run',
    '--no-default-browser-check',
    '--remote-debugging-port=0',
    '--remote-allow-origins=*',
    `--user-data-dir=${profilePath}`,
    '--window-size=1440,1000',
    url,
  ], {
    windowsHide: true,
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  let stderr = '';
  browser.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
  return { browser, getStderr: () => stderr };
}

async function waitForDebugPort(profilePath, browser, getStderr) {
  const endpointFile = join(profilePath, 'DevToolsActivePort');
  const deadline = Date.now() + SERVER_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (browser.exitCode !== null) throw new Error(`Chrome exited before DevTools was ready.\n${getStderr()}`);
    if (existsSync(endpointFile)) {
      try {
        const [portLine] = readFileSync(endpointFile, 'utf8').split(/\r?\n/);
        const port = Number(portLine);
        if (Number.isFinite(port) && port > 0) return port;
      } catch (error) {
        if (error?.code !== 'EBUSY') throw error;
      }
    }
    await delay(100);
  }
  throw new Error(`Chrome DevTools did not become ready.\n${getStderr()}`);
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
    if (child.exitCode === null) {
      await Promise.race([
        new Promise((resolveExit) => child.once('close', resolveExit)),
        delay(3000),
      ]);
    }
    return;
  }
  child.kill('SIGTERM');
  await Promise.race([
    new Promise((resolveExit) => child.once('close', resolveExit)),
    delay(3000),
  ]);
  if (child.exitCode === null) child.kill('SIGKILL');
}

class DevToolsConnection {
  #socket;
  #nextCommandId = 1;
  #pendingCommands = new Map();
  #listeners = new Set();

  constructor(socket) {
    this.#socket = socket;
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(String(event.data));
      if (message.id) {
        const pending = this.#pendingCommands.get(message.id);
        if (!pending) return;
        this.#pendingCommands.delete(message.id);
        if (message.error) pending.reject(new Error(message.error.message));
        else pending.resolve(message.result ?? {});
        return;
      }
      this.#listeners.forEach((listener) => listener(message));
    });
  }

  addListener(listener) {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  send(method, params = {}, sessionId) {
    const id = this.#nextCommandId;
    this.#nextCommandId += 1;
    const command = { id, method, params, ...(sessionId ? { sessionId } : {}) };
    return new Promise((resolveCommand, rejectCommand) => {
      const timeout = setTimeout(() => {
        this.#pendingCommands.delete(id);
        rejectCommand(new Error(`DevTools command timed out: ${method}`));
      }, BROWSER_TIMEOUT_MS);
      this.#pendingCommands.set(id, {
        resolve: (result) => { clearTimeout(timeout); resolveCommand(result); },
        reject: (error) => { clearTimeout(timeout); rejectCommand(error); },
      });
      this.#socket.send(JSON.stringify(command));
    });
  }

  close() {
    this.#socket.close();
  }
}

async function connectDevTools(port) {
  const version = await fetch(`http://127.0.0.1:${port}/json/version`).then((response) => response.json());
  const socket = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolveOpen, rejectOpen) => {
    socket.addEventListener('open', resolveOpen, { once: true });
    socket.addEventListener('error', rejectOpen, { once: true });
  });
  return new DevToolsConnection(socket);
}

async function evaluate(connection, expression, sessionId, contextId) {
  const params = { expression, awaitPromise: true, returnByValue: true, ...(contextId ? { contextId } : {}) };
  const result = await connection.send('Runtime.evaluate', params, sessionId);
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text ?? 'Page evaluation failed.');
  }
  return result.result?.value;
}

async function waitForPage(connection, sessionId, expression, description) {
  const deadline = Date.now() + SERVER_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const result = await evaluate(connection, expression, sessionId);
    if (result) return result;
    await delay(150);
  }
  throw new Error(`Timed out waiting for ${description}.`);
}

async function waitForPreviewTargets(connection, expectedCount) {
  const deadline = Date.now() + FRAME_TIMEOUT_MS;
  let latestTargets = [];
  while (Date.now() < deadline) {
    const targetResult = await connection.send('Target.getTargets');
    latestTargets = targetResult.targetInfos ?? [];
    const iframeTargets = latestTargets.filter(({ type, url }) => type === 'iframe' && url === 'about:srcdoc');
    if (iframeTargets.length >= expectedCount) return iframeTargets;
    await delay(150);
  }
  throw new Error(`Timed out waiting for ${expectedCount} preview iframe target(s): ${JSON.stringify(latestTargets)}`);
}

async function click(connection, sessionId, selector) {
  return evaluate(connection, `(()=>{const element=document.querySelector(${JSON.stringify(selector)});if(!element)throw new Error('Missing element: '+${JSON.stringify(selector)});element.click();return true})()`, sessionId);
}

async function main() {
  const browserPath = findBrowserExecutable();
  const requestedPort = await reservePort();
  const { server, getOutput } = startDevServer(requestedPort);
  const profilePath = mkdtempSync(join(TEMPORARY_ROOT, 'yamang-p20-chrome-'));
  let browser;
  let connection;

  try {
    const port = await waitForDevServer(server, requestedPort, getOutput);
    const pageUrl = `http://127.0.0.1:${port}/src/app/features/playground/standalone.html`;
    const browserRun = startBrowser(browserPath, profilePath, pageUrl);
    browser = browserRun.browser;
    const debugPort = await waitForDebugPort(profilePath, browser, browserRun.getStderr);
    connection = await connectDevTools(debugPort);
    const { targetId } = await connection.send('Target.createTarget', { url: pageUrl });
    const { sessionId } = await connection.send('Target.attachToTarget', { targetId, flatten: true });
    await connection.send('Page.enable', {}, sessionId);
    await connection.send('Runtime.enable', {}, sessionId);
    await connection.send('Target.setDiscoverTargets', { discover: true });
    await waitForPage(connection, sessionId, "Boolean(document.querySelector('[data-testid=playground]'))", 'Playground React page');

    const initialState = await evaluate(connection,
      "({blockCount:Number(document.querySelector('[data-testid=playground]').dataset.blockCount),selected:document.querySelector('[data-treeitem-id=pattern-card]').getAttribute('aria-selected')})",
      sessionId,
    );
    assert.equal(initialState.blockCount, 3, 'P17 composition fixture starts with three blocks');
    assert.equal(initialState.selected, 'true', 'fixture selected block is visible in the Tree');

    await click(connection, sessionId, '[data-testid=add-content]');
    await waitForPage(connection, sessionId, "Number(document.querySelector('[data-testid=playground]')?.dataset.blockCount)===4", 'added Content block');
    await evaluate(connection,
      "(()=>{const item=document.querySelector('[data-treeitem-id=content-title]');item.click();const canvas=document.querySelector('[data-block-id=pattern-card]');canvas.dispatchEvent(new MouseEvent('click',{bubbles:true}));return true})()",
      sessionId,
    );
    await waitForPage(connection, sessionId, "document.querySelector('[data-treeitem-id=pattern-card]')?.getAttribute('aria-selected')==='true'", 'Canvas selection synchronization');
    await evaluate(connection,
      "(()=>{const card=document.querySelector('[data-treeitem-id=pattern-card]');card.click();const content=document.querySelector('[data-treeitem-id=content-title]');content.dispatchEvent(new MouseEvent('click',{bubbles:true,shiftKey:true}));return true})()",
      sessionId,
    );
    await waitForPage(connection, sessionId, "document.querySelectorAll('[role=treeitem][aria-selected=true]').length===2", 'Shift range selection');
    const selectionEvidence = await evaluate(connection,
      "({canvasTreeSync:document.querySelector('[data-treeitem-id=pattern-card]')?.getAttribute('aria-selected')==='true',multiSelected:document.querySelectorAll('[role=treeitem][aria-selected=true]').length})",
      sessionId,
    );
    assert.equal(selectionEvidence.canvasTreeSync, true, 'Canvas selection updates the Tree selection');
    assert.equal(selectionEvidence.multiSelected, 2, 'Shift selection selects the inclusive block range');

    await evaluate(connection,
      "document.querySelector('[data-treeitem-id=pattern-card]').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:120,clientY:160}))",
      sessionId,
    );
    await waitForPage(connection, sessionId, "Boolean(document.querySelector('[role=menu]'))", 'React Aria context menu');
    const contextMenuEvidence = await evaluate(connection,
      "({hasDuplicate:Boolean(document.querySelector('[role=menuitem][data-playground-action=duplicate]')),hasDisabledRootDelete:Boolean(document.querySelector('[role=menuitem][data-playground-action=delete][aria-disabled=true]'))})",
      sessionId,
    );
    assert.equal(contextMenuEvidence.hasDuplicate, true, 'Context Menu exposes Duplicate for selected blocks');
    await click(connection, sessionId, '[role=menuitem][data-playground-action=duplicate]');
    await waitForPage(connection, sessionId, "Number(document.querySelector('[data-testid=playground]')?.dataset.blockCount)===7", 'duplicated UI Pattern and its Content children');

    await click(connection, sessionId, '[data-treeitem-id="root"]');
    await click(connection, sessionId, '[data-testid=add-content]');
    const keyboardTargetId = await evaluate(connection,
      "[...document.querySelectorAll('[role=treeitem][data-parent-block-id=root]')].find(item=>item.querySelector('[data-testid=tree-block-label]')?.textContent==='Text')?.dataset.treeitemId",
      sessionId,
    );
    assert.ok(keyboardTargetId, 'new root Content block is present in Structure Tree');
    const keyboardOrderBefore = await evaluate(connection,
      "[...document.querySelectorAll('[role=treeitem][data-parent-block-id=root]')].map(item=>item.querySelector('[data-testid=tree-block-label]')?.textContent)",
      sessionId,
    );
    await evaluate(connection,
      `(()=>{const item=document.querySelector('[data-treeitem-id="${keyboardTargetId}"]');item.click();item.dispatchEvent(new KeyboardEvent('keydown',{key:'F10',shiftKey:true,bubbles:true,cancelable:true}));return true})()`,
      sessionId,
    );
    await waitForPage(connection, sessionId, "Boolean(document.querySelector('[role=menu]'))", 'keyboard context menu');
    const moveActionState = await evaluate(connection,
      "(()=>{const item=document.querySelector('[role=menuitem][data-playground-action=move-before]');return {disabled:item?.getAttribute('aria-disabled'),label:item?.textContent}})()",
      sessionId,
    );
    await click(connection, sessionId, '[role=menuitem][data-playground-action=move-before]');
    const keyboardMoveEvidence = await evaluate(connection,
      "[...document.querySelectorAll('[role=treeitem][data-parent-block-id=root]')].map(item=>item.querySelector('[data-testid=tree-block-label]')?.textContent)",
      sessionId,
    );
    assert.ok(keyboardMoveEvidence.indexOf('Text') < keyboardOrderBefore.indexOf('Text'), `Move up keyboard menu action changes sibling order: before=${JSON.stringify(keyboardOrderBefore)} after=${JSON.stringify(keyboardMoveEvidence)} action=${JSON.stringify(moveActionState)}`);

    const dragEvidence = await evaluate(connection,
      `(()=>{const source=document.querySelector('[data-treeitem-id="${keyboardTargetId}"]');const target=document.querySelector('[role="group"][data-block-id="pattern-card"]');if(!source||!target)return {available:false};const sourceId=source.dataset.treeitemId;const canvasSource=document.querySelector('[role="group"][data-block-id="'+sourceId+'"]');if(!canvasSource)return {available:false,sourceId,targetId:target.dataset.blockId};const transfer=new DataTransfer();const bounds=target.getBoundingClientRect();canvasSource.dispatchEvent(new DragEvent('dragstart',{bubbles:true,cancelable:true,dataTransfer:transfer}));const serialized=transfer.getData('application/x-yamang-blocks');target.dispatchEvent(new DragEvent('dragover',{bubbles:true,cancelable:true,dataTransfer:transfer,clientY:bounds.top+bounds.height/2}));target.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:transfer,clientY:bounds.top+bounds.height/2}));return {available:true,sourceId,targetId:target.dataset.blockId,serialized,parentBefore:source.dataset.parentBlockId}})()`,
      sessionId,
    );
    assert.equal(dragEvidence.available, true, 'DnD source and target are available');
    try {
      await waitForPage(connection, sessionId,
        `document.querySelector('[data-treeitem-id="${dragEvidence.sourceId}"]')?.dataset.parentBlockId==='pattern-card'`,
        'DnD move into a UI Pattern slot',
      );
    } catch (error) {
      const parentAfter = await evaluate(connection, `document.querySelector('[data-treeitem-id="${dragEvidence.sourceId}"]')?.dataset.parentBlockId`, sessionId);
      throw new Error(`DnD move failed: evidence=${JSON.stringify(dragEvidence)} parentAfter=${parentAfter}; ${error instanceof Error ? error.message : String(error)}`);
    }

    await click(connection, sessionId, '[data-testid=add-pattern]');
    await evaluate(connection,
      "(()=>{const recipe=document.querySelector('#playground-pattern-recipe');const setter=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set;setter.call(recipe,'button');recipe.dispatchEvent(new Event('change',{bubbles:true}));return true})()",
      sessionId,
    );
    await waitForPage(connection, sessionId, "document.querySelector('[data-testid=block-controls] select#playground-pattern-recipe')?.value==='button'", 'Button recipe selection');

    const stateBeforePreview = await evaluate(connection,
      "({blockCount:Number(document.querySelector('[data-testid=playground]').dataset.blockCount),compositionId:document.querySelector('[data-testid=playground]').dataset.compositionId})",
      sessionId,
    );
    await evaluate(connection,
      "(()=>{const input=document.querySelector('[data-testid=condition-B-viewport]');const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;setter.call(input,'1280');input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));const mode=document.querySelector('[data-testid=condition-B-mode]');const selectSetter=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set;selectSetter.call(mode,'dark');mode.dispatchEvent(new Event('change',{bubbles:true}));return true})()",
      sessionId,
    );
    await waitForPage(connection, sessionId, "document.querySelector('[data-testid=condition-B-viewport]')?.value==='1280'", 'independent Side B viewport condition');
    const conditionEvidence = await evaluate(connection,
      "({aWidth:Number(document.querySelector('[data-testid=condition-A-viewport]').value),bWidth:Number(document.querySelector('[data-testid=condition-B-viewport]').value),aMode:document.querySelector('[data-testid=condition-A-mode]').value,bMode:document.querySelector('[data-testid=condition-B-mode]').value})",
      sessionId,
    );
    assert.deepEqual(conditionEvidence, { aWidth: 768, bWidth: 1280, aMode: 'light', bMode: 'dark' }, 'A and B conditions update independently');

    await click(connection, sessionId, '[data-testid=mode-preview]');
    await waitForPage(connection, sessionId, "Boolean(document.querySelector('iframe[data-preview-frame=A]')&&document.querySelector('iframe[data-preview-frame=B]'))", 'A/B Preview frames');
    const previewFrames = await waitForPreviewTargets(connection, 2);
    const frameEvidence = [];
    for (const iframeTarget of previewFrames) {
      const childFrame = iframeTarget;
      const { sessionId: frameSessionId } = await connection.send('Target.attachToTarget', { targetId: childFrame.targetId, flatten: true });
      await connection.send('Runtime.enable', {}, frameSessionId);
      const actualFrame = await evaluate(connection,
        "({innerWidth,logicalWidth:Number(document.body.dataset.logicalViewport),media768:matchMedia('(min-width: 768px)').matches,media1024:matchMedia('(min-width: 1024px)').matches,side:document.body.dataset.previewSide,theme:document.body.dataset.themeDocumentId,mode:document.body.dataset.mode,density:document.body.dataset.density,button:Boolean(document.querySelector('[data-preview-action]'))})",
        frameSessionId,
      );
      const hostWidth = await evaluate(connection, `Number(document.querySelector('iframe[data-preview-frame=${actualFrame.side}]')?.dataset.logicalViewport)`, sessionId);
      frameEvidence.push({ targetId: childFrame.targetId, frameSessionId, ...actualFrame, hostWidth });
    }
    frameEvidence.sort((left, right) => left.side.localeCompare(right.side));
    assert.deepEqual(frameEvidence.map(({ side, innerWidth, logicalWidth, hostWidth }) => ({ side, innerWidth, logicalWidth, hostWidth })), [
      { side: 'A', innerWidth: 768, logicalWidth: 768, hostWidth: 768 },
      { side: 'B', innerWidth: 1280, logicalWidth: 1280, hostWidth: 1280 },
    ], 'Split layout preserves each iframe logical viewport');
    assert.deepEqual(frameEvidence.map(({ side, theme, mode, density }) => ({ side, theme, mode, density })), [
      { side: 'A', theme: 'theme-warm-studio', mode: 'light', density: 'comfortable' },
      { side: 'B', theme: 'theme-forest', mode: 'dark', density: 'compact' },
    ], 'Split frames render each side’s independent theme, mode, and density conditions');
    assert.equal(frameEvidence[0]?.button, true, 'Package Button recipe renders in Preview');
    const sideBFrameEvidence = frameEvidence.find(({ side }) => side === 'B');
    assert.ok(sideBFrameEvidence, 'Side B preview context is available.');
    const interactionBefore = await evaluate(connection, "document.querySelector('[data-preview-action]')?.getAttribute('aria-pressed')", sideBFrameEvidence.frameSessionId);
    await evaluate(connection, "document.querySelector('[data-preview-action]').click()", sideBFrameEvidence.frameSessionId);
    const interactionAfter = await evaluate(connection, "document.querySelector('[data-preview-action]')?.getAttribute('aria-pressed')", sideBFrameEvidence.frameSessionId);
    assert.equal(interactionBefore, 'false');
    assert.equal(interactionAfter, 'true', 'Preview button interaction is handled inside the iframe');

    await click(connection, sessionId, '[data-testid=comparison-switch]');
    await click(connection, sessionId, '[data-testid=preview-side-B]');
    const switchedConditionEvidence = await evaluate(connection,
      "({mode:document.querySelector('[data-testid=playground]').dataset.mode,aWidth:Number(document.querySelector('[data-testid=condition-A-viewport]').value),bWidth:Number(document.querySelector('[data-testid=condition-B-viewport]').value),sideBVisible:Boolean(document.querySelector('iframe[data-preview-frame=B]')),sideAVisible:Boolean(document.querySelector('iframe[data-preview-frame=A]'))})",
      sessionId,
    );
    assert.deepEqual(switchedConditionEvidence, { mode: 'preview', aWidth: 768, bWidth: 1280, sideBVisible: true, sideAVisible: false }, 'Switch retains both side conditions and presents the active side');

    await click(connection, sessionId, '[data-testid=mode-edit]');
    await waitForPage(connection, sessionId, "document.querySelector('[data-testid=playground]')?.dataset.mode==='edit'", 'return to Edit');
    const stateAfterEdit = await evaluate(connection,
      "({blockCount:Number(document.querySelector('[data-testid=playground]').dataset.blockCount),compositionId:document.querySelector('[data-testid=playground]').dataset.compositionId})",
      sessionId,
    );
    assert.deepEqual(stateAfterEdit, stateBeforePreview, 'Edit/Preview switching retains the composition');
    await click(connection, sessionId, '[data-testid=mode-preview]');
    await waitForPage(connection, sessionId, "Boolean(document.querySelector('iframe[data-preview-frame=B]'))", 're-enter Preview');
    const [sideBFrame] = await waitForPreviewTargets(connection, 1);
    assert.ok(sideBFrame, 'Preview side B frame exists after a fresh mode transition');
    const { sessionId: resetFrameSessionId } = await connection.send('Target.attachToTarget', { targetId: sideBFrame.targetId, flatten: true });
    await connection.send('Runtime.enable', {}, resetFrameSessionId);
    const resetEvidence = await evaluate(connection, "({side:document.body.dataset.previewSide,pressed:document.querySelector('[data-preview-action]')?.getAttribute('aria-pressed')})", resetFrameSessionId);
    const interactionReset = resetEvidence.pressed;
    assert.equal(resetEvidence.side, 'B', 'Only the active side B frame is present in Switch mode');
    assert.equal(interactionReset, 'false', 'Preview transient interaction state resets after returning from Edit');

    const report = {
      initialBlockCount: initialState.blockCount,
      addContentCount: 4,
      canvasTreeSync: selectionEvidence.canvasTreeSync,
      multiSelected: selectionEvidence.multiSelected,
      contextDuplicateBlockCount: 7,
      keyboardMoveOrder: keyboardMoveEvidence,
      dragMove: dragEvidence,
      independentConditions: conditionEvidence,
      splitFrames: frameEvidence.map(({ side, innerWidth, logicalWidth, media768 }) => ({ side, innerWidth, logicalWidth, media768 })),
      previewButtonInteraction: { before: interactionBefore, after: interactionAfter, reset: interactionReset },
      compositionRetained: stateAfterEdit,
      switch: switchedConditionEvidence,
    };
    const encodedReport = Buffer.from(JSON.stringify(report), 'utf8').toString('base64');
    await evaluate(connection,
      `(()=>{const output=document.querySelector('#playground-verification-result');output.dataset.status='passed';output.dataset.report='${encodedReport}';output.hidden=false;return true})()`,
      sessionId,
    );
    console.log(`Browser: ${browserPath}`);
    console.log(`URL: ${pageUrl}`);
    console.log(`Dev server port: ${port}`);
    console.log(`Composition retained: ${stateBeforePreview.compositionId}, ${stateAfterEdit.blockCount} blocks`);
    console.log(`Selection: Canvas/Tree synced=${selectionEvidence.canvasTreeSync}, multi=${selectionEvidence.multiSelected}`);
    console.log(`Context Menu: Duplicate produced ${contextMenuEvidence.hasDuplicate ? 'available action' : 'missing action'}; block count 4 → 7`);
    console.log(`Keyboard movement: root children ${keyboardOrderBefore.join(', ')} → ${keyboardMoveEvidence.join(', ')}`);
    console.log(`DnD movement: ${dragEvidence.sourceId} → ${dragEvidence.targetId} Content slot`);
    for (const evidence of frameEvidence) {
      console.log(`Side ${evidence.side}: logical=${evidence.logicalWidth}px innerWidth=${evidence.innerWidth}px theme=${evidence.theme} mode=${evidence.mode} density=${evidence.density} media768=${evidence.media768} media1024=${evidence.media1024} button=${evidence.button}`);
    }
    console.log(`A/B: ${conditionEvidence.aWidth}/${conditionEvidence.aMode} vs ${conditionEvidence.bWidth}/${conditionEvidence.bMode}; Switch retained ${switchedConditionEvidence.bWidth}px`);
    console.log(`Preview interaction: aria-pressed ${interactionBefore} → ${interactionAfter}; reset=${interactionReset}`);
  } finally {
    connection?.close();
    await terminateProcessTree(browser);
    await terminateProcessTree(server);
    const profileAbsolutePath = resolve(profilePath);
    const temporaryRootPrefix = TEMPORARY_ROOT.endsWith(sep) ? TEMPORARY_ROOT : `${TEMPORARY_ROOT}${sep}`;
    if (!profileAbsolutePath.startsWith(temporaryRootPrefix)) throw new Error('Refusing to remove a browser profile outside the temporary directory.');
    rmSync(profileAbsolutePath, { recursive: true, force: true, maxRetries: 8, retryDelay: 500 });
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack : String(error));
  process.exitCode = 1;
});
