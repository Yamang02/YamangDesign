import { createRoot } from 'react-dom/client';
import { PatternMigrationSpecimen } from './pattern-migration-specimen';
import { resolveSpecimenTheme } from '../integration-model';

interface BrowserCheck {
  readonly id: string;
  readonly passed: boolean;
  readonly detail: string;
}

interface BrowserReport {
  readonly viewportWidth: number;
  readonly checks: readonly BrowserCheck[];
  readonly computedStyles: Readonly<Record<string, Readonly<Record<string, string>>>>;
}

function toComputedRgb(value: string): string {
  const match = value.trim().match(/^#([\da-f]{3}|[\da-f]{6})$/iu);
  if (!match) return value.trim().toLowerCase();
  const hex = match[1].length === 3
    ? match[1].split('').map((channel) => channel + channel).join('')
    : match[1];
  const channels = [0, 2, 4].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16));
  return `rgb(${channels.join(', ')})`;
}

function writeReport(status: 'passed' | 'failed', report: BrowserReport | { readonly error: string }): void {
  const output = document.getElementById('p14-browser-report');
  if (!output) return;
  const bytes = new TextEncoder().encode(JSON.stringify(report));
  const encoded = btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));
  output.setAttribute('data-status', status);
  output.setAttribute('data-report', encoded);
}

