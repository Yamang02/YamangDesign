# Epic E33: Library Architecture Migration

## 목표
- 기존 Application 및 연구 콘텐츠를 보존하는 pnpm Workspace와 독립 Library Package가 구축된다.
- 독립 소비 환경에서 Foundation부터 표현 및 Package 공개 소비 계약까지 검증된다.
- 기존 자산, Library Catalog, Workbench, Contexts 및 Research가 Target Architecture로 이관되고 대체된 Legacy만 제거된다.

## 배경 / 맥락
### 현재 상태
- 상위 설계 합의 및 독립 Architecture Review를 완료했다. 기존 코드는 단일 Vite Application이며 실제 실행 검증은 미수행이다.
- Portfolio Public의 Project List/Detail은 초기 자산 우선순위의 참고 사례이다. AI_Portfolio redesign/portfolio-v2 HEAD 3f49a53a9c9585d8ed7d540541e0e21b50b992eb은 요구사항 조사 근거이며 실행 의존성이 아니다.
### 문제
- 기존 Theme root 주입, React 결합 및 표현 계약을 독립 소비 구조로 전환해야 한다. 기존 연구 자산과 서비스 접근을 보존해야 한다.

## 특이점
- 상태: 구현 진행 중(2026-11-30 사용자 승인). master 병합 미승인.
- 브랜치: `epic/E33-library-architecture-migration`(baseline `d2ba2d2`); Phase는 `feat/E33/P##-scope`이며 저장소 밖 `../YamangDesign.worktrees/E33-P##` worktree에서 실행한다.
- Portfolio Admin 및 Profile은 초기 자산 선정의 대상이 아니다. 소비 제품의 기술 스택, Provider, 렌더링 전략, UI 구현 및 통합 검증은 각 소비 제품 소유이다.
- P11은 Workbench와 소비 제품에서 독립된 최소 HTML/CSS 및 Node/TypeScript 소비 환경에서 로컬 tarball의 공개 계약을 검증한다. 특정 제품의 구현 또는 Framework fixture를 요구하지 않는다. P27은 최종 tarball에 같은 검증을 재실행한다.
- 상위 설계 정책은 개별 설계 정본을 참조하고 여기서 재정의하지 않는다. 미확정 기술 계약 및 상세 UI는 선행 Phase에서 구체화하고 승인받는다.
- 실제 npm 공개, Portfolio 운영 반영, master 병합은 별도 승인 전 금지한다.
- 2026-12-01 사용자 결정: lifecycle과 배포 채널을 분리한다. Candidate 자산은 같은 Package의 `experimental/*` 경로로 소비할 수 있고 SemVer 보장 밖이다. Stable 승격은 사용 경험을 바탕으로 사용자가 별도로 결정한다.

## Phase 목록
- [P01: workspace-baseline](./P01.workspace-baseline.md) — 선행: 없음
- [P02: workspace-structure](./P02.workspace-structure.md) — 선행: P01
- [P03: workspace-contract](./P03.workspace-contract.md) — 선행: P02
- [P04: contract-freeze](./P04.contract-freeze.md) — 선행: P03
- [P05: foundation-resolver](./P05.foundation-resolver.md) — 선행: P04
- [P06: recipe-presentation](./P06.recipe-presentation.md) — 선행: P04
- [P07: layout-content](./P07.layout-content.md) — 선행: P04
- [P08: preview-inspector](./P08.preview-inspector.md) — 선행: P04
- [P09: package-export](./P09.package-export.md) — 선행: P05,P06,P07
- [P10: specimen-integration](./P10.specimen-integration.md) — 선행: P05,P06,P07,P08,P09
- [P11: package-consumption](./P11.package-consumption.md) — 선행: P09,P10
- [P12: inventory](./P12.inventory.md) — 선행: P11
- [P13: foundation-migration](./P13.foundation-migration.md) — 선행: P12
- [P14: pattern-migration](./P14.pattern-migration.md) — 선행: P12
- [P15: catalog](./P15.catalog.md) — 선행: P12
- [P16: library-integration](./P16.library-integration.md) — 선행: P13,P14,P15
- [P17: surface-contract](./P17.surface-contract.md) — 선행: P11
- [P18: shell-navigation](./P18.shell-navigation.md) — 선행: P17
- [P19: theme-studio](./P19.theme-studio.md) — 선행: P17
- [P20: playground](./P20.playground.md) — 선행: P17
- [P21: shared-surface](./P21.shared-surface.md) — 선행: P17
- [P22: workbench-integration](./P22.workbench-integration.md) — 선행: P18,P19,P20,P21
- [P23: contexts](./P23.contexts.md) — 선행: P12
- [P24: research](./P24.research.md) — 선행: P12
- [P25: contexts-research-integration](./P25.contexts-research-integration.md) — 선행: P23,P24,P18
- [P26: legacy-retirement](./P26.legacy-retirement.md) — 선행: P16,P22,P25
- [P27: release-verification](./P27.release-verification.md) — 선행: P26

