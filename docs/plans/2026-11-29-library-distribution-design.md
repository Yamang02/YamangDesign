# YamangDesign — Library Distribution & Design Foundation

- Status: 방향 합의 (Hybrid SSOT, 정적 CSS / 동적 API 분리). 세부 계약은 검토안이며 구현 승인 아님.
- Baseline: YamangDesign master `5dbb4adfe7dd9cdf100ba93b1e8ba01bf6a43727`
- Reference consumer: Portfolio Public, Portfolio Admin, Company, ClipPro (`design/clip-working-context`, `321294c3bb2b8ece3bd4cd969b01c2643607a367`).
- Scope: architecture review and distribution contract. 기존 docs/design 및 구현은 현재 상태의 기준으로 유지한다.

## 1. 목표 및 합의

YamangDesign은 디자인 데이터, 디자인 해석 로직, UI 및 Interaction 계약을 제공하는 독립 Design System이다. Workbench는 해당 계약을 소비하는 검증 Application이다.

Hybrid SSOT를 채택한다. 선언적 정의(스케일, 매핑, 프리셋, 토큰 스키마)와 순수 TypeScript Resolver(색상 파생, 매핑 해석, 스타일 생성, 조합)를 각각 소유한다. 같은 값이나 규칙을 CSS/JSON/TS에 수작업으로 중복 정의하지 않는다. 선언적 정의의 물리적 저장 형식(JSON 또는 TS 데이터)은 미확정이다.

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
  CSS --> UI[Product UI / React Components]
  S --> UI
  JSON --> K[Tools / Documentation]
  UI --> W[Workbench as consumer]
