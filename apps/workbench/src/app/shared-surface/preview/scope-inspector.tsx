import type { ScopeInspectionSnapshot, ThemeScopeReference } from '@app/workbench-contract/contracts.type';
import styles from './scope-inspector.module.css';

export interface ScopeInspectorProps {
  readonly snapshot: ScopeInspectionSnapshot | null;
  readonly error?: string;
  readonly title?: string;
}

export function ScopeInspector({ snapshot, error, title = 'Scope Inspector' }: ScopeInspectorProps) {
  return (
    <section className={styles.inspector} aria-label={title} data-inspection-ready={String(snapshot !== null)}>
      <h2>{title}</h2>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {!error && !snapshot && <p className={styles.pending}>Choose a preview target to inspect its computed scope values.</p>}
      {snapshot && (
        <>
          <p className={styles.target}>Target <code>{snapshot.target.targetId}</code> · Preview <code>{snapshot.target.previewId}</code>{snapshot.target.side && <> · Side {snapshot.target.side}</>}</p>
          <h3>Nested scope chain</h3>
          {snapshot.scopeChain.length > 0
            ? <ol className={styles.scopeChain}>{snapshot.scopeChain.map((scope) => <ScopeChainItem key={scope.scopeId} scope={scope} />)}</ol>
            : <p className={styles.pending}>No theme scopes found.</p>}
          <div className={styles.tableScroller}>
            <table>
              <thead><tr><th scope="col">Token</th><th scope="col">Resolver expected</th><th scope="col">Computed actual</th><th scope="col">Nearest declaration</th><th scope="col">Match</th></tr></thead>
              <tbody>
                {snapshot.tokens.map((token) => (
                  <tr key={token.tokenName} data-token-name={token.tokenName} data-expected-value={token.expectedValue ?? ''} data-actual-value={token.actualValue ?? ''} data-match={String(token.isMatch)}>
                    <th scope="row"><code>{token.tokenName}</code></th>
                    <td><code>{token.expectedValue ?? 'Not provided'}</code></td>
                    <td><code>{token.actualValue ?? 'Unavailable'}</code></td>
                    <td>{token.nearestScopeId ?? 'Declaration not found'}</td>
                    <td>{token.isMatch === undefined ? 'Not compared' : token.isMatch ? 'Match' : 'Mismatch'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

function ScopeChainItem({ scope }: { readonly scope: ThemeScopeReference }) {
  return <li data-scope-id={scope.scopeId}><code>{scope.selector}</code> · {scope.themeDocumentId} / {scope.modeId}</li>;
}