## 실행 그룹 및 병렬 배정
| 그룹 | Phase | 실행 방식 |
| --- | --- | --- |
| Workspace | P01–P03 | 순차 |
| 공통 계약 | P04 | 선행 확정 |
| Vertical Slice | P05–P08 | 병렬 후보 |
| Package / Specimen / Consumer | P09–P11 | 의존 순서에 따라 통합 |
| Library 이관 | P12–P16 | P12 이후 P13–P15 병렬 후보, P16 통합 |
| Workbench | P17–P22 | P17 이후 P18–P21 병렬 후보, P22 통합 |
| Contexts / Research | P23–P25 | P12 이후 P23/P24 병렬 후보, P25 통합 |
| 정리 및 Release | P26–P27 | 순차 |

P11 이후 P12와 P17을 병행할 수 있다. Library 및 Contexts/Research의 실제 이관은 P12의 자산 매핑 확정 이후 진행한다. 읽기 전용 조사와 Surface 초안은 선행 가능하다. P25는 P18 완료가 필요하다. P16/P22/P25의 공통 route/manifest/공유 설정 변경은 PM이 단독 소유권을 배정하고 순서를 조정한다. Phase 번호는 실행 순서가 아닌 식별자이며 명시된 선행 조건을 우선한다.

## PM 실행 규칙
- 로컬 리뷰에서 범위, 실제 write-set, 공통 인터페이스, 선행 조건, 독립 검증 및 누락 정책을 확인한다. 구현은 승인 후 진행한다.
- 동일한 통합 baseline SHA에서 독립 worktree와 Phase branch를 생성한다. 한 worker는 한 Phase 또는 독립 하위 작업을 담당한다. package.json/lockfile, 공통 barrel/export, routes, CI, shared schema는 한 시점에 한 소유자만 변경한다.
- Dispatch brief는 Phase 전문, 허용/금지 경로, 선행 계약, 목표, 검증 명령, 기대 결과 및 반환 형식을 포함한다. parallel-agent-dispatch, git-worktree-isolation, in-session-parallel-implementation, epic-lifecycle Skill을 따른다.
- PM은 배정 전 복합 체크리스트를 독립적으로 판정 가능한 결과 단위로 분리한다. PM이 변경 겹침 및 contract drift를 확인한 뒤 spec review → quality review → 통합 검증 순으로 처리한다. 실패 및 미검증은 완료 처리하지 않는다. PM만 전체 상태/Readme를 갱신한다.

## 설계 정본 및 인계 범위
| 정본 (docs/plans) | 실행 책임 |
| --- | --- |
| Purpose & Values / Design Principles | 전 Phase 판단 기준 |
| Shared Language / Functional Pattern Inventory / Perceptual Pattern Inventory | P04, P12 및 후속 자산 체계 |
| Pattern Systemization | P04–P10, P12–P16 |
| Token Inventory | P04–P07, P13 |
| Library Distribution | P01–P04, P09–P11, P27 |
| Workbench IA | P08/P10/P15, P17–P25 |
| Asset Governance | P09/P10, P12–P16, P27 |
| Migration Strategy | 전 Phase |
| Library Architecture Handoff | 실행 인계 완료; 역사적 근거 보존 |

## 후속
| 항목 | 종류 | 처분 |
| --- | --- | --- |
| 기본 Theme 대비 미달 6쌍: action-primary-default/bg-surface 4.496:1(Button·Link 글자, 기준 4.5), text-muted/bg-subtle 3.46:1과 text-muted/bg-surface 3.94:1(disabled·placeholder), border-default/bg-surface 1.48:1(Input 경계, 기준 3:1) | Stable 승격 차단 | Token 값 조정 또는 disabled 예외 정책을 Stable 결정 시 확정 |
| root lint/test/typecheck가 각각 Library를 먼저 빌드한다 | 정리 | P27에서 build 순서와 CI를 함께 정리 |
| Workbench의 `useEffect` 사용(46회/30파일, 이 중 20회는 E33에서 추가)이 정적 SPA에서 대부분 불필요하다는 사용자 지적. 아래 감사 브리프 | 조사→결정 | 사용자가 브리프를 검토한 뒤 실행 시점(P22 통합 전후 또는 별도 Phase)을 정한다 |
| 사용자 전역 Skill yamang-art, yamang-art-page-workflow(~/.claude/skills)가 이동 전 src 경로를 참조한다 | 핸드오프 | master 병합 시점에 apps/workbench 경로로 갱신. 병합 전 갱신하면 master 작업이 깨진다 |

