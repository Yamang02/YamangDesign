# YamangDesign — Vertical Slice Contract

- Status: 확정 — 2026-12-01 사용자 승인. §10 권장안을 그대로 채택했다. 변경은 PM 경유 계약 변경으로만 한다.
- Date: 2026-11-30.
- 적용 단계: E33 P04 계약 및 최소 skeleton. P05–P08 병렬 작업의 공통 기준이다.
- 근거 정본: [Library Distribution Architecture](./2026-11-29-library-distribution-design.md) §3, §3.1–3.3, §4, §4.1, §5, §7, §8, §8.1, §9; [Pattern Systemization](./2026-11-29-pattern-systemization-design.md) §1–§5, §7–§8; [Token Inventory & Foundation Taxonomy](./2026-11-30-token-inventory-design.md); [Asset Governance](./2026-11-30-asset-governance-design.md) §1–§5.1, §8; [Shared Language](./2026-11-29-shared-language-design.md); [Workbench IA](./2026-11-29-workbench-ia-design.md) §4.5, §4.14, §4.19, §4.24, F-02/F-03.

## 1. 목적 및 적용 범위

이 문서는 P05–P08이 같은 자산 정의와 fixture를 기준으로 서로의 구현을 기다리지 않고 작업하기 위한 공통 계약이다. TypeScript Definition은 디자인 데이터와 기계 판독 계약을 소유하고, CSS는 브라우저 표현을 소유한다. Resolver와 CSS 생성기는 제품 UI, React, DOM, 저장소에 의존하지 않는다. 이는 Library Distribution Architecture §3.1 및 §8의 책임 경계를 따른다.

Foundation → Recipe / Composition / Content → Workbench Specimen으로 이어지는 대표 소비 범위를 정한다. 소비 제품의 프레임워크, Provider, 렌더링 구현 및 일정은 이 계약의 대상이 아니다. Portfolio Public의 Project List/Detail은 요구와 표현 범위를 추출하는 읽기 전용 사례이며 동일 제품을 재현하는 명세가 아니다. Admin 및 Profile은 초기 자산 우선순위에서 제외한다.

합의된 원칙은 설계 정본의 범위에서 유지한다. 물리적인 타입 필드와 파일명, selector 상세, 레지스트리 배치, exports 경로처럼 정본이 미확정으로 둔 결정은 §10의 권장안으로 제시한다.

## 2. 초기 자산 범위

| 자산 | 책임 수준 | Portfolio Public 근거 (읽기 전용, 커밋 `3f49a53a9c9585d8ed7d540541e0e21b50b992eb`) | 담당 Phase |
| --- | --- | --- | --- |
| Palette, 임의 이름의 Color Resource, 기본 10단계 Color Scale, System Color Palette, Semantic Mapping | Foundation | `frontend/src/main/pages/ProjectsListPage/ProjectsListPage.module.css`의 배경·텍스트·경계·action 역할 사용, `frontend/src/main/pages/ProjectDetailPage/ProjectDetailPage.module.css`의 surface·text·border·link 역할 사용 | P05 |
| Theme / Mode / Preset, Typography, Space & Size, Shape, Surface, Motion | Foundation | `frontend/src/main/pages/ProjectDetailPage/ProjectDetailPage.module.css`의 본문 위계·section 간격·card 표면·radius·transition, `frontend/src/main/pages/ProjectsListPage/ProjectsListPage.module.css`의 section/grid 간격과 반응형 전환 | P05 |
| Density / Control Size 및 4px Base Unit | Foundation | `frontend/src/main/pages/ProjectDetailPage/components/ProjectNavigation.module.css`의 최소 조작 영역·간격, 목록 및 상세 페이지의 반복 spacing 규모 | P05 |
| Button, Link, Card, Badge, Input Recipe | Recipe | `frontend/src/main/pages/ProjectsListPage/components/ProjectSectionContent.tsx`의 project card·retry action; `frontend/src/main/pages/ProjectsListPage/ProjectsListPage.tsx`의 SectionTitle; `frontend/src/main/pages/ProjectsListPage/components/ProjectSearchModal.module.css`의 search input·tech badge; `frontend/src/main/pages/ProjectDetailPage/ProjectDetailPage.tsx`의 TextLink 및 카드 탐색 | P06 |
| Container, Grid, Stack | Composition | `frontend/src/main/pages/ProjectsListPage/ProjectsListPage.module.css`의 container·3/2/1열 project grid; `frontend/src/main/pages/ProjectDetailPage/ProjectDetailPage.module.css`의 본문 폭·스크린샷 grid | P07 |
| Heading, Paragraph, List, Code Block, Table | Content | `frontend/src/main/pages/ProjectDetailPage/ProjectDetailPage.tsx`의 제목·설명·목차 및 `MarkdownRenderer` 사용; `frontend/src/main/pages/ProjectDetailPage/ProjectDetailPage.module.css`의 본문 위계; `frontend/src/main/pages/ProjectsListPage/components/ProjectSearchModal.module.css`의 필터 table | P07 |
| 독립 Preview viewport 및 대상 Scope Inspector | Workbench 검증 Surface | 이 제품 화면을 복제하는 자산이 아님. F-02/F-03의 실제 viewport 조건, 대상 요소와 중첩 scope의 실제값 검증 | P08 |

Portfolio 경로는 요구를 확인한 근거이다. 기존 class, token 이름, CSS 값, UI 구현을 YamangDesign의 API로 복사하지 않는다. Markdown parser, sanitizer, editor, 동작 로직과 도메인 콘텐츠도 범위에서 제외한다. 이 범위는 Pattern Systemization §8의 후보를 Vertical Slice 검증에 맞춰 좁힌 권장안이며 전체 자산 인벤토리가 아니다.

## 3. 수준별 입력과 출력 계약

`Definition`은 이름·의미·값·참조를 정하는 입력 원본이다. `Resolved`는 참조와 조합을 해석해 표현 환경을 재현하는 결과이다. Resolver는 순수 함수이며 같은 입력에서 같은 결과를 반환한다. CSS는 Resolved 결과와 Recipe/Composition 정의를 소비해 브라우저 표현을 제공한다. 이 구분은 Library Distribution Architecture §3, §3.1–3.3 및 §4.1을 따른다.

