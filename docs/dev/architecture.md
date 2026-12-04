# Development Architecture

- 상태: 상위 Architecture 합의 완료; 상세 설계 진행 중. 구현 승인 아님.
- Product 정본: [Product Domain](../product/domain.md).
- 결정 및 재설계 배경: [Target Re-architecture](../plans/2026-12-02-target-rearchitecture-design.md).

## 1. Architecture 결정 (합의)

| 관점 | 선택 |
| --- | --- |
| 전환 | Big Bang Rewrite; 기존 구현과 자산은 검토 및 보존 근거 |
| 전체 | Modular Layered Architecture |
| Presentation | React / TypeScript 기반 FSD |
| Application | 사용자 행동 중심 Use Case / Query, 공개 API |
| Domain | DDD 기반 순수 의미 모델 및 규칙 |
| Infrastructure | 브라우저 저장소, 파일, DOM 및 외부 API 경계 |
| Design Library | Framework-independent 공개 배포 Package |

별도 Backend Server, HTTP/IPC transport, ORM을 도입하지 않는다. Presentation은 Application 공개 API로 의미 있는 변경을 요청하고 Application은 Domain 정책을 적용하며 필요한 Infrastructure 기능을 호출한다. Domain은 Presentation, Application, Infrastructure 구현에 의존하지 않는다. Library는 Workbench 및 소비 제품의 기술 스택에 의존하지 않는다. 완전한 Hexagonal Architecture, 일괄 Port/Adapter, generic Repository, Command/Event Bus, DI Container, 범용 실행 Framework를 선제 도입하지 않는다.

## 2. 논리적 책임과 소유권 (합의)

[Product Domain](../product/domain.md)의 5개 Domain 및 Capability 분류를 따른다. 논리적 Domain, FSD Slice 및 물리 Package의 일대일 대응을 강제하지 않는다. Asset Governance는 공통 Policy이며 별도의 런타임 자산 관리 시스템을 요구하지 않는다. Distribution은 Build/Release 책임이다. Library의 디자인 정의와 사용자 작업 문서를 분리한다. Token 정의는 해당 디자인 Domain이 소유하고 Theme이 최종 값을 해석한다. 구체적인 모델, API 및 물리 경계는 후속 설계 대상이다. Domain 간 구현 의존 방향은 §7을 따른다.

## 3. 실행 및 강제 정책 (합의)

- Explicit Mutation: 의미 있는 사용자 행동은 공개 Application Use Case를 통해 처리한다. 순수 파생 계산 및 단순 UI 상태를 무조건 Use Case로 만들지 않는다.
- Single Ownership: 상태 정본과 변경 권한을 명시한다.
- Declarative Rendering: 렌더링 생명주기에 저장, History, 검증 및 파생 갱신의 실행 의미를 결합하지 않는다.
- Effect Prohibited (2026-12-04): Research Lab의 승인된 면제 경계 밖에서는 React의 useEffect, useLayoutEffect, useInsertionEffect 사용 및 우회를 금지한다. 일반 Page/Feature/Component/Hook, Library 및 Runtime 내부에 예외를 부여하지 않는다. 불가피한 사례가 실제로 확인된 경우에만 별도 Architecture 변경 합의를 요구한다. React Effect 금지는 명시적인 Application/Runtime의 외부 실행(Side Effect) 금지를 의미하지 않는다.
- Public API First: 일반 Agent는 승인된 공개 계약을 소비한다. 내부 변경 및 공통 계약 변경은 별도 승인 대상이다.
- Enforcement: 정적 검사와 CI로 위 정책을 강제한다. React Effect 금지는 ESLint error 및 필요한 추가 정적 검사로 차단한다. 직접 import/call, alias, namespace/default import를 통한 접근, re-export, Custom Hook/wrapper 및 lint disable 등 우회 경로도 검증한다. CI는 위반 시 실패해야 한다. Runtime 예외 allowlist를 선제 도입하지 않으며 Research Lab 전용 경계만 기존 면제 정책을 따른다. 구체적 검사 구현과 검증 fixture는 후속 Architecture Enforcement에서 결정한다.

