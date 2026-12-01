import { useEffect, useRef, useState, type CSSProperties, type Ref } from 'react';
import { getPreviewDisplayScale } from './preview-viewport-model';
import styles from './preview-viewport.module.css';

export interface PreviewViewportProps {
  readonly title: string;
  readonly logicalViewportWidth: number;
  readonly height?: number;
  readonly srcDoc: string;
  readonly side?: 'A' | 'B';
  readonly frameRef?: Ref<HTMLIFrameElement>;
  readonly onFrameLoad?: (frame: HTMLIFrameElement) => void;
}

export function PreviewViewport({
  title,
  logicalViewportWidth,
  height = 640,
  srcDoc,
  side,
  frameRef,
  onFrameLoad,
}: PreviewViewportProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [availableWidth, setAvailableWidth] = useState(0);
  const scale = getPreviewDisplayScale(logicalViewportWidth, availableWidth);
  const frameStyle: CSSProperties = {
    width: `${logicalViewportWidth}px`,
    height: `${height}px`,
    transform: `scale(${scale})`,
  };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setAvailableWidth(entry.contentRect.width);
    });
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      className={styles.preview}
      data-preview-side={side}
      data-logical-viewport-width={logicalViewportWidth}
      data-display-scale={scale.toFixed(3)}
      aria-label={title}
    >
      <div className={styles.previewHost} ref={hostRef}>
        <div className={styles.scaledFrame} style={{ width: logicalViewportWidth * scale, height: height * scale }}>
          <iframe
            ref={frameRef}
            className={styles.frame}
            title={title}
            width={logicalViewportWidth}
            height={height}
            sandbox="allow-same-origin"
            srcDoc={srcDoc}
            style={frameStyle}
            onLoad={(event) => onFrameLoad?.(event.currentTarget)}
            data-logical-width={logicalViewportWidth}
          />
        </div>
      </div>
      <p className={styles.viewportEvidence}>
        Logical width <output data-frame-inner-width="pending">iframe evaluates its own viewport</output> · display scale {scale.toFixed(3)}
      </p>
    </section>
  );
}