| 수준 | 입력 (Definition) | 출력 (Resolved / 소비 계약) | 소유 책임 |
| --- | --- | --- | --- |
| Foundation | Foundation Defaults, 선택적 Preset, Theme 정의, 선택적 Mode, 최종 Override. Palette의 색상 자원 이름·개수 및 Scale 전략은 확장 가능하다. | 전체 유효 token 값과 CSS custom property를 포함하는 Resolved Theme. Theme/Mode 식별값과 진단을 함께 제공한다. 유효하지 않은 참조나 기술적으로 잘못된 값은 유효 결과로 내보내지 않는다. | P05: Definition, 순수 Resolver, 입력 검증, 진단 및 Resolved 값 계약 |
| Recipe | Identity/Purpose/Context와 선택적으로 Anatomy, Variant Axis/Preset, Visual State, Constraints, Verification을 정의한다. Class/Data Attribute binding은 UI 동작이 아니라 표현 식별 계약이다. | `RecipeMetadata`와 class/attribute 규칙, 브라우저가 읽는 Recipe CSS. Variant 축은 자유 조합을 기본으로 하고 권장 조합만 Preset으로 제공한다. | P06: Button, Link, Card, Badge, Input 표현 계약. focus/contrast 표현 포함; 실제 상호작용과 상태 연결은 소비 제품 책임 |
| Composition | Container/Grid/Stack의 옵션, 제약, 공개 breakpoint 참조 및 관계 정의 | 재사용 가능한 class/metadata와 CSS layout 규칙. media/container query는 공개 breakpoint Definition과 일치해야 한다. 좁은 화면에서 가로 overflow를 점검하고 의미 구조를 유지한다. | P07: 배치 및 요소 간 관계. DOM 계층이나 프레임워크 컴포넌트는 강제하지 않음 |
| Content | Heading/Paragraph/List/Code Block/Table의 의미적 역할 및 표현 옵션. 입력은 이미 구조화된 콘텐츠이다. | 의미 구조를 유지하는 presentation metadata와 CSS class/style 규칙. 입력의 parsing/rendering은 제공하지 않는다. | P07: 콘텐츠 위계와 표현. Markdown parsing, sanitization, extension 제외 |

### 3.1. Definition 타입과 Resolver 형태

P04 skeleton은 `packages/design/src/contract/`에 공통 타입만 둔다. 타입은 React/DOM 타입을 가져오지 않고, 실행 함수를 구현하지 않는다. Foundation별 알고리즘과 상수는 P05의 하위 경로가 소유한다.

| 계약 | 권장 형태 |
| --- | --- |
| `ThemeResolutionInput` | `{ foundationDefaults, preset?, theme, mode?, overrides? }`. 우선순위는 Foundation Defaults → Preset → Theme → Mode → Override이다. 각 단계의 부분 구성·교체 규칙은 P05에서 정하되 이 순서를 바꾸지 않는다. |
| `ThemeDefinition` | 안정적인 `id`, 선택적 자산 참조 또는 inline 정의, mapping/style/typography/density 등 독립 구성. Palette와 Semantic Mapping은 논리적으로 분리한다. |
| `PaletteDefinition` | 자유로운 색상 자원 key의 record와 선택적 scale record. 5색(Primary/Secondary/Accent/Neutral/Sub)은 기본 Preset이며 필수 enum이 아니다. 10단계(50–900)는 기본 Scale Preset이며 사용자 정의 단계와 Generated/Explicit/Hybrid 전략을 허용한다. |
| `ResolvedTheme` | `themeId`, 선택적 `modeId`, 해석된 token record, §4.1 `SliceTokenName` 전체를 key로 갖는 `--ds-*` CSS 변수 맵. 같은 Resolved 값이 CSS/JSON/TypeScript 소비 계약의 기준이다. |
| Resolver | `type ThemeResolver = (input: ThemeResolutionInput) => ThemeResolutionResult`. 순수 함수이며 외부 상태, DOM, React에 의존하지 않는다. |

Resolver 결과 권장 형태는 다음과 같은 discriminated result이다. Error가 있으면 `resolvedTheme`를 제공하지 않는다. Warning 또는 Recommendation은 결과와 함께 제공할 수 있다.

```ts
type ThemeResolutionResult =
  | { status: 'resolved'; resolvedTheme: ResolvedTheme; diagnostics: readonly Diagnostic[] }
  | { status: 'invalid'; diagnostics: readonly Diagnostic[] };
```

이는 §10에서 승인된 서명이다. Error는 필수값·타입·참조·순환 참조 등 기술적 무효성, Warning은 대비·가독성·접근성 위험, Recommendation은 미적 조화·권장 조합에 사용한다. 미적 선호만으로 resolution을 차단하지 않는다. 접근성 필수 기준에 대한 적합 판정은 별도 검증 단계로 남긴다. 진단은 최소한 `severity`, 안정 코드 `code`, 사람이 읽는 `message`를 가지며, 필요한 경우 `assetId`, `path`, `referenceId`를 포함한다. 이는 Library Distribution Architecture §3.3의 구분을 따른다.

### 3.2. CSS 생성 입력과 결과

CSS 생성기는 raw Definition이 아니라 유효한 `ResolvedTheme`를 입력으로 받는다. 권장 시그니처는 `type ThemeCssGenerator = (input: ThemeCssGenerationInput) => ThemeCssGenerationResult`이며, 입력은 `resolvedTheme`와 명시적 scope 식별값을 가진다. 출력은 `cssText`와 생성 진단을 가진다. 반환 CSS는 scope selector 아래에서 Resolved custom property를 선언한다. 함수는 DOM을 조회하거나 변경하지 않는다.

