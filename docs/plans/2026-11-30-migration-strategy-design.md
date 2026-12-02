# YamangDesign — Migration Strategy

- Status: 기존 점진적 전환 전략은 2026-12-02 사용자 결정으로 대체됨. As-Is 조사 및 기존 실행 계획은 역사적 근거로 보존한다. 현재 전환 전략은 [Target Re-architecture](./2026-12-02-target-rearchitecture-design.md)를 따른다.
- 조사 기준 HEAD: `a1fa298bd01d4ddf85a74347d6a028b2360c9d97` (2026-11-30).
- 선행 정책: [Handoff](./2026-11-29-library-architecture-handoff.md), [Asset Governance](./2026-11-30-asset-governance-design.md).

## 1. 기존 전환 전략 (2026-11-30 합의; 2026-12-02 대체)

기존 Application 및 연구 콘텐츠를 보존하면서 Target Architecture로 점진적으로 전환한다. 전면 재구축 및 두 Application의 장기 병렬 운영을 기본 전략으로 삼지 않는다. 대표 Vertical Slice로 새로운 소비 계약을 먼저 검증한 뒤 기존 자산을 순차 이관한다.

상위 전환 순서는 Workspace 구조 전환 → Vertical Slice → 기존 자산 순차 이관 및 Workbench 기능 확장 → 잔여 Legacy 정리이다. 자산 이관과 기능 확장은 의존 관계에 따라 병행할 수 있다. 구체적인 작업 순서와 범위는 후속 구현 계획에서 결정한다. 전체 Playground 편집 기능을 Library 배포의 선행 조건으로 요구하지 않는다.

## 2. As-Is 구조 조사 (정적 조사 결과, 이관 결정 아님)

| 영역 | 확인한 구조 및 책임 |
| --- | --- |
| src/app | components, config, content, context, hooks, infra, layouts, pages, providers, state |
| src/domain | constants, palettes, styles, themes, tokens |
| src/shared | @types, content, styles, types, utils |
| Application 진입 | src/main.tsx, src/App.tsx, src/index.css |
| Build | 단일 Vite Application, TypeScript/Vite의 @app/@domain/@shared alias |
| 기존 문서 | docs/design/02-folder-structure.md, docs/design/ARCHITECTURE.md 등; As-Is 및 역사적 근거 |

전체 Git tree에서 src/app 362개, src/domain 64개, src/shared 24개 파일을 확인했다(CSS/테스트/콘텐츠 포함). E12의 3계층 책임 구분을 계승할 수 있는 후보로 평가한다.

### 주요 경계 및 이관 위험

- src/domain/themes/token-set.ts: buildThemeAndTokenSet 및 flattenTokenSet 공통 해석 로직. 기존 순수 로직의 재사용 후보이다. 새 Resolution 계약 충족 여부는 미검증.
- src/domain/themes/ThemeContext.ts, useTheme.ts, index.ts: React 및 Application 상태 관련 책임이 Domain에 존재한다. 배포 Library에서 분리할 후보이다.
- src/app/providers/ThemeProvider.tsx 및 src/shared/utils/css.ts: 해석 결과를 document.documentElement에 주입한다. 순수 CSS 생성과 DOM 적용을 분리하고 콘텐츠 Scope 정책을 검증해야 한다.
- src/shared/styles/variables.css, shell-variables.css: 기존 DS 변수와 Shell/Workbench 전용 크기 변수의 책임이 혼재한다. 파일 전체를 Package에 복사하지 않고 소유권과 참조 관계를 검토한다.
- src/app/components: CSS Module 기반 React 구현체. 표현 규칙과 실제 Mechanism을 분리할 후보이다.
- src/app/hooks/useCssVar.ts 및 ComponentInspectorPanel: root 기준 CSS 값 조회. F-03에 따라 대상 요소/Scope 검증이 필요하다.
- 기존 ResponsiveLab: F-02에 따라 표시 폭과 실제 viewport 조건의 일치 검증이 필요하다.

## 3. 기존 실행 인계 (재편 대상)

자산별 Preserve/Refactor/Extract/Retire 작업 분류 및 실제 판단은 E33 P12에서 기록한다. 기존 콘텐츠의 Target IA 대응과 연구 자산 보존은 E33 P12~P25에서 처리한다. 실행 순서와 범위는 [E33 Library Architecture Migration](../epic/E33.2026-11-30_library-architecture-migration/Readme.md) 및 해당 Phase를 따른다. Portfolio Public의 Project List/Detail은 초기 자산 우선순위의 참고 사례이다. E33 P04~P11은 제품 독립적인 Package 공개 소비 계약을 검증하고 P27에서 최종 산출물로 재검증한다. 실제 제품 적용은 각 제품 Repository 책임이다. 기존 파일을 전수 Stable 자산으로 간주하지 않는다. 참조 완결성을 고려하여 실제 배포 후보를 선정한다. 세부 Token 전수 조사, 실행/빌드 및 브라우저 검증은 아직 수행하지 않았다.
