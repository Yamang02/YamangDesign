# YamangDesign — Target Re-architecture

- Status: 상위 방향 합의 (2026-12-02). Product/Domain 분석 진행 중. 구현 승인 아님.
- 비교 기준: E33 구현 branch `epic/E33-library-architecture-migration`, HEAD `ed776b35940ef85e9de6130f2c5bc73fe23fe2a5`.
- 선행 설계: Purpose & Values, Design Principles, Shared Language, Pattern Systemization, Token Inventory, Library Distribution, Workbench IA, Asset Governance, Vertical Slice Contract, Package Release Policy, Workbench Surface Contract, Asset Migration Inventory.

## 1. 전환 전략 (합의)

점진적 Migration을 기본으로 삼았던 전략을 Big Bang Rewrite로 변경한다. Target Architecture를 기존 코드의 구조와 무관하게 설계하고 전체 전환을 하나의 통합 결과로 검증한다. 설계·구현·검증은 의존 관계에 따라 단계화한다. Big Bang은 무계획한 일괄 작업이나 기존 데이터 제거를 의미하지 않는다.

기존 E33 구현은 비교 및 재사용 후보로 보존한다. 제품 목적, 확정된 IA/Flow/Surface, 디자인 의미와 공개 소비 계약을 계승하며 실제 구현, 내부 API, 상태 관리 방식, 물리 경로와 이전 Phase 배정은 재설계 대상으로 삼는다. 기존 Palette/Token/Recipe 데이터 및 Art/Craft 연구 콘텐츠를 선별 보존한다. 재사용 여부는 Target 적합성과 검증 결과에 따라 판단한다. 기존 공개 계약을 임의로 파기하지 않는다. 실제 사용자 문서와 연구 콘텐츠의 보존·전환 검증을 요구한다.

E33의 이전 Phase 계획으로 추가 구현을 진행하지 않는다. 기존 실행 branch 및 미완료 작업의 증거를 보존하고 새 설계 승인 후 단일 E33 실행 계획을 재편한다. 현재 구현 branch 또는 master의 병합·배포를 승인하지 않는다.

## 2. Architecture (합의; Dev 정본 연결)

현재 기술 방향의 정본은 [Development Architecture](../dev/architecture.md)로 관리한다. 아래 내용은 재설계 합의의 배경과 기존 결정 기록으로 보존한다. Product의 의미 및 소유권은 [Product Domain](../product/domain.md)을 따른다.

| 관점 | 선택 |
| --- | --- |
| 전체 | 도메인 중심 Modular Layered Architecture |
| Presentation | React / TypeScript 기반 FSD |
| Application | 사용자 행동 중심 Use Case / Query 및 공개 호출 계약 |
| Domain | DDD 기반 의미 모델, 관계, 불변 조건, 순수 정책 |
| Infrastructure | 브라우저 저장소, 파일, DOM 및 외부 API 경계 |
| Design Library | 독립적인 Framework-neutral 배포 Package |

별도 Backend Server, HTTP/IPC transport, ORM은 도입하지 않는다. 논리적 Application과 Domain은 브라우저에서 실행 가능하며 React에 의존하지 않는다. Presentation은 Application 공개 API로 의미 있는 변경을 요청하고 필요한 상태를 읽는다. Application은 Domain 정책에 따라 변경을 조율하고 필요한 Infrastructure 기능을 호출한다. Domain은 Presentation/Application/Infrastructure 구현을 알지 않는다. Design Library는 Workbench를 알지 않으며 소비 제품의 기술 스택에도 의존하지 않는다.

완전한 Hexagonal Architecture, 전수 Port/Adapter, generic Repository, Command/Event Bus, DI Container, 범용 실행 Framework를 선제 도입하지 않는다. 실제 격리 또는 테스트 필요성이 있는 경계에만 Interface를 둔다. Aggregate/Entity/Value Object/Domain Service는 모델의 의미와 불변 조건에 따라 선택한다. FSD Slice와 Domain Module, 물리적 Package의 일대일 대응을 강제하지 않는다. 내부 Package 수, import graph의 구체적 구현, 저장 및 구독 API 형식은 후속 설계에서 결정한다.

## 3. 실행 정책 (합의 방향)