유효성 검사는 최소한 CSS 변수명/값, Theme·Mode 참조, scope 식별값과 필수 참조 완결성을 대상으로 한다. 잘못된 입력을 CSS 문자열로 조용히 직렬화하지 않는다. CSS alias를 사용하는 parity 검사는 문자열이 아니라 해석된 값 기준으로 한다. P05/P09는 오류 처리와 JSON/CSS parity 검증 구체화를 소유한다. 정적 CSS, TypeScript resolver, JSON은 같은 해석 계약을 대상으로 한다(Distribution Architecture §4.1, §5).

### 3.3. Recipe Metadata 형태

공통 최소 명세는 `Identity`, `Purpose`, `Context`다. Recipe만 필요한 확장 책임을 선택적으로 추가한다. 권장 `RecipeMetadata`에는 다음 필드가 포함된다.

| 필드 | 형태 및 의미 |
| --- | --- |
| `asset` | Registry와 같은 `id`, `level: 'recipe'`, `lifecycle`, `isPublic`, `packageIncluded`, `references` |
| `identity` | 사람이 읽는 이름, 목적, 적용 맥락 |
| `anatomy` | 의미 있는 표현 영역 id와 class 연결. DOM 구조 강제 없음 |
| `variantAxes` | 축 id와 허용 value 목록. Recipe별 축 구성; 모든 Recipe에 공통 축 강제 없음 |
| `variantPresets` | 검증된 권장 조합과 해당 축의 값. Custom 조합을 제한하지 않음 |
| `visualStates` | 공통 어휘의 필요한 subset 및 data attribute 이름. 복수 상태 동시 적용 허용 |
| `constraints`, `verification` | 필요한 경우의 접근성/기술 필수 제약 및 실제 확인 조건 |

정보를 Markdown·Metadata·CSS에 수동 복제하지 않는다. 사용 맥락과 설계 근거는 문서, 기계 판독 정의는 TypeScript, 표현 규칙은 Authored CSS, 자산 목록과 상태는 SSOT 기반 파생 정보로 둔다(Asset Governance §8, Pattern Systemization §1).

## 4. 명칭 및 CSS 적용 계약

아래의 selector와 이름은 Vertical Slice에 필요한 권장안이다. 세부 selector, namespace, specificity 및 layer는 상위 문서에서 미확정으로 남겼다(Distribution Architecture §5, §8.1; Pattern Systemization §2–3).

| 항목 | 계약 | 구분 및 주의 |
| --- | --- | --- |
| Token namespace | 기존 `--ds-*`를 유지한다. 확정 대상은 §4.1의 최소 Slice Token 목록이다. Workbench shell 전용 `--ui-*` 및 현재 `--ds-component-size-*` 실험 변수는 Public contract에서 제외한다. | 기존 변수 이름을 우선 재사용한다. ThemeProvider가 root에 같은 이름의 `--ds-*`를 주입하므로 Package scope는 완전한 Slice Token 집합을 선언해 scope 내부값을 결정적으로 만든다. P10에서 두 namespace의 공존을 검증하고, legacy root 주입 제거는 P26에서 판단한다. |
| Class prefix | `ds-`를 쓴다. Recipe, Composition, Content root 예: `.ds-button`, `.ds-grid`, `.ds-heading`. | Generic class 충돌을 낮추고 기존 `--ds-*` namespace와 정합성을 유지 |
| Root / Anatomy class | Recipe, Composition, Content 모두 root는 `.ds-{asset}`; 하위 표현 영역은 `.ds-{asset}__{anatomy}`. 예: `.ds-dialog__title`, `.ds-grid__item`, `.ds-content__table`. | `__` 규칙은 세 수준에 공통 적용한다. 이름은 표현 영역이며 DOM tree/slot 계층을 강제하지 않음 |
| Variant attribute | 해당 asset이 Variant 축을 정의한 경우 `[data-variant-{axis}="{value}"]`, 예: `data-variant-appearance="outline"`, `data-variant-size="sm"`. 축과 값은 kebab-case. | Recipe, Composition, Content에 동일 규칙을 적용하며 정의되지 않은 축은 추가하지 않음 |
| Visual State attribute | 해당 asset이 Visual State를 정의한 경우 `[data-state-{state}="true"]`, 예: `data-state-focused="true"`. False는 attribute를 생략한다. | Recipe, Composition, Content에 동일 규칙을 적용하며 복수 상태 동시 적용을 허용. 실제 상태 판정과 binding은 소비 제품 책임 |
| Theme scope | `[data-ds-theme="{theme-id}"][data-ds-mode="{mode-id}"]`를 명시적 적용 scope로 사용한다. Root 자동 적용은 하지 않는다. | 같은 selector를 가진 하위 scope가 독립 Theme을 선언하면 변수 상속의 가까운 선언이 적용된다. 완전한 Resolved 변수 집합을 scope에 출력해 누락/이전 theme 변수 잔류를 방지한다. 부분 상속이 필요한 범위와 격리 기본값은 §10 검토 |
| Cascade layer | `@layer ds.tokens, ds.content, ds.recipes, ds.compositions;` 순서로 선언한다. | Content의 요소 typography는 Recipe가 덮어쓸 수 있고, 배치/관계 CSS는 마지막 우선순위를 갖도록 Composition을 마지막에 둔다. Workbench의 기존 `ds` layer 상호작용은 §9 참조 |
| Breakpoint key / token | Slice에서는 `md`, `lg`; TypeScript key는 `breakpoints.md/lg`, CSS 이름은 `--ds-breakpoint-md/lg`. | Portfolio Public에서 확인된 768/1024px만 포함한다. 더 넓은 `sm/xl`은 근거가 추가될 때 계약 변경으로 확장한다. CSS custom property를 `@media`에 직접 삽입하지 않고 같은 Definition으로 media/container query 값을 생성한다. |

