import { useMemo } from 'react';
import type {
  ComparisonConditions,
  ComparisonMode,
  PreviewCondition,
  PreviewSide,
} from '@app/workbench-contract/contracts.type';
import { PreviewViewport } from './preview-viewport';
import styles from './preview-comparison.module.css';

export interface PreviewComparisonProps {
  readonly mode: ComparisonMode;
  readonly activeSide: PreviewSide;
  readonly conditions: ComparisonConditions;
  readonly onModeChange: (mode: ComparisonMode) => void;
  readonly onActiveSideChange: (side: PreviewSide) => void;
  readonly onConditionChange: (side: PreviewSide, condition: PreviewCondition) => void;
  readonly createSourceDocument: (side: PreviewSide, condition: PreviewCondition) => string;
  readonly onFrameLoad?: (side: PreviewSide, frame: HTMLIFrameElement) => void;
}

export function PreviewComparison({
  mode,
  activeSide,
  conditions,
  onModeChange,
  onActiveSideChange,
  onConditionChange,
  createSourceDocument,
  onFrameLoad,
}: PreviewComparisonProps) {
  const sides = useMemo<readonly PreviewSide[]>(() => mode === 'split' ? ['A', 'B'] : [activeSide], [activeSide, mode]);

  return (
    <section className={styles.comparison} aria-label="A/B preview comparison" data-comparison-mode={mode}>
      <div className={styles.comparisonToolbar} role="group" aria-label="Preview comparison mode">
        <button type="button" aria-pressed={mode === 'split'} onClick={() => onModeChange('split')}>Split</button>
        <button type="button" aria-pressed={mode === 'switch'} onClick={() => onModeChange('switch')}>Switch</button>
        {mode === 'switch' && (['A', 'B'] as const).map((side) => (
          <button key={side} type="button" aria-pressed={activeSide === side} onClick={() => onActiveSideChange(side)}>{side}</button>
        ))}
      </div>
      <div className={styles.previewGrid} data-visible-sides={sides.join(',')}>
        {sides.map((side) => {
          const condition = conditions[side];
          return (
            <div
              className={styles.pane}
              key={side}
              data-preview-pane={side}
              data-logical-width={condition.logicalViewportWidth}
              data-theme-document-id={condition.themeDocumentId ?? ''}
              data-mode-id={condition.modeId}
              data-density={condition.density}
            >
              <header className={styles.paneHeader}>
                <h2>Preview {side}</h2>
                <span>{condition.logicalViewportWidth}px logical viewport</span>
              </header>
              <label className={styles.widthControl}>
                Logical viewport width
                <input
                  type="number"
                  min={320}
                  value={condition.logicalViewportWidth}
                  onChange={(event) => {
                    const parsedWidth = Number(event.currentTarget.value);
                    if (Number.isFinite(parsedWidth) && parsedWidth >= 320) {
                      onConditionChange(side, { ...condition, logicalViewportWidth: parsedWidth });
                    }
                  }}
                />
              </label>
              <PreviewViewport
                title={`Preview ${side} independent viewport`}
                side={side}
                logicalViewportWidth={condition.logicalViewportWidth}
                srcDoc={createSourceDocument(side, condition)}
                onFrameLoad={(frame) => onFrameLoad?.(side, frame)}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
