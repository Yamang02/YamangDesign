# YamangDesign — Workbench IA & UI Direction

- Status: Lv0/Lv1 IA, 주요 Flow/Surface 정책 및 Workbench 편집 모델 합의 (2026-11-30). 세부 계약 및 구현 계획 미확정. 다음 상위 안건은 Governance.
- Baseline: master `5dbb4adfe7dd9cdf100ba93b1e8ba01bf6a43727`.
- Parent: [Library Distribution Architecture](./2026-11-29-library-distribution-design.md).
- Scope: 정보 구조와 주요 사용자 흐름, UI surface 가안. 구현 및 시각 디자인 확정 아님.

- Methodology: [Alla Kholmatova — Design Systems](../references/design-systems-kholmatova.md). 상위 설계 방법론으로 채택하며 세부 기술 구조 및 IA는 프로젝트 적용 가안이다.

## 1. As-Is

[nav-categories.ts](../../src/app/config/nav-categories.ts)와 [App.tsx](../../src/App.tsx) 기준 메뉴:

| 영역 | 실제 Navigation |
| --- | --- |
| Playground | 단일 진입 |
| Layouts | Landing, Dashboard, Article |
| Labs | Palette, Style, Font, Tokens, Spacing, Grid, Motion, Responsive, CraftLab |
| Build | Atoms, Molecules, Organisms |
| Context | Service, Shell, Admin Shell |
| Art | Water Lilies, La Danse II, Composition, Golconda, Starry Night |
| Design Settings | Header에서 별도 진입, preset 등 설정 |

[Main.tsx](../../src/app/pages/main/Main.tsx)는 hero CTA 및 module tile로 Navigation을 연결한다. App은 PageName state와 switch로 페이지를 전환하며, ThemeProvider 아래 Header/Main/Footer 및 Inspector를 구성한다. Theme 설정 저장/마이그레이션은 App 및 Provider에 결합되어 있다. 현재 URL 기반 deep link는 이 진입 코드에서 확인되지 않는다. 실제 브라우저 검증 및 전체 하위 페이지 UI 실사는 미수행이다.

## 2. Intent

- 외부 소비자가 어떤 자산을 어떤 포맷/버전으로 사용 가능한지 찾을 수 있다.
- 연구자가 동일 디자인 표현을 다양한 실제 Mechanism으로 실험하고 차이를 기록할 수 있다.
- 실험 결과를 검토하여 범용 표현 계약으로 편입한다.
- 기존 Palette/Style 조합 연구 및 Art/Craft의 표현 연구 가치를 보존한다.
- Workbench 전용 chrome과 preview 표현을 분리하고 여러 독립 theme을 검증한다.

## 3. IA 대안

| 대안 | 장점 | 한계 |
| --- | --- | --- |
| 기존 메뉴 유지 + Distribution 추가 | 변경 최소 | 연구와 stable 자산 탐색이 혼재 |
| 단일 사이트, 소비와 연구를 목적별로 분리 (추천) | 기존 호스팅 유지, 책임 명확 | 탐색 재구성 및 metadata 필요 |
| 문서 사이트와 Workbench 별도 앱 | 릴리스/접근 분리 | 초기 운영·배포 비용 증가 |

합의안은 단일 사이트 내부에서 사용(Library), 검증(Workbench), 연구(Research)를 목적별로 구분하는 것이다. 별도 앱/도메인은 검증된 필요가 있을 때 결정한다.

## 4. Target IA

### 4.1. Lv0 (합의, 2026-11-30)

| 영역 | 목적 |
| --- | --- |
| Home | 소비 시작 및 연구 진입 |
| Library | 배포 자산 탐색 및 제품 적용 |
| Workbench | 디자인 자산 조합 및 실제 표현 검증 |
| Research | 실험적 표현 및 디자인 탐구 |

위 네 영역의 정보 구조를 합의한다. 실제 navigation 배치 및 routes는 미확정이다.

### 4.2. Lv1 이하 (기존 검토안, 미합의)

다음 트리는 역사적 검토안이다. 현재 합의된 Lv1 및 주요 정책은 §4.6–4.25를 따른다.

```text
Home
Library
  Getting Started
  Foundations (Color, Typography, Spacing, Grid, Motion, Responsive)
  Themes (Palette, Style, Preset, Mode)
  Presentation (Actions, Fields, Selection, Navigation, Overlay, Feedback...)
  Patterns (Layout, Shell, Content)
  Distribution (CSS, TS API, JSON, version, usage)
Workbench
  Theme Studio (Design Settings, comparison, playground)
  Specimens (component/pattern, visual state, density, theme)
  Integrations (Native / chosen Headless UI comparisons)
  Contexts (Landing, Dashboard, Article, Service, Shell, Admin)
Research
  Craft
  Art
```