기존 코드 근거는 `apps/workbench/src/domain/tokens/global/grid.ts`, `apps/workbench/src/shared/styles/variables.css`, `apps/workbench/src/shared/styles/reset.css`, `apps/workbench/src/shared/styles/shell-variables.css`, `apps/workbench/src/app/providers/ThemeProvider.tsx`다. `apps/workbench/src/index.css`는 `reset, tokens, shell, ds, preview, override` layer 순서를 선언하며 28개 CSS Module이 `@layer ds { ... }`를 사용한다. Package의 `ds.*` 하위 layer는 Workbench의 `ds` 슬롯 안에 놓인다. 현재 앱의 `ds` 직속 규칙은 그 하위 layer 규칙보다 우선한다. CSS Module hash class로 selector 이름 충돌 가능성은 낮지만, 기존 컴포넌트를 Package 규칙으로 이관할 때 직접 layer 규칙과의 우선순위 문제를 해소한다. Shell 전용 값은 Public token으로 자동 승격하지 않는다.

### 4.1. Vertical Slice 공개 Token 이름

아래 이름은 Project List/Detail의 배경·본문·카드·action·오류 상태, 입력/링크 focus, 4px 간격, 반응형 grid, 본문 typography와 code 표현에 필요한 최소 public CSS 변수 집합이다. Palette primitive scale 전체, Success/Warning/Info feedback, Icon/Workbench component size, z-index, blur, State layer opacity 및 화면이 요구하지 않는 기타 값은 Slice CSS token으로 노출하지 않는다. Palette 정의와 resolver 내부 데이터 계약은 별도로 유지한다.

| 범주 | P05 Resolved CSS 변수 이름 | 재사용 / 신규 / 이름 변경 | 근거 |
| --- | --- | --- | --- |
| Color — background/surface | `--ds-color-bg-base`, `--ds-color-bg-subtle`, `--ds-color-bg-surface`, `--ds-color-bg-surface-brand` | 기존 이름 재사용; `variables.css`와 `token-set.ts`에서 유지 | Project List 기본·featured 영역 및 Detail TOC/card 표면 |
| Color — text/action/border | `--ds-color-text-primary`, `--ds-color-text-secondary`, `--ds-color-text-muted`, `--ds-color-text-on-action-primary`, `--ds-color-border-default`, `--ds-color-border-focus`, `--ds-color-action-primary-default`, `--ds-color-action-primary-hover`, `--ds-color-action-primary-active` | 기존 이름 재사용; `token-set.ts` output 이름 우선 | 제목/본문/보조 문구, 링크·버튼, 구분선·focus 표현 |
| Color — feedback/focus ring | `--ds-color-feedback-error-bg`, `--ds-color-feedback-error-text`, `--ds-color-feedback-error-border`, `--ds-focus-ring-width`, `--ds-focus-ring-offset`, `--ds-focus-ring-color` | feedback 이름은 `token-set.ts` 생성 이름 재사용하고 `variables.css`의 명시 목록에 등록; focus ring은 기존 이름 재사용 | Public 목록/detail 오류 상태와 Input/Link/Button focus. 다른 feedback 색상은 이번 근거 범위에서 제외 |
| Space | `--ds-spacing-1`, `--ds-spacing-2`, `--ds-spacing-3`, `--ds-spacing-4`, `--ds-spacing-6`, `--ds-spacing-8` | 기존 이름 재사용 | `global/spacing.ts`의 4px base 배수 및 기존 CSS custom property |
| Space — 48px step | `--ds-spacing-12` | 기존 domain token 이름 재사용; `variables.css` 선언 보완이 신규 | Project List featured header의 48px 간격. ThemeProvider가 `spacing` map으로 생성 가능 |
| Density / Control Size | `--ds-size-sm`, `--ds-size-md`, `--ds-size-lg` | 기존 이름 재사용 | `global/sizes.ts`의 control height와 `variables.css`의 size slots |
| Typography family | `--ds-font-sans`, `--ds-font-mono` | 기존 이름 재사용 | 일반 본문/제목 및 Code Block |
| Typography hierarchy | `--ds-text-heading-1-size`, `--ds-text-heading-1-leading`, `--ds-text-heading-1-weight`, `--ds-text-heading-2-size`, `--ds-text-heading-2-leading`, `--ds-text-heading-2-weight`, `--ds-text-heading-3-size`, `--ds-text-heading-3-leading`, `--ds-text-heading-3-weight`, `--ds-text-body-lg-size`, `--ds-text-body-lg-leading`, `--ds-text-body-lg-weight`, `--ds-text-body-md-size`, `--ds-text-body-md-leading`, `--ds-text-body-md-weight`, `--ds-text-body-sm-size`, `--ds-text-body-sm-leading`, `--ds-text-body-sm-weight`, `--ds-text-caption-size`, `--ds-text-caption-leading`, `--ds-text-caption-weight`, `--ds-text-label-size`, `--ds-text-label-leading`, `--ds-text-label-weight`, `--ds-text-code-size`, `--ds-text-code-leading`, `--ds-text-code-weight`, `--ds-text-code-font` | `textStyles`와 `generateTextStyleVars()`의 기존 이름 규칙 재사용 | Heading 1–3, Paragraph, List/Table 본문, label 및 Code Block. 값과 위계는 P05 fixture에서 해석 |
| Shape | `--ds-radius-sm`, `--ds-radius-md`, `--ds-radius-lg`, `--ds-radius-full`, `--ds-border-width`, `--ds-border-style` | 기존 이름 재사용 | 입력, badge, 카드/TOC 표면의 radius와 border |
| Surface / elevation | `--ds-shadow-sm`, `--ds-shadow-md` | 기존 이름 재사용 | Project card 기본/강조 표현의 최소 elevation |
| Motion | `--ds-duration-fast`, `--ds-duration-normal` | 기존 이름 재사용 | Link/Input/카드의 짧은 상호작용 전환 |
| Motion — easing | `--ds-ease-ease-out` | 이름 변경: 기존 `--ds-ease-easeOut`의 camel-case key를 kebab-case로 정규화 | public token kebab-case 규칙과 CSS name 검사. P05는 기존 easing 값을 새 이름에 연결 |
| Breakpoint | `--ds-breakpoint-md`, `--ds-breakpoint-lg` | 기존 이름 재사용 | Portfolio Public의 768px/1024px media query 전환 |

