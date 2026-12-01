import { describe, expect, it } from 'vitest';
import { CONTROL_FIXTURES } from '@app/workbench-contract/fixtures';
import { getColorPickerValue, validateControlValue } from './control-validation';

describe('ControlDefinition input validation', () => {
  it('validates common value types and declared boundaries only', () => {
    const numberControl = CONTROL_FIXTURES.find((control) => control.kind === 'number');
    const textControl = CONTROL_FIXTURES.find((control) => control.kind === 'text');
    const selectControl = CONTROL_FIXTURES.find((control) => control.kind === 'select');
    const tokenControl = CONTROL_FIXTURES.find((control) => control.kind === 'token-reference');

    expect(numberControl && validateControlValue(numberControl, 64)).toBeNull();
    expect(numberControl && validateControlValue(numberControl, 65)).toContain('from 0 to 64');
    expect(numberControl && validateControlValue(numberControl, 16.5)).toContain('steps of 1');
    expect(textControl && validateControlValue(textControl, '')).toContain('required');
    expect(selectControl && validateControlValue(selectControl, 'unknown')).toContain('available option');
    expect(tokenControl && validateControlValue(tokenControl, 'custom-token')).toBeNull();
  });

  it('accepts each color notation enabled by the feature definition', () => {
    const colorControl = CONTROL_FIXTURES.find((control) => control.kind === 'color');
    expect(colorControl && validateControlValue(colorControl, '#ABCDEF')).toBeNull();
    expect(colorControl && validateControlValue(colorControl, 'rgb(1, 2, 3)')).toBeNull();
    expect(colorControl && validateControlValue(colorControl, 'rgb(999, 2, 3)')).toContain('supported color');
    expect(colorControl && validateControlValue(colorControl, 'hsl(12deg, 30%, 40%)')).toContain('supported color');
    expect(getColorPickerValue('rgb(255, 0, 128)', ['rgb'])).toBe('#FF0080');
    expect(getColorPickerValue('hsl(120deg, 100%, 50%)', ['hsl'])).toBe('#00FF00');
  });
});
