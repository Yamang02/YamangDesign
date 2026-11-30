import type {
  AnatomyMetadata,
  CompositionDefinition,
  CompositionPrimitive,
  VariantAxisMetadata,
  VisualStateMetadata,
} from '../contract/index.js';
import { publicBreakpointDefinition, type PublicBreakpoint } from './breakpoints.js';

interface CompositionPresentationMetadata {
  readonly definition: CompositionDefinition;
  readonly rootClassName: string;
  readonly anatomy: readonly AnatomyMetadata[];
  readonly variantAxes: readonly VariantAxisMetadata[];
  readonly visualStates: readonly VisualStateMetadata[];
  readonly breakpointReferences: readonly PublicBreakpoint[];
  readonly constraints: readonly string[];
}

const createComposition = (
  name: string,
  purpose: string,
  context: readonly string[],
  primitive: CompositionPrimitive,
  options: CompositionDefinition['options'],
  anatomy: readonly AnatomyMetadata[],
  variantAxes: readonly VariantAxisMetadata[],
  visualStates: readonly VisualStateMetadata[],
  breakpointReferences: readonly PublicBreakpoint[],
  constraints: readonly string[]
): CompositionPresentationMetadata => ({
  definition: {
    asset: {
      id: 'composition.' + name,
      level: 'composition',
      lifecycle: 'candidate',
      isPublic: false,
      packageIncluded: false,
      references: [],
    },
    identity: { name, purpose, context },
    primitive,
    options,
  },
  rootClassName: 'ds-' + name,
  anatomy,
  variantAxes,
  visualStates,
  breakpointReferences,
  constraints,
});

export const compositionMetadata = [
  createComposition(
    'container',
    '본문의 읽기 폭과 좌우 여백을 제공한다',
    ['Project List', 'Project Detail'],
    'container',
    { maxInlineSize: '80rem', gutter: 'space.4' },
    [{ id: 'content', className: 'ds-container__content' }],
    [{ id: 'width', values: ['wide', 'full'] }],
    [],
    ['md', 'lg'],
    ['자식 표현은 ds-container__content 영역을 사용한다.']
  ),
  createComposition(
    'grid',
    '프로젝트 카드와 이미지 목록을 반응형 열로 배치한다',
    ['Project List', 'Project screenshots'],
    'grid',
    {
      columns: { base: 1, md: 2, lg: 3 },
      gap: 'space.6',
      breakpoints: {
        md: publicBreakpointDefinition.md,
        lg: publicBreakpointDefinition.lg,
      },
    },
    [{ id: 'item', className: 'ds-grid__item' }],
    [],
    [],
    ['md', 'lg'],
    ['기본 1열, md 2열, lg 3열로 배치한다.', 'Grid item은 축소를 허용해 긴 콘텐츠의 최소 폭이 track을 밀지 않게 한다.']
  ),
  createComposition(
    'stack',
    '본문 section과 기술 카드 사이의 간격을 구성한다',
    ['Project Detail'],
    'stack',
    { direction: 'vertical', gap: 'space.4' },
    [{ id: 'item', className: 'ds-stack__item' }],
    [{ id: 'direction', values: ['vertical', 'horizontal'] }],
    [],
    ['md'],
    ['Horizontal 표현은 좁은 화면에서 세로 방향을 유지하고 md부터 가로로 전환한다.']
  ),
] as const satisfies readonly CompositionPresentationMetadata[];
