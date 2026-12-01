/** Slice theme cases kept separate from page styling so package values remain the source of truth. */
import type { ThemeOverrideDefinition, ThemeResolutionInput } from '@yamang/design/experimental/contract';
import {
  defaultFoundationDefaults,
  defaultThemeDefinition,
  defaultThemePreset,
  lightThemeMode,
} from '@yamang/design/experimental/foundation';

export interface SpecimenThemeCase {
  readonly themeId: string;
  readonly modeId: string;
  readonly input: ThemeResolutionInput;
}

const baseInput: ThemeResolutionInput = {
  foundationDefaults: defaultFoundationDefaults,
  preset: defaultThemePreset,
  theme: defaultThemeDefinition,
  mode: lightThemeMode,
};

export const specimenThemeCases: readonly SpecimenThemeCase[] = [
  {
    themeId: 'theme-slice-light',
    modeId: 'light',
    input: {
      ...baseInput,
      theme: { ...defaultThemeDefinition, id: 'theme-slice-light' },
    },
  },
  {
    themeId: 'theme-slice-nested',
    modeId: 'dark',
    input: {
      ...baseInput,
      theme: { ...defaultThemeDefinition, id: 'theme-slice-nested' },
      mode: { id: 'dark', overrides: {} },
      overrides: {
        tokens: { 'color.text.primary': '#A61B1B' },
      } satisfies ThemeOverrideDefinition,
    },
  },
];
