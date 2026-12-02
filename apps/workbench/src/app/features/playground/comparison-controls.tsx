import type { ComparisonState, PreviewCondition, PreviewSide } from '@app/workbench-contract';
import styles from './playground.module.css';

interface ComparisonControlsProps {
  readonly comparison: ComparisonState;
  readonly activeSide: PreviewSide;
  readonly onChange: (side: PreviewSide, patch: Partial<PreviewCondition>) => void;
  readonly onActivateSide: (side: PreviewSide) => void;
}

function ConditionCard({
  side,
  condition,
  isActive,
  onChange,
  onActivate,
}: {
  readonly side: PreviewSide;
  readonly condition: PreviewCondition;
  readonly isActive: boolean;
  readonly onChange: (side: PreviewSide, patch: Partial<PreviewCondition>) => void;
  readonly onActivate: (side: PreviewSide) => void;
}) {
  return (
    <fieldset className={`${styles.conditionCard} ${isActive ? styles.conditionCardActive : ''}`}>
      <legend>
        <button type="button" className={styles.conditionSideButton} aria-pressed={isActive} onClick={() => onActivate(side)}>
          Side {side}
        </button>
      </legend>
      <label className={styles.conditionField}>
        Theme
        <select
          aria-label={`Side ${side} theme`}
          data-testid={`condition-${side}-theme`}
          value={condition.themeDocumentId ?? ''}
          onChange={(event) => onChange(side, { themeDocumentId: event.target.value || null })}
        >
          <option value="">No theme</option>
          <option value="theme-warm-studio">Warm Studio</option>
          <option value="theme-forest">Forest</option>
        </select>
      </label>
      <label className={styles.conditionField}>
        Mode
        <select
          aria-label={`Side ${side} mode`}
          data-testid={`condition-${side}-mode`}
          value={condition.modeId}
          onChange={(event) => onChange(side, { modeId: event.target.value })}
        >
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
      <label className={styles.conditionField}>
        Density
        <select
          aria-label={`Side ${side} density`}
          data-testid={`condition-${side}-density`}
          value={condition.density}
          onChange={(event) => onChange(side, { density: event.target.value })}
        >
          <option value="comfortable">Comfortable</option>
          <option value="compact">Compact</option>
        </select>
      </label>
      <label className={styles.conditionField}>
        Viewport (px)
        <input
          aria-label={`Side ${side} logical viewport`}
          data-testid={`condition-${side}-viewport`}
          type="number"
          min={320}
          max={1920}
          step={1}
          value={condition.logicalViewportWidth}
          onChange={(event) => {
            const parsedValue = Number.parseInt(event.target.value, 10);
            if (Number.isFinite(parsedValue)) onChange(side, { logicalViewportWidth: Math.max(320, Math.min(1920, parsedValue)) });
          }}
        />
      </label>
    </fieldset>
  );
}

export function ComparisonControls({ comparison, activeSide, onChange, onActivateSide }: ComparisonControlsProps) {
  return (
    <div className={styles.comparisonControls} aria-label="Independent A/B preview conditions">
      <ConditionCard side="A" condition={comparison.conditions.A} isActive={activeSide === 'A'} onChange={onChange} onActivate={onActivateSide} />
      <ConditionCard side="B" condition={comparison.conditions.B} isActive={activeSide === 'B'} onChange={onChange} onActivate={onActivateSide} />
    </div>
  );
}