### useEffect 감사 브리프 (2026-12-02, 사용자 요청, 미실행)

**문제**: Workbench는 backend 없는 정적 SPA이고 외부 상태는 브라우저 저장소(localStorage, IndexedDB)뿐이다. 그런데 `useEffect`가 기존 코드(d2ba2d2) 26회에서 E33 진행 후 46회(30개 파일)로 늘었다. 새로 늘어난 곳은 shared-surface 6, theme-studio 4, verification 4, playground 3, library 2, contexts 2, routing 1이다(Library package에는 0회). React 공식 지침 "You Might Not Need an Effect" 기준으로 상당수가 안티패턴일 가능성이 높다. P03에서 이미 prop→state 동기화 effect 2건을 렌더 중 조정으로 바꾼 전례가 있다.

**판단 기준**: effect는 React 밖의 시스템과 동기화할 때만 정당하다.

| 구분 | 예 | 대안 |
| --- | --- | --- |
| 안티패턴(제거) | 다른 state·prop에서 계산되는 값, prop→state 복사, 사용자 이벤트로 일어나는 로직, effect 연쇄 | 렌더 중 계산, `useMemo`, 이벤트 핸들러, `key`로 리셋, 렌더 중 이전 값 비교 |
| 대체 가능한 구독 | localStorage·`matchMedia`·resize 구독 | `useSyncExternalStore` |
| 대체 가능한 DOM 연결 | iframe 로드, 요소 측정 | `onLoad` prop, ref callback |
| 정당(유지, 사유 한 줄 주석) | IndexedDB 비동기 로드와 정리, window 단축키 리스너, 자동 저장 debounce 타이머, iframe `postMessage` | 그대로 두되 cleanup과 의존성을 검증 |

**작업**
1. 46회 전수를 위 표로 분류한 목록(파일:라인, 분류, 근거, 대안)을 만든다. 분류만 하는 1단계와 수정하는 2단계를 나눠 사용자 검토를 받는다.
2. 안티패턴을 제거하고, 대체 가능한 것은 `useSyncExternalStore`·ref callback 등으로 바꾸고, 정당한 것만 사유 주석과 함께 남긴다. 동작 변경은 없어야 한다.
3. 재발 방지: 새 effect에 사유를 강제하는 lint 규칙을 검토한다(예: `no-restricted-syntax` + 허용 주석, 또는 eslint-plugin-react-you-might-not-need-an-effect — 새 의존성이므로 사용자 승인 필요). CODING_CONVENTIONS와 CLAUDE.md에 기준을 추가한다.

**범위와 소유권**: apps/workbench/src/** 전반에 걸쳐 여러 Phase 소유 경로를 건드리므로, 병렬 웨이브 도중이 아니라 통합 이후 PM이 단독 배정한다. 기존(E33 이전) 26회는 P26 legacy 정리와 겹칠 수 있어 함께 조정한다.

**검증**: `pnpm lint`, `pnpm test`, `pnpm typecheck`, `pnpm build`와 모든 브라우저 검증 스크립트(verification, specimens, pattern-migration, library, routing, theme-studio, playground, shared-surface, contexts, research). effect 개수 전후와 분류별 처리 결과를 기록한다.

## 상태
- [x] P01 완료
- [x] P02 완료
- [x] P03 완료
- [x] P04 완료
- [x] P05 완료
- [x] P06 완료
- [x] P07 완료
- [x] P08 완료
- [x] P09 완료
- [x] P10 완료
- [x] P11 완료
- [x] P12 완료
- [ ] P13 완료
- [ ] P14 완료
- [ ] P15 완료
- [ ] P16 완료
- [x] P17 완료
- [ ] P18 완료
- [ ] P19 완료
- [ ] P20 완료
- [ ] P21 완료
- [ ] P22 완료
- [ ] P23 완료
- [ ] P24 완료
- [ ] P25 완료
- [ ] P26 완료
- [ ] P27 완료