상기 트리의 Lv0만 합의했다. Lv1 이하 명칭, 분류, 계층, 실제 routes는 미확정이다. Home은 소비 시작과 연구 진입을 구분한다. Library는 stable/public 계약의 탐색 및 사용 문서, Workbench는 조작 가능한 실험, Research는 배포 계약 밖의 탐구를 소유한다. 동일 recipe의 명세는 한 곳에서 소유하고 specimen/experiment는 참조한다. Pattern은 범용 composition 명세를 의미하며 제품의 완성 UI 배포를 의미하지 않는다.

### 4.3. Library IA 분류 방향 (합의, 2026-11-30)

Library의 Lv1은 소비 목적 중심의 혼합형 구조를 채택한다. 관련 자산은 동일한 탐색 영역에 묶고 기술적 taxonomy는 하위 탐색 및 상세 정보에서 활용한다. Recipe와 Composition은 UI Pattern의 탐색을 위해 별도의 최상위 분류로 강제하지 않는다. Getting Started / Design Foundations / Themes & Presets / UI Patterns / Usage & Integration은 세부 책임과 명칭을 검토할 초기 후보이다. Lv1의 최종 목록 및 Lv2 이하, navigation 배치와 routes는 미확정이다.

### 4.4. Library 학습 경험 및 정보 노출 정책 (합의, 2026-11-30)

맥락 기반 학습과 단계적 정보 노출을 채택한다. Discovery(빠른 자산 탐색), Reference(표현 계약과 사용법), Explanation(설계 원리, 판단 근거, 비교 사례 및 주의사항)의 정보 깊이를 구분한다. 이는 물리적 IA 계층이나 페이지 수를 강제하지 않는다. 설명의 분량을 일률적으로 제한하거나 학습 내용을 제거하지 않는다. 자산에서 관련 학습 내용으로 접근할 수 있게 하고 독립적인 학습 가치가 있는 콘텐츠는 Article로 관리한다. 동일 설명을 자산별로 중복 작성하지 않는다. 좁은 Popover를 심층 학습의 주요 Surface로 사용하지 않는다. 독립 Learn 영역의 필요성, Article의 탐색 위치, Callout/Accordion/Side Panel/Article 등의 구체적인 Surface는 미확정이며 후속 IA 및 Surface 설계에서 결정한다.

### 4.5. Library 자산 탐색 및 상세 경험 (합의, 2026-11-30)

Library는 목록(Catalog)에서 자산을 탐색하고 개별 상세 페이지에서 표현 확인, 조작, 검사, 사용 및 학습을 지원한다. Reicon의 목록/상세 및 Preview/Controls 분리 경험을 참고한다. 상세 페이지의 기본 구성은 상단의 표현 확인·조작 영역과 하단의 설명·학습 영역이다.

- Preview: 현재 표현 및 동작 확인.
- Controls: 해당 자산에 필요한 표현 조건 변경.
- Inspector: 지정된 표현 대상의 핵심 표현 속성, 관련 Token 및 현재 적용값을 읽기 전용으로 확인한다. Controls 변경을 반영한다. 초기에는 전체 DOM을 선택하는 범용 개발자도구를 구현하지 않는다. Preview와 연계하여 기본 노출하고 별도 Accordion을 강제하지 않는다.
- Usage: 적용 방법 및 사용 코드 확인·복사. 기본적으로 접힌 Accordion으로 제공한다. 대표 Mechanism의 예제를 활용하며 모든 Framework별 구현체 생성 및 완성 Component의 Export는 초기 범위로 요구하지 않는다. 기존 Library 배포 계약과 Mechanism 독립성을 유지한다.
- Description / Anatomy / Design Rationale / Related Articles: 목적과 분류, 구성, 설계 원리와 근거 및 관련 학습 콘텐츠를 하단에서 제공한다. 다이어그램, 비교 시각자료, 주석 사례 및 필요한 Interactive Demo를 중심으로 설명하고 텍스트로 근거를 보충한다.

위 구성은 자산별 필요에 따라 생략·확장 가능한 기본 패턴이다. Library 내 개별 자산의 제한적 표현 조건 조작을 허용한다. Workbench의 복수 자산 조합, Theme 편집 및 검증 책임은 유지한다. 정확한 Layout, 반응형 배치, 검사값 추출 계약, 코드 생성 및 Export의 상세 범위와 다른 영역에서의 Inspector 적용은 후속 Flow/Surface 및 구현 계획에서 결정한다.

### 4.6. Library Lv1 IA (합의, 2026-11-30)

| Lv1 | 책임 |
| --- | --- |
| UI Patterns | UI 표현 자산 탐색 및 사용. Library의 주요 진입점으로 우선 배치한다. |
| Design Foundations | 기초 표현 자원 탐색 |
| Themes & Presets | 디자인 구성 탐색 |
| Getting Started | 도입, 학습 안내, 공통 적용 방법 및 내부 자원 연결 |

