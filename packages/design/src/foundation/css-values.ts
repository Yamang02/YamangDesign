export const isSafeCssValue = (value: string): boolean =>
  value.trim().length > 0
  && !/[;{}<>\u0000-\u001F\u007F]/.test(value)
  && !value.includes('/*')
  && !value.includes('*/');

export const serializeCssScalar = (value: string | number): string => String(value).trim();

export const parseHexColor = (value: string): readonly [number, number, number] | undefined => {
  const match = /^#(?:([\da-f]{3})|([\da-f]{6}))$/i.exec(value.trim());
  if (!match) return undefined;
  const digits = match[1]
    ? [...match[1]].map((digit) => `${digit}${digit}`).join('')
    : match[2];
  return [
    Number.parseInt(digits.slice(0, 2), 16),
    Number.parseInt(digits.slice(2, 4), 16),
    Number.parseInt(digits.slice(4, 6), 16),
  ];
};

export const getHexContrastRatio = (foreground: string, background: string): number | undefined => {
  const foregroundRgb = parseHexColor(foreground);
  const backgroundRgb = parseHexColor(background);
  if (!foregroundRgb || !backgroundRgb) return undefined;

  const luminance = ([red, green, blue]: readonly [number, number, number]): number => {
    const linearize = (channel: number): number => {
      const normalized = channel / 255;
      return normalized <= 0.04045
        ? normalized / 12.92
        : ((normalized + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * linearize(red) + 0.7152 * linearize(green) + 0.0722 * linearize(blue);
  };

  const foregroundLuminance = luminance(foregroundRgb);
  const backgroundLuminance = luminance(backgroundRgb);
  const lighter = Math.max(foregroundLuminance, backgroundLuminance);
  const darker = Math.min(foregroundLuminance, backgroundLuminance);
  return (lighter + 0.05) / (darker + 0.05);
};
