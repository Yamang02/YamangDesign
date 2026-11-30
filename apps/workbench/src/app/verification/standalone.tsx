import { createRoot } from 'react-dom/client';
import '../../index.css';
import { VerificationWorkbench } from './verification-workbench';
import { parseInitialVerificationConfig } from './verification-query';

interface TokenEvidence {
  readonly expectedValue: string;
  readonly actualValue: string;
  readonly isMatch: boolean;
  readonly declarationLocation: string;
}

interface PaneEvidence {
  readonly logicalWidth: number;
  readonly frameWidth: number;
  readonly hostWidth: number;
  readonly displayScale: number;
  readonly mediaMatches: { readonly md: boolean; readonly lg: boolean };
  readonly cssTier: string;
  readonly nearestTheme: string;
  readonly scopeChain: string;
  readonly nestedTheme: boolean;
  readonly localOverride: boolean;
  readonly fixtureMismatch: boolean;
  readonly tokens: Readonly<Record<string, TokenEvidence>>;
}

function delay(durationMs: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, durationMs));
}

async function waitFor(condition: () => boolean, message: string | (() => string)): Promise<void> {
  const timeoutAt = Date.now() + 7000;

  while (!condition()) {
    if (Date.now() >= timeoutAt) {
      const detail = typeof message === 'function' ? message() : message;
      throw new Error(`Timed out while waiting: ${detail}`);
    }
    await delay(40);
  }
}

function getPane(side: 'A' | 'B'): HTMLElement | null {
  return document.querySelector(`[data-preview-pane="${side}"]`);
}

function readPaneEvidence(side: 'A' | 'B'): PaneEvidence {
  const pane = getPane(side);
  if (!pane) throw new Error(`Preview ${side} is not visible.`);

  const tokens = Object.fromEntries(
    Array.from(pane.querySelectorAll<HTMLTableRowElement>('[data-token-name]')).map((row) => [
      row.dataset.tokenName ?? '',
      {
        expectedValue: row.dataset.expectedValue ?? '',
        actualValue: row.dataset.actualValue ?? '',
        isMatch: row.dataset.match === 'true',
        declarationLocation: row.dataset.declarationLocation ?? '',
      },
    ]),
  );

  return {
    logicalWidth: Number(pane.dataset.logicalWidth),
    frameWidth: Number(pane.dataset.frameWidth),
    hostWidth: Number(pane.dataset.hostWindowWidth),
    displayScale: Number(pane.dataset.displayScale),
    mediaMatches: {
      md: pane.dataset.matchMediaMd === 'true',
      lg: pane.dataset.matchMediaLg === 'true',
    },
    cssTier: pane.dataset.cssMediaTier ?? '',
    nearestTheme: pane.dataset.nearestTheme ?? '',
    scopeChain: pane.dataset.scopeChain ?? '',
    nestedTheme: pane.dataset.nestedTheme === 'true',
    localOverride: pane.dataset.localOverride === 'true',
    fixtureMismatch: pane.dataset.fixtureMismatch === 'true',
    tokens,
  };
}

function clickGroupButton(groupLabel: string, buttonLabel: string): void {
  const group = Array.from(document.querySelectorAll<HTMLElement>('[role="group"]'))
    .find((candidate) => candidate.getAttribute('aria-label') === groupLabel);
  const button = group && Array.from(group.querySelectorAll('button'))
    .find((candidate) => candidate.textContent?.trim() === buttonLabel);

  if (!button) throw new Error(`Could not find ${buttonLabel} in ${groupLabel}.`);
  button.click();
}

function setViewportWidth(side: 'A' | 'B', viewportWidth: number): void {
  const select = getPane(side)?.querySelector('select');
  if (!select) throw new Error(`Preview ${side} viewport control is not available.`);

  const valueSetter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set;
  valueSetter?.call(select, String(viewportWidth));
  select.dispatchEvent(new Event('change', { bubbles: true }));
}

function writeAutomationResult(status: 'passed' | 'failed', report: unknown): void {
  const output = document.getElementById('verification-automation-result');
  if (!output) return;

  const encodedReport = btoa(
    Array.from(new TextEncoder().encode(JSON.stringify(report)), (byte) => String.fromCharCode(byte)).join(''),
  );
  output.setAttribute('data-status', status);
  output.setAttribute('data-report', encodedReport);
}