Articles와 Usage & Integration은 독립 Lv1 영역으로 두지 않는다. Article은 독립적인 학습 가치가 있는 콘텐츠 유형으로 유지하고 관련 자산 및 Getting Started에서 연결한다. Package 설치, 초기 설정, 공통 Theme/Scope 적용 및 CSS/TS/JSON/Mechanism 연결 안내는 Getting Started에서 제공하거나 관련 상세 기술 문서로 연결한다. 개별 자산의 사용법 및 코드는 해당 상세 페이지의 Usage에서 제공한다. Getting Started는 하나의 안내 페이지를 기본으로 검토한다. 실제 메뉴 배치, Routing, Lv2 이하의 세부 분류 및 기술 문서 구성은 후속 검토 대상이다.

### 4.7. Library 상세 영역 분리 및 공통 UI 문법 (합의, 2026-11-30)

UI Patterns뿐 아니라 Design Foundations와 Themes & Presets의 자산 상세 페이지에도 조작 영역(Interactive Area)과 설명·학습 영역(Description Area)을 명확히 분리하는 원칙을 적용한다. Interactive Area는 Preview, Controls, Inspector 및 접힌 Usage를 필요한 범위에서 제공한다. Description Area는 목적, 구성, 설계 근거 및 관련 콘텐츠를 시각자료 중심으로 설명한다. 공통 UI 문법을 유지하되 Preview의 표현 방식 및 Controls는 자산의 특성에 맞게 구성하며 모든 자산에 동일한 Layout이나 항목을 강제하지 않는다. Foundation은 개별 표현 자원과 시각화, Themes & Presets는 구성 자원 및 조합의 전체 UI 인상, UI Patterns는 개별 UI 표현을 중심으로 검토한다. 세부 Controls의 허용 범위 및 저장/Export 정책은 후속 설계 대상이다. Workbench로의 설정 전달은 [Product Behavior §1.1](../product/behavior.md)의 후속 합의를 따른다.

### 4.8. Workbench Lv1 및 Playground 구성 원칙 (합의, 2026-11-30)

| Lv1 | 책임 |
| --- | --- |
| Theme Studio | 디자인 자원 조합, 편집, 저장 및 Export. 고정 Preview에서 설정 변경을 확인한다. |
| Playground | 블록 기반 WYSIWYG 구성 및 복수 디자인 조건의 비교 검증. |
| Contexts | 사전 정의된 실제 서비스 환경에서 디자인 표현 검증. 기존 Layouts 및 Context 콘텐츠를 통합 검토한다. |

Specimens와 Integrations는 독립 Lv1으로 두지 않는다. 대표 Specimen을 Library 및 Workbench에서 재사용하고 필요한 Mechanism 비교는 해당 검증 맥락에서 제공한다.

Playground는 기본 Vertical Stack Canvas를 제공하며 Layout, UI Pattern, Content 블록을 직접 추가할 수 있다. Layout(Stack, Row, Grid 등)은 배치 및 관계를 담당하고 중첩할 수 있다. UI Pattern은 Recipe 및 Composition을 활용하며 자체 Composition이 허용하는 내부 영역에 자식을 포함할 수 있다. Content는 검증에 필요한 텍스트 및 이미지 등의 콘텐츠를 담당한다. Layout을 먼저 추가해야 하는 순서를 강제하지 않으며 Grid는 Layout의 한 종류이다. 블록의 추가·삭제·순서 및 소속 변경, 기존 블록의 Layout 그룹화, 필요한 배치 속성 및 표현 조건 변경을 지원하는 방향을 채택한다. 자유 좌표 및 픽셀 배치, 임의 DOM/CSS 편집, 사용자 정의 Interaction 제작, 완성 애플리케이션 생성은 초기 범위에서 제외한다. 구체적인 블록 목록, 중첩 제약, 비교 단위, 저장 형식, 편집 조작 및 Surface는 후속 설계에서 결정한다.

### 4.9. Contexts의 책임 및 상세 페이지 구성 (합의, 2026-11-30)

Contexts는 일반적인 Use Case에서 여러 UI Pattern이 조합되는 방식과 디자인 결정이 사용 경험에 미치는 영향을 탐구하는 시각적 사례 중심의 가이드이다. 완성 화면 전시나 자유 편집을 주된 목적으로 하지 않는다. 상세 페이지는 상단에 해당 Use Case의 Representative Example(대표 UI 조합)을 먼저 제시하고, 이어지는 Description에서 중요한 디자인 요소별 설명, UI 비교 사례, 선택 기준 및 장단점, 관련 Library 자원 연결을 제공한다. 기존 Foundation, Functional/Perceptual Pattern, Recipe 및 Composition을 참조하며 별도의 디자인 요소 taxonomy를 강제하지 않는다. Controls는 기본 필수 요소가 아니며 Motion, Responsive 등 직접 조작이 이해 또는 검증에 실질적으로 도움이 되는 경우에 선택적으로 제공한다. 기존 Layouts 및 Context 자산은 이러한 학습·검증 목적에 맞게 이관을 검토한다. Use Case의 구체적인 분류 및 목록, 세부 Surface와 비교 사례의 구현 방식은 미확정이다.

### 4.10. Contexts 콘텐츠 구분 및 공개 정책 (합의, 2026-11-30)

