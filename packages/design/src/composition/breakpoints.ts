/**
 * Public responsive thresholds owned by the composition layer.
 * @see docs/plans/2026-11-30-vertical-slice-contract-design.md §4
 */
export const publicBreakpointDefinition = {
  md: '768px',
  lg: '1024px',
} as const;

export type PublicBreakpoint = keyof typeof publicBreakpointDefinition;
