/** Headless browser entry reusing the real App shell and registered Slice pages. */
import { createRoot } from 'react-dom/client';
import App from '../../App';

type BrowserSurface = 'specimens' | 'verification';

interface BrowserCheck {
  readonly id: string;
  readonly passed: boolean;
  readonly detail: string;
}

interface SpecimenReport {
  readonly surface: BrowserSurface;
  readonly viewportWidth: number;
  readonly pageScrollWidth: number;
  readonly checks: readonly BrowserCheck[];
  readonly evidence: Readonly<Record<string, unknown>>;
}

function delay(durationMs: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, durationMs));
}

function toComputedRgb(value: string): string {
  const match = value.trim().match(/^#([\da-f]{6})$/i);
  if (!match) return value.trim().toLowerCase();
  const channels = [0, 2, 4].map((offset) => Number.parseInt(match[1].slice(offset, offset + 2), 16));
  return `rgb(${channels.join(', ')})`;
}

function writeReport(status: 'passed' | 'failed', report: SpecimenReport | { readonly error: string }): void {
  const output = document.getElementById('p10-browser-report');
  if (!output) return;
  const encoded = btoa(Array.from(new TextEncoder().encode(JSON.stringify(report)), (byte) => String.fromCharCode(byte)).join(''));
  output.setAttribute('data-status', status);
  output.setAttribute('data-report', encoded);
}

function getNativePageReport(expectedWidth: number): SpecimenReport | null {
  const page = document.querySelector<HTMLElement>('[data-p10-specimen-library="true"]');
  const grid = document.querySelector<HTMLElement>('[data-p10-grid="true"]');
  const focusTarget = document.querySelector<HTMLButtonElement>('[data-p10-focus-target="true"]');
  const codeScroller = document.querySelector<HTMLElement>('[data-p10-code-scroll="true"]');
  const tableScroller = document.querySelector<HTMLElement>('[data-p10-table-scroll="true"]');
  const nestedScope = document.querySelector<HTMLElement>('[data-p10-nested-scope="true"]');
  const button = document.querySelector<HTMLButtonElement>('[data-p10-native-button="true"]');
  const invalidInput = document.querySelector<HTMLInputElement>('[data-p10-rac="invalid"]');
  const disabledInput = document.querySelector<HTMLInputElement>('[data-p10-rac="disabled"]');
  if (!page || !grid || !focusTarget || !codeScroller || !tableScroller || !nestedScope || !button || !invalidInput || !disabledInput) return null;

  focusTarget.focus({ preventScroll: true });
  const pageScrollWidth = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
  const gridColumns = window.getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).filter(Boolean).length;
  const expectedColumns = expectedWidth >= 1024 ? 3 : expectedWidth >= 768 ? 2 : 1;
  const buttonStyle = window.getComputedStyle(button);
  const pageStyle = window.getComputedStyle(page);
  const nestedStyle = window.getComputedStyle(nestedScope);
  const codeStyle = window.getComputedStyle(codeScroller);
  const tableStyle = window.getComputedStyle(tableScroller);
  const expectedAction = page.dataset.p10ScopeActionExpected ?? '';
  const expectedText = page.dataset.p10ScopeTextExpected ?? '';
  const nestedExpectedText = nestedScope.dataset.p10NestedTextExpected ?? '';
  const actualAction = pageStyle.getPropertyValue('--ds-color-action-primary-default').trim();
  const actualText = pageStyle.getPropertyValue('--ds-color-text-primary').trim();
  const actualNestedText = nestedStyle.getPropertyValue('--ds-color-text-primary').trim();
  const rootAction = window.getComputedStyle(document.documentElement).getPropertyValue('--ds-color-action-primary-default').trim();
  const focusStyle = window.getComputedStyle(focusTarget);
  const racInvalidStyle = window.getComputedStyle(invalidInput);
  const racDisabledStyle = window.getComputedStyle(disabledInput);
  const contrastRows = Array.from(document.querySelectorAll<HTMLElement>('[data-p10-contrast-row="true"]'));
  const contrastFailures = contrastRows.filter(({ dataset }) => dataset.p10ContrastPass !== 'true');
  const checks = [
    { id: 'viewport', passed: window.innerWidth === expectedWidth, detail: `${window.innerWidth}px expected ${expectedWidth}px` },
    { id: 'package-css', passed: buttonStyle.backgroundColor === toComputedRgb(expectedAction), detail: `button background=${buttonStyle.backgroundColor}, resolver=${expectedAction}` },
    { id: 'grid-columns', passed: gridColumns === expectedColumns, detail: `${gridColumns} columns expected ${expectedColumns}` },
    { id: 'page-overflow', passed: pageScrollWidth <= window.innerWidth, detail: `document scrollWidth=${pageScrollWidth}, viewport=${window.innerWidth}` },
    { id: 'code-scroll', passed: codeStyle.overflowX === 'auto' && codeScroller.scrollWidth > codeScroller.clientWidth, detail: `overflow-x=${codeStyle.overflowX}, ${codeScroller.scrollWidth}/${codeScroller.clientWidth}` },
    { id: 'table-scroll-container', passed: tableStyle.overflowX === 'auto', detail: `overflow-x=${tableStyle.overflowX}, ${tableScroller.scrollWidth}/${tableScroller.clientWidth}` },
    { id: 'focus-visible', passed: focusTarget.matches(':focus-visible') && focusStyle.outlineStyle !== 'none' && Number.parseFloat(focusStyle.outlineWidth) > 0, detail: `matches=${focusTarget.matches(':focus-visible')}, outline=${focusStyle.outlineStyle} ${focusStyle.outlineWidth} ${focusStyle.outlineColor}` },
    { id: 'scope-isolation', passed: actualAction === expectedAction && actualText === expectedText && actualNestedText === nestedExpectedText && actualText !== actualNestedText, detail: `outer action=${actualAction}/${expectedAction}; outer text=${actualText}/${expectedText}; nested=${actualNestedText}/${nestedExpectedText}` },
    { id: 'shell-theme-coexistence', passed: rootAction.length > 0 && actualAction === expectedAction, detail: `root action=${rootAction}, package scope action=${actualAction}` },
    { id: 'rac-invalid-state', passed: invalidInput.classList.contains('ds-input') && invalidInput.dataset.stateInvalid === 'true' && invalidInput.getAttribute('aria-invalid') === 'true' && racInvalidStyle.backgroundColor !== 'rgba(0, 0, 0, 0)', detail: `class=${invalidInput.className}, data-state-invalid=${invalidInput.dataset.stateInvalid}, aria-invalid=${invalidInput.getAttribute('aria-invalid')}` },
    { id: 'rac-disabled-state', passed: disabledInput.classList.contains('ds-input') && disabledInput.disabled && disabledInput.dataset.stateDisabled === 'true' && racDisabledStyle.backgroundColor !== 'rgba(0, 0, 0, 0)', detail: `disabled=${disabledInput.disabled}, data-state-disabled=${disabledInput.dataset.stateDisabled}` },
  ] satisfies readonly BrowserCheck[];

  return {
    surface: 'specimens',
    viewportWidth: window.innerWidth,
    pageScrollWidth,
    checks,
    evidence: {
      gridColumns,
      expectedColumns,
      buttonBackground: buttonStyle.backgroundColor,
      expectedAction,
      codeScrollWidth: codeScroller.scrollWidth,
      codeClientWidth: codeScroller.clientWidth,
      tableScrollWidth: tableScroller.scrollWidth,
      tableClientWidth: tableScroller.clientWidth,
      focusMatchesFocusVisible: focusTarget.matches(':focus-visible'),
      focusOutline: `${focusStyle.outlineStyle} ${focusStyle.outlineWidth} ${focusStyle.outlineColor}`,
      rootAction,
      scopedAction: actualAction,
      outerText: actualText,
      nestedText: actualNestedText,
      nestedExpectedText,
      racInvalidBackground: racInvalidStyle.backgroundColor,
      racDisabledBackground: racDisabledStyle.backgroundColor,
      contrastRows: contrastRows.map((row) => ({
        pair: row.querySelector('th')?.textContent?.trim(),
        foreground: row.dataset.p10ContrastForeground,
        background: row.dataset.p10ContrastBackground,
        result: row.querySelectorAll('td')[2]?.textContent?.trim(),
        ratio: row.dataset.p10ContrastRatio,
        threshold: row.dataset.p10ContrastThreshold,
        passes: row.dataset.p10ContrastPass === 'true',
      })),
      contrastFailureCount: contrastFailures.length,
      layout: ['html', 'body', '#root', 'main', '[data-p10-specimen-library="true"]', '[data-p10-specimen-library="true"] > header']
        .map((selector) => {
          const element = document.querySelector<HTMLElement>(selector);
          if (!element) return { selector, missing: true };
          const rectangle = element.getBoundingClientRect();
          const computed = window.getComputedStyle(element);
          return {
            selector,
            left: Math.round(rectangle.left),
            right: Math.round(rectangle.right),
            width: Math.round(rectangle.width),
            scrollWidth: element.scrollWidth,
            clientWidth: element.clientWidth,
            computedWidth: computed.width,
            minWidth: computed.minWidth,
            maxWidth: computed.maxWidth,
          };
        }),
      overflowingElements: Array.from(document.body.querySelectorAll<HTMLElement>('*'))
        .map((element) => ({
          tag: element.tagName.toLowerCase(),
          className: typeof element.className === 'string' ? element.className : '',
          right: Math.round(element.getBoundingClientRect().right),
          scrollWidth: element.scrollWidth,
          clientWidth: element.clientWidth,
        }))
        .filter(({ right }) => right > window.innerWidth + 1)
        .sort((left, right) => right.right - left.right)
        .slice(0, 16),
    },
  };
}