Contexts의 범용 Use Case 및 실제 프로젝트 적용 사례를 구분한다. Examples는 특정 프로젝트에 종속되지 않는 일반적인 사용 맥락과 디자인 조합 사례이며 기본 공개 대상으로 한다. Project Cases는 실제 프로젝트의 적용 사례를 사용자가 선별적으로 공개하는 콘텐츠이다. 공개 Repository에 있는 자산은 편입 후보가 될 수 있으며 비공개 프로젝트의 사례는 사용자 판단에 따라 공개 가능한 부분만 선별한다. 공개 대상으로 승인되지 않은 비공개 자산은 공개 Repository 및 GitHub Pages 빌드 산출물에 포함하지 않는다. Navigation 숨김이나 클라이언트 필터는 접근 통제 수단으로 간주하지 않는다. 콘텐츠 공개 여부와 Library Package 배포 대상 여부는 독립적으로 판단한다. 별도 Private Cases 메뉴, 인증 체계, 비공개 자산의 저장 및 접근 방식은 필요에 따라 별도로 검토하며 이번 합의에서 구현을 요구하지 않는다. 구체적인 Examples/Project Cases의 하위 탐색 구조 및 Use Case taxonomy는 후속 검토한다.

### 4.11. Research Lv1 IA (합의, 2026-11-30)

Research는 기존 연구 콘텐츠를 보존하며 다음 두 영역을 제공한다.

| Lv1 | 책임 |
| --- | --- |
| Craft | CSS, Canvas, Typography 등 표현 및 렌더링 기법 연구. 기존 CraftLab을 계승한다. |
| Art | 예술 작품을 기반으로 한 시각적 재해석, 디지털 표현 및 인터랙션 실험. 기존 Art 자산을 계승한다. |

Craft는 실제 구현 예제와 기술적 원리 및 필요한 사용 코드를 중심으로 구성한다. Art는 작품 감상과 표현 의도에 적합한 독립적 Surface를 허용한다. Controls는 연구 목적에 따라 선택적으로 제공한다. Library 상세 페이지의 공통 Layout을 Research에 강제하지 않는다. 새로운 연구 영역은 구체적인 필요가 확인될 때 추가를 검토한다. 세부 탐색 구조와 작품별 구현 이관은 후속 검토 대상이다.

### 4.12. Home 구성 (합의, 2026-11-30)

Home은 YamangDesign의 정체성을 간결하게 소개하고 Library, Workbench, Research 각 영역의 루트 페이지로 직접 이동할 수 있는 단일 Hero Section으로 구성한다. 별도의 기능 소개 섹션, 자산 목록 및 학습 콘텐츠를 중복 배치하지 않는다. Hero의 실제 문구, 시각 표현, 진입 요소의 배치 및 각 영역 루트의 routing은 후속 Surface 설계에서 구체화한다.

### 4.13. 영역 Root Page 및 영역 간 진입 (합의, 2026-11-30)

Home에서 각 영역의 주요 콘텐츠로 직접 진입한다. Library의 Root Page는 UI Patterns Catalog, Workbench의 Root Page는 Theme Studio, Research의 Root Page는 Craft 및 Art 통합 Gallery로 구성한다. 별도의 영역 소개 Landing Page를 중복 생성하지 않는다.

Global Navigation과 별개로 맥락 기반 진입점을 제공한다. Library에서 탐색 중인 자산 및 디자인 설정을 활용하여 Workbench의 실험으로 연결하고, Workbench에서 사용 중인 자산의 명세 및 설계 원리를 Library에서 확인할 수 있도록 연결한다. Contexts와 Research에서도 관련 Library 자원으로 연결한다. 설정 전달의 제품 정책은 [Product Behavior §1.1](../product/behavior.md)을 따른다. 구체적 Payload, 복귀 상태, URL 및 Navigation의 물리적 배치는 후속 Flow/Surface 설계에서 결정한다.

### 4.14. Application Shell 및 콘텐츠 Theme Scope (합의, 2026-11-30)

Application Shell은 간결한 고정 Light Theme으로 제공하며 디자인 자산의 Theme 편집 및 선택 상태와 독립적으로 유지한다. 사용자 정의 Theme 변경을 사이트 전역에 전파하지 않는다. Library는 자산별 설명 목적에 맞는 독립적인 기본 예시 및 국소 Controls를 제공하며 자산 간 Theme 공유를 기본 요구사항으로 삼지 않는다. Workbench는 사용자 정의 Theme의 구성, 적용 및 검증을 담당한다. Research는 연구 목적에 따라 Theme을 선택적으로 적용할 수 있다. Contexts는 사례의 표현 목적에 맞는 Theme을 사용한다. 기존 Global Design Settings의 편집 기능을 Theme Studio 중심으로 이관하는 방향은 후속 Surface 설계에서 구체화한다. 작업 상태의 보존 기간, 저장 방식 및 영역 간 전달 계약은 별도로 결정한다.

### 4.15. Application Shell 계승 원칙 (합의, 2026-11-30)