async function runBrowserVerification(): Promise<void> {
  try {
    await waitFor(() => {
      const firstPane = getPane('A');
      const secondPane = getPane('B');
      return firstPane?.dataset.inspectionReady === 'true' && secondPane?.dataset.inspectionReady === 'true';
    }, 'both split panes to inspect their iframe documents');

    const viewportCases: PaneEvidence[] = [];

    for (const viewportWidth of [375, 768, 1024, 1440]) {
      setViewportWidth('A', viewportWidth);
      await waitFor(() => {
        const pane = getPane('A');
        return pane?.dataset.logicalWidth === String(viewportWidth) &&
          pane.dataset.frameWidth === String(viewportWidth) &&
          pane.dataset.inspectionReady === 'true';
      }, () => {
        const pane = getPane('A');
        const frame = pane?.querySelector('iframe');
        const frameStyle = frame ? window.getComputedStyle(frame) : null;
        const frameWindow = frame?.contentWindow;
        return `Preview A iframe width ${viewportWidth} (logical=${pane?.dataset.logicalWidth}, frame=${pane?.dataset.frameWidth}, live=${frameWindow?.innerWidth}, liveMd=${frameWindow?.matchMedia('(min-width: 768px)').matches}, liveLg=${frameWindow?.matchMedia('(min-width: 1024px)').matches}, select=${pane?.querySelector('select')?.value}, attr=${frame?.getAttribute('width')}, rect=${frame?.getBoundingClientRect().width}, computed=${frameStyle?.width}, inline=${frame?.style.getPropertyValue('--preview-viewport-width')}, md=${pane?.dataset.matchMediaMd}, lg=${pane?.dataset.matchMediaLg}, css=${pane?.dataset.cssMediaTier})`;
      });
      viewportCases.push(readPaneEvidence('A'));
    }

    setViewportWidth('A', 375);
    await waitFor(
      () => getPane('A')?.dataset.frameWidth === '375',
      () => {
        const pane = getPane('A');
        return `Preview A restore to 375 (logical=${pane?.dataset.logicalWidth}, frame=${pane?.dataset.frameWidth}, select=${pane?.querySelector('select')?.value})`;
      },
    );

    const splitBeforeSwitch = { A: readPaneEvidence('A'), B: readPaneEvidence('B') };
    clickGroupButton('비교 표시 방식', 'Switch');
    await waitFor(() => document.querySelector('[data-comparison-mode="switch"]') !== null, 'Switch mode');

    clickGroupButton('비교 대상', 'B');
    await waitFor(() => getPane('B')?.dataset.inspectionReady === 'true', 'Switch to Preview B');
    const switchB = readPaneEvidence('B');

    clickGroupButton('비교 대상', 'A');
    await waitFor(() => getPane('A')?.dataset.inspectionReady === 'true', 'Switch to Preview A');
    const switchA = readPaneEvidence('A');

    clickGroupButton('비교 표시 방식', 'Split');
    await waitFor(() => {
      const firstPane = getPane('A');
      const secondPane = getPane('B');
      return document.querySelector('[data-comparison-mode="split"]') !== null &&
        firstPane?.dataset.inspectionReady === 'true' && secondPane?.dataset.inspectionReady === 'true';
    }, 'return to Split mode');

    const splitAfterSwitch = { A: readPaneEvidence('A'), B: readPaneEvidence('B') };
    const report = {
      hostWindowWidth: window.innerWidth,
      viewportCases,
      splitBeforeSwitch,
      switchB,
      switchA,
      splitAfterSwitch,
    };

    writeAutomationResult('passed', report);
  } catch (error) {
    writeAutomationResult('failed', { error: error instanceof Error ? error.message : String(error) });
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Verification root element is missing.');

const initialConfig = parseInitialVerificationConfig(window.location.search);
createRoot(rootElement).render(
  <VerificationWorkbench
    initialSideConditions={initialConfig.sideConditions}
    initialComparisonMode={initialConfig.comparisonMode}
    initialSelectedSide={initialConfig.selectedSide}
  />,
);

if (new URLSearchParams(window.location.search).get('scenario') === 'full-suite') {
  void runBrowserVerification();
}
