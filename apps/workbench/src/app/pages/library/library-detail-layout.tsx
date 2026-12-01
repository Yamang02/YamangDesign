import type { ReactNode } from 'react';
import styles from './library-page.module.css';

interface LibraryDetailLayoutProps {
  readonly explorer: ReactNode;
  readonly main: ReactNode;
  readonly inspector: ReactNode;
  readonly description: ReactNode;
}

/** Local P15 panel boundary; P22 can replace this shell with the shared Panel surface. */
export function LibraryDetailLayout({ explorer, main, inspector, description }: LibraryDetailLayoutProps) {
  return (
    <div className={styles.detailWorkspace} data-library-detail-layout="true">
      <aside className={styles.desktopExplorer} aria-label="Library explorer">{explorer}</aside>
      <details className={styles.mobileExplorer} data-library-mobile-explorer="true">
        <summary>Browse Library</summary>
        <div className={styles.mobilePanel}>{explorer}</div>
      </details>
      <section className={styles.mainSurface} aria-label="Library main surface">{main}</section>
      <aside className={styles.desktopInspector} aria-label="Asset inspector">{inspector}</aside>
      <details className={styles.mobileInspector}>
        <summary>Asset inspector</summary>
        <div className={styles.mobilePanel}>{inspector}</div>
      </details>
      <section className={styles.descriptionSurface} aria-label="Asset description">{description}</section>
    </div>
  );
}