기존 Application Shell의 구조와 시각적 스타일을 계승한다. Header, Footer 및 공통 Layout은 최대한 재사용하고 Header Navigation은 합의된 Lv0/Lv1 IA에 맞게 개편한다. Global Design Settings의 편집 책임은 Theme Studio로 이관하고 ThemeProvider의 적용 범위는 Application Shell과 콘텐츠 Scope로 분리한다. Component Inspector는 콘텐츠의 필요에 따라 제공한다. 새로운 기능에 필요한 Surface만 추가로 설계하며 기존 Shell의 전면적인 리디자인은 요구하지 않는다. 실제 화면의 시각적 검증과 재사용 가능한 구현 범위 확인은 후속 구현 계획에서 수행한다.

### 4.16. 정적 배포 및 Routing (합의, 2026-11-30)

Workbench를 포함한 사이트는 React + TypeScript + Vite 기반 정적 웹 애플리케이션으로 유지하고 GitHub Pages에 배포한다. 현재 범위에서는 Backend 및 서버 Database를 도입하지 않는다. React Router의 HashRouter를 사용하여 기존 React State/Switch 기반 페이지 전환을 URL 기반 Routing으로 전환한다. 합의된 IA에 따라 개별 자산의 직접 접근, 링크 공유, 브라우저 뒤로/앞으로 이동 및 새로고침을 지원한다. 예시: `/#/library/patterns/button`, `/#/workbench/playground`. 구체적인 route identifier, query parameter, 잘못된 경로 처리 및 상태 복원 정책은 후속 Flow/Architecture 설계에서 확정한다. 사용자 작업 상태의 영속화 방식(localStorage 또는 IndexedDB 등)은 미확정이다. 인증, 기기 간 동기화 및 비공개 콘텐츠 접근 제어를 위한 서버 기능은 현재 범위에 포함하지 않는다.

### 4.17. Workbench 작업 상태 및 로컬 저장 (합의, 2026-11-30)

Theme Studio와 Playground의 사용자 작업 결과는 브라우저 로컬 스토리지에 저장하고 파일 Export를 제공한다. 서버 저장, 계정 기반 동기화는 요구하지 않는다. 로컬 저장과 외부 파일 Export는 독립적인 기능으로 구분한다. Theme과 Composition은 독립적인 작업 대상으로 취급하며 동일 Composition에 여러 Theme을 적용할 수 있도록 한다. 구체적인 브라우저 저장 기술(localStorage/IndexedDB), 저장 Schema, Draft 자동 보존 및 명시적 저장의 세부 동작, Import 계약, Export 형식별 상세 계약은 후속 설계에서 확정한다. 브라우저 데이터 삭제 등에 따른 로컬 데이터 유실 가능성을 고려한다.

### 4.18. Theme Studio Preview 및 공간 활용 요구사항 (합의, 2026-11-30)

Theme Studio는 개별 UI 요소를 나열하는 Specimen Board가 아닌 실제 화면 형태의 Preview를 기본으로 제공한다. 목록, 표시 영역 및 Controls Panel의 공간 배정을 재검토하고 기존의 접을 수 없는 Sidebar로 인해 표시 영역이 제한되는 문제를 개선한다. 반응형 환경에서도 주요 콘텐츠 표시 공간을 확보해야 한다. 공통 Panel의 배치, 접기 및 크기 조절 방식, 좁은 화면에서의 전환 정책과 구체적인 Preview 콘텐츠는 후속 Surface 합의에서 결정한다. 기존 Application Shell 계승 원칙은 유지한다.

### 4.19. 공통 Panel Layout 및 반응형 정책 (합의, 2026-11-30)

콘텐츠 Surface는 Explorer(목록 및 탐색), Main Surface(콘텐츠 표시 및 실제 Preview), Controls(설정 및 속성 편집), Inspector(적용값 및 구성 정보 확인)의 책임을 구분한다. 필요한 Panel만 배치하며 모든 페이지에 고정 3단 Layout을 강제하지 않는다. 보조 Panel은 독립적으로 접고 펼칠 수 있어야 하며 Main Surface는 남은 가용 공간을 사용한다. Focus 모드는 보조 Panel을 접어 Main Surface의 표시 공간을 확보한다.

넓은 화면에서는 필요한 좌우 Panel을 동시에 dock하고 너비를 조절할 수 있도록 한다. 중간 화면에서는 필요한 Panel을 선택적으로 표시한다. 좁은 화면에서는 Main Surface를 우선하고 보조 Panel을 Drawer 또는 Sheet로 제공한다. 반응형 전환은 디바이스 분류 자체보다 Main Surface의 최소 가용 너비 확보를 기준으로 한다. Workbench의 Preview viewport는 Application Shell viewport와 독립적으로 조절할 수 있어야 한다. 구체적인 최소 너비, Panel별 기본 배치 및 너비, breakpoint, overlay 종류 및 상태 보존 정책은 개별 Surface와 구현 계획에서 결정한다. 기존 Application Shell의 구조와 스타일은 계승한다.

### 4.20. Theme Studio Controls 및 공통 편집 UI (합의, 2026-11-30)

