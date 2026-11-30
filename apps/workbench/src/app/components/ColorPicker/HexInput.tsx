import { useState } from 'react';
import type { HexInputProps } from './HexInput.types';
import styles from './HexInput.module.css';
import { normalizeHex } from '@shared/utils/color';
import {
  getHexInputValueAfterBlur,
  isValidHexInput,
  parseHexInput,
} from '@shared/utils/hex-input';

export function HexInput({
  value,
  onChange,
  label,
  showColorPreview = true,
  disabled = false,
}: Readonly<HexInputProps>) {
  const [previousValue, setPreviousValue] = useState(value);
  const [inputValue, setInputValue] = useState(value);

  if (previousValue !== value) {
    setPreviousValue(value);
    setInputValue(value);
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { inputValue: nextInputValue, committedValue } = parseHexInput(
      e.target.value,
    );
    setInputValue(nextInputValue);
    if (committedValue) {
      onChange(committedValue);
    }
  };

  const handleBlur = () => {
    setInputValue(getHexInputValueAfterBlur(inputValue, value));
  };

  const handleColorPickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value.toUpperCase();
    setInputValue(newValue);
    onChange(newValue);
  };

  const isError = Boolean(inputValue && !isValidHexInput(inputValue));

  return (
    <div className={styles.wrapper}>
      {label && <span className={styles.label}>{label}</span>}
      <div className={styles.row}>
        {showColorPreview && (
          <div
            className={styles.colorPreview}
            style={{
              backgroundColor: isValidHexInput(inputValue) ? inputValue : value,
            }}
          >
            <input
              type="color"
              value={isValidHexInput(inputValue) ? normalizeHex(inputValue) : value}
              onChange={handleColorPickerChange}
              className={styles.nativeColorInput}
              disabled={disabled}
            />
          </div>
        )}
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onBlur={handleBlur}
          className={styles.hexInput}
          data-error={isError || undefined}
          placeholder="000000"
          maxLength={7}
          disabled={disabled}
        />
      </div>
    </div>
  );
}
