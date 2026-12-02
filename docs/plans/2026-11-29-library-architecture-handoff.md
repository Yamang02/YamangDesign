# YamangDesign — Library Architecture Design Handoff

- Status: 기존 인계 closeout 보존. 2026-12-02 Target Re-architecture 설계로 전환. 기존 제품 정책 유지; 현재 구현 승인 아님. [새 설계 방향](./2026-12-02-target-rearchitecture-design.md).
- Repository: [Yamang02/YamangDesign](https://github.com/Yamang02/YamangDesign)
- Branch: `design/library-architecture`
- Original baseline: master `5dbb4adfe7dd9cdf100ba93b1e8ba01bf6a43727`
- Handoff 기준 설계 commit: `2f7231d0265771f7b7c752b1f9abd7f7ec192134` (직전 실질 합의 `2ea7ddb409a3ea1dd6243a4c22d23c101475e6db`).
- Date of design decisions: 2026-11-29–30.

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
| 08 Pattern Library & Workbench | [Workbench IA & UI Direction](./2026-11-29-workbench-ia-design.md) | Lv0/Lv1 및 주요 Flow/Surface 정책 합의, 세부 계약 미확정 |
| 09 Shared Practices & Governance | [Asset Governance](./2026-11-30-asset-governance-design.md) | 상위 정책 합의 완료; 세부 구현 계약은 Vertical Slice |

이 문서는 합의 사항의 색인 및 진행 지점을 기록한다. 세부 의미와 정책의 정본은 위 개별 설계 문서이다. 기존 docs/design 문서는 As-Is 및 역사적 근거로 검토하고 최신 합의와 충돌할 경우 차이를 기록한다. 이전 문서의 미확정 제안을 합의로 승격하지 않는다.

## 2. 핵심 합의

- YamangDesign은 Generative Design System이며 Configurable Preset을 지원한다. Generative는 조합과 파생을 의미하고 AI 생성 기능을 전제하지 않는다.
- Library는 디자인 데이터, 순수 해석 로직, 표현 자산 및 명세를 제공한다. Workbench는 실제 UI를 연구하고 검증하는 독립적 책임의 Application이다.
- 외부 Library는 특정 Headless UI의 실행/peer dependency, 범용 wrapper/adapter를 제공하는 것을 기본 범위로 삼지 않는다. 소비 제품이 Mechanism과 실제 UI 동작을 소유한다. Native HTML + RAC는 Workbench의 기본 구현 체계이다. Recipe별 대표 Specimen을 하나 유지하며 실질적 연구 가치가 있는 경우에만 타 Mechanism 구현을 추가한다.
- Hybrid SSOT: 선언적 정의와 순수 TS Resolver의 책임을 분리한다. 정적 CSS, 동적 API 및 JSON은 동일 해석 계약에서 제공한다. 선언적 디자인 데이터는 TS를 정본으로 한다. 단일 배포 Package 및 독립 Workbench Application을 합의했다. 정확한 명칭과 exports는 미확정이다.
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

### 합의: 남은 설계 범위 축소 (2026-11-30)

Foundation의 상위 분류 및 확장 정책을 유지한다. 개별 Token 목록/값, Semantic Mapping의 세부 역할, 색상 생성 알고리즘 및 실험, Recipe별 상세 표현 계약, 초기 구현 대상 상세 명세와 전수 인벤토리는 Vertical Slice 구현 계획 및 검증으로 이관한다. 보류는 기존 합의의 취소나 접근성·기술적 필수 제약의 면제를 의미하지 않는다. 구현에 필요한 범위에서 구체화한다.

### 완료: TypeScript / CSS 책임 경계

2026-11-30 합의: Resolution Time / Render Time 분리. TypeScript는 디자인 정의·생성·조합·검증 및 기계 판독 가능한 계약을 소유한다. Generated CSS는 파생 산출물, Authored CSS는 브라우저 표현 규칙의 정본이다. 상세 정책은 [Library Distribution Architecture §3.1](./2026-11-29-library-distribution-design.md#31-typescript--css-책임-경계-합의-2026-11-30)을 따른다.

### 완료: Theme Resolution 우선순위

2026-11-30 합의: Foundation Defaults → Preset → Theme → Mode → Override. 후순위의 명시적 설정이 우선하며 독립적인 디자인 자원 구성을 유지한다. 세부 정본은 [Library Distribution Architecture](./2026-11-29-library-distribution-design.md) §3.2를 따른다.

### 완료: Definition / Resolver / Theme — 검증 계약

2026-11-30 합의: Error는 기술적 무효성으로 해석 중단, Warning은 해석 허용 및 위험 진단, Recommendation은 권장 정보 제공. 명시된 기본값만 사용하고 잘못된 참조를 임의 대체하지 않는다. 접근성 필수 기준은 별도 검증에서 차단한다. 세부 정본은 [Library Distribution Architecture](./2026-11-29-library-distribution-design.md) §3.3을 따른다. 첫 번째 통합 안건의 상위 계약 합의 완료이다. 구체적 Schema 및 병합·진단 알고리즘은 Vertical Slice에서 구체화한다.

### 완료: Presentation / CSS / Export

2026-11-30 합의: Class 기반 Recipe/Anatomy 식별, Data Attribute 기반 Variant/State 표현, 명시적 CSS scope 및 중첩 Theme 지원, 동일 해석 결과에서 CSS/JSON/TS 소비 계약 제공. 정본은 [Library Distribution Architecture](./2026-11-29-library-distribution-design.md) §8.1이다. 개별 Selector/Namespace/Cascade Layer와 실제 통합 검증은 Vertical Slice로 이관한다.

### 완료: Package / Distribution

2026-11-30 합의: 단일 배포 Package + Subpath Exports, 독립 Workbench Application, pnpm Workspace, npm Registry, ESM/TS Declaration, SemVer/Changesets, GitHub Actions 및 GitHub Pages. 논리적 책임을 분리하되 배포 단위를 최소화한다. 정본은 [Library Distribution Architecture](./2026-11-29-library-distribution-design.md) §7이다. Package/폴더 명칭, 정확한 exports, Registry 권한 및 build tool은 미확정이다.

### 완료: Workbench Lv0 IA

2026-11-30 합의: 단일 사이트의 Lv0는 Home / Library / Workbench / Research이다. Library는 사용, Workbench는 조합 및 검증, Research는 탐구를 담당한다. 이후 Lv1 및 주요 Flow/Surface 정책을 추가 합의했다.

### 완료: Workbench IA / Flow / Surface 상위 정책

정본: [Workbench IA & UI Direction](./2026-11-29-workbench-ia-design.md) §4.3–4.25. 후속 합의가 기존 가안보다 우선한다.

- Home: 단일 Hero, 세 영역 Root Page로 이동.
- Library: UI Patterns(기본 진입), Design Foundations, Themes & Presets, Getting Started. Catalog와 상세 페이지, Interactive Area와 Description Area 분리, Preview/Controls/읽기 전용 Inspector/접힌 Usage, 시각자료 중심 학습. 독립 Articles 메뉴 없음.
- Workbench: Theme Studio(기본 진입), Playground, Contexts. 실제 화면 Preview, Theme 구성·편집·저장·Export. Playground는 Container/UI Pattern/Content 블록, Layout은 Container 속성, Canvas는 Root Container. Click 선택, Right Click Context Menu, Shift+Click 복수 선택, Drag & Drop, 터치 및 키보드 보조 접근. Edit/Preview 분리, A/B Split/Switch 비교, 동일 Composition과 독립 비교 조건, 논리적 Viewport 보존. Theme Studio와 Playground 공통 Undo/Redo, 별도 Version History 제외.
- Contexts: 범용 Examples와 선별된 Project Cases를 구분, 대표 사례 상단 및 Description의 UI 비교 중심. Controls 선택적 제공. 미승인 비공개 자산은 공개 저장소 및 빌드 제외.
- Research: Craft/Art 통합 Gallery가 기본 진입, 기존 연구 자산 보존.
- Application Shell: 기존 구조/스타일 계승, 고정 Light Theme. 사용자 Theme은 콘텐츠 Scope에 한정. 보조 Panel 접기/펼치기, 넓은 화면 Resize, Focus, Docked→Selective→Overlay, 독립 Preview viewport.
- 공통 Controls: Label 및 유형별 입력 UI 재사용, Slider+Field와 Color Picker+Field 양방향 동기화, 도메인 변경 로직 분리.
- React/TS/Vite + React Router HashRouter + GitHub Pages 유지, Backend/서버 DB 미도입. 사용자 작업 결과의 브라우저 로컬 저장 및 파일 Export.
- 미확정: Lv2 이하 세부 탐색, 구체 route 계약, 상태 전달/복귀, Storage 기술·Schema·Draft·Import/Export 상세, 블록별 제약, Panel 너비/breakpoint, 비교 상태/Undo 이력 경계, 실제 UI 및 구현 검증.

### 완료: Asset Governance 상위 정책

기존 [Workbench IA & UI Direction](./2026-11-29-workbench-ia-design.md) §8 및 Library Distribution/Pattern Systemization 문서를 먼저 검토한다. 자산 등록, 검증, 공개/배포 자격, 변경·호환성 관리의 최소 정책을 논의한다. Experimental / Candidate / Stable Lifecycle 및 Stable의 검증된 소비 계약 의미를 합의했다. 정본은 [Asset Governance](./2026-11-30-asset-governance-design.md) §1이다. §2의 Lifecycle 진입 조건 및 책임 기반 검증을 합의했다. §3의 Integration 검증 기록 기반 관리도 합의했다. §4의 자산 정보 SSOT 및 재사용 원칙을 합의했다. 구체적인 등록 방식과 Metadata Schema는 Vertical Slice에서 결정한다. §5의 Stable 한정 정식 Package 배포 정책을 합의했다. §6의 Package 단위 SemVer 및 Changeset/Changelog 기반 자산 변경 이력 관리 정책을 합의했다. §7의 사전 안내 기반 Deprecation 및 Major Release 제거 정책을 합의했다. §8의 문서와 구현 계약 일관성 정책을 합의했다. §9의 필수 검증 운영 정책(자동 검증과 Workbench 기반 수동 검증 병행)을 합의했다. 구체적인 등록 기준, Schema, 테스트 도구, 세부 검증 항목 및 CI Pipeline은 Vertical Slice에서 구체화한다. 공개 콘텐츠 여부, Library Package 배포 여부, Integration 검증 여부는 서로 독립적으로 판단한다. 과도한 승인 절차와 전수 Mechanism 구현을 요구하지 않는다.

Governance 상위 정책 합의를 완료했다.

### 완료: Independent Architecture & Product Review 반영 (2026-11-30)

리뷰 기준 HEAD: `08bbcb98f4cf9ee99538431eda8260c333553424`. 사용자 제공 독립 리뷰의 판단은 Ready with Revisions (Critical 0 / High 1 / Medium 2 / Low 0)이다. 문서 및 제한적 정적 코드 조사에 근거하며 실행 검증 결과가 아니다.

- F-01 (High): 배포 참조 완결성 원칙을 합의하여 [Asset Governance](./2026-11-30-asset-governance-design.md) §5.1 및 [Library Distribution](./2026-11-29-library-distribution-design.md) §4.1에 반영했다. Migration 이전 정책 보완을 완료했다.
- F-02 (Medium): 기존 ResponsiveLab의 표시 폭과 실제 viewport 조건 불일치. [Workbench IA](./2026-11-29-workbench-ia-design.md) §9의 Vertical Slice 필수 검증으로 이관했다.
- F-03 (Medium): 기존 Inspector의 root 기준 값 조회와 콘텐츠 Theme Scope 불일치. 동일 문서 §9의 Vertical Slice 필수 검증으로 이관했다.

리뷰의 나머지 검증 제안은 Vertical Slice 후보로 유지한다. 전체 Playground 편집 기능의 구현 완료를 Library 배포 검증의 선행 조건으로 삼지 않는다. 기존 Target Architecture는 유지하며, Migration Strategy 및 구현 계획은 아직 미확정이다.

### 기존 실행 인계: Migration Strategy (재편 대상)

[Migration Strategy](./2026-11-30-migration-strategy-design.md) §1의 점진적 전환 전략을 합의했다. §2에 As-Is 구조 및 주요 경계의 정적 조사 결과를 기록했다. 자산별 처리 및 실제 이관 판단은 E33 P12, Target IA 및 연구 자산 보존은 E33 P12~P25로 이관한다. Portfolio Public의 Project List/Detail은 초기 자산 선정 근거로 유지한다. E33 P04~P11은 제품 독립적인 Package 공개 소비 계약을 검증하고 P27에서 최종 산출물로 재검증한다. 특정 제품 및 Framework 통합은 소비 제품 책임이며 E33 실행 의존성이 아니다. 이미 합의한 Definition / Resolver / Theme, Presentation / CSS / Export, Package / Distribution, Workbench IA / Flow / Surface의 상위 정책을 반복 논의하지 않는다.

기존 실행 인계는 [E33 Library Architecture Migration](../epic/E33.2026-11-30_library-architecture-migration/Readme.md) 및 해당 Phase에 보존한다. 현재 작업의 정본은 Target Re-architecture이며 기존 Phase의 추가 실행은 중단한다. 로컬 Epic Review 이후 PM이 실제 경로와 작업 계약을 확정한다. 상위 정책은 개별 설계 정본을 계속 따른다. 별도 승인 없이 코드를 변경하지 않는다.


## 4. 조사 근거와 제한

- YamangDesign 기존 코드 및 docs/design의 정적 조사. 기존 Atoms/Molecules/Organisms, Admin 템플릿, Palette/Style/Theme/Token resolver, Workbench root 주입, CSS layer 및 namespace를 확인했다. 전수 token census 및 브라우저 렌더링/실행 검증은 미수행.
- ClipPro: `Yamang02/clipPro`, `design/clip-working-context`. 참고: `docs/dev/frontend/design-system.md`, `docs/workflow/briefs/2026-11-17-storybook-design-system-specimens.md`, E264. 실제 Component 구현 전수 검증은 미수행.
- Portfolio V2: `Yamang02/AI_Portfolio`, `redesign/portfolio-v2`. 참고: `docs/product/experience/public-surfaces.md`, `docs/product/experience/ia.md`, `docs/product/experience/flow.md`, `docs/dev/frontend/target-architecture.md` (Public 기준 HEAD `3f49a53a9c9585d8ed7d540541e0e21b50b992eb`; Admin 초기 소비 범위 제외). 설계 문서상의 요구사항이며 구현 완료로 간주하지 않는다.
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
