import { CONTEXT_EXAMPLES, CONTEXTS_PUBLIC_BUILD_MARKER } from './context-catalog';
import { LayoutPreviewControlsProvider } from '@app/context/LayoutPreviewControlsContext';
import styles from './contexts-surface.module.css';

function ContextsRootContent() {
  const featured = CONTEXT_EXAMPLES.find((example) => example.id === 'landing');

  if (!featured) {
    return (
      <div className={styles.notFound}>
        <h1 className={styles.title}>Contexts</h1>
        <p className={styles.description}>현재 공개된 대표 Example이 없습니다.</p>
      </div>
    );
  }

  return (
    <div className={styles.page} data-contexts-build-marker={CONTEXTS_PUBLIC_BUILD_MARKER}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>Workbench / Contexts</p>
        <h1 className={styles.title}>Contexts</h1>
        <p className={styles.lede}>
          사전 정의된 UI 조합을 비교하며 레이아웃과 디자인 선택이 사용 흐름에 미치는 영향을 살펴봅니다.
          각 화면은 설명과 비교를 위한 예제입니다.
        </p>
      </header>

      <section className={styles.featured} aria-labelledby="contexts-featured-title" data-featured-context={featured.id}>
        <div className={styles.featuredCopy}>
          <div className={styles.cardHeader}>
            <p className={styles.eyebrow}>대표 Example</p>
            <span className={styles.status}>{featured.publicationStatus}</span>
          </div>
          <h2 className={styles.featuredHeading} id="contexts-featured-title">{featured.title}</h2>
          <p className={styles.description}>{featured.useCase}</p>
          <a className={styles.exampleLink} href={`#/workbench/contexts/${featured.id}`} data-context-link={featured.id}>
            {featured.title} 사례 보기
          </a>
        </div>
        <section className={styles.previewFrame} aria-label={`${featured.title} 대표 UI`} data-featured-preview>
          {featured.render({ showControls: false })}
        </section>
      </section>

      <section className={styles.section} aria-labelledby="contexts-example-list-title">
        <div>
          <p className={styles.eyebrow}>공개 Examples</p>
          <h2 className={styles.sectionHeading} id="contexts-example-list-title">사례 목록</h2>
        </div>
        <div className={styles.exampleGrid}>
          {CONTEXT_EXAMPLES.map((example) => (
            <article className={styles.exampleCard} key={example.id} data-context-card={example.id}>
              <div className={styles.cardHeader}>
                <h3 className={styles.detailSubheading}>{example.title}</h3>
                <span className={styles.status}>{example.publicationStatus}</span>
              </div>
              <p className={styles.description}>{example.summary}</p>
              <a className={styles.exampleLink} href={`#/workbench/contexts/${example.id}`} data-context-link={example.id}>
                {example.title} 살펴보기
              </a>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export function ContextsRootPage() {
  return (
    <LayoutPreviewControlsProvider>
      <ContextsRootContent />
    </LayoutPreviewControlsProvider>
  );
}
