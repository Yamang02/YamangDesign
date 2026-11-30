import type {
  AnatomyMetadata,
  ContentDefinition,
  ContentKind,
  VariantAxisMetadata,
  VisualStateMetadata,
} from '../contract/index.js';

interface ContentPresentationMetadata {
  readonly definition: ContentDefinition;
  readonly rootClassName: string;
  readonly anatomy: readonly AnatomyMetadata[];
  readonly semanticElements: readonly string[];
  readonly variantAxes: readonly VariantAxisMetadata[];
  readonly visualStates: readonly VisualStateMetadata[];
  readonly constraints: readonly string[];
}

const createContent = (
  name: string,
  kind: ContentKind,
  purpose: string,
  context: readonly string[],
  semanticElements: readonly string[],
  anatomy: readonly AnatomyMetadata[],
  variantAxes: readonly VariantAxisMetadata[],
  visualStates: readonly VisualStateMetadata[],
  constraints: readonly string[]
): ContentPresentationMetadata => ({
  definition: {
    asset: {
      id: 'content.' + name,
      level: 'content',
      lifecycle: 'candidate',
      isPublic: false,
      packageIncluded: false,
      references: [],
    },
    identity: { name, purpose, context },
    kind,
    options: {},
  },
  rootClassName: 'ds-' + name,
  anatomy,
  semanticElements,
  variantAxes,
  visualStates,
  constraints,
});

export const contentMetadata = [
  createContent(
    'heading',
    'heading',
    '문서 제목의 의미적 위계와 시각적 수준을 표현한다',
    ['Project Detail'],
    ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
    [],
    [{ id: 'visual-level', values: ['1', '2', '3'] }],
    [],
    ['HTML h1–h6가 문서 위계를 정하고 data-variant-visual-level은 시각 크기만 선택한다.']
  ),
  createContent(
    'paragraph',
    'paragraph',
    '본문 문단의 읽기 쉬운 폭과 위계를 표현한다',
    ['Project Detail'],
    ['p'],
    [],
    [{ id: 'scale', values: ['large', 'medium', 'small'] }],
    [],
    ['긴 단어와 URL은 줄 바꿈되어 본문 폭을 넘지 않는다.']
  ),
  createContent(
    'list',
    'list',
    '순서가 있는 항목과 순서가 없는 항목을 표현한다',
    ['Project Detail contents', 'Project technologies'],
    ['ul', 'ol', 'li'],
    [{ id: 'item', className: 'ds-list__item' }],
    [],
    [],
    ['항목 종류는 ul 또는 ol 요소로 표현하고 각 항목은 li로 표현한다.']
  ),
  createContent(
    'code-block',
    'code-block',
    'pre와 code 의미 구조를 보존하며 좁은 화면에서 코드를 스크롤한다',
    ['Project Detail'],
    ['pre', 'code'],
    [
      { id: 'scroll', className: 'ds-code-block__scroll' },
      { id: 'code', className: 'ds-code-block__code' },
    ],
    [{ id: 'wrapping', values: ['preserve', 'wrap'] }],
    [],
    ['ds-code-block__scroll wrapper가 가로 overflow를 소유한다.', 'preserve는 공백과 긴 토큰을 유지해 wrapper 안에서 스크롤하고 wrap은 긴 토큰을 줄 바꿈한다.']
  ),
  createContent(
    'table',
    'table',
    '표의 헤더와 데이터를 의미 구조로 유지하며 좁은 화면에서 스크롤한다',
    ['Project Search filters', 'Project Detail'],
    ['table', 'caption', 'thead', 'tbody', 'th', 'td'],
    [
      { id: 'scroll', className: 'ds-table__scroll' },
      { id: 'caption', className: 'ds-table__caption' },
      { id: 'head', className: 'ds-table__head' },
      { id: 'body', className: 'ds-table__body' },
      { id: 'header-cell', className: 'ds-table__header-cell' },
      { id: 'cell', className: 'ds-table__cell' },
    ],
    [{ id: 'density', values: ['comfortable', 'compact'] }],
    [],
    [
      'ds-table__scroll wrapper가 가로 overflow를 소유한다.',
      '긴 단어와 URL은 셀 안에서 anywhere 줄 바꿈한다.',
      'caption은 표의 목적을 설명하도록 권장한다.',
      '각 th에는 데이터 범위에 맞는 scope=col, scope=row, scope=colgroup 또는 scope=rowgroup을 권장한다.',
    ]
  ),
] as const satisfies readonly ContentPresentationMetadata[];
