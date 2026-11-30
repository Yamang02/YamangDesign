import { normalizeHex } from './color';

const HEX_REGEX = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;

export function isValidHexInput(value: string): boolean {
  return HEX_REGEX.test(value);
}

export function parseHexInput(value: string): {
  inputValue: string;
  committedValue?: string;
} {
  let inputValue = value;
  if (inputValue && !inputValue.startsWith('#')) {
    inputValue = `#${inputValue}`;
  }

  if (isValidHexInput(inputValue)) {
    return { inputValue, committedValue: normalizeHex(inputValue) };
  }

  return { inputValue };
}

export function getHexInputValueAfterBlur(
  inputValue: string,
  controlledValue: string,
): string {
  return isValidHexInput(inputValue) ? inputValue : controlledValue;
}
