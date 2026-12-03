# YamangDesign — Workbench Surface Contract

- Status: 확정 — 2026-12-02 사용자 승인. §12 권장안을 채택했고 Contexts route는 PM 수정안(#/workbench/contexts)을 채택했다. 변경은 PM 경유 계약 변경으로만 한다.
- Date: 2026-12-02.
- 적용 Phase: E33 P17. P18–P22 병렬 작업의 공통 기준이다.
- 정본: Workbench IA & UI Direction §4.1–§4.25, §7, F-02/F-03; Vertical Slice Contract §4; Library Distribution Architecture §5; Asset Governance §5.
- 기존 코드 근거: E33 P01 baseline 및 Workbench App.tsx, Shell, ThemeProvider, P08 Preview/Inspector fixture, P10 specimen fixture. P12 inventory는 별도 worktree에서 작성 중이며 이 checkout에는 분류 결과가 아직 없다.
- 파일 소유권: 이 문서와 apps/workbench/src/app/workbench-contract/**의 타입/mock/fixture/type-test는 P17 산출물이며 변경은 PM 경유 계약 변경으로만 한다.

## 1. 목적과 합의 경계

P18–P21이 병렬로 구현될 때 같은 route, panel, scope, 저장, 이력, 편집 모델을 사용하도록 인터페이스와 fixture를 제공한다. P19 Theme Studio와 P20 Playground는 P21 공통 Surface 구현을 기다리지 않고 이 계약의 mock을 import해 화면 작업을 시작한다. React 컴포넌트, 실제 Router, 브라우저 저장 adapter 및 화면 구현은 이 계약 skeleton에 포함하지 않는다.

| IA에서 합의된 정책 — 이 초안이 유지 | 후속 설계 미확정 — 권장안으로 제시 |
| --- | --- |
| Lv0 Home / Library / Workbench / Research, 정적 배포의 HashRouter, 고정 Light Shell | route slug, legacy URL 별칭, 404/redirect 세부 |
| Library Lv1 UI Patterns / Design Foundations / Themes & Presets / Getting Started; 상세 Interactive / Description Area 구분 | 최소 너비·기본 dock·panel 너비·focus 전환 |
| Workbench Lv1 Theme Studio / Playground / Contexts; Playground 블록은 Container / UI Pattern / Content | 상세 route, 블록 유효성의 세부, 공통 Control 명세 |
| Research Lv1 Craft / Art, 기존 콘텐츠 보존 방향 | route slug와 Research gallery 물리 구성 |
| 브라우저 로컬 저장과 별도 Export, Theme과 Composition 독립 | IndexedDB/localStorage, schema version, import 충돌 처리 |
| Undo/Redo는 편집 변경, Version History는 초기 범위 제외 | transaction/coalescing, 보존 수, keyboard shortcut |
| P08 iframe viewport 방식, 독립 A/B 조건, 좁은 화면 Switch 기본, F-03 실제 scope 값 확인 | iframe sandbox 옵션과 비교 세부 상태 복원 |

P01은 라우터가 없고 PageName state switch가 화면을 바꾸며 새로고침 시 Home으로 돌아간다고 기록한다. 따라서 여기서 제안하는 legacy path는 기존 deep link의 호환이 아니라, 기존 화면의 접근 지점을 Hash route로 옮기는 **접근 보존 별칭**이다. P12는 Preserve/Refactor/Extract/Retire 분류의 정본이므로, 이 초안의 매핑은 P01에서 확인한 화면 사실에 기반한 제안이며 P12 결과와 대조 전에는 해당 화면의 이관 판정을 확정하지 않는다.

## 2. Shell 및 고정 Light Theme

### 2.1 Shell 계승 범위

| 기존 구조 | 처리 초안 | 근거 / 경계 |
| --- | --- | --- |
| Header 브랜딩·상단 프레임 | 재사용 후 최소 개편 | 기존 높이와 시각 문법을 계승한다. 기존 menu item 구성은 합의 Lv0/Lv1에 맞게 대체한다. |
| HeaderNav 및 nav-categories | 재사용 가능한 표현 일부, IA/route 연결 개편 | 기존 category 목록과 PageName state callback은 Target IA와 URL navigation에 맞게 바뀐다. P18 route registry가 링크 정본이다. |
| Footer | 재사용 | GitHub 링크·사업자 정보 등 기존 footer 내용을 유지한다. |
| App 공통 Header / main / Footer 골격 | 공통 Shell로 추출 또는 정리 | P01에서 확인된 구조를 계승한다. 구체 파일 이동은 P18 소유이며 P17은 App.tsx를 수정하지 않는다. |
| LabLayout, TOC·Tab·섹션 패턴 | 패턴 일부 재사용, 고정 Lab layout은 대체 | 공통 Panel Layout과 Library Interactive/Description Area에 맞춰 필요한 구성만 옮긴다. |
| ComponentInspectorPanel | 범용 전역 Inspector로 재사용하지 않음 | 기존은 전체 앱 전역 overlay이고 root 기준 값을 읽는다. 자산별 읽기 전용 Inspector 및 F-03 대상 scope 검사로 책임을 축소·재설계한다. |
| Shell 고정 Light surface | 기존 shell-variables.css 기반 계승 | Workbench의 Theme draft, preview, A/B 설정이 Header/Footer와 Shell에 전파되지 않는다. |

### 2.2 Theme 경계

- Shell과 콘텐츠는 형제 scope다. Header, Shell navigation, Footer는 고정 Light다. Shell 스타일은 Shell 전용 --ui-* 또는 기존 --shell-* 변수를 사용하며 사용자가 편집하는 Theme 값을 읽지 않는다.
- 현재 ThemeProvider는 token을 document.documentElement에 주입한다. Target에서는 이 root 주입을 Shell 전용 호환 영역으로 축소한다. 사용자 Theme을 document root나 공통 body에 쓰지 않는다. Shell이 요구하는 값을 사용자 Theme 변수와 분리하고, 기존 --ds-* 의존은 P18/P22 migration 중 명시된 Shell mapping으로 걷어낸다.
- 콘텐츠 Theme은 scope wrapper에 명시적으로 적용한다. Package scope 계약인 [data-ds-theme="{theme-id}"][data-ds-mode="{mode-id}"]를 사용하며 자동 root 적용은 하지 않는다. Resolver가 산출한 완전한 변수 집합을 scope에 선언해 이전 theme의 잔존 변수를 막는다.
- 중첩된 [data-ds-theme][data-ds-mode]와 element-local override는 cascade상 가장 가까운 실제 값을 따른다. Scope Inspector는 Resolver의 기대값과 브라우저가 대상 요소에 적용한 computed value를 별도 열로 보여준다. 두 값을 동일시하지 않는다.
- Theme Studio의 Apply는 선택한 Preview Scope에만 적용한다. Library 상세는 각 자산의 독립 예시 scope를 소유한다. Research/Contexts는 목적에 따라 선택적으로 Scope를 갖고 Shell에는 전파하지 않는다.

## 3. Route 계약과 등록 요청

### 3.1 경로 규칙 권장안

P18이 HashRouter와 route registry를 단독 소유한다. 이 계약은 React Router package나 Router API를 import하지 않고, P18이 선언을 해석할 수 있는 경로/요청 데이터만 제공한다.

| 규칙 | 권장안 |
| --- | --- |
| Home | #/를 canonical root로 두고 #/home은 사용하지 않는다. |
| 영역 root | #/library, #/workbench, #/research |
| Library 상세 | #/library/ui-patterns/{assetId}, #/library/design-foundations/{assetId}, #/library/themes-presets/{assetId}. 자산 ID는 소문자 kebab-case. |
| Library 정적 entry | #/library/getting-started; #/library는 UI Patterns Catalog와 동일한 root surface다. |
| Workbench | #/workbench/theme-studio, #/workbench/playground; #/workbench/contexts, #/workbench/contexts/{contextId} |
| Research | #/research는 Craft/Art 통합 Gallery, 하위는 #/research/craft/{entryId}, #/research/art/{entryId} |
| Query | 일시적인 탭/선택은 query에 두지 않는다. 공유할 비교 상태가 필요하면 문서 ID만 ?composition={id} 등으로 전달하며 민감 정보는 넣지 않는다. |
| 경로 표기 | # 뒤 첫 문자는 /; route segment는 lower kebab-case. 가변 ID segment만 허용하고 중간 segment를 임의 문자열로 받지 않는다. |

Contexts는 Workbench Lv1로 합의되어 있으므로 canonical route는 #/workbench/contexts/{contextId}다(2026-12-02 사용자 승인). URL 계층을 IA 계층과 일치시키고, Header의 최상위 네 항목에는 추가하지 않으며 Workbench의 Lv1 진입과 관련 맥락 링크로 제공한다.

### 3.2 등록 요청 타입 형태

feature는 다음 요청을 P18에 전달한다. 각 요청은 route registry를 직접 수정하지 않는다. P18은 routeId 중복, path 충돌, 영역/소유자 값, legacy alias의 canonical target을 검증하고 한 곳에서 실제 registry에 반영한다.

~~~ts
interface RouteRegistrationRequest {
  readonly routeId: string;
  readonly owner: 'p14' | 'p15' | 'p18' | 'p19' | 'p20' | 'p21' | 'p23' | 'p24';
  readonly path: string;
  readonly area: 'home' | 'library' | 'workbench' | 'research';
  readonly title: string;
  readonly navigation?: {
    readonly level: 0 | 1 | 2;
    readonly parentRouteId?: string;
    readonly showInNavigation: boolean;
  };
  readonly aliases?: readonly string[];
  readonly legacyPageNames?: readonly LegacyPageName[];
  readonly target: 'page' | 'redirect' | 'not-found';
}
~~~

P18은 요청을 route element로 해석할 때 screen renderer 연결을 자체 registry에서 소유한다. P19/P20/P21은 React component 또는 ReactNode를 계약 타입에 넣지 않는다. 요청의 routeId 및 path는 stable string이며 화면 이름과 표시 제목을 혼동하지 않는다.

### 3.3 기존 PageName 대응표 초안

P01의 baseline은 기존 화면에 URL deep link가 없다고 확인한다. Target은 별도 canonical route와 기존 이름을 이용한 /legacy/{pageName} 접근 별칭을 둔다. 별칭은 기존 메뉴/CTA 진입을 보존하는 임시 redirect로, 같은 기능의 화면이 Target에서 준비되면 해당 canonical route로 보낸다. landing은 switch default fallback이며 route로 노출하지 않는다. dashboard, card-grid는 placeholder이며 P12 판정 전 제거하지 않는다.

| 기존 PageName | P01에서 확인된 역할 | Target route 권장안 | P12 연결 / 보존 처리 |
| --- | --- | --- | --- |
| main | Home | #/ | Home hero로 유지 |
| landing | 메뉴 없는 fallback | #/legacy/landing → #/ | fallback 접근을 보존하고 별도 화면 생성 없음 |
| dashboard | 비노출 placeholder | #/legacy/dashboard | P12 판정 전 placeholder route 유지 |
| card-grid | 비노출 placeholder | #/legacy/card-grid | P12 판정 전 placeholder route 유지 |
| design-settings | Header 진입 전역 설정 | #/workbench/theme-studio | Theme Studio로 Refactor 제안, 기존 설정 데이터는 migration |
| palette | Palette Lab | #/library/themes-presets/palettes 또는 Theme Studio Color | P12에서 콘텐츠/기능 소유를 구분. redirect 대상은 P12 판정 후 고정 |
| style | Style Lab | #/library/themes-presets/styles 또는 Theme Studio Preset | P12에서 Reference/실험 기능을 구분 |
| font | Font Lab | #/library/design-foundations/typography | Library 명세와 Workbench 실험으로 분리 제안 |
| tokens | Token Lab | #/library/design-foundations/tokens | P12 inventory의 token 자산 매핑 사용 |
| spacing | Spacing Lab | #/library/design-foundations/space-and-size | P12 inventory 매핑 사용 |
| grid | Grid Lab | #/library/design-foundations/grid | P12에서 Foundation/Research 분류 확인 |
| motion | Motion Lab | #/library/design-foundations/motion | P12에서 Foundation/Research 분류 확인 |
| responsive | Responsive Lab | #/library/design-foundations/responsive | P08 F-02 검증 surface와 제품 문서의 역할을 분리 |
| playground | 기존 조합/Preview | #/workbench/playground | 블록 기반 편집으로 Refactor 제안 |
| atoms | Component showcase | #/library/ui-patterns | P12 자산 분류에 따라 상세 assetId로 redirect |
| molecules | Component showcase | #/library/ui-patterns | P12 자산 분류에 따라 상세 assetId로 redirect |
| organisms | Component showcase | #/library/ui-patterns | P12 자산 분류에 따라 상세 assetId로 redirect |
| specimens | P10 specimen integration | #/workbench/specimens (내부/검증 경로 후보) | UI Patterns public catalog와 P10 검증 fixture를 구분 |
| verification | P08 preview/scope verification | #/workbench/verification (내부/검증 경로 후보) | P08 F-02/F-03 재현 화면의 접근 보존 |
| layout-landing | Context/Layout 사례 | #/workbench/contexts/landing | P12 Preserve/Refactor 판정으로 이관 위치 확정 |
| layout-dashboard | Context/Layout 사례 | #/workbench/contexts/dashboard | P12 판정 전 route 접근 유지 |
| layout-article | Context/Layout 사례 | #/workbench/contexts/article | P12 판정 전 route 접근 유지 |
| service | Service Context | #/workbench/contexts/service | Contexts Example로 이관 제안 |
| shell | Shell Context | #/workbench/contexts/shell | Contexts Example로 이관 제안 |
| admin-shell | Admin Shell Context | #/workbench/contexts/admin-shell | 공개 여부/예시 범위는 P12 확인 |
| craft | CraftLab | #/research/craft | Craft 연구 진입 유지 |
| monet-water-lilies | Art page | #/research/art/monet-water-lilies | P12/P24의 Art asset mapping 연결 |
| matisse-dance-ii | Art page | #/research/art/matisse-dance-ii | 기존 Art 접근 유지 |
| mondri-composition | Art page | #/research/art/mondri-composition | 기존 Art 접근 유지 |
| golconda | Art page | #/research/art/golconda | 기존 Art 접근 유지 |
| starry-night | Art page | #/research/art/starry-night | 기존 Art 접근 유지 |

표는 P01의 화면/fallback 식별자 27개와 placeholder 2개에 P08/P10 verification·specimens 식별자 2개를 더해 현재 App.tsx PageName union의 31개 값을 모두 대응한다. 화면 구현과 분류가 확인되지 않은 항목은 권장 path를 먼저 예약하되 P12 inventory 결과와 충돌하면 P12의 실제 분류를 route target 표에 반영한다. P18은 사용자 승인을 받은 canonical path와 legacy alias만 registry에 등록한다.

### 3.4 Not Found 및 redirect 정책

- 빈 hash와 #/home은 #/로 replace navigation 한다. 알 수 없는 path는 Home으로 조용히 보내지 않고 Shell 안의 404 화면을 보여주며, Home과 Library로 복귀 link를 제공한다.
- 유효한 route의 alias는 replace redirect로 canonical path에 정규화한다. query/hash fragment는 명시적 allowlist가 있을 때만 보존한다.
- 알려진 retired route는 P12 판정과 PM 확인 후 nearest canonical destination으로 redirect한다. 분류 전 placeholder/legacy route는 접근 가능한 notice surface를 보여준다.
- 직접 상세 접근에서 asset ID를 찾지 못하면 route-level 404를 낸다. 첫 화면 새로고침/뒤로/앞으로는 HashRouter가 유지하며 route 전환이 편집 중 Draft를 지우지 않는다.

## 4. 공통 Panel Layout

### 4.1 역할과 최소 폭

너비는 브라우저 전체가 아니라 Header/Footer 안쪽의 workspaceAvailableWidth로 계산한다. 각 화면은 실제로 필요한 Panel만 사용한다. Main Surface는 남은 가용 공간을 사용하며 최소 Main 가용 폭을 만족하지 못하는 보조 Panel은 Dock 상태를 풀고 Drawer/Sheet로 이동한다.

| Surface | 책임 | 권장 기본 폭 | 최소 폭 |
| --- | --- | ---: | ---: |
| Explorer | route/자산/블록 구조를 탐색하고 선택 | 240px | 208px |
| Main Surface | Library interactive preview, Theme preview, Playground canvas | flexible | 640px editor viewport; narrow viewport에서는 320px |
| Controls | 편집 가능한 값과 입력 Control | 320px | 288px |
| Inspector | 적용값, scope chain, metadata를 읽기 전용 확인 | 304px | 272px |
| Preview iframe 논리 viewport | F-02 반응형 조건을 실제 viewport로 평가 | 사용자 지정 | 320px |

권장 tier는 breakpoint 고정 숫자만으로 결정하지 않고 Panel을 열었을 때 Main Surface가 해당 최소 너비를 유지할 수 있는지로 판단한다.

| Tier | 가용 폭 기준 권장안 | Panel 동작 |
| --- | --- | --- |
| Wide | workspaceAvailableWidth >= 1280px | Explorer + Main + 활성 Right Panel을 dock하고 Resize 허용. Controls와 Inspector를 동시에 둘 때 Main이 640px 미만이면 비활성 Right Panel은 overlay 또는 비표시로 바꾼다. |
| Medium | 900–1279px (대표 wireframe 약 1024px) | Main 최소 640px 확보. Explorer는 접힘/Drawer 기본; Controls 또는 Inspector 중 하나만 dock한다. Main이 최소 폭을 못 지키면 right panel도 Sheet로 바꾼다. |
| Narrow | <900px (대표 wireframe 768px 이하) | Main 우선, 보조 Panel 모두 Drawer/Sheet. 세로로 Preview를 줄이지 않고 가용 너비를 우선한다. 비교는 Switch 기본. |

### 4.2 Dock, Collapse, Resize, Focus, 상태

- 기본 좌→우 순서는 Explorer / Main / 활성 Controls 또는 Inspector다. Inspector와 Controls는 책임상 분리하되 초기에는 같은 우측 panel slot의 탭/전환 대상으로 둔다. 한 화면에서 동시에 필요한 경우에만 너비 조건을 통과한 별도 dock을 허용한다.
- 좌우 보조 Panel은 독립적으로 접고 펼친다. Focus mode는 모든 보조 Panel을 시각적으로 숨기되 사용자가 저장한 dock 폭/접힘 기본값은 바꾸지 않는다. Escape 또는 Focus toggle로 돌아온다.
- Resize handle은 키보드 접근이 가능한 separator다. 좌/우 화살표는 16px 단위로 조절하고 Home/End는 허용 min/max로 이동한다. 각 handle은 aria-valuenow/min/max와 인접 Panel label을 제공한다.
- Tab은 현재 화면의 논리 순서(상단 도구 → Explorer → Main → 활성 보조 Panel → 다음 Shell 영역)를 따른다. Docked Panel 전환은 F6 또는 명시적인 Panel button으로 이동한다. Drawer/Sheet가 모달로 열리면 내부 focus trap, Escape 닫기, 닫힌 후 opener 복귀를 제공한다.
- focus mode 단축키와 editor 단축키가 충돌하지 않도록 단축키 전체 맵을 P19/P20 통합 때 검토한다. 문서 권장안은 Ctrl/Cmd+Shift+F Focus, Escape overlay dismiss다.
- panel open/collapsed 및 user-resized width는 surface·tier별 preference로 저장하는 권장안이다. 일시적 Drawer 열림, 현재 Focus 상태, 선택 상태는 저장하지 않는다. width restore 시 현재 viewport와 min/max에 맞게 clamp한다.

## 5. Controls 공통 편집 UI

### 5.1 Control 정의

Control은 label, 현재값, 입력 표시, 입력 수준 검증과 값 변경 전달을 공통 제공한다. control type은 도메인 의미/정책을 소유하지 않는다. Theme 규칙, 블록 제약, token reference 허용 여부와 실제 값의 업무 검증은 해당 feature/domain이 소유한다.

| 값 유형 | 입력 UI 계약 | 값 표시 / 검증 책임 |
| --- | --- | --- |
| Text | single/multiline field, 길이 제한이 필요할 때만 도메인 제공 | trimmed 결과는 domain이 정함. 입력 수준에서는 type/길이/필수 여부만 표시 |
| Number | 직접 입력 field; 연속 조절이 유용하면 slider와 같은 값 양방향 동기화 | 단위, min/max/step, precision을 정의에서 읽음. slider 끝값과 field 입력을 동일하게 clamp/parse |
| Color | color picker와 텍스트 field를 함께 둠 | 두 입력은 같은 draft 값을 양방향 동기화. hex/rgb/hsl format 허용은 해당 설정 정의에 따름 |
| Select | 단일 선택; 옵션마다 stable value와 label | 허용 option 검증 |
| Toggle | boolean on/off | 상태 label을 노출하고 값 변경 시 commit |
| Token reference | 검색 가능한 semantic token 선택과 현재 token name/value 표시 | reference 존재 여부는 domain validator가 검사; 화면에서 임의 색상으로 치환하지 않음 |

공통 Control 정의의 필드 초안은 ControlDefinition이며 feature는 kind, label, value, unit, range, options, validation을 필요한 값 유형에 맞춰 제공한다. 입력 에러는 label/field와 연결하고 텍스트 안내 + aria-invalid를 표시한다. Range는 정의에 min/max가 있을 때만 강제하고 값 타입과 입력 가능한 형식은 공통층이 검증한다. 도메인에 맞는 유효성, accessible contrast 등 Resolver 진단은 해당 feature가 소유한다.

### 5.2 Preview와 commit 시점 권장안

- Number slider drag와 color picker drag는 Preview에 즉시 반영하지만 pointer up/blur 시 하나의 history transaction으로 commit한다. drag 중 slider/field는 같은 draft 값을 보여준다.
- Text/number field 입력은 Preview draft에 즉시 반영한다. Enter 또는 blur 시 commit하며 Escape는 마지막 commit 값으로 복원한다. 500ms 이내 같은 필드의 연속 입력은 같은 transaction으로 합칠 수 있다.
- Select와 Toggle은 선택 즉시 commit한다. Token reference는 유효한 항목 선택 시 commit한다.
- Control은 draft input과 commit을 구분해 전달한다. feature가 도메인 규칙상 즉시 commit해야 하면 해당 정의에서 명시한다. History merge key는 같은 document/path에서만 유효하다.

## 6. Theme Scope, Preview 및 Inspector

### 6.1 Scope target

Scope target은 document root가 아닌 대상 preview와 scope node를 가리키는 안정 ID다. Browser element/React ref는 공통 계약 밖이다. P21은 stable targetId, scopeId, scope chain, token name을 통해 실제 element의 computed value와 provenance를 수집한다.

- Scope Inspector 기본 열은 Token, Resolver expected, Computed actual, Nearest declaration, Match다. resolver error/warning과 브라우저 값 확인 실패도 별도 표시한다.
- Inspector는 지정된 specimen/block target만 검사한다. 전체 DOM을 고르는 개발자도구는 제공하지 않는다.
- 중첩 Theme, element-local override, 각 A/B pane은 각자 scope chain과 실제값을 갖는다.

### 6.2 Preview viewport / comparison

- Preview viewport는 P08의 iframe srcDoc 방식으로 독립 browsing context를 유지한다. iframe의 innerWidth가 logical viewport이며 화면에 맞춰 CSS scale을 적용해도 iframe innerWidth/matchMedia는 바꾸지 않는다.
- logical viewport는 frame A/B마다 독립 보존한다. 비교 pane을 나누거나 Switch하면 표시 크기만 바뀌고 Theme, Mode, Density, viewport, local override 조건은 변하지 않는다.
- A/B는 동일 Composition/document를 참조하되 ComparisonCondition은 side별로 별도 보유한다. 초기 대상은 A와 B. Split은 넓은 화면 기본, Switch는 workspaceAvailableWidth < 900px에서 기본 권장이다. 사용자가 mode를 수동 변경하면 화면 resize만으로 바꾸지 않는다.
- Preview/Edit 전환에서 Composition과 비교조건을 유지한다. Preview mode는 selection outline/insert affordance/editor controls를 숨기고 실제 UI event를 통과시킨다. UI의 일시적 pressed/open 상태는 mode 전환 시 초기화한다는 권장안을 둔다.
- P08의 LOGICAL_VIEWPORT_WIDTHS 및 F-02 fixture는 계약 fixture의 responsive example이다. 이것은 최종 제품이 네 개 width만 허용한다는 뜻이 아니다.

## 7. 저장, Import/Export, Undo/Redo

### 7.1 저장 정책과 schema

IA 정책대로 Theme 문서와 Composition 문서는 독립 저장 단위다. 동일 Composition에 여러 Theme을 적용할 수 있어야 한다. 사이트 Shell, Panel preferences, preview conditions는 Theme/Composition 문서와 분리한다.

| 선택 | 권장안 | 대안 |
| --- | --- | --- |
| 로컬 backend | IndexedDB를 async StorageAdapter 뒤에 둔다 | localStorage JSON documents |
| Theme/Composition | 각각 kind=theme / kind=composition인 versioned JSON document | 하나의 Workspace document 안에 embedded theme |
| autosave (후속 합의) | document 변경을 500ms debounce 후 로컬 저장, dirty/saved/error 상태 노출. 명시적 Save는 즉시 저장 실행 | 명시적 Save만 제공 (미채택) |
| Export/Import | UTF-8 JSON .yamang-theme.json / .yamang-composition.json snapshot; validate 후 import | JSON을 ZIP으로 묶어 여러 참조/asset을 포함 |
| local 저장과 Export | 독립 기능; Save가 Export file을 만들지 않고 Export가 local save를 대신하지 않음 | 한 동작으로 local과 download를 함께 수행 |

문서 common header는 id, kind, schemaVersion, createdAt, updatedAt, title을 갖는다. ThemeDocument는 P05 Theme Definition과 Theme Studio draft만 저장한다. CompositionDocument는 root Container와 child blocks, A/B comparison settings를 Composition에 귀속되는 평가 설정으로 저장하되 (후속 합의: [Product Behavior §6.2](../product/behavior.md)), Theme Definition을 embed하지 않고 themeDocumentId reference만 갖는다. Document Export는 현재 선택한 document 하나의 JSON을 내려받는다. 로컬 저장과 독립적으로 실행하며 저장을 선행 조건으로 요구하지 않는다. 후속 합의는 [Product Behavior §5.1](../product/behavior.md)을 따른다.

schemaVersion은 파일/브라우저 저장 구조의 정수 version이다. contractVersion은 계약 의미 변경이 생길 때 optional string으로 추가하는 권장안이다. 구형 문서는 read 전에 순차 DocumentMigration을 실행해 현재 version으로 normalize한다. 지원하지 않는 미래 schema는 Import를 거부하고 오류를 알린다. Import는 parse → version 확인 및 필요한 Migration → 현재 schema/구조 검증 → 표현 참조 진단 → ID conflict 선택(copy as new / replace) → explicit write 순으로 처리한다. 표현 참조 오류만으로 Import를 거부하지 않는다. 별도의 손상 문서 복구 기능은 초기 범위에서 제외한다. Import 직후 Shell/Preview Scope에 자동 적용하지 않는다. 후속 합의 정본은 [Product Behavior §5.3](../product/behavior.md) 및 [Product Constraints §5.3](../product/constraints.md)를 따른다.

IndexedDB 권장 근거는 Composition graph, 여러 문서, 브라우저 quota 및 asynchronous adapter 확장이다. 문서 크기와 오프라인 요구가 작으면 localStorage가 운영 단순성이 높다. 저장이 불가능할 때 memory-only 동작으로 조용히 떨어지지 말고 dirty state와 save error를 노출한다. 서버 저장/계정 동기화는 없다.

### 7.2 History transaction boundary

- History는 열려 있는 Theme 또는 Composition document의 편집 변경만 다룬다. Theme token change, block property change, insert/delete/move/group/ungroup는 각각 의미 있는 한 transaction이다. 다중 block group/move는 단일 atomic transaction으로 undo한다.
- slider/color drag는 pointer-up 1회, text 입력은 동일 path와 merge key의 짧은 연속 입력 1회로 기록한다. undo/redo에서 전체 document snapshot 대신 변경 전/후 값을 가진 typed operation을 권장한다.
- Selection, panel layout, focus mode, overlay, canvas viewport, preview tab과 transient UI state는 undo 대상에서 제외한다. Version History와 multi-document undo는 제외한다.
- 후속 합의: 현재 열린 document 단위 in-memory History, 최대 100 transaction, document switch/close/reload 시 clear. 영속 Undo log 및 multi-document Undo는 제외한다. 정본은 [Product Behavior §5.2](../product/behavior.md) 및 [Product Constraints §5.2](../product/constraints.md)를 따른다.
- 키보드 권장안: Ctrl/Cmd+Z Undo, Ctrl/Cmd+Shift+Z Redo; Ctrl/Cmd+Y는 platform/브라우저 충돌 확인 후 alias 후보로 둔다. Delete/Backspace는 편집 가능 field focus 중에는 Block 삭제를 실행하지 않는다. Block 선택이 유효할 때 삭제를 제공하며 Undo를 지원한다. 일반 삭제에 확인을 강제하지 않는다. 후속 합의는 [Product Behavior §4.1](../product/behavior.md)을 따른다. History 불가 action은 disabled 상태를 명시한다.

## 8. Playground 편집 계약

### 8.1 Block graph

Canvas root는 항상 ContainerBlock이다. Container는 중첩 가능하고 layout 속성으로 stack, row, grid를 바꾼다. Layout 변경은 block 교체가 아니며 Gap, Padding, Alignment, Justification, Wrap, Size 등은 선택 layout에 적용 가능한 property만 보여준다.

UiPatternBlock은 public/approved asset reference와 variant values를 가지며 정의된 child slot만 children을 허용한다. ContentBlock은 문구·heading·paragraph·image 등 실제 표현 검증에 필요한 콘텐츠다. Root Container 삭제는 금지한다. Pattern slot은 asset이 정의한 허용 관계를 지키고, 이동 시 자신을 descendant 안으로 넣거나 허용되지 않은 slot으로 넣을 수 없다.

### 8.2 Selection, actions, DnD, keyboard/touch

편집 명령의 후속 확정 동작은 [Product Behavior §4.1](../product/behavior.md)을 따른다.

- Canvas와 Structure Tree는 동일 SelectionState를 공유한다. Click/Tree selection은 단일 선택, Shift+Click/Shift+Enter는 복수 선택이다. 빈 Canvas click은 selection을 비운다. 하나의 anchorId로 shift 범위를 계산한다.
- Context Menu는 선택 대상과 block/slot 제약을 입력으로 받아 유효 Action만 노출한다. 기본 Action은 Add Container/UI Pattern/Content, Duplicate, Wrap, Unwrap, Delete, Move Before/After/Into다. Cut/Copy/Paste 및 문서 간 Block 복사는 초기 범위에서 보류한다. 후속 합의는 [Product Behavior §4.1](../product/behavior.md)을 따른다. 조건에 맞지 않는 action은 숨기거나 이유가 있는 disabled item으로 표시한다.
- DnD는 sourceBlockIds, targetBlockId, placement, optional slotId를 전달한다. 실제 reducer는 cycle, root, slot compatibility를 검사한다. drop indicator는 before/after/inside를 분명히 표시한다. History에는 drop 한 번을 transaction 하나로 보낸다.
- 키보드 대안: Tree에서 방향키로 탐색, Shift+Space로 selection 추가, Shift+F10 또는 Menu key로 같은 Context Menu 열기. Move Before/After/Into는 메뉴 명령으로 제공해 pointer drag를 요구하지 않는다.
- 터치 대안: 선택한 block의 More button에서 동일 action menu를 제공하고 Move up/down/Into Container 명령으로 순서/소속을 조정한다. 작은 drag handle을 유일한 이동 방법으로 삼지 않는다.
- Edit mode에서 Tab은 interactive controls를 순회하며 Tree의 roving focus는 Arrow keys로 이동한다. Delete는 selection이 있을 때 확인 가능한 undoable command로 동작한다. 메뉴/Sheet의 Escape와 opener focus 복귀는 Panel 계약을 따른다.

### 8.3 Edit / Preview와 A/B

Edit에는 Canvas 선택 outline, insertion affordance, Explorer Tree와 Controls가 있다. Preview에는 콘텐츠의 실제 UI interaction만 보이고 editor overlay/controls/편집 이벤트 가로채기는 없다. mode 전환 후 Edit selection을 복구하며 Composition graph를 유지한다. A/B Split/Switch 모두 동일 Composition root를 렌더하고 side별 Theme/mode/density/logical viewport/override를 독립 관리한다. Narrow에서는 Switch가 기본이고 전환해도 조건을 공유·복사하지 않는다.

## 9. Theme Studio 편집 계약

### 9.1 영역과 기존 Design Settings 이관

| Theme Studio 영역 | 기능 | 기존 Design Settings 대응 |
| --- | --- | --- |
| Preset | Theme preset 선택·저장, base Theme 확인 | PresetTab, systemPreset |
| Color | Palette와 semantic color 구성, contrast 진단 | palette, SemanticTab |
| Typography | font family와 type scale | font 설정 및 Font Lab 참조 |
| Space & Size | spacing, density, control size | Spacing Lab·component size 설정 |
| Shape | radius, border width/style | 기존 token/foundation 값 |
| Surface | elevation, shadow, surface mode | Style Lab의 surface 성격 |
| Motion | duration/easing token | Motion Lab |
| Overrides | 최종 token override, 참조 누락/충돌 확인 | componentMapping 및 semantic override 중 실제 P12/P05 migration 대상만 |

기존 StoredSettings 버전 2.0 및 GLOBAL_SETTINGS_STORAGE_KEY는 현재 구현 사실이다. migration은 old key를 읽기만 하고 versioned ThemeDocument를 만든 뒤 성공적으로 저장한 경우에만 legacy data를 정리한다. 알 수 없는 field/사용자 값은 조용히 버리지 않는다. 컴포넌트 구현체 mapping처럼 Public Theme Definition이 소유하지 않는 값은 Overrides에 섞지 않고 별도 migration disposition을 PM/P12가 결정한다.

### 9.2 Draft, 적용 범위, Reset, Export

- Editor draft는 현재 Theme 문서의 편집 상태다. Preview Apply는 선택한 Scope(현재 preview / A 또는 B / 둘 다)에만 적용하고 Shell·Library의 다른 scope에는 전파하지 않는다.
- 저장은 현재 Theme 문서만 쓴다. Apply는 저장과 다르고 Export는 파일 다운로드다. 각각 dirty/save status를 구분한다.
- Reset Value/Section/Theme의 범위 및 현재 Base Preset 기준은 [Product Behavior §5.1](../product/behavior.md)을 따른다. Reset Theme에만 확인 절차를 제공한다. 마지막 저장 snapshot 복구 정책은 [Product Behavior §5.1](../product/behavior.md)의 후속 합의로 대체되었다. 변경 취소 및 복원은 Undo/Redo 정책을 따른다.
- Theme Studio Preview는 actual page-like surface를 고정 중심 영역에 보여준다. specimen cards를 기본 전체 화면으로 대신하지 않는다. Preview viewport width는 Shell과 독립으로 조절한다.
- Theme definition은 Composition document와 별도다. Playground에서 Theme을 고를 때 ID를 참조한다. 존재하지 않는 Theme ID는 fallback theme으로 조용히 치환하지 말고 unresolved reference 상태를 보여준다.

## 10. 실제 UI wireframe 초안

도식 폭은 browser viewport 대표값이며 panel 폭은 CSS 최종값이 아니다. 공통 top bar는 높이 64px, Shell Footer는 페이지 하단에 두고 편집 중에는 정보 밀도를 위해 접을 수 있다. Explorer 240px, Controls 320px, Inspector 304px는 권장 폭이며 Main ≥640px을 지킨다. 1024 wireframe은 medium, 768은 narrow tier로 본다.

### 10.1 Wide — viewport ≥1280px

#### Home

~~~text
┌──────────────────────── Header 64 ───────────────────────────────┐
│ YamangDesign     Home   Library   Workbench   Research     [약식] │
├───────────────────────────────────────────────────────────────────┤
│                     Main ≥640 / single Hero                       │
│           정체성 설명 + Library / Workbench / Research CTA         │
│       [UI Patterns 살펴보기] [Theme Studio 열기] [Research]         │
├──────────────────────── Footer ───────────────────────────────────┤
~~~

#### Library asset detail

~~~text
┌──────────────────────── Header 64 ───────────────────────────────┐
├───────────────┬────────────────────────────┬──────────────────────┤
│ Explorer 240  │ Interactive Area / Main ≥640│ Inspector 304       │
│ Catalog       │ Preview + state controls   │ Scope / token actual │
│ Categories    │ [variant select] [toggle]  │ resolver expected   │
│ asset search  │ asset-specific live demo   │ computed actual      │
│               ├────────────────────────────┤                      │
│               │ Usage (collapsed)          │                      │
├───────────────┴────────────────────────────┴──────────────────────┤
│ Description Area: Purpose / Anatomy / Rationale / Related Articles │
└──────────────────────── Footer ───────────────────────────────────┘
~~~

#### Theme Studio

~~~text
┌──────────────────────── Header 64 ───────────────────────────────┐
├──────────────┬───────────────────────────────┬────────────────────┤
│ Explorer 240 │ Main / actual page Preview    │ Controls 320       │
│ Theme list   │ viewport ≥640, resize handle  │ Preset             │
│ search       │ [A] theme 적용, viewport 1024 │ Color              │
│ saved/draft  │                               │ Typography         │
│ status       │                               │ Space & Size ...   │
├──────────────┴───────────────────────────────┴────────────────────┤
│ toolbar: [Focus] [Reset] [Apply to: Preview ▼] [Export] [Save]     │
└──────────────────────── Footer ───────────────────────────────────┘
~~~

#### Playground — Edit / Preview / A-B Split

~~~text
EDIT
┌──────────────────────── Header 64 ───────────────────────────────┐
├──────────────┬───────────────────────────────┬────────────────────┤
│ Explorer 240 │ Main Canvas ≥640              │ Controls 320       │
│ Structure    │ [Container / UI Pattern /     │ selected block     │
│ Tree + add   │  Content blocks]              │ layout / token     │
│              │ [A/B conditions: independent] │ values             │
├──────────────┴───────────────────────────────┴────────────────────┤
│ [Edit] [Preview] [A/B Split] [Focus] [Undo] [Redo] [⋯ block menu] │
└───────────────────────────────────────────────────────────────────┘

PREVIEW (same route and panels; editor overlays hidden)
┌──────────────────────── Header 64 ───────────────────────────────┐
│ Explorer collapsed │ Main actual UI ≥640; real interactions pass  │
│                     │ Theme [A] Mode [light] Viewport [1024]       │
│                     │ No selection border or editor Controls       │
└─────────────────────┴─────────────────────────────────────────────┘

A/B SPLIT (same Composition; each pane has own logical viewport)
┌──────────────────────── Header 64 ───────────────────────────────┐
│ Main / A preview ≥320 │ divider │ Main / B preview ≥320            │
│ Theme A, mode A       │         │ Theme B, mode B                  │
│ logical viewport 768  │         │ logical viewport 1024            │
│ Controls/Inspector open on selected side only; Split never rescales │
└───────────────────────────────────────────────────────────────────┘
~~~

#### Research entry

~~~text
┌──────────────────────── Header 64 ───────────────────────────────┐
├───────────────────────────────────────────────────────────────────┤
│ Main ≥640 / integrated Craft + Art Gallery                         │
│ [Craft: CSS / Canvas / Type] [Art: Water Lilies / Dance / ...]     │
│ tiles keep existing research surfaces and artwork                  │
│ selected research surface may have its own Controls; no forced     │
│ Library Description/Inspector layout                               │
└──────────────────────── Footer ───────────────────────────────────┘
~~~

### 10.2 Medium — viewport 약 1024px

#### Home

~~~text
┌──────────────────── Header 64 ────────────────────┐
│ YamangDesign     Home  Library  Workbench  Research │
├─────────────────────────────────────────────────────┤
│ Main ≥640 / single Hero                             │
│ 소개 문구                                           │
│ [Library] [Workbench] [Research] CTA                │
├──────────────────── Footer ────────────────────────┤
~~~

#### Library asset detail

~~~text
┌──────────────────── Header 64 ────────────────────┐
├─────────────────────────────────────────────────────┤
│ Explorer [≡] as Drawer   Main Interactive Area ≥640 │
│                          Preview                    │
│                          [select] [toggle]          │
│                          Inspector [Open] → Sheet   │
│                          Usage (collapsed)          │
├─────────────────────────────────────────────────────┤
│ Description Area below Preview                      │
│ Purpose / Anatomy / Rationale / Related Articles     │
└──────────────────── Footer ────────────────────────┘
~~~

#### Theme Studio

~~~text
┌──────────────────── Header 64 ────────────────────┐
├─────────────────────────────────────────────────────┤
│ Explorer [☰] Drawer │ Main Preview ≥640             │
│                     │ viewport [1024] [⋯]          │
│                     │                               │
├─────────────────────┴───────────────┬───────────────┤
│ [Focus] [Reset] [Apply ▼] [Export]  │ Controls 320 │
│ Controls dock only if Main stays 640; otherwise Sheet│
└─────────────────────────────────────┴───────────────┘
~~~

#### Playground — Edit / Preview / A-B Split

~~~text
EDIT
┌──────────────────── Header 64 ────────────────────┐
├─────────────────────────────────────────────────────┤
│ Explorer [Tree Drawer] Main Canvas ≥640             │
│                         selected block outline       │
│                         [⋯] add/move/group/delete    │
├───────────────────────────────────┬─────────────────┤
│ [Edit] [Preview] [A/B] [Undo/Redo]│ Controls 320    │
└───────────────────────────────────┴─────────────────┘

PREVIEW
┌──────────────────── Header 64 ────────────────────┐
│ Main actual UI ≥640; editor tree/outline hidden     │
│ Theme / Mode / logical viewport controls stay       │
│ Explorer [☰], Controls [⋯] open as Sheet            │
└─────────────────────────────────────────────────────┘

A/B SPLIT
┌──────────────────── Header 64 ────────────────────┐
│ Main A ≥320 │ Switch/resize divider │ Main B ≥320  │
│ conditions A│ display scale only    │ conditions B │
│ if combined logical views do not fit, use Switch    │
└─────────────────────────────────────────────────────┘
~~~

#### Research entry

~~~text
┌──────────────────── Header 64 ────────────────────┐
├─────────────────────────────────────────────────────┤
│ Main ≥640 / Craft + Art integrated Gallery          │
│ [Craft] [Art]                                        │
│ 2-column tiles; artwork keeps its own visual surface │
│ selected item may open local Controls                │
└──────────────────── Footer ────────────────────────┘
~~~

### 10.3 Narrow — viewport ≤768px

#### Home

~~~text
┌────────────── Header 64 ──────────────┐
│ YamangDesign                     [☰] │
├───────────────────────────────────────┤
│ Main ≥320 / single Hero               │
│ short identity copy                   │
│ [Library]                             │
│ [Workbench]                           │
│ [Research]                            │
└────────────── Footer ─────────────────┘
~~~

#### Library asset detail

~~~text
┌────────────── Header 64 ──────────────┐
│ [☰ Explorer] Asset title     [Scope] │
├───────────────────────────────────────┤
│ Main Interactive Area ≥320            │
│ asset preview                         │
│ [Controls] opens bottom Sheet         │
│ [Inspector] opens right/bottom Sheet  │
│ [Usage ▸] collapsed                   │
├───────────────────────────────────────┤
│ Description Area below                │
│ Purpose / Anatomy / Rationale          │
│ Related Articles                      │
└────────────── Footer ─────────────────┘
~~~

#### Theme Studio

~~~text
┌────────────── Header 64 ──────────────┐
│ Theme Studio                 [Focus] │
├───────────────────────────────────────┤
│ Main Preview ≥320                     │
│ page-like specimen                    │
│ viewport [375] [⋯]                   │
├───────────────────────────────────────┤
│ [Themes] [Controls] [Apply] [Export] │
│ Controls bottom Sheet: Preset / Color │
│ Typography / Space / Shape / ...      │
└───────────────────────────────────────┘
~~~

#### Playground — Edit / Preview / A-B Switch

~~~text
EDIT
┌────────────── Header 64 ──────────────┐
│ Playground        [Edit ▼] [Undo][⋯] │
├───────────────────────────────────────┤
│ Main Canvas ≥320                      │
│ Root Container                        │
│   UI Pattern                          │
│   Content                             │
│ selected block outline                │
├───────────────────────────────────────┤
│ [Tree] [Controls] [Add] bottom Sheet │
│ block More menu supplies move/group   │
└───────────────────────────────────────┘

PREVIEW
┌────────────── Header 64 ──────────────┐
│ Playground      [Preview ▼] [A/B]    │
├───────────────────────────────────────┤
│ Main actual UI ≥320                  │
│ interactions pass through             │
│ no editor outline/insert handles       │
│ [Theme] [Viewport] open Sheet         │
└───────────────────────────────────────┘

A/B SWITCH (narrow default; never half-size logical viewport)
┌────────────── Header 64 ──────────────┐
│ [A] B             [Switch] [A/B settings]│
├───────────────────────────────────────┤
│ Main active side ≥320                 │
│ A and B each keep own Theme/Mode/size  │
│ switch changes visible side only      │
└───────────────────────────────────────┘
~~~

#### Research entry

~~~text
┌────────────── Header 64 ──────────────┐
│ Research                        [☰] │
├───────────────────────────────────────┤
│ Main ≥320 / integrated Gallery        │
│ [Craft] [Art]                          │
│ one-column artwork/research tiles     │
│ Art surface may scroll independently │
└────────────── Footer ─────────────────┘
~~~

## 11. Phase별 write-set 및 ownership

각 Phase는 P17 승인된 타입을 consumer로 사용하고 계약 변경은 PM을 통해 P17 contract 변경으로 요청한다. 아래 경로는 P18–P22 병렬 작업의 물리 범위다. common files는 시점별 단독 작성자를 유지한다.

| Phase | 허용 write-set 제안 | 금지 / 독점 경계 |
| --- | --- | --- |
| P18 Shell Navigation | apps/workbench/src/app/shell/**, apps/workbench/src/app/routing/**, Shell/navigation 연결, apps/workbench/src/App.tsx route entry (P18 기간 단독) | app/workbench-contract/**, P19/P20 feature, P21 shared surface/infra, package/lock/config. Route registry는 P18 단독 소유 |
| P19 Theme Studio | apps/workbench/src/app/features/theme-studio/** | App.tsx, app/routing/**, app/shared-surface/**, app/infra/workbench-storage/**, app/infra/workbench-history/** |
| P20 Playground | apps/workbench/src/app/features/playground/** | App.tsx, app/routing/**, app/shared-surface/**, app/infra/workbench-storage/**, app/infra/workbench-history/** |
| P21 Shared Surface | apps/workbench/src/app/shared-surface/**, apps/workbench/src/app/infra/workbench-storage/**, apps/workbench/src/app/infra/workbench-history/** | App.tsx, app/routing/**, P19/P20 feature folders, P17 contract |
| P22 Integration | apps/workbench/src/app/integration/**, integration-level tests; 필요할 때만 P18 handoff 이후 apps/workbench/src/App.tsx entry wiring | P18 route registry 수정, P19/P20/P21 구현 수정, P17 contract. 새 공통 route 변경은 PM이 P18 단독 owner를 다시 배정 |

| 공유/계약 파일 | 단독 소유자 |
| --- | --- |
| apps/workbench/src/app/workbench-contract/** types, fixtures, mocks, tests | P17; 승인 후 변경은 PM 승인/재배정 |
| apps/workbench/src/app/routing/** 및 실제 route registry | P18; P22 integration에 read-only 사용 |
| apps/workbench/src/App.tsx route entry | P18 구현 기간 단독. P18 handoff 뒤 P22가 integration wiring만 변경할 수 있고 그 기간 P18 write 중지 |
| app/shared-surface/**, app/infra/workbench-storage/**, app/infra/workbench-history/** | P21 |
| package.json, pnpm-lock.yaml, tsconfig/vite/vitest/ESLint config | PM 단독 배정; 이 Phase 병렬 write-set에서 제외 |

이 분할에서 P19/P20의 feature 폴더는 P21 폴더와 겹치지 않는다. P19/P20은 app/workbench-contract/**의 MockStorageAdapter, MockHistoryAdapter, panel/scope fixtures를 그대로 사용한다. P21은 계약을 구현 대상으로 읽고 해당 계약 파일을 수정하지 않는다. 실제 Phase dispatch 전에 PM은 이 제안 경로와 현재 repo tree를 대조해 소유권을 확정한다.

### 11.1 Asset Migration Inventory와의 조정 (2026-12-02 PM 결정)

Asset Migration Inventory가 기존 Workbench 파일(Theme Studio 데이터 hooks, Design Settings, Lab layout, storage, Inspector, Playground page 등)을 P19/P20/P21에 배정한 것은 해당 기능의 **이관 책임**을 뜻한다. 물리 write-set은 위 표를 따른다.

| 규칙 | 내용 |
| --- | --- |
| 기존 파일 | P19–P21은 기존 Workbench 파일을 읽기 전용 근거로 사용하고 새 feature/shared-surface 경로에 구현한다. 기존 화면과 새 구현의 연결 전환은 P22, 대체된 기존 파일 제거는 P26이 수행한다. |
| Shell 예외 | 기존 Header, Footer, Navigation(apps/workbench/src/app/components/Header/**, Footer/**, Navigation/**)은 P18이 직접 수정한다. |
| 의존성 | package.json, pnpm-lock.yaml은 PM 단독. P18의 react-router-dom은 병렬 웨이브 시작 전에 PM이 추가한다. 추가 의존성이 필요하면 PM에게 요청한다. |
| 화면 등록 | P15/P23/P24는 자기 디렉터리에 RouteRegistrationRequest 파일만 둔다. registry 연결은 P16/P22/P25가 PM이 정한 순서로 수행한다. |
| Package 소비 | P13/P14의 Package 변경은 기존 공개 API와 호환되는 추가만 허용한다. P15/P19는 같은 기간 Package를 소비한다. |

## 12. 결정 항목 (2026-12-02 승인)

우선순위순 제안이다. 합의된 IA 정책은 재협상 항목으로 넣지 않았다.

| 우선순위 / 항목 | 권장안 | 대안 | 근거 |
| --- | --- | --- | --- |
| P0 Route root / Lv0 | #/, #/library, #/workbench, #/research; Contexts는 #/workbench/contexts/{contextId}(PM 수정안 채택); Lv0 메뉴는 합의된 네 항목만 노출 | Contexts를 #/contexts 독립 root에 둠 | HashRouter/정적 배포는 합의. Contexts는 Workbench Lv1이고 Lv0 nav는 4영역으로 합의 |
| P0 기존 PageName 접근 | #/legacy/{pageName} alias를 두고 P12 분류 결과에 맞춰 canonical redirect | legacy 별칭 없이 바로 canonical route만 노출 | P01에서 URL이 없어서 호환성은 기존 진입점 보존으로 해석. P12 분류 전 route 유실을 방지 |
| P0 Main 최소 폭 / tier | Main 640px (좁은 실제 viewport 320px); wide ≥1280, medium 900–1279, narrow <900, 공간 부족 시 overlay 전환 | Main 720px 및 wide ≥1440 | 1024에서 Main + 1 dock panel을 유지하면서 768에서는 Panel을 sheet로 전환 |
| P0 Storage | IndexedDB via async adapter | versioned localStorage JSON | 여러 Theme/Composition과 graph 문서에 확장 가능; localStorage가 초기 단순성은 높음 |
| P0 Panel widths | Explorer 240, Controls 320, Inspector 304px; 기본 우측 slot은 Controls/Inspector 전환 | Explorer 256, Controls 360, Inspector 320 또는 우측 2 panel 동시 dock | 기존 Shell/Library 정책에는 숫자가 없으므로 Main 최소 폭을 먼저 지키는 폭으로 제안 |
| P0 Route registry handoff | feature는 RouteRegistrationRequest 제출, P18만 registry 수정 | feature-owned route contribution files를 P18이 runtime merge | P18 단독 route registry 소유와 충돌 없이 parallel build 가능 |
| P1 Storage schema / file | schemaVersion: 1, Theme/Composition 별도 JSON .yamang-theme.json / .yamang-composition.json, migration before write | 공통 .yamang-workbench.json package/zip | IA가 독립 작업물과 로컬/Export 분리를 합의. 분리 파일이 단일 편집 대상에 맞음 |
| P1 Autosave / migration | 500ms debounce, schemaVersion sequential migration, dirty/error state 표시 | explicit Save만 제공 | 기존 디자인 설정은 localStorage에 저장되나 새 migration 손실 방지와 저장 상태 표시가 필요 |
| P1 History boundary | active document only, memory 100 transactions, document switch/reload clears; content edit only | history stack을 IndexedDB에 저장하고 reload 복원 | Version History 제외 합의; 영속 history는 별도 migration/용량 복잡도 증가 |
| P1 Commit / coalescing | slider/color drag는 완료 시 1 tx, field input은 Enter/blur 및 500ms coalesce, Select/Toggle 즉시 | 입력마다 즉시 history record | 실시간 preview와 되돌리기 단위의 균형 |
| P1 Keyboard | Undo Ctrl/Cmd+Z, Redo Ctrl/Cmd+Shift+Z, Focus Ctrl/Cmd+Shift+F, context Shift+F10 | Ctrl/Cmd+Y도 Redo 기본 alias | 브라우저/OS 충돌 확인 뒤 P19/P20에서 최종 keymap 확정 |
| P1 Lv1 labels / preview state | Theme Studio, Playground, Contexts, Craft, Art; Preview 전환 때 runtime interaction state reset, editor selection 유지 | 기존 메뉴명 우선 또는 Preview interaction state 유지 | 합의된 Lv1 명칭과 검증 재현성을 유지. 정확한 route slug/state retention은 미확정 |