Theme Studio의 편집 영역은 Preset, Color, Typography, Space & Size, Shape, Surface, Motion, Overrides를 중심으로 구성한다. 기존 Theme 구성 및 Foundation 분류를 재사용하고 Basic/Advanced를 별도 페이지로 분리하지 않으며 각 설정 영역에서 필요한 깊이의 세부 설정을 점진적으로 공개한다. Theme Explorer, 실제 화면 형태의 Preview 및 Controls는 공통 Panel Layout 정책을 따른다.

설정 항목별로 별도 입력 UI를 반복 구현하지 않는다. Label과 값 유형에 적합한 입력 요소를 조합하는 공통 편집 UI를 구성하고 Theme Studio, Playground 및 Library의 Controls에서 재사용한다. 공통화는 Label 배치, 입력 요소, 값 표시 및 입력 수준의 유효성 검증 등 UI 책임에 한정한다. 개별 설정의 의미, 변경 정책 및 도메인 검증은 해당 편집 영역이 소유한다. 구체적인 컴포넌트 명칭, Props, 입력 유형 목록, 설정별 매핑 및 기본 Panel 배치는 후속 설계에서 확정한다. 외부 배포 Library에 Workbench 편집 UI를 포함하는 것을 요구하지 않는다.

Slider 등 연속적인 수치 조절 Control은 직접 수치를 입력할 수 있는 Field를 함께 제공한다. Slider와 Field는 동일한 설정값을 공유하고 양방향으로 동기화하며 해당 설정의 단위 및 유효 범위를 일관되게 처리한다. 구체적인 입력 중 검증 및 값 확정 시점은 구현 설계에서 결정한다.

Color Picker는 색상값을 직접 입력할 수 있는 Field와 함께 제공하며 두 입력 방식은 동일한 설정값을 공유하고 양방향으로 동기화한다. 지원 색상 형식 및 입력 검증의 세부 계약은 후속 구현 설계에서 결정한다.

### 4.21. Playground 블록 모델 정정 (합의, 2026-11-30)

§4.8의 Layout Block 정의를 Container Block으로 정정한다. Playground의 블록 유형은 Container, UI Pattern, Content이다. Container는 자식 블록의 그룹화 및 배치를 담당하며 Layout(Stack/Row/Grid 등)은 Container의 변경 가능한 배치 속성으로 정의한다. Gap, Padding, Alignment, Justification, Wrap, Size 등은 해당 Layout에 유효한 속성으로 제공한다. Container의 중첩을 허용하며 Canvas는 Root Container로 취급한다. Layout 변경 시 Container 자체를 교체하지 않고 배치 속성을 변경한다. 기존 블록 추가·삭제·순서 및 소속 변경, 그룹화와 UI Pattern의 허용된 자식 영역에 대한 원칙은 유지한다. 구체적인 속성 목록, 중첩 제약, 편집 Surface 및 조작 방식은 후속 합의에서 결정한다.

### 4.22. Playground 편집 Interaction (합의, 2026-11-30)

Edit Mode에서 Canvas 및 Structure Tree의 선택 상태를 동기화한다. Click은 대상 블록 선택 및 Controls 표시, Shift+Click은 복수 선택, Right Click은 대상별 Context Menu 호출, Drag & Drop은 순서 및 소속 변경, 빈 영역 Click은 선택 해제를 담당한다. Context Menu는 대상 및 선택 상태에 유효한 Action을 제공하며 블록 추가, 복제, Wrap/Unwrap, 삭제 등을 해당 제약에 맞게 제공한다. Cut/Copy/Paste 및 문서 간 Block 복사는 초기 범위에서 보류한다([Product Behavior §4.1](../product/behavior.md)). 터치 환경의 More 버튼 및 키보드 접근을 보조 진입점으로 제공한다. Root Container 및 허용된 자식 영역 등 기존 블록 모델의 제약을 준수한다. 개별 Action의 상세 적용 규칙, 다중 선택 제약 및 키보드 단축키는 후속 설계에서 결정한다.

### 4.23. Playground Edit / Preview Mode (합의, 2026-11-30)

Playground는 Edit Mode와 Preview Mode를 명시적으로 구분한다. Edit Mode는 블록 선택, 편집 Context Menu, 블록 이동 및 Controls를 제공한다. Preview Mode에서는 선택 테두리, 편집용 삽입 진입점 및 편집 Controls를 숨기고 편집 이벤트 가로채기를 해제하여 실제 UI Interaction 및 해당 UI의 기본 동작을 검증한다. Theme 및 Preview viewport 변경은 두 Mode에서 모두 가능하다. Mode 전환 시 Composition의 편집 상태를 유지한다. 실제 UI의 일시적인 Interaction State를 Mode 간에 유지할지 여부 및 Toolbar의 구체적인 구성은 후속 설계에서 결정한다.

### 4.24. Playground Comparison 표시 방식 (합의, 2026-11-30)

