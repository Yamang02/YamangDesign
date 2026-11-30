# YamangDesign — Design & Presentation Library — Distribution Architecture

- Status: 방향 합의 (Hybrid SSOT, 정적 CSS / 동적 API 분리, Presentation 중심 배포, Mechanism은 소비 제품 소유, Workbench 연구 환경 분리). 세부 계약은 검토안이며 구현 승인 아님.
- Baseline: YamangDesign master `5dbb4adfe7dd9cdf100ba93b1e8ba01bf6a43727`
- Reference consumer: Portfolio Public, Portfolio Admin, Company, ClipPro (`design/clip-working-context`, `321294c3bb2b8ece3bd4cd969b01c2643607a367`).
- Scope: architecture review and distribution contract. 기존 docs/design 및 구현은 현재 상태의 기준으로 유지한다.

- Methodology: [Alla Kholmatova — Design Systems](../references/design-systems-kholmatova.md). 상위 설계 방법론으로 채택하며 세부 기술 구조 및 IA는 프로젝트 적용 가안이다.

## 1. 목표 및 합의

상위 목적, 가치 및 Generative 중심의 디자인 정체성은 [Purpose & Values](./2026-11-29-purpose-and-values-design.md)를 따른다.

YamangDesign은 디자인 데이터, 디자인 해석 로직, UI 표현 자산과 표현 명세를 제공하는 Design & Presentation Library이다. Workbench는 이를 실제 UI와 다양한 Interaction Mechanism으로 연구·검증하는 Application이다. 배포 라이브러리는 특정 Headless UI의 실행 의존성이나 범용 Interaction 구현을 제공하지 않는다. 제품은 Mechanism 선정, 설치, 상태/슬롯 연결, 접근성 및 제품 동작을 소유한다. Workbench의 실험용 구현과 배포 계약을 동일시하지 않는다.

Hybrid SSOT를 채택한다. 선언적 정의(스케일, 매핑, 프리셋, 토큰 스키마)와 순수 TypeScript Resolver(색상 파생, 매핑 해석, 스타일 생성, 조합)를 각각 소유한다. 같은 값이나 규칙을 CSS/JSON/TS에 수작업으로 중복 정의하지 않는다. 선언적 디자인 데이터의 정본은 TypeScript로 관리한다. JSON은 필요에 따라 파생한다. 구체적 Schema 및 파일 배치는 미확정이다.

정적 CSS 소비와 동적 라이브러리 소비는 별도 진입점이다. CSS 소비자는 React, JS Runtime, DOM 주입, localStorage에 의존하지 않는다. 동적 소비자는 동일한 디자인 계약을 입력으로 해석하여 동일한 CSS 변수 집합을 얻는다. 정적/동적은 토큰의 의미 계층이 아니라 해석 시점의 구분이다.

## 2. 조사 근거

### As-Is (정적 코드 확인; 실행 검증 미수행)

| 근거 | 확인 사항 | 정비 방향 |
| --- | --- | --- |
| [package.json](../../package.json) | private Vite application, React 19 | 라이브러리 배포 진입점과 Workbench 분리 |
| [palette.ts](../../src/domain/palettes/palette.ts) | 5색 역할 및 10단계 scale 생성 | 순수 Resolver 유지 |
| [palettes/index.ts](../../src/domain/palettes/index.ts) / [mapping/resolve.ts](../../src/domain/palettes/mapping/resolve.ts) | scale, mix, literal 매핑 및 neutral override | 제품 입력과 검증 계약 정비; Vite env 의존 검토 |
| [styles/types.ts](../../src/domain/styles/types.ts) | elevation, stroke, material, filter, spatial, createVars | 표현 계약과 임의 override의 충돌 정책 검토 |
| [token-set.ts](../../src/domain/themes/token-set.ts) | scale/semantic/style/surface vars, Global 일부 제외; 두 builder의 로직 중복; feedback 객체/변수 불일치 | 단일 resolved representation 및 변환 경로 |
| [ThemeProvider.tsx](../../src/app/providers/ThemeProvider.tsx) | primitive/typography 합성, preset CRUD, 저장 상태, root 주입, global alias | 해석/적용/상태/Workbench 저장 기능 분리 |
| [css.ts](../../src/shared/utils/css.ts) | flatten과 document.documentElement 주입 공존 | 순수 변환과 DOM adapter 분리 |
| [variables.css](../../src/shared/styles/variables.css) | 다수 initial 선언; 실행 시 값 필요 | 실제 사용 가능한 생성 CSS 제공 |
| [shell-variables.css](../../src/shared/styles/shell-variables.css) / [sys-variables.css](../../src/shared/styles/sys-variables.css) | shell 전용 규격 및 고정 시스템 색상 | 소유권 분리, feedback 일관성 |
| [reset.css](../../src/shared/styles/reset.css) / [21-css-layer-cascade.md](../design/21-css-layer-cascade.md) | 전역 reset과 Workbench preview cascade | 명시적 opt-in, scope 및 namespace 검토 |
| [ThemeContext.ts](../../src/domain/themes/ThemeContext.ts) | React context와 Workbench preset API | React adapter 및 앱 상태로 이동 검토 |
| [Button.module.css](../../src/app/components/Button/Button.module.css) | Global/Semantic 변수 직접 소비 | 유지; 정적/동적 동일 계약 검증 |

