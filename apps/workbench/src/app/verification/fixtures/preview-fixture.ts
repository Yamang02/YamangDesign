import type { PreviewCondition, TokenValues } from '../preview-model';

export const PREVIEW_TOKEN_NAMES = [
  '--ds-color-bg-surface',
  '--ds-color-text-primary',
  '--ds-spacing-4',
] as const;

export type PreviewTokenName = (typeof PREVIEW_TOKEN_NAMES)[number];

export const PREVIEW_RESOLVER_FIXTURE = {
  baseTheme: {
    '--ds-color-bg-surface': '#FFFFFF',
    '--ds-color-text-primary': '#1F2937',
    '--ds-spacing-4': '16px',
  },
  nestedTheme: {
    '--ds-color-bg-surface': '#111827',
    '--ds-color-text-primary': '#F9FAFB',
    '--ds-spacing-4': '24px',
  },
  localOverride: {
    '--ds-color-bg-surface': '#EEF2FF',
    '--ds-color-text-primary': '#3730A3',
    '--ds-spacing-4': '32px',
  },
} as const satisfies Record<'baseTheme' | 'nestedTheme' | 'localOverride', TokenValues>;

export const PREVIEW_DOCUMENT_CSS = `
  :root {
    color-scheme: light;
    --verification-media-tier: base;
    --verification-document-background: #F8FAFC;
    --verification-specimen-border: #CBD5E1;
    font-family: Arial, sans-serif;
  }

  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    padding: 1rem;
    background: var(--verification-document-background);
  }

  [data-ds-theme="fixture-base"][data-ds-mode="light"] {
    --ds-color-bg-surface: #FFFFFF;
    --ds-color-text-primary: #1F2937;
    --ds-spacing-4: 16px;
  }

  [data-ds-theme="fixture-nested"][data-ds-mode="dark"] {
    --ds-color-bg-surface: #111827;
    --ds-color-text-primary: #F9FAFB;
    --ds-spacing-4: 24px;
  }

  .verification-specimen--local-override {
    --ds-color-bg-surface: #EEF2FF;
    --ds-color-text-primary: #3730A3;
    --ds-spacing-4: 32px;
  }

  .verification-specimen--fixture-mismatch {
    --ds-color-text-primary: #6D28D9;
  }

  #verification-target {
    padding: var(--ds-spacing-4);
    border: 1px solid var(--verification-specimen-border);
    border-radius: 0.5rem;
    background: var(--ds-color-bg-surface);
    color: var(--ds-color-text-primary);
  }

  .verification-specimen__layout {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }

  .verification-tier--md,
  .verification-tier--lg {
    display: none;
  }

  @media (min-width: 768px) {
    :root {
      --verification-media-tier: md;
    }

    .verification-tier--base {
      display: none;
    }

    .verification-tier--md {
      display: inline;
    }

    .verification-specimen__layout {
      grid-template-columns: 1fr 1fr;
    }
  }

  @media (min-width: 1024px) {
    :root {
      --verification-media-tier: lg;
    }

    .verification-tier--md {
      display: none;
    }

    .verification-tier--lg {
      display: inline;
    }

    .verification-specimen__layout {
      grid-template-columns: 1fr 1fr 1fr;
    }
  }
`;

export function buildPreviewDocument(side: 'A' | 'B', condition: PreviewCondition): string {
  const nestedScopeAttributes = condition.isNestedThemeEnabled
    ? ' data-ds-theme="fixture-nested" data-ds-mode="dark"'
    : '';
  const localOverrideClass = condition.isLocalOverrideEnabled
    ? ' verification-specimen--local-override'
    : '';
  const fixtureMismatchClass = condition.isFixtureMismatchEnabled
    ? ' verification-specimen--fixture-mismatch'
    : '';

  return `<!doctype html>
<html lang="ko">
  <head>
    <meta charset="utf-8">
    <title>Verification specimen ${side}</title>
    <style>${PREVIEW_DOCUMENT_CSS}</style>
  </head>
  <body>
    <main data-verification-side="${side}">
      <div data-ds-theme="fixture-base" data-ds-mode="light">
        <div${nestedScopeAttributes}>
          <article id="verification-target" class="verification-specimen${localOverrideClass}${fixtureMismatchClass}" data-specimen="scope-token-card">
            <div class="verification-specimen__layout">
              <strong>Scope Token Card · ${side}</strong>
              <span class="verification-tier--base">CSS @media: base</span>
              <span class="verification-tier--md">CSS @media: md</span>
              <span class="verification-tier--lg">CSS @media: lg</span>
            </div>
          </article>
        </div>
      </div>
    </main>
  </body>
</html>`;
}