Comparison은 동일한 Composition을 공유하고 Theme, Mode, Density, Viewport 등 비교 조건을 각 비교 대상별로 독립 관리한다. Split View는 비교 대상을 동시에 표시하고 Switch View는 전체 가용 표시 너비에서 선택한 비교 대상을 교대로 표시한다. 표시 방식 전환 시 비교 조건 및 Composition을 유지한다. Split View의 물리적인 영역 분할로 인해 설정한 논리적 Preview viewport가 의도치 않게 변경되지 않아야 한다. 좁은 화면에서는 Switch View를 기본으로 제공한다. 초기 비교는 A/B를 기본으로 하며 비교 대상의 최대 개수, 논리적 viewport를 표시하는 구체적인 방식, 비교 상태의 저장은 [Product Behavior §6.2](../product/behavior.md)의 후속 합의를 따르며 실제 UI Interaction State 동기화 정책은 후속 설계에서 결정한다.

### 4.25. Workbench 작업 이력 (합의, 2026-11-30)

Theme Studio와 Playground는 공통 Undo / Redo 체계를 제공한다. 이력 관리의 범위는 편집 단위의 변경이며 별도의 Version History 기능은 초기 범위에서 제외한다. 구체적인 편집 트랜잭션 경계, 연속 입력의 이력 병합, 이력 보존 범위 및 단축키는 후속 설계에서 결정한다.

## 5. 기존 콘텐츠 대응 가안

| 기존 | Target 후보 | 비고 |
| --- | --- | --- |
| Palette/Style/Font/Tokens/Spacing/Grid/Motion/Responsive Labs | Foundations/Themes 문서 + Theme Studio 실험 | 명세와 실험을 분리, 기존 기능 유지 |
| Design Settings/Playground | Theme Studio | draft/apply/export 및 scope 구분 |
| Atoms/Molecules/Organisms | Presentation/Patterns + Specimens | Atomic 분류 강제 대신 기능/사용 목적 중심 |
| Layouts/Context | Contexts + stable Pattern 문서 | 실험 화면과 배포 명세 구분 |
| Art/Craft | Research | 표현 연구 지속, stable package 편입 별도 검토 |

기존 화면 삭제 및 기능 축소를 승인하는 내용은 아니다.

## 6. 주요 사용자 흐름

1. 소비자: Home → Getting Started → Theme/Recipe 선택 → 지원 버전과 CSS/TS/JSON 사용법 확인 → 제품에서 직접 Mechanism 연결.
2. 연구자: Workbench → specimen 선택 → Theme/Mode/Density 설정 → Mechanism 선택 또는 비교 → state/keyboard/overlay 및 표현 검증 → 관찰 및 한계 기록 → 범용화 검토.
3. 디자인 설정: Theme Studio → draft 조합 → 독립 preview 비교 → validation → export; Workbench 저장과 public artifact 생성은 분리한다.
4. AI/도구: versioned manifest/metadata와 명세를 조회하여 사용 가능한 토큰/recipe 및 제약을 식별한다.

## 7. UI surface 가안

Library 문서는 탐색/검색, 본문, 필요 시 목차/사용 예제 중심으로 구성한다. Workbench는 선택된 실험 대상과 실제 preview를 중심으로 구성한다. 제안 surface:

- 상단: Library / Workbench / Research 진입, 현재 릴리스 정보.
- 좌측: 현재 영역 내 탐색(대상/분류); 작은 화면에서는 접힘 또는 별도 탐색.
- 중앙: 실제 동작하는 specimen 또는 나란히 비교 가능한 preview.
- 보조 영역: 현재 recipe, theme, state, anatomy, token 참조, 구현 연결 코드 및 검증 결과 Inspector.
- Theme Studio: 명시적 draft, 적용 범위, reset, export; 서로 독립인 preview를 비교하고 Workbench chrome에 영향을 주지 않도록 검증한다.

Library 문서에서 integration 예시를 열람할 수 있되 의존성을 설치하거나 자체 wrapper를 제공하는 것으로 오해하지 않도록 한다. preview를 interaction mock으로 대체하지 않는다. 동일 조건 비교에서는 theme/density/viewport를 맞추되 mechanism별 기능 차이를 숨기지 않는다. 고정 3단 layout을 모든 화면에 강제하지 않는다.

### Primary Mechanism (합의)

Native HTML + React Aria Components(RAC)를 Workbench의 기본 구현 체계로 선정한다. 단순 표현 및 동작은 Native HTML을 우선하며, 복합 상호작용은 RAC를 우선한다. Workbench 자체 UI에도 동일 정책을 적용한다. Recipe마다 하나의 대표 Specimen을 유지하고 Radix, Base UI 등은 Anatomy, State, Interaction, Accessibility, Composition 또는 Integration에서 실질적인 연구 가치가 있을 때만 추가한다. 단순 API 문법 차이로 중복 구현하지 않는다. 표현 검증은 Recipe 단위, 동작 연구는 Mechanism 단위로 수행한다. RAC의 API 및 data attribute는 YamangDesign의 공용 표현 계약으로 강제하지 않는다. 외부 배포 Library의 실행/peer dependency에 Headless UI를 포함하지 않으며 소비 제품은 Mechanism을 자유롭게 선택한다. 실제 통합 검증과 개별 Specimen 선정은 후속 Functional Pattern Inventory 및 구현 계획에서 진행한다.

