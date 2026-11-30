import { describe, expect, it } from 'vitest';
import { getHexInputValueAfterBlur, parseHexInput } from './hex-input';

describe('parseHexInput', () => {
  it('keeps an incomplete hex as an uncommitted draft', () => {
    expect(parseHexInput('12AB')).toEqual({ inputValue: '#12AB' });
  });

  it('commits a valid short hex in normalized form', () => {
    expect(parseHexInput('#abc')).toEqual({
      inputValue: '#abc',
      committedValue: '#AABBCC',
    });
  });

  it('commits a valid six-digit hex in uppercase', () => {
    expect(parseHexInput('#a1b2c3')).toEqual({
      inputValue: '#a1b2c3',
      committedValue: '#A1B2C3',
    });
  });
});

describe('getHexInputValueAfterBlur', () => {
  it('resets an invalid draft to the controlled value', () => {
    expect(getHexInputValueAfterBlur('#12AB', '#123456')).toBe('#123456');
  });

  it('keeps a valid draft on blur', () => {
    expect(getHexInputValueAfterBlur('#ABC', '#123456')).toBe('#ABC');
  });
});
