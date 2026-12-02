import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import '../../../index.css';
import { LIBRARY_BROWSER_FIXTURE } from './catalog-fixtures';
import { LibraryAssetDetailPage } from './library-page';

interface BrowserCheck {
  readonly id: string;
  readonly passed: boolean;
  readonly detail: string;
}

function waitForFrame(): Promise<void> {
  return new Promise((resolveFrame) => window.setTimeout(resolveFrame, 120));
}

function readComputedPresentation(element: HTMLElement): Readonly<Record<string, string>> {
  const computed = window.getComputedStyle(element);
  return {
    backgroundColor: computed.backgroundColor,
    color: computed.color,
    borderRadius: computed.borderRadius,
    height: computed.height,
    fontSize: computed.fontSize,
    paddingInline: computed.paddingInline,
  };
}

function report(checks: readonly BrowserCheck[], evidence: Readonly<Record<string, unknown>>): void {
  const output = document.querySelector<HTMLOutputElement>('#library-browser-report');
  if (!output) return;
  const reportData = { checks, evidence, viewportWidth: window.innerWidth };
  output.dataset.status = checks.every(({ passed }) => passed) ? 'passed' : 'failed';
  output.dataset.report = encodeURIComponent(JSON.stringify(reportData));
}

export function BrowserVerification() {
  useEffect(() => {
    const run = async () => {
      await waitForFrame();
      await waitForFrame();

      const checks: BrowserCheck[] = [];
      const detail = document.querySelector<HTMLElement>('[data-library-asset-detail="true"]');
      const interactiveArea = document.querySelector<HTMLElement>('[data-library-interactive-area="true"]');
      const descriptionArea = document.querySelector<HTMLElement>('[data-library-description-area="true"]');
      const usageDetails = document.querySelector<HTMLDetailsElement>('[data-library-usage="true"]');
      const scope = document.querySelector<HTMLElement>('[data-ds-theme][data-ds-mode]');
      const demo = document.querySelector<HTMLElement>('[data-library-demo="true"]');
      const variantControl = document.querySelector<HTMLSelectElement>(
        `select[data-library-variant-control="${LIBRARY_BROWSER_FIXTURE.variantAttribute.replace('data-variant-', '')}"]`
      );
      const desktopExplorer = document.querySelector<HTMLElement>('[data-library-detail-layout="true"] aside');
      const mobileExplorer = document.querySelector<HTMLDetailsElement>('[data-library-mobile-explorer="true"]');
      const pageScrollWidth = document.documentElement.scrollWidth;
      const initialVariant = demo?.getAttribute(LIBRARY_BROWSER_FIXTURE.variantAttribute) ?? '';
      const initialPresentation = demo ? readComputedPresentation(demo) : {};
      const initialBackground = initialPresentation.backgroundColor ?? '';

      checks.push({ id: 'detail-rendered', passed: Boolean(detail), detail: `detail=${Boolean(detail)}` });
      checks.push({ id: 'interactive-and-description-separated', passed: Boolean(interactiveArea && descriptionArea), detail: `interactive=${Boolean(interactiveArea)} description=${Boolean(descriptionArea)}` });
      checks.push({ id: 'page-fits-viewport', passed: pageScrollWidth <= window.innerWidth, detail: `scrollWidth=${pageScrollWidth} viewport=${window.innerWidth}` });
      checks.push({ id: 'local-scope-only', passed: Boolean(scope) && !document.documentElement.hasAttribute('data-ds-theme'), detail: `scope=${scope?.getAttribute('data-ds-theme') ?? 'missing'} rootTheme=${document.documentElement.getAttribute('data-ds-theme') ?? 'none'}` });
      checks.push({ id: 'usage-collapsed', passed: Boolean(usageDetails && !usageDetails.open), detail: `open=${usageDetails?.open ?? 'missing'}` });
      checks.push({ id: 'responsive-explorer', passed: window.innerWidth >= 1280 ? Boolean(desktopExplorer && window.getComputedStyle(desktopExplorer).display !== 'none') : Boolean(mobileExplorer && window.getComputedStyle(mobileExplorer).display !== 'none'), detail: `desktop=${desktopExplorer ? window.getComputedStyle(desktopExplorer).display : 'missing'} mobile=${mobileExplorer ? window.getComputedStyle(mobileExplorer).display : 'missing'}` });

      if (!demo || !variantControl) {
        checks.push({ id: 'variant-control-ready', passed: false, detail: 'demo or package-backed variant control is missing' });
        report(checks, { pageScrollWidth, initialVariant, initialBackground });
        return;
      }

      demo.style.setProperty('transition', 'none');
      variantControl.value = LIBRARY_BROWSER_FIXTURE.nextVariant;
      variantControl.dispatchEvent(new Event('change', { bubbles: true }));
      await waitForFrame();
      await waitForFrame();

      const nextVariant = demo.getAttribute(LIBRARY_BROWSER_FIXTURE.variantAttribute) ?? '';
      const nextPresentation = readComputedPresentation(demo);
      const nextBackground = nextPresentation.backgroundColor ?? '';
      const changedProperties = Object.keys(initialPresentation).filter((property) =>
        initialPresentation[property] !== nextPresentation[property]
      );
      const stylesheetText = Array.from(document.styleSheets).map((sheet) => {
        try {
          return Array.from(sheet.cssRules).map(({ cssText }) => cssText).join('\n');
        } catch {
          return '';
        }
      }).join('\n');
      checks.push({ id: 'variant-control-ready', passed: initialVariant === LIBRARY_BROWSER_FIXTURE.initialVariant, detail: `${LIBRARY_BROWSER_FIXTURE.variantAttribute}=${initialVariant}` });
      checks.push({ id: 'variant-updates-data-attribute', passed: nextVariant === LIBRARY_BROWSER_FIXTURE.nextVariant, detail: `${LIBRARY_BROWSER_FIXTURE.variantAttribute}: ${initialVariant} → ${nextVariant}` });
      checks.push({ id: 'variant-updates-package-style', passed: changedProperties.length > 0, detail: `${changedProperties.join(', ') || 'no computed property changed'}; background-color: ${initialBackground} → ${nextBackground}` });
      checks.push({ id: 'package-css-loaded', passed: stylesheetText.includes('.ds-button[data-variant-appearance'), detail: `buttonRule=${stylesheetText.includes('.ds-button[data-variant-appearance')} scopeToken=${scope ? window.getComputedStyle(scope).getPropertyValue('--ds-color-action-primary-default').trim() : 'missing'}` });
      checks.push({ id: 'package-token-css-loaded', passed: stylesheetText.includes('[data-ds-theme="theme.default"][data-ds-mode="light"]'), detail: `tokenRule=${stylesheetText.includes('[data-ds-theme="theme.default"][data-ds-mode="light"]')} styleSheets=${document.styleSheets.length}` });

      report(checks, {
        assetId: LIBRARY_BROWSER_FIXTURE.assetId,
        viewportWidth: window.innerWidth,
        pageScrollWidth,
        initialVariant,
        nextVariant,
        initialBackground,
        nextBackground,
        initialPresentation,
        nextPresentation,
        packageButtonCssLoaded: stylesheetText.includes('.ds-button[data-variant-appearance'),
        packageTokenCssLoaded: stylesheetText.includes('[data-ds-theme="theme.default"][data-ds-mode="light"]'),
        scopedActionToken: scope ? window.getComputedStyle(scope).getPropertyValue('--ds-color-action-primary-default').trim() : 'missing',
      });
    };

    void run().catch((error: unknown) => {
      const detail = error instanceof Error ? error.message : String(error);
      report([{ id: 'browser-harness-error', passed: false, detail }], {});
    });
  }, []);

  return <LibraryAssetDetailPage category="ui-patterns" assetSlug={LIBRARY_BROWSER_FIXTURE.slug} />;
}

const root = document.getElementById('root');
if (!root) throw new Error('Library browser verification root was not found.');
createRoot(root).render(<BrowserVerification />);
