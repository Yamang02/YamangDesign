import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { InspectorProvider } from '@app/context/InspectorContext';
import { LayoutPreviewControlsProvider } from '@app/context/LayoutPreviewControlsContext';
import { CONTEXT_EXAMPLES, CONTEXTS_PUBLIC_BUILD_MARKER, getContextExample } from './context-catalog';
import { ContextsRootPage } from './contexts-root-page';
import { ContextDetailPage } from './context-detail-page';

interface BrowserReport {
  readonly route: string;
  readonly renderedCaseIds: readonly string[];
  readonly legacyContentMatches: boolean;
  readonly controlsChangedPreview: boolean;
  readonly supportsThemeControls: boolean;
  readonly editorControlsFound: boolean;
}

function readPathFromLocation(): string {
  return window.location.hash.replace(/^#/, '') || '/workbench/contexts';
}

function encodeReport(report: BrowserReport): string {
  const encodedBytes = new TextEncoder().encode(JSON.stringify(report));
  let binary = '';

  encodedBytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return window.btoa(binary);
}

function normalizeText(element: Element | null): string {
  return (element?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

function findPaletteButtonGroup(root: ParentNode): HTMLElement | null {
  const paletteLabel = Array.from(root.querySelectorAll('span')).find((element) => element.textContent?.trim() === 'Palette (Brand)');
  return paletteLabel?.parentElement ?? null;
}

export function BrowserHarness() {
  const [route, setRoute] = useState(readPathFromLocation);
  const contextId = route.startsWith('/workbench/contexts/') ? route.split('/').at(-1) ?? '' : '';
  const example = getContextExample(contextId);

  useEffect(() => {
    const handleHashChange = () => setRoute(readPathFromLocation());
    window.addEventListener('hashchange', handleHashChange);

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.contextsBuildMarker = CONTEXTS_PUBLIC_BUILD_MARKER;
    const output = document.getElementById('context-browser-result');

    if (!output) return;

    const runChecks = async () => {
      const activeSurface = document.querySelector('[data-context-preview]');
      const legacyScreen = document.querySelector('[data-legacy-screen]');
      const isRoot = route === '/workbench/contexts';
      let legacyContentMatches = !isRoot;
      let controlsChangedPreview = false;

      if (isRoot) {
        const featured = document.querySelector('[data-featured-context="landing"] [data-featured-preview]');
        const links = document.querySelectorAll('[data-context-card]');
        if (!featured || links.length !== CONTEXT_EXAMPLES.length) throw new Error('Contexts root is missing its featured case or example list.');
      } else {
        if (!example || !activeSurface || !legacyScreen) throw new Error(`Context detail did not render for ${route}.`);
        legacyContentMatches = normalizeText(activeSurface) === normalizeText(legacyScreen);
        if (!legacyContentMatches) throw new Error(`Legacy content differs for ${example.id}.`);

        if (example.supportsThemeControls) {
          const controls = document.querySelector('[data-context-controls]');
          if (!(controls instanceof HTMLDetailsElement)) throw new Error(`Local controls are missing for ${example.id}.`);
          controls.open = true;
          const group = findPaletteButtonGroup(controls);
          const options = group ? Array.from(group.querySelectorAll('button')) : [];
          if (options.length < 2) throw new Error('Palette comparison options were not rendered.');
          const previousClass = options[1].className;
          options[1].click();
          await new Promise((resolve) => window.setTimeout(resolve, 80));
          controlsChangedPreview = options[1].className !== previousClass;
          if (!controlsChangedPreview) throw new Error(`A comparison control did not update for ${example.id}.`);
        }
      }

      const editorControlsFound = Array.from(document.querySelectorAll('button')).some((button) => {
        const label = button.textContent?.trim().toLowerCase() ?? '';
        return ['save', 'export', 'add block', 'delete block', '실행'].includes(label);
      });
      if (editorControlsFound) throw new Error('A product editor or execution control was rendered.');

      const report: BrowserReport = {
        route,
        renderedCaseIds: isRoot ? CONTEXT_EXAMPLES.map((item) => item.id) : [example?.id ?? ''],
        legacyContentMatches,
        controlsChangedPreview,
        supportsThemeControls: example?.supportsThemeControls ?? false,
        editorControlsFound,
      };
      output.dataset.status = 'passed';
      output.dataset.report = encodeReport(report);
      output.textContent = 'passed';
    };

    runChecks().catch((error: unknown) => {
      output.dataset.status = 'failed';
      output.textContent = error instanceof Error ? error.message : String(error);
    });
  }, [route, example]);

  return (
    <InspectorProvider>
      <nav aria-label="Browser verification routes">
        <a href="#/workbench/contexts">Contexts root</a>
        {CONTEXT_EXAMPLES.map((item) => <a key={item.id} href={`#/workbench/contexts/${item.id}`}>{item.title}</a>)}
      </nav>
      {route === '/workbench/contexts'
        ? <ContextsRootPage />
        : <>
            <ContextDetailPage contextId={contextId} />
            {example && (
              <div data-legacy-screen aria-hidden="true" hidden>
                <LayoutPreviewControlsProvider>
                  {example.render({ showControls: false })}
                </LayoutPreviewControlsProvider>
              </div>
            )}
          </>}
    </InspectorProvider>
  );
}

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Browser harness root is missing.');
// Context previews embed the routed Workbench Header, which needs a Router outside the app shell.
createRoot(rootElement).render(
  <MemoryRouter>
    <BrowserHarness />
  </MemoryRouter>,
);
