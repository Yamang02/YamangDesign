import { useCallback, useEffect, useRef, useState, type ChangeEvent, type CSSProperties } from 'react';
import styles from './verification-workbench.module.css';
import {
  LOGICAL_VIEWPORT_WIDTHS,
  PREVIEW_SIDE_IDS,
  buildScopeChain,
  compareTokenValues,
  createInitialSideConditions,
  getDefaultComparisonMode,
  getDisplayScale,
  getExpectedMediaMatches,
  getExpectedTokenValues,
  getResponsiveTier,
  getVisibleSides,
  updateSideConditions,
  type ComparisonMode,
  type PreviewCondition,
  type PreviewSideId,
  type ScopeDescriptor,
  type SideConditions,
  type TokenValues,
} from './preview-model';
import { buildPreviewDocument, PREVIEW_TOKEN_NAMES } from './fixtures/preview-fixture';

const PREVIEW_FRAME_HEIGHT = 340;

interface InspectionSnapshot {
  readonly actualValues: TokenValues;
  readonly comparisons: ReturnType<typeof compareTokenValues>;
  readonly scopeChain: ReturnType<typeof buildScopeChain>;
  readonly frameWidth: number;
  readonly mediaQueries: {
    readonly md: boolean;
    readonly lg: boolean;
    readonly cssTier: string;
  };
  readonly declarationLocations: Readonly<Record<string, string>>;
}

interface PreviewPaneProps {
  readonly side: PreviewSideId;
  readonly condition: PreviewCondition;
  readonly onConditionChange: (changes: Partial<PreviewCondition>) => void;
}

export interface VerificationWorkbenchProps {
  readonly initialSideConditions?: SideConditions;
  readonly initialComparisonMode?: ComparisonMode;
  readonly initialSelectedSide?: PreviewSideId;
}

type ScaledFrameStyle = CSSProperties & {
  readonly '--preview-scale': number;
  readonly '--preview-viewport-width': string;
};

function describeElement(element: Element): string {
  const theme = element.getAttribute('data-ds-theme');
  const mode = element.getAttribute('data-ds-mode');

  if (theme && mode) return `[data-ds-theme="${theme}"][data-ds-mode="${mode}"]`;
  if (element.id === 'verification-target') return '#verification-target (대상 specimen)';
  return element.tagName.toLowerCase();
}

function findDeclarationLocation(target: Element, variableName: string): string {
  let currentElement: Element | null = target;

  while (currentElement) {
    let declarationLocation: string | null = null;

    for (const styleSheet of Array.from(target.ownerDocument.styleSheets)) {
      for (const cssRule of Array.from(styleSheet.cssRules)) {
        if (cssRule.type !== CSSRule.STYLE_RULE) continue;

        const styleRule = cssRule as CSSStyleRule;
        if (
          currentElement.matches(styleRule.selectorText) &&
          styleRule.style.getPropertyValue(variableName).trim().length > 0
        ) {
          declarationLocation = `iframe fixture <style> · ${styleRule.selectorText} · ${describeElement(currentElement)}`;
        }
      }
    }

    if (declarationLocation) return declarationLocation;

    currentElement = currentElement.parentElement;
  }

  return '선언 위치를 찾지 못함';
}

function inspectPreviewFrame(
  iframe: HTMLIFrameElement,
  condition: PreviewCondition,
): InspectionSnapshot | null {
  const previewDocument = iframe.contentDocument;
  const previewWindow = iframe.contentWindow;
  const target = previewDocument?.getElementById('verification-target');

  if (!previewDocument || !previewWindow || !target) return null;

  const computedStyle = previewWindow.getComputedStyle(target);
  const actualValues = Object.fromEntries(
    PREVIEW_TOKEN_NAMES.map((variableName) => [
      variableName,
      computedStyle.getPropertyValue(variableName).trim(),
    ]),
  );
  const ancestors: ScopeDescriptor[] = [];

  for (let element: Element | null = target; element; element = element.parentElement) {
    const theme = element.getAttribute('data-ds-theme');
    const mode = element.getAttribute('data-ds-mode');

    if (theme && mode) {
      ancestors.unshift({
        theme,
        mode,
        selector: `[data-ds-theme="${theme}"][data-ds-mode="${mode}"]`,
      });
    }
  }

  return {
    actualValues,
    comparisons: compareTokenValues(getExpectedTokenValues(condition), actualValues),
    scopeChain: buildScopeChain(ancestors),
    frameWidth: previewWindow.innerWidth,
    mediaQueries: {
      md: previewWindow.matchMedia('(min-width: 768px)').matches,
      lg: previewWindow.matchMedia('(min-width: 1024px)').matches,
      cssTier: computedStyle.getPropertyValue('--verification-media-tier').trim(),
    },
    declarationLocations: Object.fromEntries(
      PREVIEW_TOKEN_NAMES.map((variableName) => [
        variableName,
        findDeclarationLocation(target, variableName),
      ]),
    ),
  };
}