function getPackageVerificationReport(): SpecimenReport | null {
  const page = document.querySelector<HTMLElement>('[data-p10-verification="true"]');
  if (!page) return null;
  const rows = Array.from(document.querySelectorAll<HTMLElement>('[data-p10-package-token="true"]'));
  const expectedCount = Number(page.dataset.p10ExpectedCount);
  if (rows.length !== expectedCount || rows.some(({ dataset }) => dataset.actualValue === '')) return null;

  const mismatches = rows.filter(({ dataset }) => dataset.match !== 'true' || dataset.expectedValue !== dataset.actualValue);
  const p08PreviewPanes = document.querySelectorAll('[data-preview-pane]').length;
  const pageScrollWidth = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
  const checks = [
    { id: 'resolver-package-values', passed: mismatches.length === 0 && rows.length === expectedCount, detail: `${rows.length}/${expectedCount} variables match; mismatches=${mismatches.map(({ dataset }) => dataset.tokenName).join(', ') || 'none'}` },
    { id: 'p08-verification-surface', passed: p08PreviewPanes > 0, detail: `${p08PreviewPanes} P08 preview pane(s) mounted` },
  ] satisfies readonly BrowserCheck[];

  return {
    surface: 'verification',
    viewportWidth: window.innerWidth,
    pageScrollWidth,
    checks,
    evidence: {
      expectedTokenCount: expectedCount,
      actualTokenCount: rows.length,
      matchingTokenCount: rows.length - mismatches.length,
      mismatchedTokens: mismatches.map(({ dataset }) => ({ tokenName: dataset.tokenName, expected: dataset.expectedValue, actual: dataset.actualValue })),
      p08PreviewPanes,
    },
  };
}

