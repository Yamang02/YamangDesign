import { CONTEXT_EXAMPLES, getComparisonExample, getContextExample, type ContextExample } from './context-catalog';
import { LayoutControlPanel } from '@app/pages/layouts/LayoutControlPanel';
import { LayoutPreviewControlsProvider } from '@app/context/LayoutPreviewControlsContext';
import styles from './contexts-surface.module.css';

interface ContextDetailPageProps {
  readonly contextId: string;
}

const COMPARISON_ROWS: readonly { readonly id: keyof ContextExample['comparison']; readonly label: string }[] = [
  { id: 'informationHierarchy', label: '정보 위계' },
  { id: 'visualEmphasis', label: '시각적 초점' },
  { id: 'responsiveBehavior', label: '좁은 화면' },
  { id: 'selectionGuidance', label: '선택 기준' },
];

function ContextDetailContent({ contextId }: ContextDetailPageProps) {
  const example = getContextExample(contextId);
  const comparisonExample = example ? getComparisonExample(example) : undefined;

  if (!example || !comparisonExample) {
    return (
      <div className={styles.notFound}>
        <p className={styles.eyebrow}>Workbench / Contexts</p>
        <h1 className={styles.title}>사례를 찾을 수 없습니다</h1>
        <p className={styles.description}>공개된 Context Example 목록에서 사례를 선택해 주세요.</p>
        <a className={styles.exampleLink} href="#/workbench/contexts">Contexts 목록</a>
      </div>
    );
  }

  return (
    <div className={styles.page} data-context-detail={example.id}>
      <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
        <a href="#/workbench/contexts">Contexts</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{example.title}</span>
      </nav>

      <header className={styles.intro}>
        <p className={styles.eyebrow}>Workbench / Contexts / {example.publicationStatus}</p>
        <h1 className={styles.title}>{example.title}</h1>
        <p className={styles.lede}>{example.useCase}</p>
        {example.id === 'admin-shell' && (
          <p className={styles.description}>데모 사용자와 표 데이터는 레이아웃 설명용 정적 예시이며 실제 관리 기능은 연결되어 있지 않습니다.</p>
        )}
      </header>

      <section className={styles.detailBlock} aria-labelledby="context-representative-title">
        <div className={styles.detailHeading}>
          <p className={styles.eyebrow}>대표 Example</p>
          <h2 className={styles.sectionHeading} id="context-representative-title">실제 화면</h2>
          <p className={styles.description}>{example.summary}</p>
        </div>
        <div className={styles.previewCanvas} data-context-preview={example.id}>
          {example.render({ showControls: false })}
        </div>
      </section>

      {example.supportsThemeControls && (
        <details className={styles.controls} data-context-controls>
          <summary>비교 조건 조정</summary>
          <div className={styles.controlsBody}>
            <p className={styles.description}>예제 화면에만 적용되는 시각 비교 조건입니다. 저장하거나 제품 동작을 편집하지 않습니다.</p>
            <LayoutControlPanel />
          </div>
        </details>
      )}

      <section className={styles.detailBlock} aria-labelledby="context-comparison-title">
        <div className={styles.detailHeading}>
          <p className={styles.eyebrow}>UI 비교</p>
          <h2 className={styles.sectionHeading} id="context-comparison-title">{example.title}와 {comparisonExample.title}</h2>
        </div>
        <div className={styles.detailBody}>
          <table className={styles.comparisonTable}>
            <thead>
              <tr>
                <th scope="col">비교 기준</th>
                <th scope="col">{example.title}</th>
                <th scope="col">{comparisonExample.title}</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.id}>
                  <th scope="row">{row.label}</th>
                  <td>{example.comparison[row.id]}</td>
                  <td>{comparisonExample.comparison[row.id]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={styles.description}>{example.useCase}</p>
          <a className={styles.exampleLink} href={`#/workbench/contexts/${comparisonExample.id}`}>
            {comparisonExample.title}와 화면 비교
          </a>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="context-related-title">
        <h2 className={styles.sectionHeading} id="context-related-title">다른 Context Examples</h2>
        <div className={styles.relatedGrid}>
          {CONTEXT_EXAMPLES.filter((candidate) => candidate.id !== example.id).map((candidate) => (
            <a className={`${styles.exampleCard} ${styles.exampleLink}`} key={candidate.id} href={`#/workbench/contexts/${candidate.id}`}>
              <span className={styles.status}>{candidate.publicationStatus}</span>
              <strong>{candidate.title}</strong>
              <span>{candidate.summary}</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

export function ContextDetailPage({ contextId }: ContextDetailPageProps) {
  return (
    <LayoutPreviewControlsProvider>
      <ContextDetailContent contextId={contextId} />
    </LayoutPreviewControlsProvider>
  );
}
