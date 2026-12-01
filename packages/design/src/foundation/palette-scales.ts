import type { ColorScaleDefinition, PaletteDefinition } from '../contract/index.js';
import { defaultPaletteSteps } from './definitions.js';

type ColorScale = Readonly<Record<string, string>>;

// Legacy HSL derivation and step offsets are preserved from the pre-package palette implementation.
const HEX_COLOR = /^#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;
const LEGACY_OFFSETS: Readonly<Record<string, number>> = {
  '50': 45,
  '100': 40,
  '200': 30,
  '300': 20,
  '400': 10,
  '500': 0,
  '600': -10,
  '700': -20,
  '800': -30,
  '900': -40,
};

interface HslColor {
  h: number;
  s: number;
  l: number;
}

const normalizeHex = (hex: string): string => {
  const normalized = hex.length === 4
    ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
    : hex;
  return normalized.toUpperCase();
};

const hexToRgb = (hex: string): readonly [number, number, number] => {
  const normalized = normalizeHex(hex).slice(1);
  return [
    Number.parseInt(normalized.slice(0, 2), 16),
    Number.parseInt(normalized.slice(2, 4), 16),
    Number.parseInt(normalized.slice(4, 6), 16),
  ];
};

const rgbToHsl = (red: number, green: number, blue: number): HslColor => {
  const r = red / 255;
  const g = green / 255;
  const b = blue / 255;
  const maximum = Math.max(r, g, b);
  const minimum = Math.min(r, g, b);
  const difference = maximum - minimum;
  let hue = 0;
  let saturation = 0;
  const lightness = (maximum + minimum) / 2;

  if (maximum !== minimum) {
    saturation = lightness > 0.5
      ? difference / (2 - maximum - minimum)
      : difference / (maximum + minimum);
    if (maximum === r) hue = ((g - b) / difference + (g < b ? 6 : 0)) / 6;
    else if (maximum === g) hue = ((b - r) / difference + 2) / 6;
    else hue = ((r - g) / difference + 4) / 6;
  }

  return { h: hue * 360, s: saturation * 100, l: lightness * 100 };
};

const hueToRgb = (p: number, q: number, value: number): number => {
  let hue = value;
  if (hue < 0) hue += 1;
  if (hue > 1) hue -= 1;
  if (hue < 1 / 6) return p + (q - p) * 6 * hue;
  if (hue < 1 / 2) return q;
  if (hue < 2 / 3) return p + (q - p) * (2 / 3 - hue) * 6;
  return p;
};

const hslToHex = ({ h, s, l }: HslColor): string => {
  const hue = h / 360;
  const saturation = s / 100;
  const lightness = l / 100;
  let red: number;
  let green: number;
  let blue: number;

  if (saturation === 0) {
    red = lightness;
    green = lightness;
    blue = lightness;
  } else {
    const q = lightness < 0.5
      ? lightness * (1 + saturation)
      : lightness + saturation - lightness * saturation;
    const p = 2 * lightness - q;
    red = hueToRgb(p, q, hue + 1 / 3);
    green = hueToRgb(p, q, hue);
    blue = hueToRgb(p, q, hue - 1 / 3);
  }

  const channel = (value: number): string =>
    Math.round(value * 255).toString(16).padStart(2, '0');
  return `#${channel(red)}${channel(green)}${channel(blue)}`.toUpperCase();
};

const shiftLightness = (hex: string, amount: number): string => {
  const [red, green, blue] = hexToRgb(hex);
  const hsl = rgbToHsl(red, green, blue);
  return hslToHex({ ...hsl, l: Math.min(100, Math.max(0, hsl.l + amount)) });
};

const adjustHue = (hex: string, degrees: number): string => {
  const [red, green, blue] = hexToRgb(hex);
  const hsl = rgbToHsl(red, green, blue);
  return hslToHex({ ...hsl, h: (hsl.h + degrees + 360) % 360 });
};

const desaturate = (hex: string, amount: number): string => {
  const [red, green, blue] = hexToRgb(hex);
  const hsl = rgbToHsl(red, green, blue);
  return hslToHex({ ...hsl, s: Math.max(0, hsl.s - amount) });
};

const resolveGeneratedScale = (base: string, steps: readonly string[]): Record<string, string> => {
  if (!HEX_COLOR.test(base)) throw new TypeError('Generated color scales require a hexadecimal base color.');
  const entries = steps.map((step, index) => {
    const fallbackOffset = steps.length <= 1 ? 0 : 45 - (index / (steps.length - 1)) * 85;
    const offset = LEGACY_OFFSETS[step] ?? fallbackOffset;
    return [step, shiftLightness(base, offset)];
  });
  return Object.fromEntries(entries);
};

const resolveScale = (definition: ColorScaleDefinition): Record<string, string> => {
  if (definition.strategy === 'explicit') {
    return Object.fromEntries(
      Object.entries(definition.values).map(([step, value]) => [step, normalizeHex(value)])
    );
  }

  const generated = resolveGeneratedScale(definition.base, definition.steps);
  if (definition.strategy === 'generated') return generated;
  return { ...generated, ...Object.fromEntries(Object.entries(definition.overrides).map(([step, value]) => [step, normalizeHex(value)])) };
};

const completeDefaultPaletteColors = (colors: Readonly<Record<string, string>>): Record<string, string> => {
  if (!colors.primary) return { ...colors };
  const primary = colors.primary;
  return {
    ...colors,
    secondary: colors.secondary ?? adjustHue(primary, 30),
    accent: colors.accent ?? adjustHue(primary, 180),
    neutral: colors.neutral ?? colors.sub ?? desaturate(shiftLightness(primary, 40), 70),
    sub: colors.sub ?? shiftLightness(primary, 40),
  };
};

export const resolvePaletteScales = (palette: PaletteDefinition): Readonly<Record<string, ColorScale>> => {
  const colors = completeDefaultPaletteColors(palette.colors);
  const scaleEntries = Object.entries(colors).map(([colorName, baseColor]) => {
    const definition = palette.scales?.[colorName]
      ?? { strategy: 'generated' as const, base: baseColor, steps: defaultPaletteSteps };
    return [colorName, resolveScale(definition)];
  });
  return Object.fromEntries(scaleEntries);
};
