import { createRoot } from 'react-dom/client';
import { ThemeStudio } from './theme-studio';
import styles from './standalone.module.css';

const nativeAnchorClick = HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click = function interceptThemeDownload(): void {
  if (this.download.endsWith('.yamang-theme.json')) return;
  nativeAnchorClick.call(this);
};

const root = document.getElementById('root');
if (!root) throw new Error('Theme Studio verification root is missing.');

createRoot(root).render(
  <>
    <header id="shell-sentinel" className={styles.shellProbe}>Workbench Shell sentinel</header>
    <ThemeStudio />
  </>,
);

void verifyThemeStudioInBrowser();

async function verifyThemeStudioInBrowser(): Promise<void> {
  const checks: Array<{ readonly id: string; readonly passed: boolean; readonly detail: string }> = [];
  let reportNode: HTMLOutputElement | null = null;

  try {
    await waitFor(() => document.querySelector('[data-target-id="theme-studio-page"]') && document.getElementById('shell-sentinel'));
    reportNode = document.querySelector<HTMLOutputElement>('#theme-studio-browser-report');
    const shellNode = document.getElementById('shell-sentinel');
    if (!reportNode || !shellNode) throw new Error('Theme Studio browser report or Shell sentinel is missing.');
    const initialRootStyle = document.documentElement.getAttribute('style') ?? '';
    const initialShellSignature = readShellSignature(shellNode);
    const preview = requireElement<HTMLElement>('[data-target-id="theme-studio-page"]');
    const colorField = requireElement<HTMLInputElement>('input[aria-label="Primary action"]');
    const colorPicker = requireElement<HTMLInputElement>('input[aria-label="Primary action color picker"]');
    const initialPrimaryColor = readThemeColor(preview);
    assert(initialPrimaryColor.toUpperCase() === colorField.value.toUpperCase(), 'The fixed preview starts with its resolved primary color.');
    checks.push({ id: 'initial-preview-theme', passed: true, detail: `resolved ${initialPrimaryColor}` });

    colorField.focus();
    setControlValue(colorField, '#3264C8');
    await nextFrame();
    assert(colorPicker.value.toUpperCase() === '#3264C8', 'Editing the hex field updates its paired color picker.');
    colorField.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await nextFrame();
    checks.push({ id: 'color-field-to-picker', passed: true, detail: `picker ${colorPicker.value}` });

    const surfaceColorField = requireElement<HTMLInputElement>('input[aria-label="Surface"]');
    colorPicker.focus();
    setControlValue(colorPicker, surfaceColorField.value);
    await nextFrame();
    assert(colorField.value.toUpperCase() === surfaceColorField.value.toUpperCase(), 'Editing the color picker updates its paired hex field.');
    colorPicker.dispatchEvent(new Event('pointerup', { bubbles: true }));
    await nextFrame();
    const expectedPrimaryColor = colorField.value.toUpperCase();
    checks.push({ id: 'color-picker-to-field', passed: true, detail: `field ${colorField.value}` });

    setControlValue(requireElement<HTMLSelectElement>('select[aria-label="Preview side"]'), 'B');
    await nextFrame();
    const previewOnB = requireElement<HTMLElement>('[data-target-id="theme-studio-page"]');
    const previewViewport = requireElement<HTMLElement>('[data-preview-side]');
    const baseColorOnB = readThemeColor(previewOnB);
    assert(previewViewport.dataset.applied === 'false', 'A draft scoped to side A does not apply to side B.');
    assert(baseColorOnB.toUpperCase() !== expectedPrimaryColor, 'Side B keeps the base preview value before Apply.');
    setControlValue(requireElement<HTMLSelectElement>('select[aria-label="Apply scope"]'), 'side-B');
    await nextFrame();
    requireElement<HTMLButtonElement>('button[aria-label="Apply Theme to selected scope"]').click();
    await nextFrame();
    assert(requireElement<HTMLElement>('[data-preview-side]').dataset.applied === 'true', 'Apply activates the selected side only.');
    assert(readThemeColor(requireElement<HTMLElement>('[data-target-id="theme-studio-page"]')).toUpperCase() === expectedPrimaryColor, 'The selected side receives the current draft.');
    checks.push({ id: 'preview-scope-only', passed: true, detail: `side B applied; side A remains independently scoped` });

    requireElement<HTMLButtonElement>('button[aria-label="Undo"]').click();
    await nextFrame();
    const undoneColor = requireElement<HTMLInputElement>('input[aria-label="Primary action"]').value;
    assert(undoneColor.toUpperCase() === '#3264C8', 'Undo restores the color before the picker transaction.');
    requireElement<HTMLButtonElement>('button[aria-label="Redo"]').click();
    await nextFrame();
    assert(requireElement<HTMLInputElement>('input[aria-label="Primary action"]').value.toUpperCase() === expectedPrimaryColor, 'Redo reapplies the committed color transaction.');
    checks.push({ id: 'undo-redo', passed: true, detail: `undo ${undoneColor}; redo ${colorField.value}` });

    const spaceSection = [...document.querySelectorAll<HTMLButtonElement>('[aria-label="Theme sections"] button')]
      .find((button) => button.textContent?.includes('Space & Size'));
    assert(spaceSection, 'The Space & Size section exists.');
    spaceSection.click();
    await nextFrame();
    const spacingSlider = requireElement<HTMLInputElement>('input[aria-label="Content spacing slider"]');
    const spacingField = requireElement<HTMLInputElement>('input[aria-label="Content spacing"]');
    spacingSlider.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    setControlValue(spacingSlider, '24');
    await nextFrame();
    assert(spacingField.value === '24', 'The slider updates its paired number field.');
    spacingSlider.dispatchEvent(new Event('pointerup', { bubbles: true }));
    await nextFrame();
    spacingField.focus();
    setControlValue(spacingField, '28');
    await nextFrame();
    assert(spacingSlider.value === '28', 'The number field updates its paired slider.');
    spacingField.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await delay(650);
    checks.push({ id: 'number-control-two-way', passed: true, detail: `slider and field synchronized at ${spacingField.value}px` });

    assert(requireElement<HTMLElement>('[data-document-id]').dataset.dirty === 'false', 'The 500 ms autosave clears the document dirty state.');
    checks.push({ id: 'autosave-500ms', passed: true, detail: 'Theme draft saved after the debounce window' });

    requireElement<HTMLButtonElement>('button[aria-label="Save Theme"]').click();
    await delay(80);
    assert(requireElement<HTMLElement>('[data-document-id]').dataset.dirty === 'false', 'Save clears the document dirty state.');
    checks.push({ id: 'mock-save', passed: true, detail: 'Theme document persisted through the P17 mock adapter' });

    requireElement<HTMLButtonElement>('button[aria-label="Export Theme JSON"]').click();
    await nextFrame();
    const exportNode = requireElement<HTMLOutputElement>('#theme-studio-export-report');
    const encodedContents = exportNode.dataset.contents ?? '';
    assert(exportNode.dataset.status === 'passed' && encodedContents.length > 0, 'Export produced a JSON snapshot.');
    const exportedJson = new TextDecoder().decode(Uint8Array.from(atob(encodedContents), (character) => character.charCodeAt(0)));
    const exportedDocument: unknown = JSON.parse(exportedJson);
    assert(isRecord(exportedDocument) && exportedDocument.kind === 'theme' && exportedDocument.schemaVersion === 1, 'Export uses the Theme schemaVersion 1 envelope.');
    assert(isRecord(exportedDocument.draft) && isRecord(exportedDocument.draft.values), 'Export includes the edited draft values.');
    assert(exportedDocument.draft.values['--ds-color-action-primary-default'] === expectedPrimaryColor, 'Export contains the latest primary color.');
    assert(exportNode.dataset.fileName?.endsWith('.yamang-theme.json'), 'Export names a versioned Theme JSON file.');
    assert(exportedDocument.draft.values['--ds-spacing-4'] === 28, 'Export contains the latest spacing value.');
    checks.push({ id: 'theme-json-export', passed: true, detail: `schemaVersion 1 · ${exportedJson.length} UTF-8 characters` });

    assert((document.documentElement.getAttribute('style') ?? '') === initialRootStyle, 'Theme edits did not write inline variables to the document root.');
    assert(readShellSignature(shellNode) === initialShellSignature, 'The Shell sentinel computed style remains unchanged.');
    assert(!shellNode.hasAttribute('data-ds-theme'), 'The Shell sentinel does not receive a Theme scope.');
    checks.push({ id: 'shell-invariant', passed: true, detail: 'root inline style and Shell computed style unchanged' });
    writeReport(reportNode, 'passed', checks);
  } catch (error) {
    checks.push({ id: 'browser-exception', passed: false, detail: error instanceof Error ? error.message : String(error) });
    if (reportNode) writeReport(reportNode, 'failed', checks);
  }
}

