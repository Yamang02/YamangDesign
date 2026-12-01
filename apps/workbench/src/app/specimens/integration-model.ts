/** Consumer-side Resolver, CSS scope, and accessibility audit for the Candidate Slice. */
import {
  generateThemeCss,
  resolveTheme,
} from '@yamang/design/experimental/foundation';
import { recipeMetadata } from '@yamang/design/experimental/recipes';
import type { ResolvedTheme } from '@yamang/design/experimental/contract';
import { specimenThemeCases } from './specimen-theme-presets';

export interface ResolvedSpecimenTheme {
  readonly themeId: string;
  readonly modeId: string;
  readonly resolvedTheme: ResolvedTheme;
  readonly cssText: string;
}

export interface ContrastAuditRow {
  readonly recipe: string;
  readonly foreground: string;
  readonly background: string;
  readonly contrastRatio: number | null;
  readonly criterion: 'Text 4.5:1' | 'Non-text UI 3:1';
  readonly threshold: number;
  readonly passes: boolean;
}

const contrastPairPattern = /Contrast pair:\s*foreground\s+(--ds-[a-z0-9-]+)\s+\/\s+background\s+(--ds-[a-z0-9-]+)/;

export function resolveSpecimenTheme(themeCaseIndex = 0): ResolvedSpecimenTheme {
  const themeCase = specimenThemeCases[themeCaseIndex];
  if (!themeCase) throw new Error(`Unknown specimen theme case: ${themeCaseIndex}`);

  const result = resolveTheme(themeCase.input);
  if (result.status !== 'resolved') {
    throw new Error(`Slice theme resolution failed: ${JSON.stringify(result.diagnostics)}`);
  }

  const generated = generateThemeCss({
    resolvedTheme: result.resolvedTheme,
    scope: { themeId: themeCase.themeId, modeId: themeCase.modeId },
  });
  if (generated.diagnostics.some(({ severity }) => severity === 'error')) {
    throw new Error(`Slice theme CSS generation failed: ${JSON.stringify(generated.diagnostics)}`);
  }

  return {
    themeId: themeCase.themeId,
    modeId: themeCase.modeId,
    resolvedTheme: result.resolvedTheme,
    cssText: generated.cssText,
  };
}

function parseHexColor(value: string): readonly [number, number, number] | null {
  const match = value.trim().match(/^#([\da-f]{6})$/i);
  if (!match) return null;
  const hex = match[1];
  return [
    Number.parseInt(hex.slice(0, 2), 16),
    Number.parseInt(hex.slice(2, 4), 16),
    Number.parseInt(hex.slice(4, 6), 16),
  ];
}

function linearize(channel: number): number {
  const normalized = channel / 255;
  return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
}

function getContrastRatio(foreground: string, background: string): number | null {
  const foregroundRgb = parseHexColor(foreground);
  const backgroundRgb = parseHexColor(background);
  if (!foregroundRgb || !backgroundRgb) return null;

  const getLuminance = ([red, green, blue]: readonly [number, number, number]) =>
    linearize(red) * 0.2126 + linearize(green) * 0.7152 + linearize(blue) * 0.0722;
  const foregroundLuminance = getLuminance(foregroundRgb);
  const backgroundLuminance = getLuminance(backgroundRgb);
  const lighter = Math.max(foregroundLuminance, backgroundLuminance);
  const darker = Math.min(foregroundLuminance, backgroundLuminance);
  return (lighter + 0.05) / (darker + 0.05);
}

export function auditRecipeContrast(resolvedTheme: ResolvedTheme): readonly ContrastAuditRow[] {
  const variables: Readonly<Record<string, string>> = resolvedTheme.cssVariables;
  return Object.entries(recipeMetadata).flatMap(([recipe, metadata]) =>
    (metadata.verification ?? []).flatMap((verification) => {
      const pair = verification.match(contrastPairPattern);
      if (!pair) return [];

      const [, foreground, background] = pair;
      const isUiComponent = foreground.includes('border') || foreground.includes('focus-ring');
      const threshold = isUiComponent ? 3 : 4.5;
      const contrastRatio = variables[foreground] && variables[background]
        ? getContrastRatio(variables[foreground], variables[background])
        : null;
      return [{
        recipe,
        foreground,
        background,
        contrastRatio,
        criterion: isUiComponent ? 'Non-text UI 3:1' : 'Text 4.5:1',
        threshold,
        passes: contrastRatio !== null && contrastRatio >= threshold,
      }];
    }),
  );
}
