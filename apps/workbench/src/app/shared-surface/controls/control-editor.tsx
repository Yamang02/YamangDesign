import { useId, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import type {
  ControlDefinition,
  ControlScalar,
  ControlValueChange,
} from '@app/workbench-contract/contracts.type';
import styles from './control-editor.module.css';
import { getColorPickerValue, validateControlValue } from './control-validation';

export interface ControlEditorProps {
  readonly definitions: readonly ControlDefinition[];
  readonly onValueChange: (change: ControlValueChange) => void;
}

interface ControlFieldProps {
  readonly definition: ControlDefinition;
  readonly onValueChange: (change: ControlValueChange) => void;
}

interface ControlDraftState {
  readonly definitionId: string;
  readonly sourceValue: ControlScalar;
  readonly value: ControlScalar;
  readonly error: string | null;
}

export function ControlEditor({ definitions, onValueChange }: ControlEditorProps) {
  return (
    <div className={styles.controlList}>
      {definitions.map((definition) => (
        <ControlField key={definition.id} definition={definition} onValueChange={onValueChange} />
      ))}
    </div>
  );
}

function ControlField({ definition, onValueChange }: ControlFieldProps) {
  const inputId = useId();
  const errorId = useId();
  const [draftState, setDraftState] = useState<ControlDraftState>(() => ({
    definitionId: definition.id,
    sourceValue: definition.value,
    value: definition.value,
    error: null,
  }));
  if (draftState.definitionId !== definition.id || !Object.is(draftState.sourceValue, definition.value)) {
    setDraftState({ definitionId: definition.id, sourceValue: definition.value, value: definition.value, error: null });
  }
  const draftValue = draftState.definitionId === definition.id && Object.is(draftState.sourceValue, definition.value)
    ? draftState.value
    : definition.value;
  const error = draftState.definitionId === definition.id && Object.is(draftState.sourceValue, definition.value)
    ? draftState.error
    : null;

  const setDraft = (value: ControlScalar, phase: ControlValueChange['phase']) => {
    const nextError = validateControlValue(definition, value);
    setDraftState((current) => ({ ...current, value, error: nextError }));
    if (!nextError) onValueChange({ controlId: definition.id, value, phase, mergeKey: definition.id });
  };
  const inputPhase: ControlValueChange['phase'] = definition.commitPolicy === 'immediate' ? 'commit' : 'input';
  const commitsOnBoundary = definition.commitPolicy !== 'immediate';

  const commit = () => {
    const nextError = validateControlValue(definition, draftValue);
    setDraftState((current) => ({ ...current, error: nextError }));
    if (!nextError) onValueChange({ controlId: definition.id, value: draftValue, phase: 'commit', mergeKey: definition.id });
  };

  const cancel = () => {
    setDraftState((current) => ({ ...current, value: definition.value, error: null }));
    onValueChange({ controlId: definition.id, value: definition.value, phase: 'cancel', mergeKey: definition.id });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      cancel();
    } else if (event.key === 'Enter' && !event.shiftKey && !(definition.kind === 'text' && definition.multiline)) {
      event.preventDefault();
      commit();
    }
  };

  return (
    <fieldset className={styles.controlField} data-control-id={definition.id} data-control-kind={definition.kind}>
      <legend className={styles.label}><label htmlFor={inputId}>{definition.label}</label></legend>
      {definition.description && <p className={styles.description}>{definition.description}</p>}
      {definition.kind === 'text' && (
        definition.multiline
          ? <textarea id={inputId} value={String(draftValue)} maxLength={definition.validation?.maxLength} required={definition.validation?.required} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} onChange={(event) => setDraft(event.currentTarget.value, inputPhase)} onBlur={commitsOnBoundary ? commit : undefined} onKeyDown={handleKeyDown} />
          : <input id={inputId} type="text" value={String(draftValue)} maxLength={definition.validation?.maxLength} required={definition.validation?.required} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} onChange={(event) => setDraft(event.currentTarget.value, inputPhase)} onBlur={commitsOnBoundary ? commit : undefined} onKeyDown={handleKeyDown} />
      )}
      {definition.kind === 'number' && <NumberControl inputId={inputId} errorId={errorId} definition={definition} draftValue={draftValue} error={error} inputPhase={inputPhase} commitsOnBoundary={commitsOnBoundary} setDraft={setDraft} commit={commit} cancel={cancel} />}
      {definition.kind === 'color' && <ColorControl inputId={inputId} errorId={errorId} definition={definition} draftValue={draftValue} error={error} inputPhase={inputPhase} commitsOnBoundary={commitsOnBoundary} setDraft={setDraft} commit={commit} cancel={cancel} />}
      {definition.kind === 'select' && (
        <select id={inputId} value={String(draftValue)} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} onChange={(event) => setDraft(event.currentTarget.value, 'commit')}>
          {definition.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      )}
      {definition.kind === 'toggle' && (
        <label className={styles.toggleRow} htmlFor={inputId}>
          <input id={inputId} type="checkbox" checked={Boolean(draftValue)} onChange={(event) => setDraft(event.currentTarget.checked, 'commit')} />
          <span>{draftValue === true ? definition.onLabel ?? 'On' : definition.offLabel ?? 'Off'}</span>
        </label>
      )}
      {definition.kind === 'token-reference' && (
        <>
          <input id={inputId} type="search" list={`${inputId}-tokens`} value={String(draftValue)} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} onChange={(event) => setDraft(event.currentTarget.value, inputPhase)} onBlur={commitsOnBoundary ? commit : undefined} onKeyDown={handleKeyDown} />
          <datalist id={`${inputId}-tokens`}>
            {definition.allowedTokenNames?.map((tokenName) => <option key={tokenName} value={tokenName} />)}
          </datalist>
          <output className={styles.tokenValue} aria-label="Selected token reference">{String(draftValue)}</output>
        </>
      )}
      {error && <p className={styles.error} id={errorId} role="alert">{error}</p>}
      <output className={styles.value} aria-label={`${definition.label} value`}>
        {formatDisplayedValue(definition, draftValue)}
      </output>
    </fieldset>
  );
}