### Representative Specimen (합의, 2026-11-30)

일반적인 실제 사용 맥락을 대표하는 Specimen을 Recipe별 하나 선정한다. Workbench 공통 기능을 통해 동일 Specimen의 표현 조건을 변경하며 검증한다. 선정 및 검증 기준의 정본은 [Pattern Systemization](./2026-11-29-pattern-systemization-design.md)의 대표 Specimen 절을 따른다. 세부 UI와 자동화는 미확정이다.

## 8. 상태 및 공개 기준

자산의 배포 상태와 integration의 검증 상태는 독립이다.

- 자산: Experimental / Candidate / Stable (합의, 2026-11-30). Stable은 검증된 소비 계약을 의미하며 Package 포함 여부와 독립적이다. 정본은 [Asset Governance](./2026-11-30-asset-governance-design.md) §1을 따른다.
- Integration: 별도 Lifecycle 없이 Mechanism, Version, 검증 범위, 결과 및 제약을 기록한다 (합의, 2026-11-30). 정본은 [Asset Governance](./2026-11-30-asset-governance-design.md) §3이다.
- stable CSS/recipe에는 공개 버전 및 사용 계약을 표시한다.
- Stable 자산만 정식 Package 배포 대상으로 허용한다. Stable 승격과 실제 Package 편입은 독립적으로 판단한다. Experimental 및 Candidate는 정식 Package 배포에서 제외한다. 정본은 [Asset Governance](./2026-11-30-asset-governance-design.md) §5이다.
- Workbench는 public import 경로를 사용하여 배포 계약을 검증하고, 개발 중 draft를 쓰는 경우 명시적으로 구분한다.
- 모든 Headless UI를 지원한다고 선언하지 않는다. 검증한 버전/대상/상태/한계를 기록한다.

## 9. Architecture 연계 및 후속 결정

### Independent Review 후속 검증 (F-02 / F-03, 2026-11-30)

Target 정책을 유지한다. 다음은 기존 구현의 정적 조사에서 발견된 재사용 위험이며 Vertical Slice의 필수 검증 항목이다.

- F-02 — Preview viewport (§4.19, §4.24): 기존 ResponsiveLab의 내부 요소 width/maxWidth 조절은 viewport 기반 Media Query의 조건을 재현하지 못한다. 표시 폭과 논리적 viewport를 구분하고 독립 viewport 및 A/B Split/Switch 전환 시 실제 반응형 조건과 설정값이 일치하는지 검증한다. 구체적인 browsing context 또는 렌더링 방식은 미확정이다.
- F-03 — Inspector Scope (§4.5, §4.14): 기존 useCssVar는 document.documentElement 기준으로 값을 조회한다. 검사 대상 요소 및 해당 Theme Scope의 실제 적용값을 기준으로 조회하며 Resolver 해석값을 함께 표시할 경우 실제 적용값과 구분한다. 중첩 Theme, 국소 Override, A/B 독립 Scope에서 검증한다. 범용 DOM Inspector로 확장하지 않는다.

기존 ResponsiveLab 및 Inspector를 그대로 재사용 가능한 것으로 판단하지 않는다. 실제 실행 검증은 미수행이며 구현 방식은 Vertical Slice에서 결정한다.


Workbench의 자체 theme/state/storage, routing, inspector와 library의 definition/resolver/exporter/presentation을 분리한다. URL deep link 및 GitHub Pages 호환 전략, 버전별 문서, manifest 생성, integration 로딩/번들 비용, 접근성 검증 방법은 후속 설계한다. Storybook은 중복 역할과 실익을 검토한 뒤 결정한다.

진행 순서: Intent/ownership → asset taxonomy 및 IA 합의 → 핵심 flow → surface/UI 설계 → 실제 기존 페이지 inventory 및 migration plan → implementation approval. Library 계약의 세부 설계와 IA는 상호 검증하되 구현을 앞당기지 않는다.

검증 후보: 소비자는 실험 자산과 stable 자산을 구분; 동일 recipe가 서로 다른 mechanism에서 실제로 동작; 변경된 preview theme이 다른 preview와 chrome에 누출되지 않음; 기존 연구 콘텐츠 보존; library 배포 의존성에 Headless UI 미포함.

Lv0/Lv1 IA, Home 및 영역별 Root Page, 주요 콘텐츠 Surface 원칙, Theme Scope, 기존 Shell 계승, 정적 배포, HashRouter 및 브라우저 로컬 저장/Export 원칙을 합의했다. §4.3–4.25의 후속 합의가 앞선 가안과 충돌할 경우 후속 합의를 우선한다. 세부 IA, 작업 상태 보존 및 전달, 상세 Flow/Surface, Governance 및 Migration은 아직 검토 대상이며 구현 완료 상태가 아니다.