이름의 기계 판독 정본은 `packages/design/src/contract/slice-token-names.ts`의 `sliceTokenNames`와 `SliceTokenName`이다. `ResolvedTheme.cssVariables`는 해당 union의 모든 이름을 필수 key로 갖는다. §7/§8의 P06/P07 CSS는 이 목록에 없는 `--ds-*`를 참조하지 않는다. 목록 확장은 PM 승인 후 공통 계약 변경으로만 한다. CSS custom property 값과 semantic mapping 값은 이 이름 목록만으로 정하지 않으며 resolver golden fixture와 P05가 관리한다.

## 5. Subpath 및 Side Effect 정책

2026-12-01 사용자 결정: lifecycle과 배포 채널을 분리한다. Stable 자산은 정식 경로에서 소비하고, Candidate 및 Stable 자산은 같은 Package의 `experimental` 경로에서도 소비할 수 있다. Experimental lifecycle 자산은 Package에서 제외한다. 실 publish와 `private: true` 해제는 별도 승인 대상이다.

정식 경로에는 `lifecycle: stable && packageIncluded: true`인 자산만 포함한다. `experimental` 경로에는 Candidate와 Stable 자산을 포함한다. Experimental 경로는 SemVer 호환을 보장하지 않으며 Patch/Minor에서도 자산을 변경하거나 제거할 수 있다. Contract 타입, Resolver 및 CSS 생성 함수는 자산이 아니므로 양쪽 경로에서 사용할 수 있다.

Package 명칭(`@yamang/design`), build tool 및 단일 Package + 명시적 Subpath 방향은 Distribution Architecture §7, §8.1을 따른다. P09는 아래 정식·experimental 경로를 실제 산출물과 참조 완결성으로 검증한다.

| 잠정 subpath | 책임 | 형식 |
| --- | --- | --- |
| `@yamang/design/contract` | 공유 계약 타입; 구현 의존성 없음 | TypeScript + declaration |
| `@yamang/design/foundation` | Foundation 정의와 순수 Resolver 소비 진입점 | ESM + declaration |
| `@yamang/design/recipes` | Recipe metadata 및 typed lookup 계약 | ESM + declaration |
| `@yamang/design/composition` | Container/Grid/Stack 정의와 metadata | ESM + declaration |
| `@yamang/design/content` | 의미적 content presentation metadata | ESM + declaration |
| `@yamang/design/styles/tokens.css` | Foundation token 변수 및 공통 스타일 | CSS |
| `@yamang/design/styles/recipes.css` | Recipe selector | CSS |
| `@yamang/design/styles/compositions.css` | Composition selector와 responsive 규칙 | CSS |
| `@yamang/design/styles/content.css` | Content selector; `ds.content` 독립 layer (2026-12-01 PM 결정: 승인된 layer 결정의 세부) | CSS |
| `@yamang/design/styles/presets/{id}.css` | 빌드 시 완전히 해석한 Theme/Preset CSS | CSS |
| `@yamang/design/json/manifest.json`, `/tokens.json`, `/recipes.json`, `/compositions.json`, `/content.json` | registry 또는 해당 수준의 해석/metadata 소비 | JSON |
| `@yamang/design/experimental/contract` | 정식 Contract 타입과 동일한 계약 진입점 | TypeScript + declaration |
| `@yamang/design/experimental/foundation` | Candidate/Stable Foundation 정의와 순수 Resolver 진입점 | ESM + declaration |
| `@yamang/design/experimental/recipes` | Candidate/Stable Recipe metadata 및 typed lookup | ESM + declaration |
| `@yamang/design/experimental/composition` | Candidate/Stable Composition 정의와 metadata | ESM + declaration |
| `@yamang/design/experimental/content` | Candidate/Stable Content metadata | ESM + declaration |
| `@yamang/design/experimental/styles/tokens.css`, `/recipes.css`, `/compositions.css`, `/content.css`, `/presets/{id}.css` | 정식 CSS와 같은 layer·scope·token 계약을 적용한 Candidate/Stable 스타일 | CSS |
| `@yamang/design/experimental/json/manifest.json`, `/tokens.json`, `/recipes.json`, `/compositions.json`, `/content.json` | Experimental 채널 manifest 및 Candidate/Stable 자산 | JSON |

모든 ESM 경로는 ESM 및 TypeScript declaration을 제공한다. CSS는 별도 명시 import만 제공하고 TypeScript 진입점에서 암묵 import하지 않는다. `package.json`의 side-effect 선언은 실제 CSS subpath에 한정한다. 두 채널은 동일한 `ds.*` cascade layer 이름, selector, scope 및 §4.1 Token을 사용한다. TypeScript Resolver는 pure이며 DOM/React 없이 Node에서 실행 가능해야 한다. JavaScript 없는 HTML에서도 CSS import로 완성된 Preset을 사용할 수 있어야 한다(P11 검증). preset 조합 전수 CSS 배포는 요구하지 않는다. 각 공개 소비 형태의 참조가 완결되어야 하고 자산 참조만으로 자산을 자동 공개하거나 배포에 포함하지 않는다.

P04 skeleton은 package barrel, `package.json`의 `exports`, 실제 subpath file을 만들지 않는다. 공통 entry와 exports map은 PM/P09 단독 소유다. 현재 `@yamang/workbench`는 `@yamang/design` 의존성을 선언하지 않는다. Workbench의 Package 연결과 public import 검증은 P10 소유이며 P08에서 Package를 import하지 않는다.

## 6. Registry 최소 형태

Asset Governance §1–§5.1, §8의 lifecycle, SSOT 및 참조 완결성을 위해 각 자산 기록은 적어도 다음 정보를 식별한다.