function setControlValue(element: HTMLInputElement | HTMLSelectElement, value: string): void {
  const prototype = element instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
  if (!setter) throw new Error('Could not set a form control value.');
  setter.call(element, value);
  element.dispatchEvent(new Event(element instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }));
  if (element instanceof HTMLInputElement) element.dispatchEvent(new Event('change', { bubbles: true }));
}

function requireElement<TElement extends Element>(selector: string): TElement {
  const element = document.querySelector<TElement>(selector);
  if (!element) throw new Error(`Required browser control '${selector}' is missing.`);
  return element;
}

function readThemeColor(element: HTMLElement): string {
  return getComputedStyle(element).getPropertyValue('--ds-color-action-primary-default').trim();
}

function readShellSignature(element: HTMLElement): string {
  const computed = getComputedStyle(element);
  return [computed.color, computed.backgroundColor, computed.borderBottomColor].join('|');
}

function writeReport(
  output: HTMLOutputElement,
  status: 'passed' | 'failed',
  checks: readonly { readonly id: string; readonly passed: boolean; readonly detail: string }[],
): void {
  const report = { checks, passedCount: checks.filter((check) => check.passed).length, failedCount: checks.filter((check) => !check.passed).length };
  output.dataset.status = status;
  output.dataset.report = encodeUtf8Base64(JSON.stringify(report));
}

function encodeUtf8Base64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

async function waitFor(probe: () => Element | null): Promise<void> {
  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    if (probe()) return;
    await delay(50);
  }
  throw new Error('Theme Studio did not mount within ten seconds.');
}

async function nextFrame(): Promise<void> {
  await delay(40);
}

async function delay(durationMs: number): Promise<void> {
  await new Promise<void>((resolve) => window.setTimeout(resolve, durationMs));
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
