# YamangDesign — Library Architecture Design Handoff

- Status: 설계 논의 진행 중. 구현 승인 아님.
- Repository: [Yamang02/YamangDesign](https://github.com/Yamang02/YamangDesign)
- Branch: `design/library-architecture`
- Original baseline: master `5dbb4adfe7dd9cdf100ba93b1e8ba01bf6a43727`
- Handoff 직전 합의 commit: `5bb7ec4878aa9cdcafeb2b85c2b83b560316a69b`. Realization 및 본 인계 문서는 이를 parent로 하는 commit에 반영한다.
- Date of design decisions: 2026-11-29.

## 1. 문서 및 진행 상태

| 단계 | 문서 | 상태 |
| --- | --- | --- |
| Methodology | [Kholmatova reference](../references/design-systems-kholmatova.md) | 상위 방법론 채택 |
| 01 Purpose & Values | [Purpose & Values](./2026-11-29-purpose-and-values-design.md) | 합의 완료 |
| 02 Design Principles | [Design Principles](./2026-11-29-design-principles-design.md) | 합의 완료 |
| 03 Shared Language | [Shared Language](./2026-11-29-shared-language-design.md) | 초기 용어 정의 합의 완료 |
| 04 Functional Pattern Inventory | [Functional Pattern Inventory](./2026-11-29-functional-pattern-inventory-design.md) | 초기 14개 Family 분류 합의 |
| 05 Perceptual Pattern Inventory | [Perceptual Pattern Inventory](./2026-11-29-perceptual-pattern-inventory-design.md) | 초기 10개 Family 분류 합의 |
| 06 Pattern Systemization | [Pattern Systemization](./2026-11-29-pattern-systemization-design.md) | 부분 합의, 상위 체계화 정책 및 Vertical Slice 전략 합의 완료 |
| 07 Technical Architecture | [Library Distribution Architecture](./2026-11-29-library-distribution-design.md) | 상위 방향 및 [Foundation 분류](./2026-11-30-token-inventory-design.md) 합의, 세부 계약 미확정 |
| 08 Pattern Library & Workbench | [Workbench IA & UI Direction](./2026-11-29-workbench-ia-design.md) | 책임 및 기본 Mechanism 합의, IA/flow/surface 미확정 |
| 09 Shared Practices & Governance | 별도 설계 예정 | 미확정 |

이 문서는 합의 사항의 색인 및 진행 지점을 기록한다. 세부 의미와 정책의 정본은 위 개별 설계 문서이다. 기존 docs/design 문서는 As-Is 및 역사적 근거로 검토하고 최신 합의와 충돌할 경우 차이를 기록한다. 이전 문서의 미확정 제안을 합의로 승격하지 않는다.

## 2. 핵심 합의

- YamangDesign은 Generative Design System이며 Configurable Preset을 지원한다. Generative는 조합과 파생을 의미하고 AI 생성 기능을 전제하지 않는다.
- Library는 디자인 데이터, 순수 해석 로직, 표현 자산 및 명세를 제공한다. Workbench는 실제 UI를 연구하고 검증하는 독립적 책임의 Application이다.
- 외부 Library는 특정 Headless UI의 실행/peer dependency, 범용 wrapper/adapter를 제공하는 것을 기본 범위로 삼지 않는다. 소비 제품이 Mechanism과 실제 UI 동작을 소유한다. Native HTML + RAC는 Workbench의 기본 구현 체계이다. Recipe별 대표 Specimen을 하나 유지하며 실질적 연구 가치가 있는 경우에만 타 Mechanism 구현을 추가한다.
- Hybrid SSOT: 선언적 정의와 순수 TS Resolver의 책임을 분리한다. 정적 CSS, 동적 API 및 JSON은 동일 해석 계약에서 제공한다. JSON/TS 선언 형식과 물리적 package는 미확정이다.
- Palette / System Color Palette / Semantic Mapping / Style / Typography / Density 등은 논리적으로 독립적으로 구성 가능하다. Style Preset은 권장 구성을 제안한다. Theme는 자산의 조합, Mode는 조건별 구성, Resolved Theme은 해석된 최종 디자인 데이터이다.
- 4px 기반 Spacing 및 Size Scale을 기본 Preset으로 제공하며 Base Unit은 변경 가능하다. Density는 의미별 Mapping을 기본으로 필요한 Scaling을 허용한다. Control Size는 Density 내 상대 크기이다. 정확한 값 및 CSS 단위 미확정.
- Functional Pattern은 사용자 목적, Perceptual Pattern은 지각적 의미와 인상이다. Surface, Composition, Mechanism은 독립적인 관점이다. Family 목록은 초기 taxonomy이며 구현 목록이 아니다.
- Variant는 의미적 축의 자유 조합을 기본으로 한다. 권장 조합은 Variant Preset으로 일원화하고 부분 변경을 허용한다. 미적 선호만으로 제한하지 않으며 필수 접근성/기술 제약만 둔다. Emphasis, Intent, Appearance, Size는 축의 예시이다. Visual State는 별도이다.
- Anatomy는 Recipe별 의미 있는 표현 영역이다. Visual State는 공통 의미 체계에서 선택하며 복수 상태의 동시 적용을 허용한다. 전역 우선순위를 강제하지 않고 표현 속성 충돌을 Recipe별로 처리한다. 특정 DOM/Component 계층 및 Headless API를 강제하지 않는다.
- Recipe는 시각적 규칙, Composition은 배치 및 관계 규칙이다. 하나의 대상이 둘 다 가질 수 있으며 물리적 분리를 강제하지 않는다.
- Primitive / Semantic / Component Token의 세 계층을 정의한다. 디자인 결정의 의미와 변경 범위가 분류 기준이다. 모든 계층 경유를 강제하지 않으며 Component Token은 독립적인 변경 지점이 필요한 경우에만 추가한다. Local Value는 Token 계층이 아니다.
- Component는 렌더링 구현 단위, Mechanism은 기능 및 상호작용 구현 방식, Integration은 표현 계약 연결 작업/결과, Specimen은 검증 목적의 표본 구현이다.

## 3. 다음 논의

### 완료: Pattern Specification의 최소 구성

2026-11-30 합의: Identity / Purpose / Context를 공통 최소 명세로 요구하고 나머지는 실제 표현 책임에 따라 확장한다. Usage Specification / Expression Contract / Resolved Presentation의 책임을 구분하며 동일 정의의 수작업 중복을 방지한다. 세부 정책과 사례는 Pattern Systemization 문서를 따른다. 구체적인 파일 형식과 Schema는 기술 설계에서 결정한다.

### 완료: 대표 Specimen 선정 및 검증 기준

2026-11-30 합의: 일반적인 실제 사용 맥락을 대표하는 Specimen을 Recipe별 하나 선정한다. 표현 조건의 조합 및 변경은 Workbench 공통 기능으로 지원한다. 검증 기준 및 예외는 Pattern Systemization 문서를 따른다.

### 완료: 초기 구현/배포 전략

2026-11-30 합의: Vertical Slice를 채택한다. 대표 사례로 Foundation부터 실제 소비까지 연결을 검증한다. 구체적인 초기 대상 및 순서는 Technical Architecture 설계 이후 확정한다. 후보와 세부 정책은 Pattern Systemization 문서를 따른다.

### 완료: Foundation 논리적 분류

2026-11-30 합의: 6개 Foundation 영역 및 Layout/Layering의 별도 책임 구분. 주요 As-Is 조사와 합의 정본은 [Token Inventory & Foundation Taxonomy](./2026-11-30-token-inventory-design.md)를 따른다. 전수 Token 조사는 미완료이다.

### 완료: Color Palette 구성

2026-11-30 합의: Hybrid 방식. 기존 5색 구성을 기본 Palette Preset으로 보존하며 색상 자원의 명칭과 개수를 자유롭게 정의할 수 있다. 정본은 [Token Inventory & Foundation Taxonomy](./2026-11-30-token-inventory-design.md)를 따른다.

### 완료: Color Scale 단계 및 생성 방식

2026-11-30 합의: 기존 10단계 기본 Scale Preset 및 사용자 정의 단계 허용. Generated / Explicit / Hybrid 방식 모두 지원. 정본은 [Token Inventory & Foundation Taxonomy](./2026-11-30-token-inventory-design.md)를 따른다.

### 즉시 재개: Color Scale 생성 색공간 및 알고리즘

[Color Spaces & Scale Generation](../references/color-spaces-and-scale-generation.md)에 학습 자료와 OKLCH 기반 생성기 권장 방향을 추가했다. 세부 알고리즘과 HSL 호환성은 비교 검증 후 결정하며 이후 Color Semantic Mapping 범위를 구체화한다.

### 이후 설계 순서 (권장, 세부 순서는 논의에 따라 조정)

1. Token inventory: Foundation 영역별 자원 및 Mapping 구체화, 남은 선언/소비 전수 검증, 소유권 분류.
2. Technical Architecture: canonical definition 및 resolver schema, theme/mode/override/mapping precedence, fallback/오류/참조 검증, public token namespace, 정적 CSS와 동적 API의 parity, export 형식.
3. Theme scope 및 CSS: nested scope, portal, SSR, print, cascade, reset, public/private override. Presentation의 class/attribute/state/anatomy 연결 계약 및 preset 해석.
4. Package, exports 및 release 설계. 실제 소비처 기준의 최소 패키지 구성과 검증. React/Markdown runtime package는 필요성 검증 전 보류.
5. Workbench IA → flow → surface, 기존 페이지 migration, Theme Studio, Specimens, Integrations, Contexts 및 Art/Craft 연구 보존.
6. Shared Practices & Governance: 연구→검증→stable 편입, 호환성, 문서 및 릴리스 관리. 세부 lifecycle은 미확정.
7. 설계 승인 후 implementation-plan-authoring 또는 epic-lifecycle을 통해 구현 계획 작성. 별도 승인 없이 코드 변경하지 않는다.

## 4. 조사 근거와 제한

- YamangDesign 기존 코드 및 docs/design의 정적 조사. 기존 Atoms/Molecules/Organisms, Admin 템플릿, Palette/Style/Theme/Token resolver, Workbench root 주입, CSS layer 및 namespace를 확인했다. 전수 token census 및 브라우저 렌더링/실행 검증은 미수행.
- ClipPro: `Yamang02/clipPro`, `design/clip-working-context`. 참고: `docs/dev/frontend/design-system.md`, `docs/workflow/briefs/2026-11-17-storybook-design-system-specimens.md`, E264. 실제 Component 구현 전수 검증은 미수행.
- Portfolio V2: `Yamang02/AI_Portfolio`, `redesign/portfolio-v2`. 참고: `docs/product/experience/public-surfaces.md`, `docs/product/experience/admin-surfaces.md`, `docs/product/behavior.md`. 설계 문서상의 요구사항이며 구현 완료로 간주하지 않는다.
- 예상 소비처: AI_Portfolio Public, AI_Portfolio_Admin, Company, ClipPro. Company의 구체적 요구사항 미조사.
- Kholmatova 저서 전체 미열람. 공식 목차/소개 및 공개 글/발표를 근거로 삼으며 YamangDesign의 기술 계약은 프로젝트 자체 해석이다.
- Art/Craft 세부 표현 및 모든 소비처의 실제 UI 전수 분석은 미수행이다. 실제 통합·접근성·빌드 검증 및 코드 변경은 이 설계 인계에 포함하지 않는다.

## 5. 협업 규칙

- 새 세션에서 먼저 `.cursor/skills/basis-skill-gate/SKILL.md`, `.cursor/skills/creative-design-brainstorm/SKILL.md`를 확인하고 브랜치 HEAD 및 위 문서를 읽는다.
- 합의된 정책은 다시 승인받지 않는다. 실제 근거로 충돌 또는 문제가 발견되면 해당 안건만 재논의한다.
- 의미 있는 설계 안건을 묶어서 대안과 추천을 간결하게 제시하고 사용자와 논의한다. 검토안과 합의를 분리한다.
- 과도한 분류, 중복 Alias, 미적 제약, 전수 조합 구현을 피한다. 생성 가능성과 소비자 선택의 자유를 보존한다.
- 합의 즉시 관련 설계 문서를 같은 branch에 커밋하고 재조회하여 반영 여부를 검증한다. 문서 사이의 상태와 링크를 일치시킨다.
- 구현 및 main/master 병합은 별도 승인 전 금지한다. 조사, 제안, 합의, 실제 검증 결과를 구분한다.