| 필드 | 계약 |
| --- | --- |
| `id` | package 내 안정 고유 id. 권장 표기: `foundation.palette.default`, `recipe.button`, `composition.grid`, `content.heading` |
| `level` | `foundation | recipe | composition | content` |
| `lifecycle` | `experimental | candidate | stable` |
| `isPublic` | 문서/Workbench 등의 공개 여부. Package 포함 여부와 독립 |
| `packageIncluded` | 정식 배포 산출물 편입 여부. `stable`도 자동 편입되지 않음 |
| `references` | `targetId`, 참조 시점(`build` 또는 `consumer`), 소비 형식(`css`, `typescript`, `json`)을 기록. 직접/간접 필수 참조를 배포 결과에서 해석 가능하게 함 |
| `identity` | Pattern Specification의 Identity/Purpose/Context를 중복 없이 가리키거나 소유 정의에서 파생 |

Stable은 필수 검증과 소비 계약이 확정된 상태다. 2026-12-01 사용자 결정에 따라 `experimental` lifecycle은 Package에서 제외하고, Candidate는 §5의 experimental subpath에 포함할 수 있다. 정식 경로 편입 여부인 `packageIncluded`가 참조를 따라 자동 계산되어서는 안 된다. Registry 중앙 파일인지 개별 Definition에 분산할지는 미확정이며 §10의 권장안을 따른다. 자산별 ID 규칙과 schema, manifest 생성 절차는 Vertical Slice에서 구체화한다.

## 7. 공유 Fixture 계약

공유 fixture 입력은 `packages/design/src/fixtures/portfolio-public-slice.fixture.ts`, 기대 결과는 `packages/design/src/fixtures/portfolio-public-slice.expected.ts`에 둔다. JSON 대신 TS `satisfies`로 공통 계약 type을 검증하여 P05–P07의 병렬 typecheck에서 바로 가져다 쓸 수 있게 한다. 공개 CSS token 이름은 `packages/design/src/contract/slice-token-names.ts`가 제공한다.

입력 fixture에는 다음을 둔다.

- Palette: 자유 key 기반 기본 5 resource(Primary, Secondary, Accent, Neutral, Sub), 10개 scale step key(50–900), 최소 하나의 Generated/Explicit/Hybrid 형태를 식별하는 정의. 사용자 정의 이름/단계가 제한되지 않음을 별도 타입 사례로 확인한다.
- Preset: Palette 및 선택적 System Color Palette, Semantic Mapping, Style, Typography, Density 구성을 연결한다.
- Theme: Preset 참조, Light Mode 정의와 빈 Override 입력을 갖는다. 입력 순서는 Defaults → Preset → Theme → Mode → Override로 고정한다.
- Recipe: Button, Link, Card, Badge, Input의 최소 metadata. anatomy/축/state는 모든 Recipe에 동일하게 강제하지 않는다.
- Composition: Container, Grid, Stack 사례와 public breakpoint 참조.
- Content: Heading, Paragraph, List, Code Block, Table의 구조화 입력 사례.
- Token: fixture의 ResolvedTheme은 §4.1 `sliceTokenNames` 전체 key를 갖는다. P06/P07 CSS는 이 목록에 포함된 token만 참조한다. 추가 이름이 필요하면 로컬에서 늘리지 않고 공통 계약 변경으로 제안한다.

기대 Resolved 결과는 **P05가 채운다**. 형식은 `ResolvedTheme`과 동일한 `themeId`, `modeId`, 최종 token record, CSS custom property record를 가진다. error/warning/recommendation의 기대 결과를 나누어 둘 수 있으며 오류 fixture에는 유효 Resolved Theme을 붙이지 않는다. P04의 `null` 값은 채워질 위치를 표시하는 placeholder이며 통과한 Resolver 결과로 취급하지 않는다.

| Phase | Fixture 소비 방법 | Fixture 파일 소유권 |
| --- | --- | --- |
| P05 | fixture 입력을 Resolver에 넣고 precedence, validation, diagnostics, Resolved/CSS 입력을 검증. expected 파일에 golden Resolved 값 기입 | fixture read-only; expected만 P05 write |
| P06 | 같은 Theme/Preset의 token context와 Recipe metadata를 타입 및 CSS 계약에 연결 | fixture 및 expected read-only |
| P07 | 같은 breakpoint/theme에서 Composition·Content의 class와 CSS 소비를 검증 | fixture 및 expected read-only |
| P08 | `apps/workbench/src/app/verification/fixtures/**`의 독립 local fixture로 중첩 scope, 서로 다른 CSS 변수값, viewport 조건을 검증. shared package fixture는 import하지 않으며 `@yamang/design`도 import하지 않는다. Package와 Workbench 연결 및 token parity는 P10에서 확인 | package fixture 및 expected read-only; local fixture는 P08 전용 |

기대 값이 작성되기 전에도 P06/P07은 같은 typed input fixture를 소비할 수 있다. P05 구현 이후 통합 검증에서 expected와 동일 결과인지 확인한다. 기대 fixture 갱신은 P05 단독 소유이며 입력 정의 또는 `sliceTokenNames` 변경은 PM 승인이 필요한 공통 계약 변경이다. P08은 Package 연결 없이 F-02/F-03만 독립 검증하고 P10에서 실제 Package import와 CSS 적용을 연결한다.

## 8. Phase Write-set 및 검증

병렬 Phase는 자신의 하위 경로와 테스트만 쓴다. 아래 공통 계약, `sliceTokenNames`, fixture input은 승인 이후 read-only다. P05의 `ResolvedTheme.cssVariables` 구현은 `SliceTokenName` 전체를 포함한다. P06/P07 CSS는 `sliceTokenNames` 밖의 `--ds-*`를 참조하지 않는다. 공통 barrel과 package exports는 PM/P09 단독 소유다. 변경이 필요한 경우 다른 Phase 경로를 직접 수정하지 않고 계약 변경 요청으로 돌린다.