## 4. Research Lab (합의)

Lab 전용 디렉토리는 일반 FSD/DDD/Use Case, Lint, Effect, 공개 API 사용 및 코드 최적화 의무에서 면제한다. 디자인 자산은 선택적으로 사용한다. 제품 Shell, 탐색/라우팅 및 일반 제품 코드는 면제하지 않는다. Library 편입 시 대상 Domain 및 Governance 정책을 적용한다. 물리 경로 및 격리 방식은 미확정이다. 상세 합의는 [Target Re-architecture §3.1](../plans/2026-12-02-target-rearchitecture-design.md#31-research--lab-독립-경계-합의-2026-12-02)을 따른다.

## 5. Style 및 Preset 표현 방식 (합의, 2026-12-02; 구현 승인 아님)

Product 의미는 [Product Domain §10](../product/domain.md#10-style--theme--preset--override-합의-2026-12-02)을 따른다.

Style의 표현 방향은 의미적 개념으로 유지한다. 별도의 Style Entity 및 전용 Style Resolver를 도입하지 않고 공통 Preset 표현 체계로 Style Preset을 지원한다. 각 Preset은 구성 데이터로 정의하며 유효성 검증은 해당 Domain이 담당한다. 부분 구성이라는 사실만으로 Style로 분류하지 않는다. 예를 들어 Style Preset은 Shape, Stroke, Elevation 등 일관된 표현 방향에 필요한 설정을 제공할 수 있다. Palette Preset과 Theme Preset도 사전 정의 구성이라는 공통 의미를 갖되 구성 대상과 유효성 정책은 다를 수 있다.

모든 Preset을 하나의 물리 Schema, Entity, 클래스 또는 범용 Registry로 강제한다는 의미는 아니다. Preset의 소유권은 Product Domain §10을 따른다. Preset 적용의 상위 변경 범위 및 Override 보존 정책은 [Product Behavior](../product/behavior.md) §2와 [Product Constraints](../product/constraints.md) §2를 따른다. 제품 적용 범위 및 충돌 정책은 Product Behavior §§2.2, 2.4를 따른다. 자료구조와 Theme Definition 및 Mode의 참조 계약은 후속 기술 설계에서 확정한다. 기존 Foundation Defaults → Preset → Theme → Mode → Override의 상위 우선순위를 유지한다.

## 6. 후속 설계

Product Behavior/Constraints → Use Case Inventory → Mutation Shapes/State Ownership → Application Public API → Runtime → Physical Architecture/Enforcement → E33 재편. 세부 설계의 정본은 해당 책임 문서로 이관하고 동일 정책을 중복 정의하지 않는다.

## 7. Domain 간 구현 의존 관계 (합의, 2026-12-02)

직접 구현 의존의 허용 방향은 다음과 같다. 허용 관계는 반드시 import하거나 물리 모듈을 분리해야 한다는 뜻이 아니다.

| Domain | 직접 구현 의존 허용 대상 |
| --- | --- |
| Foundation | 다른 디자인 Domain 없음 |
| Theme | Foundation |
| Pattern | Foundation |
| Composition | Foundation |
| Authoring | 필요한 디자인 Domain |

Theme, Pattern, Composition의 수평 관계는 필요한 공개 디자인 계약과 입력 데이터를 통해 표현한다. 각 Domain이 다른 Domain의 내부 구현 또는 자산 목록 수집에 의존하지 않는다. Foundation의 권장 Mapping 참조 역시 데이터/공개 계약의 참조이며 Theme 구현 의존을 요구하지 않는다.

Theme Resolution에 필요한 Pattern/Composition의 Component Token 정의 등은 상위 조합 지점에서 각 소유자의 공개 계약을 통해 수집하고 명시적으로 입력한다. Theme은 입력된 정의의 최종 값을 해석하며 정의를 중복 소유하지 않는다. Library 내부 조합은 Workbench Runtime이나 브라우저에 의존하지 않는다. Pattern 또는 Composition이 Semantic Token을 사용하는 것은 Theme 구현의 직접 import를 요구하지 않는다.

순환 구현 의존을 허용하지 않는다. 공개 계약의 물리 위치, 공용 타입의 최소 범위, 조합 지점의 실제 API 및 import graph 검사 방식은 후속 설계에서 결정한다. 이 관계를 구현하기 위한 범용 Domain Framework, Bus, DI Container 또는 모든 Domain에 일괄 적용하는 Port/Adapter를 도입하지 않는다.

## 8. Foundation 생성의 실행 경계 (합의, 2026-12-02)

[Product Behavior §1](../product/behavior.md) 및 [Product Constraints §1](../product/constraints.md)을 따른다. Foundation 생성 규칙은 상태 변경을 수반하지 않는 순수한 계산으로 제공한다. 입력과 출력은 React, DOM, 저장소, 사용자 문서 및 Preview 상태에 의존하지 않는다. Library 탐색의 일시적 조건 변경과 사용자 Theme Document의 변경을 구분하며 후자는 Authoring의 공개 Application 변경 계약을 사용한다. 순수 생성 기능을 독립적인 Mutation Use Case로 승격하지 않는다. 구체적인 함수 계약, 색상 생성 알고리즘 및 검증 구현은 후속 설계에서 결정한다.

## 9. Theme Preset 적용의 실행 경계 (합의, 2026-12-02)

Preset 적용 정책은 Product Behavior/Constraints §2를 정본으로 한다. Theme은 대상 구성의 교체 및 최종 해석에 필요한 순수 규칙을 제공하고 Authoring은 사용자 문서에 변경을 반영한다. 전체 구성 교체와 부분 구성 교체를 구분하며 명시적 Override를 Preset 구성과 구분하여 보존한다. 별도의 Preset Entity 상속 구조나 범용 deep merge를 전제하지 않는다. 문서 변경의 공개 Application 계약, 실제 자료구조, 복수 부분 Preset의 합성 및 오류 처리 방식은 후속 설계에서 결정한다.

## 10. Draft 편집과 Resolution 유효성 경계 (합의, 2026-12-02)

[Product Behavior](../product/behavior.md) §2.1 및 [Product Constraints](../product/constraints.md) §2.1을 따른다. Authoring의 편집 허용 조건과 Theme Resolver의 유효한 결과 산출 조건을 구분한다. 참조가 일시적으로 무효한 편집 Draft를 표현할 수 있어야 한다. Theme Resolver는 기술적 오류를 진단하고 유효한 Resolved Theme을 반환하지 않는다. Evaluation은 해당 오류를 Preview에 전달하며 Distribution 및 디자인 산출물 Export는 유효하지 않은 해석 결과를 성공 산출물로 사용하지 않는다. 편집 상태와 해석 결과를 동일 정본으로 취급하지 않는다. 실제 Draft 타입 및 오류 결과 계약은 후속 설계에서 결정한다. 이전 유효 Preview 유지 정책은 Product Behavior/Constraints §6을 따른다. 불완전한 Draft의 저장 및 Export 유효성은 Product Behavior/Constraints §5를 따른다.

## 11. Preset 권장 구성과 명시적 선택의 해석 경계 (합의, 2026-12-02)

[Product Behavior](../product/behavior.md) §2.2 및 [Product Constraints](../product/constraints.md) §2.2를 따른다. 권장 설정과 사용자 명시적 선택을 해석 시 구분할 수 있어야 한다. 기존 Foundation Defaults → Preset → Theme → Mode → Override의 우선순위를 유지한다. Preset의 권장 구성은 Preset 단계의 입력으로, 해당 축에서 명시적으로 선택한 구성은 Theme 단계의 입력으로 해석하는 기존 책임 구분을 유지한다. 명시적 전체/부분 교체는 Authoring의 변경 정책에 따른다. 특정 Preset 유형별 고정 순위, 적용 이력에 기반한 범용 병합 엔진을 도입하지 않는다. 동일 수준 권장값은 마지막 적용을 우선한다. 해석에 필요한 적용 순서는 명시적 입력으로 표현하며 동일 입력의 해석 결과는 결정적이어야 한다. 선택 여부와 적용 순서의 구체적 데이터 구조는 후속 설계 대상이다.

## 12. Error Handling 및 try-catch 정책 (합의, 2026-12-02)

예측 가능한 실패는 명시적인 Result로 반환한다. 예외적인 실행 실패는 처리 책임이 있는 경계에서 catch한다. Result는 성공 여부 및 실패 원인을 표현하는 계약이며 모든 함수에 Result 래퍼를 강제하는 의미는 아니다.

| Layer | 처리 책임 |
| --- | --- |
| Domain | 참조 누락, 순환 참조, 잘못된 Variant 조합, 허용되지 않는 Block 이동 등의 예상 가능한 실패를 Result로 반환한다. |
| Application | 실패 결과를 해석하고 필요한 복구를 수행한다. 예상하지 못한 실행 예외는 처리 가능한 경계까지 전파한다. |
| Infrastructure | JSON 파싱, IndexedDB 등 외부 실행 경계에서 발생하는 예외를 필요한 경우 명시적인 실패 결과로 변환한다. API가 제공하는 오류 이벤트 및 Promise rejection도 해당 계약에 따라 처리한다. |
| Presentation | 실패 결과와 사용자에게 필요한 복구 정보를 표시한다. 예상하지 못한 렌더링 예외는 Error Boundary로 격리한다. |

- catch는 실제 복구 또는 의미 있는 실패 정보로의 변환을 담당하는 경계에 한정한다.
- 처리할 수 없는 예외는 전파한다. 예상하지 못한 구현 오류를 일반적인 Domain 실패나 정상 결과로 은폐하지 않는다.
- 빈 catch, 임의 fallback, 오류 은폐 및 모든 함수에 대한 방어적 try-catch를 금지한다.
- 동일 예외를 여러 Layer에서 중복 기록하지 않는다.
- Theme Resolution의 예상 가능한 기술적 무효성은 실패 Result 및 진단으로 표현한다. Error / Warning / Recommendation의 제품 의미를 유지한다.

React Error Boundary의 적용 범위는 렌더링 계열 오류이며 이벤트 처리 및 비동기 실행 실패를 자동으로 포착한다고 가정하지 않는다. 해당 실행 경계의 오류 전달 방식, 공통 Result 및 오류 코드의 구체적 타입, 진단과 로깅 계약, 최종 예외 처리 및 검증 방식은 후속 기술 설계에서 결정한다. Research Lab의 기존 면제 경계는 유지한다.

## 13. Mode 정의와 선택 상태의 분리 (합의, 2026-12-02)

[Product Behavior](../product/behavior.md) §2.3 및 [Product Constraints](../product/constraints.md) §2.3을 따른다. Mode Definition은 Theme의 조건별 구성으로 표현한다. 기본 Mode는 Light이며 현재 선택된 Preview Mode는 해석의 명시적 조건으로 전달한다. Mode 선택 자체는 Authoring 문서 Mutation 및 History 기록 대상이 아니다. 사용자 Mode 정의의 변경은 Authoring 공개 변경 계약을 따른다. Mode의 구체적 Schema, 지원 목록, 해석 및 CSS 적용 구현은 필요에 따라 후속 설계한다. 별도의 Mode 관리 체계나 Dark Mode 구현을 이 합의로 확정하지 않는다.

## 14. Variant 정의와 조합 검증 (합의, 2026-12-02)

[Product Behavior](../product/behavior.md) §3 및 [Product Constraints](../product/constraints.md) §3을 따른다. Pattern은 Recipe별 Variant Axis, 권장 Preset 및 필요한 기술적/접근성 제약을 소유한다. 유효성 판단은 해당 표현 계약의 규칙에 따르며 예상 가능한 무효 조합은 §12의 Result 정책으로 표현한다. 권장값과 필수 제약의 의미를 구분한다. 실제 브라우저 표현에서 확인해야 하는 접근성 검증은 Evaluation 및 소비 제품의 검증 책임과 구분하여 연계한다.

Preset 선택과 직접 조합을 위한 별도 등록 절차, 모든 조합의 사전 생성, 범용 Variant 상속 모델을 강제하지 않는다. 사용자 문서 변경은 Authoring의 공개 변경 계약을 따른다. Recipe별 축/값, 해석 API 및 CSS/Mechanism 연결 계약은 후속 설계에서 결정한다.

## 15. Anatomy 및 Visual State 표현 충돌 정책 (합의, 2026-12-02)

[Product Behavior](../product/behavior.md) §3.1 및 [Product Constraints](../product/constraints.md) §3.1을 따른다. Pattern은 공통 State Policy와 Default Priority 및 Recipe별 충돌 재정의를 제공하는 Hybrid 방식을 채택한다. 우선순위는 동일 Anatomy의 동일 표현 속성에 대한 충돌 해석에 한정한다. 필수 표현 보존 및 접근성/기술 제약은 우선순위와 별도로 적용한다. Library는 실제 UI 상태를 소유하거나 변경하지 않는다.

기존 상태 어휘의 의미를 유지한다. 구체적인 기본 순위, 수치형 priority 도입 여부, 동순위 및 복합 조건 처리, 표현 계약의 물리 구조, CSS Cascade와의 연결 및 Specimen 검증 방식은 후속 기술 설계에서 결정한다. 범용 점수 엔진이나 상태 관리 Framework를 선제 도입하지 않는다.

## 16. Composition 구조적 검증과 Mutation 경계 (합의, 2026-12-02)

[Product Behavior](../product/behavior.md) §4 및 [Product Constraints](../product/constraints.md) §4를 따른다. Composition은 계층, Root 및 배치 관계에 관한 구조적 유효성 규칙을 제공한다. Pattern의 Slot 허용 관계는 공개 표현 계약을 통해 활용하며 정의 소유권을 중복하지 않는다. Authoring의 공개 Application 변경 계약은 변경 결과가 구조적 무결성을 충족하는 경우에만 문서에 반영한다. 예상 가능한 구조 위반은 §12의 Result 정책을 따른다.

구조적 검증을 Presentation의 메뉴 또는 Drag-and-Drop 제약만으로 대체하지 않는다. 표현상의 적합성은 Evaluation의 검증 책임과 구분한다. 구체적인 Block 모델, 명령별 원자성, Import 검증 및 복구 계약은 후속 설계에서 결정한다.

## 17. 작업 문서 보존과 디자인 산출물 검증 경계 (합의, 2026-12-02)

[Product Behavior](../product/behavior.md) §5 및 [Product Constraints](../product/constraints.md) §5를 따른다. Persistence와 작업 문서 Portability의 허용 조건은 문서 구조적 유효성을 기준으로 한다. Theme Resolution의 성공을 작업 문서 저장의 필수 조건으로 삼지 않는다. 디자인 산출물 Export는 해당 소비 계약의 유효한 해석 결과를 요구한다. 편집용 JSON과 해석된 소비용 JSON을 동일 계약으로 간주하지 않는다. 구체적인 schema, 출력 지원 범위, Import 검증, 손상 문서 복구, 저장/Export 실행 순서 및 오류 계약은 후속 설계에서 결정한다.

## 18. Autosave 및 Reset의 실행 경계 (합의, 2026-12-02)

[Product Behavior](../product/behavior.md) §5.1 및 [Product Constraints](../product/constraints.md) §5.1을 따른다. Authoring은 현재 작업 문서의 변경을 소유하고 Persistence는 해당 문서의 로컬 저장을 수행한다. Autosave와 명시적 Save는 동일한 저장 계약을 사용하며 Save는 debounce 대기 없이 저장을 요청한다. 기존 500ms debounce를 유지한다. 별도 수동 저장본, 영속 Draft 이중화 및 Version History를 선제 도입하지 않는다.

저장 실행과 상태 갱신은 명시적인 변경 및 Runtime 경계에서 관리한다. 렌더링 생명주기에 결합하지 않는다. 비동기 저장 완료가 더 최신 편집 내용을 덮어쓰거나 최신 상태를 저장 완료로 오인하게 해서는 안 된다. Reset은 Authoring의 문서 변경 계약과 History 및 Autosave 정책을 따른다. Preview Apply 및 두 Export 계약은 로컬 저장과 독립적으로 실행한다. 문서 전환과 저장 실패의 상위 정책은 Product Behavior/Constraints §5.4를 따른다. Reset 기본 구성 및 Override 범위는 Product Behavior §5.1을 따른다. 구체적인 저장 순서, 실패 복구 실행 및 Reset 자료구조는 후속 상세 설계에서 결정한다.

## 19. History Transaction과 문서 변경 경계 (합의, 2026-12-03)

[Product Behavior](../product/behavior.md) §5.2 및 [Product Constraints](../product/constraints.md) §5.2를 따른다. History는 Authoring의 확정된 의미 있는 편집 변경을 대상으로 하는 Runtime Capability다. 공개 Application 변경 계약에서 편집 Transaction의 경계를 명시하고 History 기록 및 Undo/Redo를 렌더링 생명주기에 결합하지 않는다. 사용자 행동의 기록 단위와 Persistence 실행 단위를 구분한다. 복수 Block 변경의 원자성을 유지하며 실패한 구조 변경을 정상 History 항목으로 기록하지 않는다.

현재 열린 문서별 in-memory History를 최대 100 Transaction으로 제한하고 문서 전환/종료/새로고침 시 초기화한다. History 영속화 및 multi-document Undo는 범위에서 제외한다. 변경 전후 값의 typed operation 방식은 기존 Surface Contract의 권장안으로 유지하되 실제 자료구조, 병합 조건, Undo/Redo 실행 계약 및 저장 연계 검증은 후속 기술 설계에서 결정한다.

## 20. Document Import 검증 및 변경 경계 (합의, 2026-12-03)

[Product Behavior](../product/behavior.md) §5.3 및 [Product Constraints](../product/constraints.md) §5.3을 따른다. Portability는 외부 작업 파일의 파싱 및 Schema/Migration 처리를 지원한다. 구조적 유효성은 해당 Domain 규칙으로 검증하며 표현 참조 오류는 별도 진단으로 유지한다. Authoring의 공개 Application 변경 계약을 통해 검증된 문서 생성 또는 명시적으로 승인된 교체를 Persistence에 반영한다. 실패 및 취소 시 기존 문서를 변경하지 않는다. 예측 가능한 오류는 §12의 Result 정책을 따른다.

지원 Version 및 Migration 구현, 신규 ID/참조 처리, 활성 문서 교체와 History 및 저장 대기 작업의 정합성, 저장 실패 시 원자성의 세부 계약은 후속 기술 설계 대상이다. 손상 문서 복구 시스템을 초기 범위에 추가하지 않는다.

## 21. 문서 전환과 저장 완료의 실행 경계 (합의, 2026-12-03)

[Product Behavior](../product/behavior.md) §5.4 및 [Product Constraints](../product/constraints.md) §5.4를 따른다. Application은 문서 전환 요청과 현재 문서의 저장 상태를 조정한다. Persistence는 대기 중인 저장 실행 및 성공/실패 결과를 제공한다. 성공 결과는 전환 대상이 아닌 실제 저장한 문서 및 변경에 대응해야 한다. 저장 실패 시 전환을 보류하고 사용자의 Retry / Discard / Cancel 선택에 따라 처리한다. Discard 이후 지연된 저장 작업이 폐기된 변경을 다시 기록하지 않도록 실행 정합성을 유지한다. History는 전환이 실제 완료된 시점에 초기화한다.

실행 중 추가 편집 및 중복 전환 요청의 처리, 저장 작업 식별 및 동시성 제어, 브라우저 종료/새로고침 보호 방식은 후속 Runtime 설계 대상이다.

## 22. Evaluation의 현재 해석 결과와 이전 유효 Preview (합의, 2026-12-03)

[Product Behavior](../product/behavior.md) §6 및 [Product Constraints](../product/constraints.md) §6을 따른다. Theme Resolver의 현재 실패 Result와 Evaluation이 일시적으로 보유하는 마지막 유효 결과를 구분한다. Evaluation은 해당 평가 맥락의 마지막 유효 표현을 유지할 수 있으며 현재 결과의 무효성과 이전 결과 표시 여부를 Presentation에 전달한다. 이전 결과가 없으면 오류 화면을 표시한다. 현재 해석 성공 시 Preview를 갱신한다.

이전 유효 결과는 Authoring의 편집 정본 또는 Persistence의 저장 대상이 아니다. Design Export는 현재 대상과 조건의 유효한 해석 결과를 요구하며 이전 Preview를 성공 결과로 대체하지 않는다. 별도의 영속 Snapshot이나 평가 이력은 도입하지 않는다. 독립 Scope 격리, 이전 결과 보존 범위, 평가 맥락 전환, Inspector 표시 및 비동기 결과 식별의 상세 계약은 후속 설계에서 결정한다.

## 23. Inspector의 해석값 및 실제 적용값 검증 경계 (합의, 2026-12-03)

[Product Behavior](../product/behavior.md) §6.1 및 [Product Constraints](../product/constraints.md) §6.1을 따른다. Evaluation은 각 Domain의 정의와 해석 결과를 참조하고 지정된 요소 및 Scope의 실제 적용값을 브라우저 실행 경계에서 조회한다. Definition, Resolved Value, Computed Value 및 진단의 출처와 평가 조건을 구분하며 문서 정본을 중복 소유하지 않는다. 의도된 CSS Cascade, 표현 조건 및 정상적인 값 표기 차이를 고려하여 비교 가능한 계약을 검증한다. 검사 실패와 실제 불일치를 구분한다.

Inspector의 Subtab 및 정보 표시 상태는 Presentation의 책임이며 문서 Mutation 또는 History를 생성하지 않는다. 정보 그룹은 사용자의 검사 목적과 정보 간 관계를 기준으로 구성하며 내부 데이터 타입, Domain, Layer 구조와 일대일 대응을 강제하지 않는다. 구체적인 조회 계약, 값 정규화와 비교 규칙, 이전 유효 결과 식별, 정보 그룹 및 Subtab 구성은 후속 기술/Surface 설계에서 결정한다. 범용 DOM 검사 및 CSS 편집 엔진을 도입하지 않는다.

## 24. A/B Comparison의 공유 문서와 독립 표현 조건 (합의, 2026-12-03)

[Product Behavior](../product/behavior.md) §6.2 및 [Product Constraints](../product/constraints.md) §6.2를 따른다. Authoring의 동일 Composition을 A/B가 참조하며 Evaluation은 각 비교 측의 Theme, Mode, Density, Logical Viewport 및 Local Override 조건을 독립적으로 관리한다. 별도의 Composition 복제 및 동기화 모델을 도입하지 않는다. 각 측의 해석 결과, Scope, 진단 및 Inspector 조회는 해당 비교 맥락을 식별할 수 있어야 한다.

Split/Switch는 표시 방식이며 논리적 Viewport 및 해석 조건을 변경하지 않는다. 기존 브라우저 독립 viewport 및 Scope 검증 계약을 유지한다. 비교 조건의 제품 저장 범위는 Product Behavior §6.2를 따른다. 구체적인 상태 소유권, 물리 저장, 적용 명령, 실행 격리와 렌더링 계약은 후속 기술 설계에서 결정한다.

## 25. 진단 수준과 작업별 유효성 판단 (합의, 2026-12-03)

[Product Behavior](../product/behavior.md) §6.3 및 [Product Constraints](../product/constraints.md) §6.3을 따른다. 각 Domain은 소유한 규칙에 따른 기술적 유효성과 진단을 제공한다. Application은 실행 대상 작업의 유효성 조건에 따라 결과를 처리한다. Evaluation은 해당 진단과 실제 표현 검증 결과를 구분하여 제공한다. 단일 진단 수준을 모든 작업의 일괄 차단 조건으로 사용하지 않는다.

필수 접근성 검증의 적합 판정과 Resolution 성공을 구분한다. 기존 Asset Governance의 필수 검증 및 배포 차단 조건을 유지한다. 진단 및 검증 결과의 구체적 타입, 코드, 검사 범위, 실행 시점 및 자동/수동 검증 방식은 후속 설계에서 결정한다. 범용 진단 엔진 또는 독립 평가 이력 모델을 선제 도입하지 않는다.

## 26. Asset Governance 및 Distribution 실행 경계 (합의, 2026-12-03)

[Product Behavior](../product/behavior.md) §7 및 [Product Constraints](../product/constraints.md) §7을 따른다. Governance는 각 디자인 Domain에 적용되는 공통 정책이며 독립적인 Runtime Domain 또는 승인 시스템을 도입하지 않는다. 각 Domain은 자산 정의 및 metadata를 소유하며 Catalog와 Manifest는 해당 정본을 소비한다. Distribution은 Build/Release 경계에서 채널별 자격, 참조 완결성, 필수 검증 및 공개 계약을 확인한다. 소비 시점 참조와 완전히 해석된 빌드 시점 내부 참조를 구분한다.

Stable 승격 및 정식 편입을 독립된 사용자 결정으로 유지한다. Integration 검증 증거는 사용자 문서의 Evaluation History와 구분한다. 단일 Package의 SemVer, Changesets 및 정식/Experimental subpath 정책을 유지한다. 기존 Package Release Policy의 물리 출력 경로 및 명령은 재아키텍처의 상세 Distribution 설계에서 재검토하며 상위 정책을 변경하지 않는다. 실제 Publish, 구현 및 master 병합을 승인하는 합의가 아니다.

상위 Product Behavior 및 Constraints 분석의 Governance 이관을 완료했다. Use Case Inventory를 정리한 뒤 Mutation Shapes, State Ownership 및 Application Public API 설계로 이어간다.

## 27. 잔여 UX 계약과 후속 설계 경계 (합의, 2026-12-03)

[Product Behavior](../product/behavior.md) §§1.1, 2.4, 4.1, 5.1, 6.2 및 [Product Constraints](../product/constraints.md)의 대응 절을 따른다. Library 전달 및 Preset/Reset/Block 편집은 명시적 Authoring 변경 계약을 사용한다. 각 Domain의 유효성 규칙을 재사용하며 복수 Block 변경의 원자성을 유지한다. 후속 합의에 따라 Cut/Copy/Paste 및 문서 간 Block 복사는 초기 범위에서 보류한다. 비교 조건은 Composition에 귀속되는 평가 설정이며 문서 편집 History와 분리한다. Presentation의 Split/Switch Preference 및 일시적 검사 상태와 구분한다.

실제 Base Preset 참조, 세부 설정 병합 자료구조, Block ID/참조 처리, 비교 설정의 물리 저장 및 파일 교환, Library 전달 Payload는 Use Case Inventory 이후 Mutation Shapes, State Ownership 및 Application Public API 설계에서 구체화한다. 승인된 다섯 잔여 UX 계약을 이관했으며 새로운 Production 구현 또는 master 병합을 승인하지 않는다.

## 28. Use Case Inventory 수록 기준 (합의, 2026-12-03)

[Use Case Inventory](use-case-inventory.md) §1을 정본으로 한다. 의미 있는 Application 작업을 Mutation, Query, Runtime Operation으로 구분하고 Pure Function 및 Presentation Action을 별도의 Use Case ID 대상으로 삼지 않는다. 분류는 실행 Framework나 모든 함수에 대한 Application 래핑을 요구하지 않는다. 개별 작업 목록 및 책임 경계를 먼저 확정하고 구체적인 API 및 상태 계약은 후속 설계에서 결정한다.

## 29. Use Case Inventory 기준선 (합의, 2026-12-03)

[Use Case Inventory](use-case-inventory.md) §§3–11의 34개 작업을 후속 상세 설계의 기준선으로 사용한다. Library 전달은 기존 생성 및 편집 계약을 조합하고 저장 실패 복구는 저장 및 전환 계약에서 처리한다. History 및 Persistence의 상태는 읽기 계약으로 제공한다. 별도 Use Case ID를 추가하지 않는다. Mutation Shapes 및 State Ownership에서 변경 범위, 원자성, 실패 처리, 상태 소유권을 구체화한 뒤 Application Public API를 확정한다. 개별 미확정 제품 정책 및 기술 계약은 Inventory에 명시된 후속 설계 대상으로 유지하며 구현을 승인하지 않는다.
