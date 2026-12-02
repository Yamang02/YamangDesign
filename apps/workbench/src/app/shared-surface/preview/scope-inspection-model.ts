import type { PreviewSide, ScopeInspectionSnapshot, ScopeTarget, ThemeScopeReference } from '@app/workbench-contract/contracts.type';

export interface ScopeInspectionRequest {
  readonly previewId: string;
  readonly targetId: string;
  readonly targetSelector: string;
  readonly tokenNames: readonly string[];
  readonly expectedValues: Readonly<Record<string, string>>;
  readonly side?: PreviewSide;
}

export class ScopeInspectionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ScopeInspectionError';
  }
}

export function readScopeInspectionSnapshot(
  frame: HTMLIFrameElement,
  request: ScopeInspectionRequest,
): ScopeInspectionSnapshot {
  let previewDocument: Document | null;
  let previewWindow: Window | null;
  try {
    previewDocument = frame.contentDocument;
    previewWindow = frame.contentWindow;
  } catch {
    throw new ScopeInspectionError('The preview document cannot be inspected from this origin.');
  }
  if (!previewDocument || !previewWindow) throw new ScopeInspectionError('The preview document is unavailable.');

  let target: Element | null;
  try {
    target = previewDocument.querySelector(request.targetSelector);
  } catch {
    throw new ScopeInspectionError('The target selector is invalid.');
  }
  if (!target) throw new ScopeInspectionError(`Preview target "${request.targetId}" was not found.`);

  const scopeChain = collectScopeChain(target);
  const computedStyle = previewWindow.getComputedStyle(target);
  const scopeTarget: ScopeTarget = {
    previewId: request.previewId,
    targetId: request.targetId,
    scopeId: scopeChain.at(-1)?.scopeId,
    side: request.side,
  };
  const tokens = request.tokenNames.map((tokenName) => {
    const actualValue = computedStyle.getPropertyValue(tokenName).trim();
    const expectedValue = request.expectedValues[tokenName];
    return {
      tokenName,
      expectedValue,
      actualValue,
      nearestScopeId: findNearestDeclarationScope(target, tokenName),
      isMatch: expectedValue === undefined ? undefined : normalize(expectedValue) === normalize(actualValue),
    };
  });
  return { target: scopeTarget, scopeChain, tokens };
}

function collectScopeChain(target: Element): readonly ThemeScopeReference[] {
  const chain: ThemeScopeReference[] = [];
  for (let element: Element | null = target; element; element = element.parentElement) {
    const scopeId = element.getAttribute('data-scope-id');
    const themeDocumentId = element.getAttribute('data-theme-document-id');
    const modeId = element.getAttribute('data-mode-id');
    if (!scopeId || !themeDocumentId || !modeId) continue;
    chain.unshift({
      scopeId,
      themeDocumentId,
      modeId,
      selector: element.getAttribute('data-scope-selector') ?? `[data-scope-id="${escapeSelectorValue(scopeId)}"]`,
    });
  }
  return chain;
}

function findNearestDeclarationScope(target: Element, tokenName: string): string | undefined {
  for (let element: Element | null = target; element; element = element.parentElement) {
    if (hasInlineDeclaration(element, tokenName)) return element.getAttribute('data-scope-id') ?? undefined;
    if (hasStylesheetDeclaration(element, tokenName)) return element.getAttribute('data-scope-id') ?? undefined;
  }
  return undefined;
}

function hasStylesheetDeclaration(element: Element, tokenName: string): boolean {
  const previewWindow = element.ownerDocument.defaultView;
  for (const styleSheet of Array.from(element.ownerDocument.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = styleSheet.cssRules;
    } catch {
      continue;
    }
    if (rulesContainDeclaration(rules, element, tokenName, previewWindow)) return true;
  }
  return false;
}

function rulesContainDeclaration(
  rules: CSSRuleList,
  element: Element,
  tokenName: string,
  previewWindow: Window | null,
): boolean {
  for (const rule of Array.from(rules)) {
    if (rule.type === CSSRule.STYLE_RULE) {
      const styleRule = rule as CSSStyleRule;
      if (!styleRule.style.getPropertyValue(tokenName).trim()) continue;
      try {
        if (element.matches(styleRule.selectorText)) return true;
      } catch {
        continue;
      }
    }
    if (rule.type === CSSRule.MEDIA_RULE) {
      const mediaRule = rule as CSSMediaRule;
      if (previewWindow && !previewWindow.matchMedia(mediaRule.conditionText).matches) continue;
    }
    if ('cssRules' in rule && rulesContainDeclaration((rule as CSSGroupingRule).cssRules, element, tokenName, previewWindow)) {
      return true;
    }
  }
  return false;
}

function hasInlineDeclaration(element: Element, tokenName: string): boolean {
  const inlineStyle = element.getAttribute('style');
  if (!inlineStyle) return false;
  const probe = element.ownerDocument.createElement('span');
  probe.setAttribute('style', inlineStyle);
  return probe.style.getPropertyValue(tokenName).trim().length > 0;
}

function escapeSelectorValue(value: string): string {
  return value.replace(/["\\]/g, '\\$&');
}

function normalize(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}