function getStyleReport(): BrowserReport | null {
  const theme = resolveSpecimenTheme();
  const root = document.querySelector<HTMLElement>('[data-p14-pattern-migration="true"]');
  const readProbe = (probeId: string): HTMLElement | null =>
    document.querySelector<HTMLElement>(`[data-p14-probe="${probeId}"]`);
  const button = readProbe('package-button') as HTMLButtonElement | null;
  const card = readProbe('package-card-elevated');
  const outlinedCard = readProbe('package-card-outlined');
  const flatCard = readProbe('package-card-flat');
  const cardHeader = readProbe('package-card-header');
  const badge = readProbe('package-badge');
  const input = readProbe('package-input') as HTMLInputElement | null;
  const flushedInput = readProbe('package-input-flushed') as HTMLInputElement | null;
  const flushedInvalidInput = readProbe('package-input-flushed-invalid') as HTMLInputElement | null;
  const link = readProbe('package-link') as HTMLAnchorElement | null;
  if (!root || !button || !card || !outlinedCard || !flatCard || !cardHeader || !badge || !input || !flushedInput || !flushedInvalidInput || !link) return null;

  const buttonStyle = window.getComputedStyle(button);
  const cardStyle = window.getComputedStyle(card);
  const outlinedCardStyle = window.getComputedStyle(outlinedCard);
  const flatCardStyle = window.getComputedStyle(flatCard);
  const cardHeaderStyle = window.getComputedStyle(cardHeader);
  const badgeStyle = window.getComputedStyle(badge);
  const inputStyle = window.getComputedStyle(input);
  const flushedInputStyle = window.getComputedStyle(flushedInput);
  const flushedInvalidInputStyle = window.getComputedStyle(flushedInvalidInput);
  const linkStyle = window.getComputedStyle(link);
  const tokens = theme.resolvedTheme.cssVariables;

  const checks = [
    {
      id: 'button-primary-recipe',
      passed: buttonStyle.backgroundColor === toComputedRgb(tokens['--ds-color-action-primary-default'])
        && buttonStyle.color === toComputedRgb(tokens['--ds-color-text-on-action-primary'])
        && ['flex', 'inline-flex'].includes(buttonStyle.display),
      detail: `background=${buttonStyle.backgroundColor}; color=${buttonStyle.color}; display=${buttonStyle.display}`,
    },
    {
      id: 'link-inline-recipe',
      passed: linkStyle.color === toComputedRgb(tokens['--ds-color-action-primary-default'])
        && linkStyle.textDecorationLine.includes('underline'),
      detail: `color=${linkStyle.color}; text-decoration-line=${linkStyle.textDecorationLine}`,
    },
    {
      id: 'card-elevated-recipe',
      passed: cardStyle.backgroundColor === toComputedRgb(tokens['--ds-color-bg-surface-brand'])
        && cardStyle.borderColor === toComputedRgb(tokens['--ds-color-border-default'])
        && cardStyle.padding === '0px'
        && cardStyle.boxShadow !== 'none',
      detail: `background=${cardStyle.backgroundColor}; border=${cardStyle.borderColor}; padding=${cardStyle.padding}; shadow=${cardStyle.boxShadow}`,
    },
    {
      id: 'card-header-anatomy',
      passed: cardHeaderStyle.borderBottomColor === toComputedRgb(tokens['--ds-color-border-default'])
        && Number.parseFloat(cardHeaderStyle.padding) > 0,
      detail: `border-bottom=${cardHeaderStyle.borderBottomColor}; padding=${cardHeaderStyle.padding}`,
    },
    {
      id: 'card-outlined-surface',
      passed: outlinedCardStyle.backgroundColor === toComputedRgb(tokens['--ds-color-bg-base'])
        && outlinedCardStyle.borderColor === toComputedRgb(tokens['--ds-color-border-default'])
        && outlinedCardStyle.boxShadow === 'none',
      detail: `background=${outlinedCardStyle.backgroundColor}; border=${outlinedCardStyle.borderColor}; shadow=${outlinedCardStyle.boxShadow}`,
    },
    {
      id: 'card-flat-surface',
      passed: flatCardStyle.backgroundColor === toComputedRgb(tokens['--ds-color-bg-surface'])
        && flatCardStyle.borderTopWidth === '0px'
        && flatCardStyle.boxShadow === 'none',
      detail: `background=${flatCardStyle.backgroundColor}; border-width=${flatCardStyle.borderTopWidth}; shadow=${flatCardStyle.boxShadow}`,
    },
    {
      id: 'badge-base-recipe',
      passed: badgeStyle.backgroundColor === toComputedRgb(tokens['--ds-color-bg-subtle'])
        && badgeStyle.color === toComputedRgb(tokens['--ds-color-text-primary'])
        && badgeStyle.whiteSpace === 'nowrap',
      detail: `background=${badgeStyle.backgroundColor}; color=${badgeStyle.color}; white-space=${badgeStyle.whiteSpace}`,
    },
    {
      id: 'input-outline-recipe',
      passed: inputStyle.backgroundColor === toComputedRgb(tokens['--ds-color-bg-base'])
        && inputStyle.borderColor === toComputedRgb(tokens['--ds-color-border-default'])
        && Number.parseFloat(inputStyle.height) > 0,
      detail: `background=${inputStyle.backgroundColor}; border=${inputStyle.borderColor}; height=${inputStyle.height}`,
    },
    {
      id: 'input-flushed-recipe',
      passed: flushedInputStyle.backgroundColor === toComputedRgb(tokens['--ds-color-bg-base'])
        && flushedInputStyle.borderTopWidth === '0px'
        && flushedInputStyle.borderBottomColor === toComputedRgb(tokens['--ds-color-border-default'])
        && Number.parseFloat(flushedInputStyle.borderBottomWidth) > 0,
      detail: `background=${flushedInputStyle.backgroundColor}; top-border=${flushedInputStyle.borderTopWidth}; bottom-border=${flushedInputStyle.borderBottomColor} ${flushedInputStyle.borderBottomWidth}`,
    },
    {
      id: 'input-flushed-invalid-state',
      passed: flushedInvalidInput.dataset.stateInvalid === 'true'
        && flushedInvalidInput.getAttribute('aria-invalid') === 'true'
        && flushedInvalidInputStyle.borderBottomColor === toComputedRgb(tokens['--ds-color-feedback-error-border']),
      detail: `aria-invalid=${flushedInvalidInput.getAttribute('aria-invalid')}; border-bottom=${flushedInvalidInputStyle.borderBottomColor}`,
    },
  ] satisfies readonly BrowserCheck[];

  return {
    viewportWidth: window.innerWidth,
    checks,
    computedStyles: {
      button: {
        backgroundColor: buttonStyle.backgroundColor,
        color: buttonStyle.color,
        height: buttonStyle.height,
        fontSize: buttonStyle.fontSize,
        paddingInline: buttonStyle.paddingInline,
        borderRadius: buttonStyle.borderRadius,
      },
      card: {
        backgroundColor: cardStyle.backgroundColor,
        borderColor: cardStyle.borderColor,
        boxShadow: cardStyle.boxShadow,
        padding: cardStyle.padding,
      },
      cardOutlined: {
        backgroundColor: outlinedCardStyle.backgroundColor,
        borderColor: outlinedCardStyle.borderColor,
        boxShadow: outlinedCardStyle.boxShadow,
      },
      cardFlat: {
        backgroundColor: flatCardStyle.backgroundColor,
        borderTopWidth: flatCardStyle.borderTopWidth,
        boxShadow: flatCardStyle.boxShadow,
      },
      badge: {
        backgroundColor: badgeStyle.backgroundColor,
        color: badgeStyle.color,
        fontSize: badgeStyle.fontSize,
        paddingBlock: badgeStyle.paddingBlock,
        paddingInline: badgeStyle.paddingInline,
      },
      input: {
        backgroundColor: inputStyle.backgroundColor,
        borderColor: inputStyle.borderColor,
        borderRadius: inputStyle.borderRadius,
        height: inputStyle.height,
        paddingInline: inputStyle.paddingInline,
      },
      inputFlushed: {
        backgroundColor: flushedInputStyle.backgroundColor,
        borderTopWidth: flushedInputStyle.borderTopWidth,
        borderBottomColor: flushedInputStyle.borderBottomColor,
        borderBottomWidth: flushedInputStyle.borderBottomWidth,
      },
      inputFlushedInvalid: {
        borderBottomColor: flushedInvalidInputStyle.borderBottomColor,
      },
      link: {
        color: linkStyle.color,
        textDecorationLine: linkStyle.textDecorationLine,
        textUnderlineOffset: linkStyle.textUnderlineOffset,
      },
    },
  };
}

async function runBrowserProbe(): Promise<void> {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    const report = getStyleReport();
    if (report) {
      writeReport(report.checks.every(({ passed }) => passed) ? 'passed' : 'failed', report);
      return;
    }
    await new Promise((resolve) => window.setTimeout(resolve, 50));
  }
  writeReport('failed', { error: 'Pattern migration specimen did not mount all Recipe probes.' });
}

const root = document.getElementById('root');
if (!root) throw new Error('P14 specimen root is missing.');
createRoot(root).render(<PatternMigrationSpecimen />);
void runBrowserProbe();
