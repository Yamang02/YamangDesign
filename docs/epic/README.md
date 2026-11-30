# YamangDesign — Library Architecture Migration Epic Roadmap

상태: 구현 전 로컬 Epic Review 대상. 구현 및 master 병합 미승인.

## 실행 목표
Portfolio Public을 최초 Consumer로 하여 독립 Library 배포 계약을 검증한 뒤 기존 자산과 Workbench를 점진적으로 이관한다. Admin은 초기 범위에서 제외하고 Profile은 독립 유지한다. Portfolio 기준 HEAD: 3f49a53a9c9585d8ed7d540541e0e21b50b992eb. Project List/Detail은 대표 소비 사례이며 Portfolio의 시각 디자인 및 제품별 구성은 Portfolio 소유이다.

## Epic 목록 및 의존 관계
- E33 Workspace Migration — 없음; `E33.2026-11-30_workspace-migration/Readme.md`
- E34 Portfolio-first Library Vertical Slice — E33 완료; `E34.2026-11-30_portfolio-library-slice/Readme.md`
- E35 Library Asset Migration — E34 완료; `E35.2026-11-30_library-asset-migration/Readme.md`
- E36 Workbench Experience — E34 완료; E35/E37과 공유 파일 변경은 PM 조정; `E36.2026-11-30_workbench-experience/Readme.md`
- E37 Contexts & Research Migration — E34 완료; route 통합은 E36 P02와 조정; `E37.2026-11-30_contexts-research-migration/Readme.md`
- E38 Release & Legacy Cleanup — E35,E36,E37 완료; `E38.2026-11-30_release-legacy-cleanup/Readme.md`

E33 → E34 → E35/E36/E37 → E38. E35/E36/E37의 독립 작업은 병렬 가능하나 route/manifest/공유 설정은 PM 단독 조정 대상이다. E34 P01 이후 P02~P05가 독립 구현 후보이며 P06은 P02~P04, P07은 P02~P06, P08은 P06~P07 완료를 요구한다. E36 P01 이후 P02~P05는 독립 fixture 및 고정 인터페이스 기준으로 병렬 후보이다. Phase 번호는 실행 순서가 아니라 식별자이다.

## PM 실행 규칙
- 로컬 Epic Review에서 범위, 실제 파일 변경 집합, 공통 인터페이스, 선행 조건, 독립 검증 및 누락 정책을 확인한다. 구현은 승인 후 진행한다.
- Epic별 branch는 선행 Epic 통합 SHA에서 생성한다. 독립 worktree, 동일 baseline, phase branch를 사용하고 한 worker는 한 Phase 또는 독립 하위 작업을 소유한다. package.json/lockfile, 공통 barrel/export, routes, CI, shared schema는 한 시점에 한 소유자만 변경한다.
- dispatch brief는 Phase 전문, 허용/금지 경로, 선행 계약, 목표, 명령, 기대 결과 및 반환 형식을 포함한다. 기존 parallel-agent-dispatch, git-worktree-isolation, in-session-parallel-implementation, epic-lifecycle Skill을 따른다.
- PM이 변경 겹침 및 contract drift를 확인한 뒤 spec review → quality review → 통합 검증 순으로 처리한다. 통합 실패는 완료 처리하지 않는다. PM만 전체 상태/Readme를 갱신한다.
- 실제 npm 공개, Portfolio 운영 반영, master 병합은 별도 승인 전 금지한다. E34의 실제 외부 소비 검증은 로컬 package tarball 및 별도 검증 checkout을 활용할 수 있다.

## 설계 정본 및 인계 범위
| 정본 (docs/plans) | 실행 책임 |
| --- | --- |
| Purpose & Values / Design Principles | 전 Epic의 판단 기준 |
| Shared Language / Functional Pattern Inventory / Perceptual Pattern Inventory | E34 P01, E35 P01 및 후속 자산 체계 |
| Pattern Systemization | E34 P01~P07, E35 |
| Token Inventory | E34 P01~P04, E35 P02 |
| Library Distribution | E33, E34 P01/P06/P07/P08, E38 |
| Workbench IA | E34 P05/P07, E35 P04, E36, E37 |
| Asset Governance | E34 P06/P07, E35, E38 |
| Migration Strategy | E33~E38 |
| Library Architecture Handoff | 이 roadmap으로 진행 관리 인계; 역사적 조사 및 원래 근거 보존 |

상위 정책은 정본 문서에서 유지한다. 미확정 기술 계약과 UI 상세는 담당 Phase에서 설계하고 승인받는다. 전수 Token/자산 조사, 구체적인 schema/exports, 지원 범위, 기존 코드 재사용 판단은 구현 전 검토 및 필요한 검증으로 이관한다. 전체 Playground 완료는 Portfolio 소비의 선행 조건이 아니다. 기존 E31/E32 및 backlog는 이 roadmap의 closeout 대상이 아니다.