| Phase | 허용 Write-set | 금지 Write-set | Read-only 계약 / Fixture | 집중 검증 명령 |
| --- | --- | --- | --- | --- |
| P05 foundation-resolver | `packages/design/src/foundation/**`; `packages/design/src/fixtures/portfolio-public-slice.expected.ts`; Foundation 전용 테스트 | `packages/design/src/contract/**`(token list 포함), fixture input, `src/index.ts`, 공통 `package.json`/exports, `apps/**`, 다른 Phase 하위 경로, `docs/epic/**` 및 기존 plan | 이 문서 §3–7; `src/contract/**`; fixture `*.fixture.ts`; 기존 Workbench domain은 읽기 전용 참고 | `pnpm --filter @yamang/design typecheck`; `pnpm --filter @yamang/design test`; `pnpm --filter @yamang/design lint` |
| P06 recipe-presentation | `packages/design/src/recipe/**`; Recipe 전용 테스트 | contract/token list, fixture 양 파일, root barrel/package exports, `apps/**`, P05/P07 경로, `docs/epic/**` 및 기존 plan | 이 문서 §2–7; `src/contract/**`; fixture 및 expected. CSS 변수 참조는 `sliceTokenNames` 한정 | `pnpm --filter @yamang/design typecheck`; `pnpm --filter @yamang/design test`; `pnpm --filter @yamang/design lint` |
| P07 layout-content | `packages/design/src/composition/**`, `packages/design/src/content/**`; 해당 테스트 | contract/token list, fixture 양 파일, root barrel/package exports, `apps/**`, P05/P06 경로, `docs/epic/**` 및 기존 plan | 이 문서 §2–7; `src/contract/**`; fixture 및 expected. CSS 변수 참조는 `sliceTokenNames` 한정 | `pnpm --filter @yamang/design typecheck`; `pnpm --filter @yamang/design test`; `pnpm --filter @yamang/design lint` |
| P08 preview-inspector | 신규 `apps/workbench/src/app/verification/**`와 그 하위 테스트만 | 기존 `ResponsiveLab/**`, `ComponentInspector/**`, `hooks/useCssVar.ts`, `context/InspectorContext.tsx`, `LayoutPreviewControlsContext.tsx`, `LabLayout/PreviewControlPanel*`은 읽기 전용. `apps/workbench/src/app/pages/index.ts`, `pages/labs/index.ts` 등 route, `apps/workbench/src/domain/**`, `packages/design/**`, package exports, `docs/epic/**` 및 기존 plan 수정 금지 | 이 문서 §3–7; §4.1의 token 이름 계약은 문서 근거로 사용. P08은 Package를 import하지 않고 local test fixture만 사용. F-02/F-03 정본 | `pnpm --filter @yamang/workbench typecheck`; `pnpm --filter @yamang/workbench test`; `pnpm --filter @yamang/workbench lint`; 필요 시 `pnpm build` |

각 focused command는 담당 Phase의 빠른 게이트다. 통합 완료에서는 root `pnpm lint`, `pnpm test`, `pnpm typecheck`, `pnpm build`를 다시 실행한다. P08 local test fixture는 중첩 scope별 다른 CSS 변수값과 viewport container를 두고, Package dependency 없이 실제 media query 조건·대상 요소 computed value·Resolver 결과 표기 구분을 검증한다. A/B Split/Switch 시 논리 viewport와 scope가 독립적이어야 한다. 실제 package import 및 token parity 확인은 P10 소유다. 기존 Lab/Inspector 화면 보존을 위해 P08은 해당 화면을 수정하지 않으며 inventory 이후 P12에서 변경을 판단한다. Route 등록은 하지 않는다.

## 9. 기존 코드 근거 및 경계

기존 Workbench 코드는 계약 방향과 migration 위험을 조사한 자료이며 새 Package의 runtime dependency가 아니다.

| 경로 | 관찰 및 계약에 미치는 의미 |
| --- | --- |
| `apps/workbench/src/domain/palettes/types.ts`, `palettes/index.ts` | Palette는 5색을 고정 필드로 가지며 scale 생성과 Semantic Mapping 해석이 연결돼 있다. 새 계약은 resource 이름/개수의 자유와 Mapping 독립성을 보존해야 한다. |
| `apps/workbench/src/domain/themes/token-set.ts` | `--ds-*` scale/semantic/style/surface 변수를 제공한다. Theme와 CSS 변수 결과의 단일 해석 경로가 필요하다. |
| `apps/workbench/src/domain/tokens/global/grid.ts` | 현재 breakpoint key/value 후보는 `sm 480px`, `md 768px`, `lg 1024px`, `xl 1440px`. Public 값으로의 승격은 본 초안의 권장이지 동결 사실이 아니다. |
| `apps/workbench/src/shared/styles/variables.css`, `reset.css`, `shell-variables.css` | `--ds-*`, `@layer tokens`, Workbench shell 값이 함께 존재한다. 공용 Package는 Shell 전용 값과 reset/font-face를 무심코 export하지 않는다. |
| `apps/workbench/src/app/providers/ThemeProvider.tsx` | Theme 적용 및 브라우저 반영은 App 책임이다. P05 순수 Resolver는 이를 import하지 않는다. |
| `apps/workbench/src/app/hooks/useCssVar.ts`, `pages/labs/ResponsiveLab/**`, `components/ComponentInspector/**` | P08 요구를 확인할 기존 화면/코드이며 모두 읽기 전용이다. F-02/F-03 검증 코드는 신규 `apps/workbench/src/app/verification/**`에 두고 기존 화면 재사용·수정은 P12 inventory 이후 판단한다. |
| `apps/workbench/src/index.css:6`, CSS Modules 28개 | `@layer reset, tokens, shell, ds, preview, override;`를 선언하고 28개 모듈이 `@layer ds {}`를 사용한다. Package `ds.tokens/content/recipes/compositions`는 Workbench `ds` 슬롯 내부 하위 layer다. 기존 앱 `ds` 직속 CSS는 하위 layer 규칙보다 우선한다. CSS Module hash class는 selector 충돌 가능성을 낮추지만, 기존 component를 Package 규칙으로 이관할 때 layer 우선순위 공존 문제를 해소해야 한다. |
| Workbench root Theme 주입과 Package scope | ThemeProvider는 `injectCSSVariables()`로 `document.documentElement`에 `--ds-*`를 주입한다. Package가 같은 이름을 다른 값으로 scope 안에 선언하면 scope의 완전한 Slice Token 집합이 그 내부값을 결정한다. 두 방식의 공존은 P10에서 검증하고 legacy root 주입 제거는 P26에서 판단한다. |
| `apps/workbench/package.json` | 현재 `@yamang/design` 의존성이 없다. P08은 의존성 추가나 import 없이 검증하고, 실제 Workbench 연결은 P10에서 수행한다. |

