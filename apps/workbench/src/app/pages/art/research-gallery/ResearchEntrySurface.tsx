import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react';
import { researchEntries, type ResearchEntryId } from './research-entries';
import styles from './ResearchEntrySurface.module.css';

const entrySurfaces = Object.fromEntries(
  researchEntries.map((entry) => [entry.id, lazy(entry.loadSurface)]),
) as Record<ResearchEntryId, LazyExoticComponent<ComponentType>>;

export function ResearchEntrySurface({ entryId }: Readonly<{ entryId: ResearchEntryId | string }>) {
  const entry = researchEntries.find((candidate) => candidate.id === entryId);

  if (!entry) {
    return (
      <section className={styles.notFound} role="alert">
        <h1>Research entry not found</h1>
        <a href="#/research">Back to Research Gallery</a>
      </section>
    );
  }

  const EntrySurface = entrySurfaces[entry.id];
  const content = (
    <Suspense fallback={<div className={styles.loading} role="status">Loading research surface…</div>}>
      <EntrySurface />
    </Suspense>
  );

  if (entry.category === 'art') {
    return <div className={styles.artSurface} data-research-entry-surface={entry.id}>{content}</div>;
  }

  return (
    <div className={styles.craftSurface} data-research-entry-surface={entry.id}>
      <a className={styles.backLink} href="#/research">← Research Gallery</a>
      {content}
    </div>
  );
}
