import type { AssetRegistryEntry } from '../contract/assets.type.js';
import type { RecipeMetadata } from '../contract/presentation.type.js';

export type RecipeName = 'button' | 'link' | 'card' | 'badge' | 'input';

const recipeAsset = (name: RecipeName): AssetRegistryEntry<'recipe'> => ({
  id: `recipe.${name}`,
  level: 'recipe',
  lifecycle: 'candidate',
  isPublic: true,
  packageIncluded: false,
  references: [],
});

export const recipeMetadata = {
  button: {
    asset: recipeAsset('button'),
    identity: {
      name: 'Button',
      purpose: '주요 동작의 시각 표현을 제공한다',
      context: ['Portfolio Public Project List/Detail'],
    },
    rootClassName: 'ds-button',
    anatomy: [],
    variantAxes: [
      { id: 'appearance', values: ['filled', 'outline'] },
      { id: 'size', values: ['sm', 'md', 'lg'] },
    ],
    variantPresets: [
      { id: 'primary', values: { appearance: 'filled', size: 'md' } },
      { id: 'secondary', values: { appearance: 'outline', size: 'md' } },
      { id: 'compact', values: { appearance: 'filled', size: 'sm' } },
    ],
    visualStates: [
      { id: 'hovered', attributeName: 'data-state-hovered' },
      { id: 'focused', attributeName: 'data-state-focused' },
      { id: 'pressed', attributeName: 'data-state-pressed' },
      { id: 'disabled', attributeName: 'data-state-disabled' },
    ],
    constraints: [
      'Variant 축은 자유롭게 조합하며 preset은 권장 조합만 제공한다.',
      'disabled 상태 연결과 실제 동작은 소비자가 담당한다.',
    ],
    verification: [
      'Contrast pair: foreground --ds-color-text-on-action-primary / background --ds-color-action-primary-default; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-text-on-action-primary / background --ds-color-action-primary-hover; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-text-on-action-primary / background --ds-color-action-primary-active; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-action-primary-default / background --ds-color-bg-surface; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-action-primary-hover / background --ds-color-bg-surface; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-action-primary-active / background --ds-color-bg-surface; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-text-muted / background --ds-color-bg-subtle; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-focus-ring-color / background --ds-color-bg-surface; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Keyboard focus uses --ds-focus-ring-* tokens and native :focus-visible.',
    ],
  },
  link: {
    asset: recipeAsset('link'),
    identity: {
      name: 'Link',
      purpose: '인라인 및 탐색 링크의 시각 표현을 제공한다',
      context: ['Portfolio Public Project Detail'],
    },
    rootClassName: 'ds-link',
    anatomy: [],
    variantAxes: [{ id: 'appearance', values: ['inline', 'navigation'] }],
    variantPresets: [
      { id: 'inline', values: { appearance: 'inline' } },
      { id: 'navigation', values: { appearance: 'navigation' } },
    ],
    visualStates: [
      { id: 'hovered', attributeName: 'data-state-hovered' },
      { id: 'focused', attributeName: 'data-state-focused' },
      { id: 'pressed', attributeName: 'data-state-pressed' },
    ],
    constraints: [
      '링크 표현만 제공하며 href, 목적지 및 라우팅은 소비자가 담당한다.',
      'Variant 축은 자유롭게 조합하며 preset은 권장 조합만 제공한다.',
    ],
    verification: [
      'Contrast pair: foreground --ds-color-action-primary-default / background --ds-color-bg-surface; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-action-primary-hover / background --ds-color-bg-surface; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-action-primary-active / background --ds-color-bg-surface; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-focus-ring-color / background --ds-color-bg-surface; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Keyboard focus uses --ds-focus-ring-* tokens and native :focus-visible.',
      'Routing and ARIA relationships are consumer responsibilities.',
    ],
  },
  card: {
    asset: recipeAsset('card'),
    identity: {
      name: 'Card',
      purpose: '프로젝트 요약 콘텐츠의 표면과 위계를 표현한다',
      context: ['Portfolio Public Project List'],
    },
    rootClassName: 'ds-card',
    anatomy: [
      { id: 'title', className: 'ds-card__title' },
      { id: 'content', className: 'ds-card__content' },
      { id: 'header', className: 'ds-card__header' },
      { id: 'body', className: 'ds-card__body' },
      { id: 'footer', className: 'ds-card__footer' },
    ],
    variantAxes: [
      { id: 'emphasis', values: ['default', 'featured'] },
      { id: 'surface', values: ['elevated', 'outlined', 'flat'] },
      { id: 'padding', values: ['none', 'sm', 'md', 'lg'] },
    ],
    variantPresets: [
      { id: 'default', values: { emphasis: 'default' } },
      { id: 'featured', values: { emphasis: 'featured' } },
      { id: 'elevated', values: { surface: 'elevated', padding: 'none' } },
      { id: 'outlined', values: { surface: 'outlined', padding: 'none' } },
      { id: 'flat', values: { surface: 'flat', padding: 'none' } },
    ],
    visualStates: [
      { id: 'hovered', attributeName: 'data-state-hovered' },
      { id: 'focused', attributeName: 'data-state-focused' },
    ],
    constraints: [
      'Anatomy class는 표현 영역만 식별하며 DOM 계층이나 탐색 동작을 정하지 않는다.',
      'focus 상태 연결은 소비자가 제공하는 상호작용 요소에 한정한다.',
    ],
    verification: [
      'Contrast pair: foreground --ds-color-text-primary / background --ds-color-bg-surface; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-text-secondary / background --ds-color-bg-surface; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-text-primary / background --ds-color-bg-base; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-text-secondary / background --ds-color-bg-base; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-text-primary / background --ds-color-bg-surface-brand; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-text-secondary / background --ds-color-bg-surface-brand; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-border-default / background --ds-color-bg-base; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-border-default / background --ds-color-bg-surface-brand; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-focus-ring-color / background --ds-color-bg-surface; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-focus-ring-color / background --ds-color-bg-base; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-focus-ring-color / background --ds-color-bg-surface-brand; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Keyboard focus uses --ds-focus-ring-* tokens and native :focus-visible.',
    ],
  },
  badge: {
    asset: recipeAsset('badge'),
    identity: {
      name: 'Badge',
      purpose: '기술 및 범주를 식별하는 짧은 라벨의 시각 표현을 제공한다',
      context: ['Portfolio Public Project List/Detail'],
    },
    rootClassName: 'ds-badge',
    anatomy: [],
    variantAxes: [],
    variantPresets: [],
    visualStates: [],
    constraints: ['Badge 라벨의 의미와 상태 설명은 소비자가 제공한다.'],
    verification: [
      'Contrast pair: foreground --ds-color-text-primary / background --ds-color-bg-subtle; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
    ],
  },
  input: {
    asset: recipeAsset('input'),
    identity: {
      name: 'Input',
      purpose: '텍스트 입력 영역과 오류/비활성 상태를 시각적으로 표현한다',
      context: ['Portfolio Public Project Search'],
    },
    rootClassName: 'ds-input',
    anatomy: [],
    variantAxes: [
      { id: 'size', values: ['sm', 'md', 'lg'] },
      { id: 'appearance', values: ['outline', 'flushed'] },
    ],
    variantPresets: [
      { id: 'compact', values: { size: 'sm' } },
      { id: 'default', values: { size: 'md' } },
      { id: 'comfortable', values: { size: 'lg' } },
    ],
    visualStates: [
      { id: 'focused', attributeName: 'data-state-focused' },
      { id: 'disabled', attributeName: 'data-state-disabled' },
      { id: 'invalid', attributeName: 'data-state-invalid' },
    ],
    constraints: [
      '표현과 상태 표시만 제공한다. 값, 입력 동작, validation logic, ARIA 연결 및 label 관계는 소비자가 담당한다.',
    ],
    verification: [
      'Contrast pair: foreground --ds-color-text-primary / background --ds-color-bg-surface; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-text-primary / background --ds-color-bg-base; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-text-muted / background --ds-color-bg-surface; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-text-muted / background --ds-color-bg-subtle; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-feedback-error-text / background --ds-color-feedback-error-bg; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-feedback-error-border / background --ds-color-feedback-error-bg; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-border-default / background --ds-color-bg-surface; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-border-default / background --ds-color-bg-base; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-border-focus / background --ds-color-bg-surface; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-color-border-focus / background --ds-color-bg-base; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-focus-ring-color / background --ds-color-bg-surface; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Contrast pair: foreground --ds-focus-ring-color / background --ds-color-bg-base; 수치 검증은 P05 값 확정 후 P10에서 수행한다.',
      'Keyboard focus uses --ds-focus-ring-* tokens and native :focus-visible.',
    ],
  },
} as const satisfies Readonly<Record<RecipeName, RecipeMetadata>>;