- Explicit Mutation: 의미 있는 사용자 행동은 소유 Domain의 공개 Application Use Case로 실행한다. 파생 계산 및 단순 UI 상태를 불필요하게 Use Case로 승격하지 않는다.
- Single Ownership: authoritative state와 변경 권한의 소유자를 정의한다. React state/ref의 중복 정본, 임의 persistence write를 허용하지 않는다.
- Declarative Rendering: 화면은 상태를 읽고 사용자 의도를 전달한다. 저장·History·검증·파생 갱신의 실행 의미를 React lifecycle에 종속시키지 않는다.
- Effect Prohibited (2026-12-04 후속 합의): Research Lab 면제 경계 밖의 Library, 일반 제품 코드 및 Runtime 내부에서 React의 useEffect, useLayoutEffect, useInsertionEffect 사용 및 우회를 금지한다. Runtime 예외 allowlist를 선제 도입하지 않는다. 불가피한 사례가 실제 확인될 때만 별도 Architecture 변경 합의를 요구한다. 명시적 Application/Runtime 외부 실행은 허용한다. 정본은 [Development Architecture §3](../dev/architecture.md)을 따른다.
- Public API First: 일반 구현 Agent는 승인된 공개 API를 소비한다. 소유 모듈 내부 변경, 예외 등록, 공통 계약 변경은 별도 권한과 승인을 요구한다.
- Enforcement: 문서/Skill뿐 아니라 정적 검사와 CI에서 의존 경계 및 Effect 금지를 강제한다. ESLint error와 필요한 추가 정적 검사로 alias, namespace/default import, re-export, wrapper, lint disable 등 우회를 차단하며 위반 시 CI가 실패하도록 한다. 실제 검사 구현은 후속 Architecture Enforcement에서 결정한다.

## 3.1. Research / Lab 독립 경계 (합의, 2026-12-02)

제품 책임은 Design Library(체계화된 디자인 자산 공급), Workbench(정의된 자산의 탐색·조합·편집·검증), Research(기존 체계 안팎의 자유로운 표현 연구)로 구분한다.

Research의 Lab은 기존 디자인 시스템으로 설명할 수 없는 표현과 기술도 실험하는 독립 코드 영역이다. Lab 전용 디렉토리 내부에는 일반 Application의 FSD/DDD/Use Case 구조, 공개 Runtime API 사용 의무, Token/Recipe/Composition 사용 의무, Effect 금지, Lint 및 코드 최적화 기준을 강제하지 않는다. 기존 공개 API나 디자인 자산의 선택적 재사용은 허용한다. 연구 목적에 따른 직접 DOM 접근, Effect, 독자적인 CSS/렌더링 및 상태 관리 방식은 별도 Effect 예외 등록 없이 사용할 수 있다.

면제는 Lab 내부에 국한한다. Lab을 호스팅하는 제품 Shell, 탐색·라우팅, 일반 Workbench 및 배포 Library에는 기존 정책을 적용한다. 연구 코드는 자동으로 정식 Library 자산이 되지 않는다. 체계화하여 편입할 때 대상 영역의 공개 계약과 검증 기준을 충족해야 한다. 연구 자산의 공개 여부 및 비공개 자료 제외 정책은 유지한다.

구체적인 Lab 디렉토리 경로, 호스팅 방식, 빌드 실패와 전역 스타일/상태 영향의 격리 방식은 후속 물리 설계에서 결정한다.

## 4. 설계 순서

Product Domain → Product Behavior/Constraints → Use Case Inventory → Mutation Shapes/State Ownership → Application Public API → Runtime → Physical Architecture/Enforcement → E33 재편.

Product SSOT와 Development SSOT를 분리한다. 기존 합의는 중복 작성하지 않고 소유 문서로 이관한다. Domain 후보, Use Case 식별자, API signature, 저장 모델, State Store, Runtime 및 모듈 경계는 분석 및 사용자 합의 전에 확정하지 않는다.

## 5. 분석 기준

ClipPro의 Product Domain/Behavior, Use Case Inventory, Mutation Shapes, Application Composition 및 Portfolio의 Product/Dev SSOT 분리와 경량 Modular Architecture를 참고한다. 두 제품의 기술 스택과 서버/DB/IPC 구현을 복제하지 않는다.

다음 문서의 합의된 제품 의미를 우선한다. 최신 Workbench Surface Contract의 승인된 동작과 Package Release Policy의 lifecycle/channel 분리를 포함한다. 기존 P17의 Phase/fixture/route owner 등 실행 계획 전용 계약은 재설계 대상이다.

- Purpose & Values / Design Principles: 제품 목적과 공급 경계
- Shared Language / Pattern Systemization / Token Inventory: 디자인 의미 및 표현 계약
- Workbench IA / Workbench Surface Contract: 사용자 행동, 편집, 저장, 비교 및 검증
- Asset Governance / Package Release Policy / Library Distribution: 자산 공개·검증·배포 계약
- Asset Migration Inventory: 보존 및 재사용 조사 근거

기존 설계에서 미확정된 사항과 실제 구현에서 추가된 가정은 구분하여 분석한다. 새 기능을 암묵적으로 추가하지 않는다.
