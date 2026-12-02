import { useEffect, useRef, useState } from 'react';
import type { ComparisonState, PlaygroundComposition } from '@app/workbench-contract';
import { renderPreviewDocument } from './preview-document';
import styles from './playground.module.css';

const FRAME_HEIGHT = 680;

interface PreviewFrameProps {
  readonly composition: PlaygroundComposition;
  readonly comparison: ComparisonState;
  readonly side: 'A' | 'B';
  readonly previewEpoch: number;
}

export function PreviewFrame({ composition, comparison, side, previewEpoch }: PreviewFrameProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [availableWidth, setAvailableWidth] = useState(0);
  const condition = comparison.conditions[side];
  const scale = availableWidth > 0 ? Math.min(1, availableWidth / condition.logicalViewportWidth) : 1;
  const frameWidth = condition.logicalViewportWidth;
  const renderedDocument = renderPreviewDocument(composition, comparison, side);

  useEffect(() => {
    const viewportElement = viewportRef.current;
    if (!viewportElement) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setAvailableWidth(entry.contentRect.width);
    });
    observer.observe(viewportElement);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={viewportRef}
      className={styles.previewViewport}
      data-preview-pane={side}
      data-logical-viewport={frameWidth}
      data-display-scale={scale}
    >
      <div className={styles.previewFrameShell} style={{ width: frameWidth * scale, height: FRAME_HEIGHT * scale }}>
        <iframe
          key={`${side}-${previewEpoch}-${frameWidth}`}
          className={styles.previewFrame}
          title={`Composition preview ${side}, logical viewport ${frameWidth} pixels`}
          srcDoc={renderedDocument}
          sandbox="allow-scripts"
          name={`preview-${side}`}
          width={frameWidth}
          height={FRAME_HEIGHT}
          data-preview-frame={side}
          data-logical-viewport={frameWidth}
          style={{ width: frameWidth, height: FRAME_HEIGHT, transform: `scale(${scale})` }}
        />
      </div>
    </div>
  );
}
