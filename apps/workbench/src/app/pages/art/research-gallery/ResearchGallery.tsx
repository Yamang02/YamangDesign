import { researchEntries, getResearchEntryHref, type ResearchCategory, type ResearchEntry } from './research-entries';
import styles from './ResearchGallery.module.css';

const categoryCopy: Record<ResearchCategory, { title: string; description: string }> = {
  craft: {
    title: 'Craft',
    description: 'CSS와 렌더링 기법을 실제 구현 예제와 함께 살펴봅니다.',
  },
  art: {
    title: 'Art',
    description: '작품에서 출발한 시각적 재해석과 인터랙션을 감상합니다.',
  },
};

const categories: ResearchCategory[] = ['craft', 'art'];

function ResearchCard({ entry }: Readonly<{ entry: ResearchEntry }>) {
  return (
    <a className={styles.card} href={getResearchEntryHref(entry)} data-research-entry={entry.id}>
      <div className={styles.visual}>
        {entry.imageUrl ? (
          <img className={styles.artImage} src={entry.imageUrl} alt={entry.imageAlt ?? ''} loading="eager" />
        ) : (
          <div className={`${styles.techniqueVisual} ${entry.id === 'border-image' ? styles.borderImageVisual : styles.pretextVisual}`} aria-hidden="true">
            <span className={styles.techniqueKicker}>RENDERING STUDY</span>
            <span className={styles.techniqueDisplay}>{entry.id === 'border-image' ? 'BORDER' : 'Aa'}</span>
            <span className={styles.techniqueCaption}>{entry.id === 'border-image' ? 'SLICE · REPEAT' : 'TEXT → CANVAS'}</span>
          </div>
        )}
        <span className={styles.cardCategory}>{entry.category === 'craft' ? 'Technique' : 'Artwork'}</span>
      </div>
      <div className={styles.cardCopy}>
        <div>
          <h3 className={styles.cardTitle}>{entry.title}</h3>
          <p className={styles.cardDescription}>{entry.description}</p>
        </div>
        <span className={styles.cardArrow} aria-hidden="true">↗</span>
      </div>
    </a>
  );
}

export function ResearchGallery({ category: selectedCategory }: Readonly<{ category?: ResearchCategory }> = {}) {
  const visibleCategories = selectedCategory ? [selectedCategory] : categories;

  return (
    <div className={styles.page} data-research-gallery={selectedCategory ?? 'all'}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>YAMANG DESIGN · RESEARCH</p>
        <h1 className={styles.title}>Research Gallery</h1>
        <p className={styles.lede}>
          표현 기법을 연구하고, 예술 작품을 디지털 화면에서 새롭게 해석합니다.
        </p>
      </header>

      <div className={styles.categories}>
        {visibleCategories.map((category) => {
          const entries = researchEntries.filter((entry) => entry.category === category);
          const copy = categoryCopy[category];
          return (
            <section className={styles.category} key={category} aria-labelledby={`research-${category}`}>
              <div className={styles.categoryHeading}>
                <div>
                  <p className={styles.categoryIndex}>{category === 'craft' ? '01 / METHOD' : '02 / ARTWORK'}</p>
                  <h2 className={styles.categoryTitle} id={`research-${category}`}>{copy.title}</h2>
                </div>
                <p className={styles.categoryDescription}>{copy.description}</p>
              </div>
              <div className={styles.grid}>
                {entries.map((entry) => <ResearchCard entry={entry} key={entry.id} />)}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