async function runBrowserProbe(surface: BrowserSurface, expectedWidth: number): Promise<void> {
  for (let attempt = 0; attempt < 140; attempt += 1) {
    const report = surface === 'specimens'
      ? getNativePageReport(expectedWidth)
      : getPackageVerificationReport();
    if (report) {
      writeReport(report.checks.every(({ passed }) => passed) ? 'passed' : 'failed', report);
      return;
    }
    await delay(50);
  }
  writeReport('failed', { error: `Browser probe timed out for ${surface} at ${expectedWidth}px.` });
}

const search = new URLSearchParams(window.location.search);
const requestedSurface = search.get('surface') === 'verification' ? 'verification' : 'specimens';
const initialPage = requestedSurface === 'verification' ? 'verification' : 'specimens';
const expectedWidth = Number(search.get('expectedWidth')) || window.innerWidth;
const root = document.getElementById('root');
if (!root) throw new Error('P10 browser root element is missing.');

if (search.get('embedded') !== 'true') {
  const frameUrl = new URL(window.location.href);
  frameUrl.searchParams.set('embedded', 'true');
  const frame = document.createElement('iframe');
  frame.title = `P10 ${requestedSurface} at ${expectedWidth}px`;
  frame.style.display = 'block';
  frame.style.width = `${expectedWidth}px`;
  frame.style.height = '1000px';
  frame.style.border = '0';
  frame.src = frameUrl.toString();
  root.append(frame);

  const hostOutput = document.getElementById('p10-browser-report');
  const relayReport = async () => {
    for (let attempt = 0; attempt < 160; attempt += 1) {
      const frameOutput = frame.contentDocument?.getElementById('p10-browser-report');
      if (frameOutput?.dataset.status && frameOutput.dataset.status !== 'pending') {
        hostOutput?.setAttribute('data-status', frameOutput.dataset.status);
        hostOutput?.setAttribute('data-report', frameOutput.dataset.report ?? '');
        return;
      }
      await delay(50);
    }
    writeReport('failed', { error: `Embedded browser probe did not report for ${requestedSurface} at ${expectedWidth}px.` });
  };
  void relayReport();
} else {
  createRoot(root).render(<App initialPage={initialPage} />);
  void runBrowserProbe(requestedSurface, expectedWidth);
}