interface TypedControlProps<TDefinition extends ControlDefinition> {
  readonly inputId: string;
  readonly errorId: string;
  readonly definition: TDefinition;
  readonly draftValue: ControlScalar;
  readonly error: string | null;
  readonly inputPhase: ControlValueChange['phase'];
  readonly commitsOnBoundary: boolean;
  readonly setDraft: (value: ControlScalar, phase: ControlValueChange['phase']) => void;
  readonly commit: () => void;
  readonly cancel: () => void;
}

function NumberControl({ inputId, errorId, definition, draftValue, error, inputPhase, commitsOnBoundary, setDraft, commit, cancel }: TypedControlProps<Extract<ControlDefinition, { kind: 'number' }>>) {
  const range = definition.range;
  const stringValue = String(draftValue);
  const handleNumberChange = (event: ChangeEvent<HTMLInputElement>) => {
    const entered = event.currentTarget.value;
    if (entered.length === 0) {
      setDraft('', inputPhase);
      return;
    }
    const parsed = Number(entered);
    if (Number.isFinite(parsed)) setDraft(parsed, inputPhase);
    else setDraft(entered, inputPhase);
  };
  const sliderValue = typeof draftValue === 'number' ? draftValue : definition.value;
  return (
    <div className={styles.numberControl}>
      <div className={styles.inputWithUnit}>
        <input id={inputId} type="number" value={stringValue} min={range?.min} max={range?.max} step={range?.step ?? 'any'} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} onChange={handleNumberChange} onBlur={commitsOnBoundary ? commit : undefined} onKeyDown={(event) => { if (event.key === 'Escape') cancel(); else if (event.key === 'Enter') { event.preventDefault(); commit(); } }} />
        {definition.unit && <span>{definition.unit}</span>}
      </div>
      {definition.showSlider && range && <input aria-label={`${definition.label} slider`} type="range" min={range.min} max={range.max} step={range.step} value={sliderValue} onChange={(event) => setDraft(Number(event.currentTarget.value), inputPhase)} onPointerUp={commitsOnBoundary ? commit : undefined} onKeyUp={(event) => { if (commitsOnBoundary && (event.key.startsWith('Arrow') || event.key === 'Home' || event.key === 'End')) commit(); }} />}
    </div>
  );
}

function ColorControl({ inputId, errorId, definition, draftValue, error, inputPhase, commitsOnBoundary, setDraft, commit }: TypedControlProps<Extract<ControlDefinition, { kind: 'color' }>>) {
  const colorValue = String(draftValue);
  const pickerValue = getColorPickerValue(colorValue, definition.formats);
  return (
    <div className={styles.colorControl}>
      {definition.showPicker && <input aria-label={`${definition.label} color picker`} type="color" value={pickerValue} onChange={(event) => setDraft(event.currentTarget.value.toUpperCase(), inputPhase)} onPointerUp={commitsOnBoundary ? commit : undefined} onBlur={commitsOnBoundary ? commit : undefined} />}
      <input id={inputId} type="text" value={colorValue} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} onChange={(event) => setDraft(event.currentTarget.value, inputPhase)} onBlur={commitsOnBoundary ? commit : undefined} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); commit(); } }} />
    </div>
  );
}

function formatDisplayedValue(definition: ControlDefinition, value: ControlScalar): string {
  if (definition.kind === 'number') {
    const precision = definition.range?.precision;
    const formattedValue = typeof value === 'number' && precision !== undefined && Number.isInteger(precision) && precision >= 0 && precision <= 20
      ? value.toFixed(precision)
      : String(value);
    return `${formattedValue}${definition.unit ? ` ${definition.unit}` : ''}`;
  }
  if (definition.kind === 'toggle') return value === true ? definition.onLabel ?? 'On' : definition.offLabel ?? 'Off';
  if (definition.kind === 'select') return definition.options.find((option) => option.value === value)?.label ?? String(value);
  return String(value);
}