function PreviewPane({ side, condition, onConditionChange }: PreviewPaneProps) {
  const frameHostRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [availableWidth, setAvailableWidth] = useState(0);
  const [inspection, setInspection] = useState<InspectionSnapshot | null>(null);
  const frameScale = getDisplayScale(condition.viewportWidth, availableWidth);
  const expectedTier = getResponsiveTier(condition.viewportWidth);
  const expectedMediaMatches = getExpectedMediaMatches(condition.viewportWidth);

  const refreshInspection = useCallback(() => {
    if (!iframeRef.current) return;

    window.requestAnimationFrame(() => {
      if (!iframeRef.current) return;
      setInspection(inspectPreviewFrame(iframeRef.current, condition));
    });
  }, [condition]);

  useEffect(() => {
    const frameHost = frameHostRef.current;
    if (!frameHost) return;

    const observer = new ResizeObserver(([entry]) => {
      if (entry) setAvailableWidth(entry.contentRect.width);
    });
    observer.observe(frameHost);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const previewFrame = iframeRef.current;
    if (!previewFrame) return;

    const previewWindow = previewFrame.contentWindow;
    const observer = new ResizeObserver(refreshInspection);
    observer.observe(previewFrame);
    previewWindow?.addEventListener('resize', refreshInspection);

    return () => {
      observer.disconnect();
      previewWindow?.removeEventListener('resize', refreshInspection);
    };
  }, [refreshInspection]);

  useEffect(() => {
    const animationFrameId = window.requestAnimationFrame(refreshInspection);
    return () => window.cancelAnimationFrame(animationFrameId);
  }, [refreshInspection]);

  useEffect(() => {
    const expectedValues = getExpectedTokenValues(condition);
    const expectedTheme = condition.isNestedThemeEnabled ? 'fixture-nested' : 'fixture-base';
    let attempts = 0;
    const intervalId = window.setInterval(() => {
      attempts += 1;
      const previewFrame = iframeRef.current;
      if (!previewFrame) return;

      const snapshot = inspectPreviewFrame(previewFrame, condition);
      if (!snapshot) return;

      setInspection((current) => {
        if (
          current?.frameWidth === snapshot.frameWidth &&
          current.mediaQueries.cssTier === snapshot.mediaQueries.cssTier &&
          current.actualValues['--ds-spacing-4'] === snapshot.actualValues['--ds-spacing-4']
        ) return current;
        return snapshot;
      });

      const isCurrent = snapshot.frameWidth === condition.viewportWidth &&
        snapshot.scopeChain.nearest?.theme === expectedTheme &&
        snapshot.actualValues['--ds-spacing-4'] === expectedValues['--ds-spacing-4'];
      if (isCurrent || attempts >= 40) window.clearInterval(intervalId);
    }, 50);

    return () => window.clearInterval(intervalId);
  }, [condition]);

  const handleViewportChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextWidth = Number(event.currentTarget.value);
    const viewportWidth = LOGICAL_VIEWPORT_WIDTHS.find((candidate) => candidate === nextWidth);
    if (viewportWidth !== undefined) onConditionChange({ viewportWidth });
  };

  return (
    <section
      className={styles.previewPane}
      aria-labelledby={`preview-heading-${side}`}
      data-preview-pane={side}
      data-logical-width={condition.viewportWidth}
      data-nested-theme={String(condition.isNestedThemeEnabled)}
      data-local-override={String(condition.isLocalOverrideEnabled)}
      data-fixture-mismatch={String(condition.isFixtureMismatchEnabled)}
      data-host-window-width={window.innerWidth}
      data-display-scale={frameScale.toFixed(3)}
      data-frame-width={inspection?.frameWidth}
      data-match-media-md={inspection ? String(inspection.mediaQueries.md) : undefined}
      data-match-media-lg={inspection ? String(inspection.mediaQueries.lg) : undefined}
      data-css-media-tier={inspection?.mediaQueries.cssTier}
      data-nearest-theme={inspection?.scopeChain.nearest?.theme}
      data-nearest-mode={inspection?.scopeChain.nearest?.mode}
      data-scope-chain={inspection?.scopeChain.chain.map(({ theme, mode }) => `${theme}/${mode}`).join(' > ')}
      data-inspection-ready={String(Boolean(inspection))}
    >
      <header className={styles.paneHeader}>
        <div>
          <h2 id={`preview-heading-${side}`} className={styles.paneTitle}>Preview {side}</h2>
          <p className={styles.paneDescription}>iframe 문서 폭으로 반응형 조건을 평가합니다.</p>
        </div>
        <span className={styles.logicalWidthBadge}>{condition.viewportWidth}px 논리 폭</span>
      </header>

      <div className={styles.previewControls}>
        <label className={styles.viewportControl}>
          논리 viewport 폭
          <select value={condition.viewportWidth} onChange={handleViewportChange}>
            {LOGICAL_VIEWPORT_WIDTHS.map((viewportWidth) => (
              <option key={viewportWidth} value={viewportWidth}>{viewportWidth}px</option>
            ))}
          </select>
        </label>
        <label className={styles.checkControl}>
          <input
            type="checkbox"
            checked={condition.isNestedThemeEnabled}
            onChange={(event) => onConditionChange({ isNestedThemeEnabled: event.currentTarget.checked })}
          />
          중첩 Theme scope
        </label>
        <label className={styles.checkControl}>
          <input
            type="checkbox"
            checked={condition.isLocalOverrideEnabled}
            onChange={(event) => onConditionChange({ isLocalOverrideEnabled: event.currentTarget.checked })}
          />
          대상 요소 국소 override
        </label>
      </div>

      <div className={styles.previewFrameHost} ref={frameHostRef}>
        <div
          className={styles.scaledFrame}
          style={{
            width: condition.viewportWidth * frameScale,
            height: PREVIEW_FRAME_HEIGHT * frameScale,
          }}
        >
          <iframe
            key={`${side}-${condition.viewportWidth}-${condition.isNestedThemeEnabled}-${condition.isLocalOverrideEnabled}-${condition.isFixtureMismatchEnabled}`}
            ref={iframeRef}
            className={styles.previewFrame}
            title={`Preview ${side} 독립 viewport`}
            width={condition.viewportWidth}
            height={PREVIEW_FRAME_HEIGHT}
            sandbox="allow-same-origin"
            srcDoc={buildPreviewDocument(side, condition)}
            style={{
              '--preview-scale': frameScale,
              '--preview-viewport-width': `${condition.viewportWidth}px`,
            } as ScaledFrameStyle}
            onLoad={refreshInspection}
          />
        </div>
      </div>

      <section className={styles.inspector} aria-label={`Preview ${side} scope inspector`}>
        <h3 className={styles.inspectorTitle}>대상 Scope Inspector</h3>
        {inspection ? (
          <>
            <p className={styles.inspectorTarget}>대상: <code>#verification-target</code> · scope card specimen</p>
            <p className={styles.scopeChain}>
              Scope chain: {inspection.scopeChain.chain.length > 0
                ? inspection.scopeChain.chain.map(({ selector }) => selector).join(' → ')
                : 'data-ds-theme scope 없음'}
            </p>
            <p className={styles.scopeChain}>
              가까운 scope: {inspection.scopeChain.nearest?.selector ?? '없음'}
            </p>
            <p className={styles.viewportEvidence}>
              host innerWidth {window.innerWidth}px · iframe innerWidth {inspection.frameWidth}px · 표시 scale {frameScale.toFixed(3)} · matchMedia md {String(inspection.mediaQueries.md)} / lg {String(inspection.mediaQueries.lg)} · CSS @media {inspection.mediaQueries.cssTier}
              {inspection.frameWidth === condition.viewportWidth &&
              inspection.mediaQueries.md === expectedMediaMatches.md &&
              inspection.mediaQueries.lg === expectedMediaMatches.lg &&
              inspection.mediaQueries.cssTier === expectedTier
                ? ' · 논리 폭 일치'
                : ' · 논리 폭 불일치'}
            </p>
            <div className={styles.tableScroller}>
              <table className={styles.tokenTable}>
                <thead>
                  <tr>
                    <th scope="col">--ds-* 변수</th>
                    <th scope="col">Resolver fixture 기대값</th>
                    <th scope="col">getComputedStyle 실제 적용값</th>
                    <th scope="col">선언 위치</th>
                    <th scope="col">비교</th>
                  </tr>
                </thead>
                <tbody>
                  {inspection.comparisons.map((comparison) => (
                    <tr
                      key={comparison.variableName}
                      data-token-name={comparison.variableName}
                      data-expected-value={comparison.expectedValue}
                      data-actual-value={comparison.actualValue}
                      data-match={String(comparison.isMatch)}
                      data-declaration-location={inspection.declarationLocations[comparison.variableName]}
                    >
                      <th scope="row"><code>{comparison.variableName}</code></th>
                      <td><code>{comparison.expectedValue || '미정의'}</code></td>
                      <td><code>{comparison.actualValue || '미정의'}</code></td>
                      <td className={styles.declarationCell}>{inspection.declarationLocations[comparison.variableName]}</td>
                      <td>
                        <span className={comparison.isMatch ? styles.matchStatus : styles.mismatchStatus}>
                          {comparison.isMatch ? '일치' : '불일치'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : <p className={styles.pendingMessage}>iframe specimen을 읽는 중입니다.</p>}
      </section>
    </section>
  );
}

export function VerificationWorkbench({
  initialSideConditions = createInitialSideConditions(),
  initialComparisonMode,
  initialSelectedSide = 'A',
}: VerificationWorkbenchProps) {
  const [sideConditions, setSideConditions] = useState<SideConditions>(() => initialSideConditions);
  const [comparisonMode, setComparisonMode] = useState<ComparisonMode>(() =>
    initialComparisonMode ?? getDefaultComparisonMode(window.innerWidth),
  );
  const [selectedSide, setSelectedSide] = useState<PreviewSideId>(initialSelectedSide);
  const visibleSides = getVisibleSides(comparisonMode, selectedSide);

  const handleConditionChange = (side: PreviewSideId, changes: Partial<PreviewCondition>) => {
    setSideConditions((current) => updateSideConditions(current, side, changes));
  };

  return (
    <main className={styles.workbench}>
      <header className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>E33 · P08</p>
          <h1 className={styles.pageTitle}>Preview & Scope Inspector 검증</h1>
          <p className={styles.pageDescription}>
            독립 iframe viewport의 실제 media query와 specimen 대상 요소의 scope token 적용값을 확인합니다.
          </p>
        </div>
        <div className={styles.comparisonControls} aria-label="A/B 비교 표시 방식">
          <div className={styles.modeToggle} role="group" aria-label="비교 표시 방식">
            <button
              type="button"
              aria-pressed={comparisonMode === 'split'}
              onClick={() => setComparisonMode('split')}
            >
              Split
            </button>
            <button
              type="button"
              aria-pressed={comparisonMode === 'switch'}
              onClick={() => setComparisonMode('switch')}
            >
              Switch
            </button>
          </div>
          {comparisonMode === 'switch' && (
            <div className={styles.sideToggle} role="group" aria-label="비교 대상">
              {PREVIEW_SIDE_IDS.map((side) => (
                <button
                  key={side}
                  type="button"
                  aria-pressed={selectedSide === side}
                  onClick={() => setSelectedSide(side)}
                >
                  {side}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      <p className={styles.independenceNote}>
        표시 축소는 iframe 내부 문서의 논리 폭에 영향을 주지 않습니다. A와 B의 폭, 중첩 Theme, 국소 override 상태는 각각 유지됩니다.
      </p>

      <div className={styles.previewGrid} data-mode={comparisonMode} data-comparison-mode={comparisonMode}>
        {visibleSides.map((side) => (
          <PreviewPane
            key={side}
            side={side}
            condition={sideConditions[side]}
            onConditionChange={(changes) => handleConditionChange(side, changes)}
          />
        ))}
      </div>
    </main>
  );
}
