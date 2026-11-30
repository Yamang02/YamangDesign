/**
 * CSS custom properties required by the Portfolio Public vertical slice.
 * @see docs/plans/2026-11-30-vertical-slice-contract-design.md §4.1
 */
export const sliceTokenNames = [
  // Color: surfaces, readable text, primary action, input focus, and error feedback.
  '--ds-color-bg-base',
  '--ds-color-bg-subtle',
  '--ds-color-bg-surface',
  '--ds-color-bg-surface-brand',
  '--ds-color-text-primary',
  '--ds-color-text-secondary',
  '--ds-color-text-muted',
  '--ds-color-text-on-action-primary',
  '--ds-color-border-default',
  '--ds-color-border-focus',
  '--ds-color-action-primary-default',
  '--ds-color-action-primary-hover',
  '--ds-color-action-primary-active',
  '--ds-color-feedback-error-bg',
  '--ds-color-feedback-error-text',
  '--ds-color-feedback-error-border',
  '--ds-focus-ring-width',
  '--ds-focus-ring-offset',
  '--ds-focus-ring-color',

  // Space: selected points on the existing 4px-base scale used by Public layouts.
  '--ds-spacing-1',
  '--ds-spacing-2',
  '--ds-spacing-3',
  '--ds-spacing-4',
  '--ds-spacing-6',
  '--ds-spacing-8',
  '--ds-spacing-12',

  // Density and control height.
  '--ds-size-sm',
  '--ds-size-md',
  '--ds-size-lg',

  // Typography hierarchy used by headings, body copy, labels, and code.
  '--ds-font-sans',
  '--ds-font-mono',
  '--ds-text-heading-1-size',
  '--ds-text-heading-1-leading',
  '--ds-text-heading-1-weight',
  '--ds-text-heading-2-size',
  '--ds-text-heading-2-leading',
  '--ds-text-heading-2-weight',
  '--ds-text-heading-3-size',
  '--ds-text-heading-3-leading',
  '--ds-text-heading-3-weight',
  '--ds-text-body-lg-size',
  '--ds-text-body-lg-leading',
  '--ds-text-body-lg-weight',
  '--ds-text-body-md-size',
  '--ds-text-body-md-leading',
  '--ds-text-body-md-weight',
  '--ds-text-body-sm-size',
  '--ds-text-body-sm-leading',
  '--ds-text-body-sm-weight',
  '--ds-text-caption-size',
  '--ds-text-caption-leading',
  '--ds-text-caption-weight',
  '--ds-text-label-size',
  '--ds-text-label-leading',
  '--ds-text-label-weight',
  '--ds-text-code-size',
  '--ds-text-code-leading',
  '--ds-text-code-weight',
  '--ds-text-code-font',

  // Shape and surface.
  '--ds-radius-sm',
  '--ds-radius-md',
  '--ds-radius-lg',
  '--ds-radius-full',
  '--ds-border-width',
  '--ds-border-style',
  '--ds-shadow-sm',
  '--ds-shadow-md',

  // Motion and the two breakpoints used by the reference Public pages.
  '--ds-duration-fast',
  '--ds-duration-normal',
  '--ds-ease-ease-out',
  '--ds-breakpoint-md',
  '--ds-breakpoint-lg',
] as const;

export type SliceTokenName = (typeof sliceTokenNames)[number];
