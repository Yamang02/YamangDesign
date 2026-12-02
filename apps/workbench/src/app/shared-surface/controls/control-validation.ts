import type { ControlDefinition, ControlScalar, ControlValidation } from '@app/workbench-contract/contracts.type';

export function validateControlValue(
  definition: ControlDefinition,
  value: ControlScalar,
): string | null {
  const validation: ControlValidation | undefined = definition.validation;
  if (validation?.required && typeof value === 'string' && value.trim().length === 0) {
    return 'A value is required.';
  }

  if (typeof value === 'string') {
    if (validation?.minLength !== undefined && value.length < validation.minLength) {
      return `Enter at least ${validation.minLength} characters.`;
    }
    if (validation?.maxLength !== undefined && value.length > validation.maxLength) {
      return `Enter no more than ${validation.maxLength} characters.`;
    }
    if (validation?.pattern) {
      try {
        if (!new RegExp(validation.pattern).test(value)) return 'Enter a value in the expected format.';
      } catch {
        return 'This control has an invalid input pattern.';
      }
    }
  }

  if (definition.kind === 'number') {
    if (typeof value !== 'number' || !Number.isFinite(value)) return 'Enter a valid number.';
    if (definition.range) {
      const { min, max, step, precision } = definition.range;
      if (!Number.isFinite(min) || !Number.isFinite(max) || !Number.isFinite(step) || step <= 0 || min > max) {
        return 'This control has an invalid number range.';
      }
      if (value < min || value > max) return `Enter a value from ${min} to ${max}.`;
      const stepOffset = (value - min) / step;
      if (Math.abs(stepOffset - Math.round(stepOffset)) > 1e-8) return `Enter a value in steps of ${step}.`;
      if (precision !== undefined && (!Number.isInteger(precision) || precision < 0 || precision > 20)) {
        return 'This control has an invalid number precision.';
      }
    }
  }

  if (definition.kind === 'select' && !definition.options.some((option) => option.value === value)) {
    return 'Choose an available option.';
  }

  if (definition.kind === 'color' && typeof value === 'string' && !isSupportedColor(value, definition.formats)) {
    return 'Enter a supported color value.';
  }

  return null;
}

export function getColorPickerValue(
  value: string,
  formats: readonly ('hex' | 'rgb' | 'hsl')[],
): string {
  if (formats.includes('hex') && isHexColor(value)) return expandHex(value).slice(0, 7).toUpperCase();
  if (formats.includes('rgb')) {
    const rgbChannels = parseColorFunction(value, 'rgb');
    if (rgbChannels) return channelsToHex(rgbChannels.slice(0, 3).map(parseRgbChannel));
  }
  if (formats.includes('hsl')) {
    const hslChannels = parseColorFunction(value, 'hsl');
    if (hslChannels) return hslToHex(hslChannels);
  }
  return fallbackPickerColor();
}

function isSupportedColor(value: string, formats: readonly ('hex' | 'rgb' | 'hsl')[]): boolean {
  if (formats.includes('hex') && isHexColor(value)) return true;
  if (formats.includes('rgb')) {
    const rgbChannels = parseColorFunction(value, 'rgb');
    if (rgbChannels && rgbChannels.slice(0, 3).every(isValidRgbChannel) && (rgbChannels.length === 3 || isValidAlpha(rgbChannels[3] ?? ''))) return true;
  }
  if (formats.includes('hsl')) {
    const hslChannels = parseColorFunction(value, 'hsl');
    if (
      hslChannels &&
      isValidHue(hslChannels[0] ?? '') &&
      isValidPercentage(hslChannels[1] ?? '') &&
      isValidPercentage(hslChannels[2] ?? '') &&
      (hslChannels.length === 3 || isValidAlpha(hslChannels[3] ?? ''))
    ) return true;
  }
  return false;
}

function isHexColor(value: string): boolean {
  return /^#(?:[\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.test(value);
}

function expandHex(value: string): string {
  if (value.length === 4) return `#${[...value.slice(1)].map((channel) => `${channel}${channel}`).join('')}`;
  if (value.length === 9) return value.slice(0, 7);
  return value;
}

function parseColorFunction(value: string, kind: 'rgb' | 'hsl'): readonly string[] | null {
  const match = value.match(new RegExp(`^${kind}a?\\((.*)\\)$`, 'i'));
  if (!match?.[1]) return null;
  const channels = match[1].replace(/\s*\/\s*/g, ',').split(/[\s,]+/).filter(Boolean);
  return channels.length === 3 || channels.length === 4 ? channels : null;
}

function isValidRgbChannel(value: string): boolean {
  const numericValue = Number.parseFloat(value);
  if (!Number.isFinite(numericValue)) return false;
  if (value.endsWith('%')) return numericValue >= 0 && numericValue <= 100;
  return numericValue >= 0 && numericValue <= 255;
}

function isValidAlpha(value: string): boolean {
  const numericValue = Number.parseFloat(value);
  if (!Number.isFinite(numericValue)) return false;
  if (value.endsWith('%')) return numericValue >= 0 && numericValue <= 100;
  return numericValue >= 0 && numericValue <= 1;
}

function isValidHue(value: string): boolean {
  return /^-?[\d.]+(?:deg|rad|turn)?$/i.test(value) && Number.isFinite(parseHue(value));
}

function isValidPercentage(value: string): boolean {
  const numericValue = Number.parseFloat(value);
  return value.endsWith('%') && Number.isFinite(numericValue) && numericValue >= 0 && numericValue <= 100;
}

function parseRgbChannel(value: string): number {
  const numericValue = Number.parseFloat(value);
  return Math.round(value.endsWith('%') ? numericValue * 2.55 : numericValue);
}

function hslToHex(channels: readonly string[]): string {
  const hue = ((parseHue(channels[0] ?? '') % 360) + 360) % 360;
  const saturation = Number.parseFloat(channels[1] ?? '') / 100;
  const lightness = Number.parseFloat(channels[2] ?? '') / 100;
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const secondary = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));
  const match = lightness - chroma / 2;
  const rgb = hue < 60 ? [chroma, secondary, 0]
    : hue < 120 ? [secondary, chroma, 0]
      : hue < 180 ? [0, chroma, secondary]
        : hue < 240 ? [0, secondary, chroma]
          : hue < 300 ? [secondary, 0, chroma]
            : [chroma, 0, secondary];
  return channelsToHex(rgb.map((channel) => Math.round((channel + match) * 255)));
}

function parseHue(value: string): number {
  const numericValue = Number.parseFloat(value);
  if (value.endsWith('turn')) return numericValue * 360;
  if (value.endsWith('rad')) return numericValue * 180 / Math.PI;
  return numericValue;
}

function channelsToHex(channels: readonly number[]): string {
  const hex = channels.map((channel) => Math.min(255, Math.max(0, channel)).toString(16).padStart(2, '0')).join('');
  return `#${hex.toUpperCase()}`;
}

function fallbackPickerColor(): string {
  return `#${[0, 0, 0].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}