## 10. 결정 항목 (2026-12-01 승인)

정본이 미확정으로 남긴 상세 계약은 아래 권장안으로 PM이 먼저 리뷰하고 사용자 승인을 거쳐 확정한다. 대안은 전부 가능성을 닫지 않으며 현재 코드 호환성, P05–P08 동시 진행, P09/P11 소비 요구를 근거로 권장안을 선정했다.

| 우선 | 결정 항목 | 권장안 | 대안 | 근거 |
| --- | --- | --- | --- | --- |
| 1 | Public namespace와 Slice Token 목록 | `--ds-*` 유지; §4.1의 72개 최소 이름을 `sliceTokenNames`/`SliceTokenName`으로 계약하고 P05 ResolvedTheme이 전부 제공. easing만 `--ds-ease-easeOut`에서 `--ds-ease-ease-out`으로 정규화 | Palette 5×10 scale 전체/alias 추가 공개 또는 easing 기존 camel-case 이름 유지 | Portfolio Public 근거 범위만 고정. 기존 variables/token-set/domain 이름을 우선 재사용하고 kebab-case 규칙을 만족 |
| 2 | Resolver error 전달 형태 | discriminated result (`resolved` / `invalid`), error가 있으면 Resolved 없음 | Error throw와 외부 진단 collector | §3.3의 “해석 중단, 유효 결과 미제공”을 호출자가 명시적으로 처리하고 Node 소비를 단순화 |
| 3 | Class와 Anatomy naming | Recipe/Composition/Content 모두 `.ds-{asset}` + `.ds-{asset}__{anatomy}` | 이름 없는 hash class 또는 `.yd-*` | CSS-only 소비에서 읽고 연결하기 쉬우며 공통 naming 적용 |
| 4 | Variant / State attribute | 축별 `data-variant-{axis}="value"`; 다중 상태별 `data-state-{state}="true"`; 세 presentation level에서 정의된 경우 공통 적용 | 단일 `data-variant="..."`, 토큰 list인 `data-state` | 자유 다축 조합 및 동시 상태를 selector로 명확하게 표현 |
| 5 | Theme scope selector와 namespace 공존 | `[data-ds-theme][data-ds-mode]`, 가까운 중첩 scope가 적용되고 완전한 Slice Token 집합 선언; P10에서 root 주입과 공존 검증, P26에서 legacy root 주입 제거 판단 | Theme CSS class, partial inheritance 기본, 별도 isolation marker | scope 내부값의 결정성 및 현 Workbench ThemeProvider와 단계적 연결 |
| 6 | Cascade layer와 Workbench 우선순위 | `ds.tokens → ds.content → ds.recipes → ds.compositions`; Workbench `ds` slot 안에서 사용하고 기존 direct `ds` 규칙은 migration 때 조정 | 단일 `ds` layer 또는 consumer layer 포함 | Content typography를 Recipe가 덮고 Composition 배치를 마지막에 둠. 기존 index 선언과 28개 CSS Modules의 interaction 기록 |
| 7 | Breakpoint 명칭과 Slice 범위 | `md/lg` 및 `--ds-breakpoint-md/lg`만 포함; 값 768/1024px | `sm/xl` 추가 또는 다른 key | Portfolio Public 화면이 실제 사용하는 768/1024px에만 한정 |
| 8 | Registry 배치와 asset id | 자산 Definition이 registry 정보를 소유하고 catalog/manifest 파생; 안정 ID는 `{level}.{kebab-name}` | 중앙 단일 registry가 모든 metadata 소유 | Asset Governance는 중앙/분산 중 하나를 강제하지 않음. 중복 SSOT와 parallel write-set 충돌을 줄임 |
| 9 | Subpath, P09/P10 소유권 | §5의 purpose-based TS/CSS/JSON 초안을 P09가 exports로 검증하고 P10이 Workbench import 연결 | `core/styles`만 먼저 공개하거나 P08에서 직접 연결 | P08 독립성, P09 exports 소유권, P10 실제 소비 검증 요구를 보존 |
| 10 | Fixture 소유와 P08 검증 분리 | P05가 shared golden result 작성; P08은 신규 verification path의 local fixture로 F-02/F-03 테스트, Package 연결은 P10 | P08이 package fixture/exports를 직접 import | 현재 Workbench package dependency/export가 없고 기존 화면을 P12 inventory까지 보존해야 함 |
| 11 | Stable / Experimental 배포 채널 (2026-12-01 사용자 결정) | 정식 경로는 `stable && packageIncluded`; `experimental` 경로는 Candidate와 Stable을 포함하고 SemVer 호환을 보장하지 않음. `experimental` lifecycle은 Package에서 제외 | 별도 Experimental Package 또는 Preview Release | lifecycle과 배포 채널을 분리하고 동일 Package에서 안정 경로와 검증 경로를 제공 |

## 11. P04 완료 기준

- 초기 자산 범위가 Portfolio Public Project List/Detail 근거와 담당 Phase로 연결되었다.
- Foundation, Recipe, Composition, Content의 Definition 입력과 Resolved/소비 출력, 진단 및 CSS 책임이 구분되었다.
- Namespace, 최소 Slice Token 이름, class/attribute, Theme scope, layer, breakpoint 및 잠정 exports 선택지가 명시되었다.
- Registry와 공유 fixture의 최소 형태 및 P05–P08의 독립 write-set이 정리되었다.
- 실제 공통 barrel/exports 구현(P09), Workbench Package 연결(P10), resolver 및 CSS는 후속 소유 Phase로 남겼다. P08은 기존 Lab/Inspector와 route를 수정하지 않고 P12 inventory 이후의 변경 결정을 기다린다.
- 2026-12-01 사용자 승인으로 동결되었다. 실제 exports map과 build tool은 P09가 이 계약 안에서 결정한다.
