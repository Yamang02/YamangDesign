import type { Diagnostic } from './diagnostics.type.js';
import type { SliceTokenName } from './slice-token-names.js';

export type DesignValue =
  | string
  | number
  | boolean
  | null
  | readonly DesignValue[]
  | { readonly [key: string]: DesignValue };

export type CssCustomPropertyName = `--${string}`;

export type ColorScaleDefinition =
  | {
      readonly strategy: 'generated';
      readonly base: string;
      readonly steps: readonly string[];
      readonly options?: Readonly<Record<string, DesignValue>>;
    }
  | {
      readonly strategy: 'explicit';
      readonly values: Readonly<Record<string, string>>;
    }
  | {
      readonly strategy: 'hybrid';
      readonly base: string;
      readonly steps: readonly string[];
      readonly overrides: Readonly<Record<string, string>>;
      readonly options?: Readonly<Record<string, DesignValue>>;
    };

export interface PaletteDefinition {
  readonly id: string;
  readonly colors: Readonly<Record<string, string>>;
  readonly scales?: Readonly<Record<string, ColorScaleDefinition>>;
}

export interface SystemColorPaletteDefinition {
  readonly id: string;
  readonly colors: Readonly<Record<string, ColorScaleDefinition>>;
}

export type DefinitionOrReference<TDefinition extends { readonly id: string }> =
  | { readonly ref: string }
  | { readonly definition: TDefinition };

export interface DensityDefinition {
  readonly id: string;
  readonly controlSize?: string;
  readonly values?: Readonly<Record<string, DesignValue>>;
}

export interface FoundationDefaultsDefinition {
  readonly tokens?: Readonly<Record<string, DesignValue>>;
  readonly palette?: PaletteDefinition;
  readonly systemColorPalette?: SystemColorPaletteDefinition;
  readonly semanticMapping?: Readonly<Record<string, DesignValue>>;
  readonly style?: Readonly<Record<string, DesignValue>>;
  readonly typography?: Readonly<Record<string, DesignValue>>;
  readonly density?: DensityDefinition;
}

export interface ThemePresetDefinition {
  readonly id: string;
  readonly palette?: DefinitionOrReference<PaletteDefinition>;
  readonly systemColorPalette?: DefinitionOrReference<SystemColorPaletteDefinition>;
  readonly semanticMapping?: Readonly<Record<string, DesignValue>>;
  readonly style?: Readonly<Record<string, DesignValue>>;
  readonly typography?: Readonly<Record<string, DesignValue>>;
  readonly density?: DensityDefinition;
  readonly tokens?: Readonly<Record<string, DesignValue>>;
}

export interface ThemeDefinition {
  readonly id: string;
  readonly preset?: DefinitionOrReference<ThemePresetDefinition>;
  readonly palette?: DefinitionOrReference<PaletteDefinition>;
  readonly systemColorPalette?: DefinitionOrReference<SystemColorPaletteDefinition>;
  readonly semanticMapping?: Readonly<Record<string, DesignValue>>;
  readonly style?: Readonly<Record<string, DesignValue>>;
  readonly typography?: Readonly<Record<string, DesignValue>>;
  readonly density?: DensityDefinition;
  readonly tokens?: Readonly<Record<string, DesignValue>>;
}

export interface ThemeModeDefinition {
  readonly id: string;
  readonly overrides: Readonly<Record<string, DesignValue>>;
}

export interface ThemeOverrideDefinition {
  readonly tokens: Readonly<Record<string, DesignValue>>;
}

export interface ThemeResolutionInput {
  readonly foundationDefaults: FoundationDefaultsDefinition;
  readonly preset?: ThemePresetDefinition;
  readonly theme: ThemeDefinition;
  readonly mode?: ThemeModeDefinition;
  readonly overrides?: ThemeOverrideDefinition;
}

export interface ResolvedToken {
  readonly value: DesignValue;
  readonly cssValue: string;
}

export interface ResolvedTheme {
  readonly themeId: string;
  readonly modeId?: string;
  readonly tokens: Readonly<Record<string, ResolvedToken>>;
  readonly cssVariables: Readonly<Record<SliceTokenName, string>>;
}

export type ThemeResolutionResult =
  | {
      readonly status: 'resolved';
      readonly resolvedTheme: ResolvedTheme;
      readonly diagnostics: readonly Diagnostic[];
    }
  | {
      readonly status: 'invalid';
      readonly diagnostics: readonly Diagnostic[];
    };

export type ThemeResolver = (input: ThemeResolutionInput) => ThemeResolutionResult;

export interface ThemeCssGenerationInput {
  readonly resolvedTheme: ResolvedTheme;
  readonly scope: {
    readonly themeId: string;
    readonly modeId?: string;
  };
}

export interface ThemeCssGenerationResult {
  readonly cssText: string;
  readonly diagnostics: readonly Diagnostic[];
}

export type ThemeCssGenerator = (
  input: ThemeCssGenerationInput
) => ThemeCssGenerationResult;