```

- Definition: 이름, 타입, 의미, 기본값, 참조, preset. 원본을 단일화한다.
- Resolver: 입력 검증, 파생/매핑, 조합, override 해석. React/DOM/저장소와 무관하며 같은 입력에서 같은 결과를 반환한다.
- Resolved contract: 표현 환경 재현에 필요한 전체 유효 token과 메타데이터. Theme 객체와 CSS 값의 불일치를 허용하지 않는다.
- Exporter: CSS/JSON/DTCG 및 문서용 데이터 생성. 런타임 의존성 없이 빌드 시 실행 가능해야 한다.
- Runtime adapter: 선택한 DOM scope에 적용. React 상태와 브라우저 저장소는 별도 책임이다.
- Components: 동일한 public token contract 소비. 동적 provider가 없더라도 정적 CSS 환경에서 표현 가능해야 한다. Interaction에 필요한 React context는 별도 판단한다.
- Workbench: preset 편집, 저장, 실험용 토큰 및 연구용 UI 소유. 배포 라이브러리를 역으로 의존하게 하지 않는다.

## 4. 정적 제공과 동적 제공

| 자산 | Static (build-time) | Dynamic (runtime / programmatic) |
| --- | --- | --- |
| Global scale | 실제 값의 CSS, JSON | typed 참조 및 필요시 override |
| Semantic color / typography | 완성 theme CSS, resolved JSON | mapping 및 계산 API |
| Component token | 공개 계약에 포함된 CSS | 필요한 경우 override |
| Palette | preset 및 resolved scale export | 사용자 입력, 파생, scale 생성 |
| Style | resolved preset CSS | 배경 등 입력 기반 계산 |
| Theme | 완전한 preset CSS/JSON | 조합 및 custom theme 생성 |
| UI | component CSS | React component/hook 및 interaction |
| Knowledge | Markdown, metadata | 조회 API/MCP는 후속 후보 |

정적 CSS는 최소한 (a) 공통 기초 값, (b) 완성된 preset 또는 제품이 생성한 theme 값, (c) component stylesheet로 논리적 분리가 가능해야 한다. 단독 theme export가 공통 기초 CSS를 포함할지 명시적으로 요구할지는 미확정이다. 정적 사용에 필수인 모든 CSS import를 문서화하고 implicit JS side effect를 금지한다. preset 조합의 전수 CSS 배포는 요구하지 않는다.

CSS-only 사용자는 자체 UI에서 custom property를 참조한다. React UI 사용자는 동일 CSS를 import하고 component를 사용할 수 있다. 동적 사용자는 resolver로 custom theme을 생성하고 scope adapter로 적용한다. Node/build script 소비자는 동일 resolver로 제품 CSS를 미리 생성할 수 있어야 한다.

## 5. Token 및 적용 계약 검토

Global / Semantic / Component 계층은 유지 후보이며 Component token 경유를 강제하지 않는다. Shell/Workbench 전용 변수는 공용 계약에서 제외한다. System feedback의 static/dynamic 중복을 해소한다. Token 계층, 소유권, static/dynamic 제공 여부를 별도 분류한다.

동일 preset 입력의 정적 CSS와 동적 결과는 공통 변수 이름 및 의미, 최종 유효 값에서 일치해야 한다. CSS alias가 있으면 단순 문자열 일치가 아닌 해석된 값으로 비교한다. 제품 CSS override는 가능하되 JS 조회 결과를 자동으로 변경하지 않음을 명시한다. JS와 CSS 결과를 동시에 일치시켜야 하는 override는 canonical 입력으로 처리한다.

Theme 적용은 scope 기반을 우선 검토한다. root 강제 적용 및 브라우저 저장은 core 책임이 아니다. 완전 격리와 부분 상속을 구분하고, 이전 theme 전용 변수가 잔류하지 않도록 제거/초기화 정책을 설계한다. Portal, nested scope, SSR 초기 CSS, hydration, viewport/print 차이는 별도 검증한다. CSS-only mode switching과 system preference 사용은 JS 없이 가능한 범위를 검토한다.

Namespace 변경, cascade layer, specificity, reset/font opt-in, public override 허용 범위, 오류 처리 및 기본값은 세부 검토 안건이다. 기존 --ds-* 명칭 변경은 확정하지 않는다.

## 6. 소비 제품 및 소유권

Portfolio Public은 브랜드 preset 및 콘텐츠 표현을 소유한다. Admin은 control density와 관리 UI 조합을 소유한다. Public Preview와 공개 화면은 동일 제품 renderer 및 preset을 소비한다. Resume는 print 표현과 문서 레이아웃을 제품에서 소유한다. YamangDesign은 이들 세 환경의 독립 theme 적용을 지원한다.

ClipPro의 regular/compact control scale, action primitive, field adornment, dialog, overlay, content state 및 rail composition은 편입 후보이다. Workspace, media, character 등 도메인 의미와 동작은 제품에 남긴다. [E264](https://github.com/Yamang02/clipPro/tree/design/clip-working-context/docs/workflow/epic/E264.2026-11-27_design-system-enforcement)는 P00 완료 및 후속 계획 상태로 확인했으며 구현 완료로 간주하지 않는다. 실제 UI 추출 검증은 별도 진행한다.

Markdown parsing/rendering, sanitization, extension은 foundation과 독립적으로 검토한다. 디자인 표현은 동일 token contract를 소비한다. Asset resolver 및 제품 도메인 renderer는 제품 소유이다.

## 7. 배포 구조 가안 및 보류

core / react / markdown 및 apps/workbench는 후보이다. 정적 CSS를 core의 subpath로 제공할지 별도 package로 제공할지는 설치 의존성, 독립 버전 필요성, CSS 소비자 검증 결과에 따라 결정한다. 초기부터 개념별 package를 만들지 않는다. npm, ESM, TS declaration, 명시적 exports, React peer dependencies, CSS side-effect 보존, pnpm workspace, SemVer/Changesets, GitHub Actions 및 Pages는 검토 후보이다. Registry 이름/권한, build tool 및 headless UI 선정은 미확정이다.

Public CSS token 이름과 의미 역시 API로 취급한다. 제거/변경에는 호환성 정책이 필요하다. JSON/manifest/schema와 라이브러리 버전 간 정합성을 검증한다. CDN, Source Registry, Figma, MCP는 후속 검토이며 backend 구축은 현재 요구하지 않는다.

## 8. 세부 설계 및 검증 순서

1. Token inventory: 실제 선언/생성/소비 경로, 누락/중복, shell 및 demo 소유권 분류.
2. Definition/Resolver 계약: Global/Semantic/Component, palette/style/mode/density/typography, precedence 및 validation.
3. Resolved contract 및 export: CSS-only와 JS 경로의 동등성, JSON 및 DTCG export 범위.
4. Theme scope 및 CSS: nested scope/portal/SSR/print, namespace, reset, cascade.
5. Component/Workbench 경계: static CSS 기반 component 테스트, ClipPro 추출 audit, 기존 실험 기능 보존.
6. Package 및 release 설계: clean consumer 설치, exports, versioning, CI, migration.
7. 사용자 승인 후 Epic/Phase 및 구현 계획 수립.

검증 기준 후보: JS 미실행 HTML에서 preset 표현 가능; Node에서 브라우저 전역 없이 resolver 실행 가능; 동일 입력의 정적/동적 token parity; Admin/Public/Resume 동시 scope 변경 격리; theme 전환 후 잔류 변수 없음; Portal과 SSR 초기 표현 일치; 공용 CSS에 Workbench reset/brand/style 유입 없음; 기존 Workbench가 배포 계약으로 동작.

현재 문서는 방향 합의의 기록이며 테스트 완료나 코드 변경을 의미하지 않는다.
