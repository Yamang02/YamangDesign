/** P08 verification page with Candidate Package resolver-to-browser evidence. */
import { sliceTokenNames } from '@yamang/design/experimental/contract';
import { VerificationWorkbench } from '@app/verification';
import { resolveSpecimenTheme } from './integration-model';
import styles from './verification-surface.module.css';

const verificationTheme = resolveSpecimenTheme();

function measurePackageScope(scope: HTMLElement | null): void {
  if (!scope) return;
  const computed = window.getComputedStyle(scope);
  const rows = Array.from(scope.querySelectorAll<HTMLElement>('[data-p10-package-token="true"]'));
  let matchCount = 0;

  for (const row of rows) {
    const tokenName = row.dataset.tokenName ?? '';
    const expected = row.dataset.expectedValue ?? '';
    const actual = computed.getPropertyValue(tokenName).trim();
    const isMatch = actual === expected;
    row.dataset.actualValue = actual;
    row.dataset.match = String(isMatch);
    const actualCell = row.querySelector<HTMLElement>('[data-actual-value-cell="true"]');
    const statusCell = row.querySelector<HTMLElement>('[data-match-status-cell="true"]');
    if (actualCell) actualCell.textContent = actual || 'unresolved';
    if (statusCell) statusCell.textContent = isMatch ? 'Match' : 'Mismatch';
    if (isMatch) matchCount += 1;
  }

  const page = document.querySelector<HTMLElement>('[data-p10-verification="true"]');
  const summary = scope.querySelector<HTMLElement>('[data-p10-match-summary="true"]');
  if (page) page.dataset.p10MatchCount = String(matchCount);
  if (summary) summary.textContent = `${matchCount}/${rows.length} token match`;
}

export function VerificationSurface() {
  return (
    <div
      className={styles.page}
      data-p10-verification="true"
      data-ds-theme={verificationTheme.themeId}
      data-ds-mode={verificationTheme.modeId}
      data-p10-expected-count={sliceTokenNames.length}
      data-p10-match-count="0"
    >
      <style>{verificationTheme.cssText}</style>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Workbench · P08 + P10</p>
        <h1>Verification Workbench</h1>
        <p>Package Resolver가 기대하는 전체 Slice 값과 이 scope에 실제 적용된 CSS 변수를 비교합니다.</p>
      </header>
      <section
        className={styles.packageEvidence}
        ref={measurePackageScope}
        data-p10-verification-scope="true"
        data-ds-theme={verificationTheme.themeId}
        data-ds-mode={verificationTheme.modeId}
      >
        <h2>Package token resolution</h2>
        <p role="status" data-p10-match-summary="true">pending/{sliceTokenNames.length} token match</p>
        <div className={styles.tokenScroller}>
          <table className="ds-table" data-variant-density="compact">
            <thead className="ds-table__head">
              <tr><th className="ds-table__header-cell" scope="col">Variable</th><th className="ds-table__header-cell" scope="col">Resolver expected</th><th className="ds-table__header-cell" scope="col">Computed actual</th><th className="ds-table__header-cell" scope="col">Result</th></tr>
            </thead>
            <tbody className="ds-table__body">
              {sliceTokenNames.map((tokenName) => {
                const expected = verificationTheme.resolvedTheme.cssVariables[tokenName];
                return (
                  <tr
                    key={tokenName}
                    data-p10-package-token="true"
                    data-token-name={tokenName}
                    data-expected-value={expected}
                    data-actual-value=""
                    data-match="false"
                  >
                    <th className="ds-table__header-cell" scope="row"><code>{tokenName}</code></th>
                    <td className="ds-table__cell">{expected}</td>
                    <td className="ds-table__cell" data-actual-value-cell="true">pending</td>
                    <td className="ds-table__cell" data-match-status-cell="true">pending</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <section className={styles.p08Section} aria-label="P08 scope and responsive verification">
        <VerificationWorkbench />
      </section>
    </div>
  );
}
