import {
  LOGICAL_VIEWPORT_WIDTHS,
  createInitialSideConditions,
  type ComparisonMode,
  type LogicalViewportWidth,
  type PreviewSideId,
  type SideConditions,
} from './preview-model';

export interface InitialVerificationConfig {
  readonly sideConditions: SideConditions;
  readonly comparisonMode?: ComparisonMode;
  readonly selectedSide: PreviewSideId;
}

type SidePrefix = 'a' | 'b';

function readViewportWidth(
  parameters: URLSearchParams,
  parameterName: string,
  fallback: LogicalViewportWidth,
): LogicalViewportWidth {
  const parameterValue = Number(parameters.get(parameterName));
  return LOGICAL_VIEWPORT_WIDTHS.find((width) => width === parameterValue) ?? fallback;
}

function readBoolean(
  parameters: URLSearchParams,
  parameterName: string,
  fallback: boolean,
): boolean {
  const parameterValue = parameters.get(parameterName);
  if (parameterValue === 'true' || parameterValue === '1') return true;
  if (parameterValue === 'false' || parameterValue === '0') return false;
  return fallback;
}

function readSideCondition(
  parameters: URLSearchParams,
  sidePrefix: SidePrefix,
  fallback: SideConditions['A'],
): SideConditions['A'] {
  return {
    viewportWidth: readViewportWidth(parameters, `${sidePrefix}Width`, fallback.viewportWidth),
    isNestedThemeEnabled: readBoolean(parameters, `${sidePrefix}Nested`, fallback.isNestedThemeEnabled),
    isLocalOverrideEnabled: readBoolean(parameters, `${sidePrefix}Override`, fallback.isLocalOverrideEnabled),
    isFixtureMismatchEnabled: readBoolean(parameters, `${sidePrefix}Mismatch`, fallback.isFixtureMismatchEnabled),
  };
}

export function parseInitialVerificationConfig(search: string): InitialVerificationConfig {
  const parameters = new URLSearchParams(search);
  const fallback = createInitialSideConditions();
  const modeParameter = parameters.get('mode');
  const comparisonMode = modeParameter === 'split' || modeParameter === 'switch'
    ? modeParameter
    : undefined;
  const selectedSide = parameters.get('side') === 'B' ? 'B' : 'A';

  return {
    sideConditions: {
      A: readSideCondition(parameters, 'a', fallback.A),
      B: readSideCondition(parameters, 'b', fallback.B),
    },
    comparisonMode,
    selectedSide,
  };
}