기존 ARCHITECTURE.md 및 03-token-architecture.md에는 과거 React 버전, 색상 구조, 경로 등 레거시 설명이 남아 있다. Target 합의 후 정비한다. 전체 소비처, 접근성, 테스트 실행은 후속 검증 사항이다.

### 외부 사례 (앞선 조사 요약; 해당 프로젝트의 내부 빌드 전수 검증 아님)

| 사례 | 참고할 외부 제공 계약 |
| --- | --- |
| [Adobe Spectrum Design Data](https://github.com/adobe/spectrum-design-data) | JSON 디자인 데이터와 Component schema |
| [IBM Carbon](https://github.com/carbon-design-system/carbon) | 색상, theme, typography, style 및 UI의 독립 배포 |
| [Material UI](https://mui.com/material-ui/customization/theming/) | 소비 제품의 Theme 생성 API |
| [Chakra UI](https://chakra-ui.com/docs/theming/overview) | 선언적 system config와 resolver |
| [Radix Themes](https://www.radix-ui.com/themes/docs/overview/getting-started) | Theme scope 및 UI 실행 경계 |
| [Atlassian Tokens](https://atlassian.design/tokens/) | Token 소비 및 governance |
| [shadcn Registry](https://ui.shadcn.com/docs/registry) | 소스 전달; 제품별 수정 template 후보 |
| [DTCG Format 2025.10](https://www.designtokens.org/tr/2025.10/format/) | 교환 가능한 token JSON; 알고리즘 표준은 아님 |

## 3. Target 논리적 책임 (물리적 Package 경계 미확정)

```mermaid
flowchart TD
  D[Canonical Definitions] --> R[Pure Design Resolver]
  R --> T[Resolved Design Contract]
  T --> B[Build-time Export]
  T --> A[Runtime Adapter]
  B --> CSS[Static CSS]
  B --> JSON[JSON / DTCG]
  A --> S[Scoped CSS Variables]
  CSS --> UI[Product-owned UI / Mechanism]
  S --> UI
  JSON --> K[Tools / Documentation]
  CSS --> W[Workbench specimens / integrations]
  S --> W
  JSON --> W
```

- Definition: 이름, 타입, 의미, 기본값, 참조, preset. 원본을 단일화한다.
- Resolver: 입력 검증, 파생/매핑, 조합, override 해석. React/DOM/저장소와 무관하며 같은 입력에서 같은 결과를 반환한다.
- Resolved contract: 표현 환경 재현에 필요한 전체 유효 token과 메타데이터. Theme 객체와 CSS 값의 불일치를 허용하지 않는다.
- Exporter: CSS/JSON/DTCG 및 문서용 데이터 생성. 런타임 의존성 없이 빌드 시 실행 가능해야 한다.
- Runtime adapter: 선택한 DOM scope에 적용. React 상태와 브라우저 저장소는 별도 책임이다.
- Presentation: public token을 사용하는 Recipe, Anatomy(표현 영역), Variant/Size/Density, Visual State 및 표현 규칙. 외부 라이브러리의 DOM/상태 모델을 표준화하지 않는다.
- Product UI: 소비자가 Native HTML 또는 선택한 Headless UI의 실제 상태와 표현 계약을 연결한다. Workbench의 reference integration은 배포 의존성이 아니다.
- Workbench: preset 편집, 저장, 실험용 토큰 및 연구용 UI 소유. 배포 라이브러리를 역으로 의존하게 하지 않는다.

### 3.1. TypeScript / CSS 책임 경계 (합의, 2026-11-30)

Resolution Time과 Render Time을 구분한다. 디자인 시스템이 결정하는 값 및 구성은 TypeScript에서 정의하고 해석한다. 브라우저 환경에서 결정되는 실제 표현은 CSS로 처리한다.

| 자산 | 책임 |
| --- | --- |
| TypeScript (Design Definition & Resolution) | 소비자가 구성할 수 있는 디자인 값, 참조, 파생, 조합, 표현 축과 선택지, 기계 판독 가능한 계약 및 검증 |
| Generated CSS | 해석된 디자인 데이터와 프로그램으로 생성해야 하는 표현 규칙의 CSS 산출물. 직접 수정하지 않는다. |
| Authored CSS (Browser-native Presentation) | 실제 요소에 디자인 자원을 적용하는 규칙, DOM 구조 및 브라우저 환경에 따른 표현, 외부에 공개하지 않는 구현 값 |

| 대상 | TypeScript | CSS |
| --- | --- | --- |
| Foundation / Theme | Color, Typography, Density, Shape, Surface, Motion의 디자인 값과 구성 해석 | 색상, 문자, 공간, 형태, 표면 및 움직임의 실제 적용 |
| Recipe / Variant | 선택 가능한 축, 선택지, preset, 기계 판독 가능한 계약 | 선택된 표현의 적용 |
| Anatomy / Visual State | 표현 영역 및 상태 계약 | selector, hover/focus 등 시각적 반응 |
| Composition | 구성 옵션 및 제약 | Flex/Grid, 요소 간 배치 및 관계 |
| Responsive | 공개 breakpoint 규격 | Media/Container Query 등의 브라우저 조건 |
| Local Value | 별도 공개 계약이 필요한 경우에만 token화 | 외부에서 구성하지 않는 구현상의 값 |

소비자가 Recipe의 표현 규칙 자체를 생성·변경하는 계약을 제공한다면 해당 설정을 TypeScript가 소유하고 필요한 CSS를 생성한다. TypeScript의 breakpoint를 CSS query에 연결하는 경우 빌드 시 필요한 표현 규칙을 생성한다. CSS custom property, calc(), color-mix() 등 브라우저 기능을 사용할 수 있으며 동일한 디자인 결정을 TS와 CSS에 중복 정의하지 않는다. 자체 범용 CSS DSL을 도입할 필요는 없다. 실제 상호작용 상태의 결정과 DOM/slot 연결은 소비 제품의 Mechanism 책임이다. 정적/동적 결과의 동등성은 동일한 해석 계약을 대상으로 하며 실제 layout 및 computed style 전체를 TS로 재현한다는 의미가 아니다.

### 3.2. Theme Resolution 우선순위 (합의, 2026-11-30)

Foundation Defaults → Preset → Theme → Mode → Override 순서로 구성한다. 후순위 단계의 명시적 설정이 우선한다.

| 단계 | 책임 |
| --- | --- |
| Foundation Defaults | 기본 디자인 자원 및 기본 구성 |
| Preset | 선택한 사전 정의 권장 구성 |
| Theme | 소비자가 명시한 디자인 자산의 선택 및 조합 |
| Mode | 선택된 환경 조건에 따른 부분 구성 변경 |
| Override | 명시적인 최종 변경 |

Palette, System Color Palette, Semantic Mapping, Style, Typography, Density의 독립적인 구성 가능성을 유지한다. 위 순서는 논리적 구성 우선순위이며 각 자원의 교체/부분 병합 및 참조 해석의 세부 알고리즘을 확정하지 않는다. CSS Cascade의 우선순위와 구분한다. Resolver의 오류 및 진단 정책은 다음 절을 따른다.

### 3.3. Resolver 검증 및 진단 정책 (합의, 2026-11-30)

| 수준 | 처리 | 대상 |
| --- | --- | --- |
| Error | 해석 중단; 유효한 Resolved Theme으로 제공하지 않는다. | 필수 값 누락, 잘못된 타입 및 값, 존재하지 않는 참조, 순환 참조 등 기술적 무효성 |
| Warning | 해석 허용 및 진단 제공 | 색상 대비, 가독성 및 접근성 위험 |
| Recommendation | 권장 정보 제공 | 미적 조화, 권장 조합 및 사용 맥락 |

선택적 값은 명시적으로 정의된 기본값으로 해석한다. 잘못된 참조를 임의의 값으로 조용히 대체하지 않는다. 미적 선호를 해석의 제한 조건으로 사용하지 않는다. Resolver는 기술적 유효성을 보장하고 디자인 선택의 자유도를 유지한다.

접근성 필수 기준의 위반이 확인되면 별도의 검증 단계에서 적합 판정을 차단한다. Warning으로 해석을 허용하는 것이 접근성 기준의 면제를 의미하지 않는다. 실제 UI에서만 확인할 수 있는 사항은 Workbench Specimen 및 소비 제품의 검증 책임이다. 해석 가능한 디자인 데이터와 검증을 통과한 UI를 구분한다.

구체적인 진단 코드, 결과 타입, 예외 전달 방식 및 접근성 검증 항목은 Vertical Slice에서 필요한 범위부터 결정한다.

## 4. 정적 제공과 동적 제공

| 자산 | Static (build-time) | Dynamic (runtime / programmatic) |
| --- | --- | --- |
| Global scale | 실제 값의 CSS, JSON | typed 참조 및 필요시 override |
| Semantic color / typography | 완성 theme CSS, resolved JSON | mapping 및 계산 API |
| Component token | 공개 계약에 포함된 CSS | 필요한 경우 override |
| Palette | preset 및 resolved scale export | 사용자 입력, 파생, scale 생성 |
| Style | resolved preset CSS | 배경 등 입력 기반 계산 |
| Theme | 완전한 preset CSS/JSON | 조합 및 custom theme 생성 |
| Presentation | recipe CSS, anatomy/state metadata | typed recipe lookup 또는 class/attribute 조회 (세부 API 미확정) |
| Knowledge | Markdown, metadata | 조회 API/MCP는 후속 후보 |

정적 CSS는 최소한 (a) 공통 기초 값, (b) 완성된 preset 또는 제품이 생성한 theme 값, (c) component stylesheet로 논리적 분리가 가능해야 한다. 단독 theme export가 공통 기초 CSS를 포함할지 명시적으로 요구할지는 미확정이다. 정적 사용에 필수인 모든 CSS import를 문서화하고 implicit JS side effect를 금지한다. preset 조합의 전수 CSS 배포는 요구하지 않는다.

CSS-only 사용자는 자체 UI에서 custom property를 참조한다. React 등 UI 구현체의 소비자는 동일 CSS를 import하고 자신이 소유한 Component에 표현 계약을 연결한다. 동적 사용자는 resolver로 custom theme을 생성하고 scope adapter로 적용한다. Node/build script 소비자는 동일 resolver로 제품 CSS를 미리 생성할 수 있어야 한다.

### 4.1. 소비 형태별 참조 완결성 (리뷰 F-01 반영, 합의, 2026-11-30)

[Asset Governance](./2026-11-30-asset-governance-design.md) §5.1의 참조 완결성 정책을 적용한다. CSS / TS / JSON의 각 공개 소비 계약은 소비 시 필요한 참조가 배포 결과에서 충족되거나 명시된 외부 지원 조건으로 충족되어야 한다. 빌드 시 완전히 해석된 산출물은 해당 결과의 계약을 검증하며, 원본 Definition 재해석을 제공한다고 간주하지 않는다. 동일 해석 결과의 일관성은 유지하되 소비 형태별 지원 범위를 명시한다. 참조를 통한 자산 자동 공개 및 미충족 필수 참조의 배포를 금지한다. 구체적인 참조 탐색 및 빌드/Export 검증 방식은 Vertical Slice에서 결정한다.

## 5. Token 및 적용 계약 검토

Foundation의 논리적 분류는 Color, Typography, Space & Size, Shape, Surface, Motion의 6개 영역으로 합의했다. Layout 및 Layering은 Composition 및 Presentation 규격으로 관리한다. 세부 정본과 As-Is 조사 결과는 [Token Inventory & Foundation Taxonomy](./2026-11-30-token-inventory-design.md)를 따른다.

Primitive (기존 Global의 기초 자원) / Semantic / Component 세 계층을 채택한다. 모든 계층의 참조를 강제하지 않으며 Component Token은 독립적인 변경 지점이 필요한 경우에만 도입한다. 의미와 변경 범위를 기준으로 Token을 생성하며 단순 Alias 증식을 피한다. 세부 정책은 [Pattern Systemization](./2026-11-29-pattern-systemization-design.md)을 따른다. Shell/Workbench 전용 변수는 공용 계약에서 제외한다. System feedback의 static/dynamic 중복을 해소한다. Token 계층, 소유권, static/dynamic 제공 여부를 별도 분류한다.

동일 preset 입력의 정적 CSS와 동적 결과는 공통 변수 이름 및 의미, 최종 유효 값에서 일치해야 한다. CSS alias가 있으면 단순 문자열 일치가 아닌 해석된 값으로 비교한다. 제품 CSS override는 가능하되 JS 조회 결과를 자동으로 변경하지 않음을 명시한다. JS와 CSS 결과를 동시에 일치시켜야 하는 override는 canonical 입력으로 처리한다.

Theme 적용은 명시적 scope 기반으로 하며 중첩 Theme을 지원한다(2026-11-30 합의). root 강제 적용 및 브라우저 저장은 core 책임이 아니다. 완전 격리와 부분 상속을 구분하고, 이전 theme 전용 변수가 잔류하지 않도록 제거/초기화 정책을 설계한다. Portal, nested scope, SSR 초기 CSS, hydration, viewport/print 차이는 별도 검증한다. CSS-only mode switching과 system preference 사용은 JS 없이 가능한 범위를 검토한다.

Namespace 변경, cascade layer, specificity, reset/font opt-in, public override 허용 범위는 세부 검토 안건이다. 오류 및 기본값의 상위 정책은 §3.3을 따른다. 기존 --ds-* 명칭 변경은 확정하지 않는다.

## 6. 소비 제품 및 소유권

Portfolio Public은 브랜드 preset 및 콘텐츠 표현을 소유한다. Admin은 control density와 관리 UI 조합을 소유한다. Public Preview와 공개 화면은 동일 제품 renderer 및 preset을 소비한다. Resume는 print 표현과 문서 레이아웃을 제품에서 소유한다. YamangDesign은 이들 세 환경의 독립 theme 적용을 지원한다.

ClipPro의 regular/compact control scale, action primitive, field adornment, dialog, overlay, content state 및 rail composition은 표현 규칙 및 reference specimen 편입 후보이다. RAC 기반 Mechanism 코드는 Workbench reference integration 후보로만 평가한다. Workspace, media, character 등 도메인 의미와 동작은 제품에 남긴다. [E264](https://github.com/Yamang02/clipPro/tree/design/clip-working-context/docs/workflow/epic/E264.2026-11-27_design-system-enforcement)는 P00 완료 및 후속 계획 상태로 확인했으며 구현 완료로 간주하지 않는다. 실제 UI 추출 검증은 별도 진행한다.

Markdown typography, heading, table, code, callout, disclosure 등의 표현은 동일 token/recipe contract를 소비한다. Parsing/rendering, sanitization, extension 및 editor 실행 구현의 공용 package 제공은 별도 수요 확인 전 보류한다. Asset resolver 및 제품 도메인 renderer는 제품 소유이다.

## 7. Package / Distribution (합의, 2026-11-30)

초기에는 단일 배포 Package와 독립 Workbench Application을 하나의 Workspace에서 관리한다. Definition/Resolver, Generated/Authored CSS, Presentation Metadata, Exporter의 논리적 책임은 분리하되 개별 Package로 분리하지 않는다. Subpath Exports로 소비 목적별 진입점을 제공한다. Core/Styles의 독립 배포 필요성이 검증되면 분리를 검토한다. Foundation별 Package 분리는 초기 범위에 포함하지 않는다.

| 영역 | 채택 기술 |
| --- | --- |
| Workspace | pnpm |
| 배포 | npm Registry |
| Module | ESM 및 TypeScript Declaration |
| 진입점 | 명시적 Subpath Exports |
| 버전 관리 | Package 단위 SemVer 및 Changesets; 자산별 독립 Version 미도입 ([Asset Governance](./2026-11-30-asset-governance-design.md) §6) |
| CI/CD | GitHub Actions |
| Workbench 호스팅 | GitHub Pages |

Package 명칭, 내부 폴더명, 정확한 subpath, Registry 권한 및 build tool은 미확정이다. CSS side-effect 보존 및 clean consumer 설치 검증을 구현 계획에 포함한다. React/Markdown 실행 Package는 필요성 검증 전 보류한다. 배포 Package는 React 및 Headless UI 필수/peer dependency를 갖지 않는다. Workbench는 Native HTML + RAC를 기본으로 하고 공개 배포 계약을 소비한다.

Public CSS token 이름과 의미 역시 API로 취급한다. 제거/변경에는 호환성 정책이 필요하다. JSON/manifest/schema와 라이브러리 버전 간 정합성을 검증한다. CDN, Source Registry, Figma, MCP는 후속 검토이며 backend 구축은 현재 요구하지 않는다.

## 8. Presentation Contract 및 Mechanism 독립성

합의된 방향은 외부에 표현을 제공하고 Mechanism 결합을 제품에 위임하는 것이다.

| 수준 | 공용 자산 | 소비 제품 책임 |
| --- | --- | --- |
| Token | 색상, spacing, typography, radius 등 | 제품 theme 및 override |
| Recipe | 요소별 CSS 조합, variant, size/density | class 및 attribute 연결 |
| Anatomy | trigger, content, item 등 의미 있는 표현 영역 | 실제 DOM/slot 매핑 |
| Specification | 시각 상태, 배치, composition 및 사용 지침 | 상호작용 및 접근성 검증 |

2026-11-30 합의: Class로 Recipe와 Anatomy를 식별하고 Data Attribute로 Variant와 Visual State를 표현한다. 브라우저의 native pseudo-class 등은 기존 Authored CSS 책임에 따라 활용할 수 있다. 실제 상태 및 slot 연결은 소비 제품이 담당한다. 동일한 해석 결과에서 CSS, JSON 및 TypeScript 소비 계약을 제공한다. 모든 표현을 JSON DSL로 만드는 것은 요구하지 않는다. 브라우저 표현 규칙은 §3.1의 Authored CSS 정책을 따르며, metadata 및 class 계약의 중복·불일치를 방지한다. 단순 token 소비와 recipe 소비 모두 가능해야 한다.

외부 Headless UI별 data attribute를 공용 recipe에 무분별하게 추가하지 않는다. 의미 있는 표현 상태를 정의하고 소비자가 연결한다. 상태들은 동시에 존재할 수 있으며 focus/pressed/selected/disabled 등의 우선순위와 조합을 별도 설계한다. anatomy는 DOM 계층을 강제하지 않으며 라이브러리별 기능 차이를 숨기는 universal adapter를 만들지 않는다. CSS만으로 제공할 수 없는 focus trap, dismiss, collection selection, keyboard navigation, ARIA, portal routing 등은 제품의 mechanism 책임이다. YamangDesign은 contrast/focus 표현, reduced-motion 및 사용 명세에 대한 책임을 유지한다.

Native HTML + React Aria Components(RAC)를 Workbench의 기본 구현 체계로 선정한다. 단순 표현 및 동작은 Native HTML을 우선하며, 복합 상호작용은 RAC를 우선한다. Workbench 자체 UI에도 동일 정책을 적용한다. Recipe마다 하나의 대표 Specimen을 유지하고 Radix, Base UI 등은 Anatomy, State, Interaction, Accessibility, Composition 또는 Integration에서 실질적인 연구 가치가 있을 때만 추가한다. 단순 API 문법 차이로 중복 구현하지 않는다. 표현 검증은 Recipe 단위, 동작 연구는 Mechanism 단위로 수행한다. RAC의 API 및 data attribute는 YamangDesign의 공용 표현 계약으로 강제하지 않는다. 외부 배포 Library의 실행/peer dependency에 Headless UI를 포함하지 않으며 소비 제품은 Mechanism을 자유롭게 선택한다. 실제 통합 검증과 개별 Specimen 선정은 후속 Functional Pattern Inventory 및 구현 계획에서 진행한다. 동일 recipe의 실제 소비 사례, 상태/슬롯 대응, interaction 차이와 한계, 결합 예제를 기록한다. Reference integration은 실행 의존성 없이 문서/예제 소스로 열람할 수 있는 후보이며 stable package API와 구분한다.

공용 스타일은 특정 Headless UI 없이 import 가능해야 한다. Native 및 RAC 대표 Specimen으로 검증하고, 다른 Mechanism의 검증은 실질적인 계약 차이가 있는 사례에 한정한다. 제품의 실제 접근성은 해당 제품 구현에서 재검증한다.

### 8.1. Presentation / CSS / Export 상위 계약 (합의, 2026-11-30)

| 영역 | 정책 |
| --- | --- |
| Presentation Binding | Class 기반 Recipe/Anatomy 식별, Data Attribute 기반 Variant/State 표현 |
| CSS Scope | 명시적 적용 범위 및 중첩 Theme 지원 |
| Export Contract | 동일 해석 결과에 기반한 CSS, JSON, TypeScript 소비 계약 |

특정 Headless UI 또는 React 의존성을 요구하지 않는다. 개별 Selector, Namespace 및 Cascade Layer의 상세 구현은 Vertical Slice에서 확정한다. scope 격리, Portal, 초기 CSS의 서버 환경 생성 및 적용, print, 정적/동적 parity 등 Package 소유 계약은 독립 환경과 Workbench Specimen에서 검증한다. 특정 소비 제품의 Framework별 SSR/RSC/Hydration 통합 검증은 해당 제품 책임이다. E33 P11/P27은 제품 독립적인 공개 소비 계약 검증이며 특정 Framework fixture를 요구하지 않는다. 기존 §3.1 및 §4~5의 소유권과 소비 정책을 유지한다.

## 9. 세부 설계 및 검증 순서

초기 구현 및 배포는 Vertical Slice 전략을 채택한다(2026-11-30). 대표 사례로 Foundation부터 실제 소비까지 연결을 검증한다. 세부 정책은 [Pattern Systemization](./2026-11-29-pattern-systemization-design.md)을 따르며 초기 구현 대상과 순서는 기술 설계 이후 확정한다.

2026-11-30 범위 축소 합의: Foundation별 상세 Token 목록/값, Semantic Mapping, 색상 생성 실험 및 Recipe별 상세 명세는 Vertical Slice 구현 계획 및 검증으로 이관한다. 상위 기술 구조를 먼저 확정한다.

1. Definition / Resolver / Theme: 상위 계약 합의 완료(§3.1~3.3).
2. Presentation / CSS / Export: 상위 계약 합의 완료(§8.1).
3. Package / Distribution: 상위 계약 합의 완료(§7).
4. Workbench IA / Flow / Surface: 연구 및 검증 경험, 기존 페이지 및 실험 기능 보존. [Workbench IA 설계안](./2026-11-29-workbench-ia-design.md) 참조.
5. Governance: 최소 운영, 호환성 및 릴리스 정책.

상위 설계 승인 후 Epic/Phase 및 Vertical Slice 구현 계획을 수립한다. 구체적인 진행 순서는 [설계 인계 문서](./2026-11-29-library-architecture-handoff.md)를 따른다.

검증 기준 후보: JS 미실행 HTML에서 preset 표현 가능; Node에서 브라우저 전역 없이 resolver 실행 가능; 동일 입력의 정적/동적 token parity; Admin/Public/Resume 동시 scope 변경 격리; theme 전환 후 잔류 변수 없음; Portal과 SSR 초기 표현 일치; 공용 CSS에 Workbench reset/brand/style 유입 없음; 기존 Workbench가 배포 계약으로 동작.

현재 문서는 방향 합의의 기록이며 테스트 완료나 코드 변경을 의미하지 않는다.
