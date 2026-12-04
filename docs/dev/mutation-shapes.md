# Mutation Shapes

- 상태: 분석 기준 및 Use Case Inventory의 25개 Mutation 논리 계약 확정 (2026-12-04; 위임된 세부 설계 포함); State Ownership / Application Public API / Runtime의 후속 상세 설계 대상 유지. 구현 승인 아님.
- 근거: [Development Architecture](architecture.md) §§3, 12, 18–22, [Use Case Inventory](use-case-inventory.md), [Product Behavior](../product/behavior.md), [Product Constraints](../product/constraints.md).

## 1. 분석 기준

| 항목 | 분석 책임 |
| --- | --- |
| Read Set | 변경 판단에 필요한 기존 상태 및 참조 데이터 |
| Decision Set | 변경 허용 조건, 해당 Domain 규칙, 변경 범위 및 No-op 판단 |
| Write Set | 실제 변경되는 정본 상태 |
| Atomicity | 부분적으로 반영되어서는 안 되는 논리적 변경 범위 |
| Execution & Follow-up | 변경에 수반되는 저장 및 후속 실행과 그 선후 관계 |
| Failure Handling | 실패 단계별 상태 보존 및 복구 정책 |

Domain의 검증 및 계산 규칙을 중복 정의하지 않는다. 분석 항목은 논리적 계약이며 공통 실행 Framework, 물리 Schema, TypeScript 타입, 함수 시그니처 또는 상태 관리 라이브러리를 확정하지 않는다.

### 1.1. 변경과 실행 경계

- Mutation Atomicity: 논리적으로 하나의 변경으로 보장해야 하는 상태 범위.
- History Transaction: 사용자가 Undo/Redo할 수 있는 의미 있는 편집 단위.
- Persistence Boundary: 실제 브라우저 저장 실행 및 영속화 범위.

세 경계의 일대일 대응을 강제하지 않는다. 메모리 상태 변경의 원자성이 브라우저 저장의 원자성을 보장한다고 가정하지 않는다. History 상태의 변경은 Write Set에서 식별하고 저장 요청 및 실행은 Execution & Follow-up에서 식별한다. Theme Resolution 등의 순수 파생 계산과 선언적 Preview 렌더링을 독립 정본 변경 또는 부수 효과로 취급하지 않는다. 실제 DOM 검사는 Runtime 실행으로 구분한다. 관련 일시적 상태의 정합성 처리는 필요한 변경 및 실행 경계에서 명시한다.

Autosave는 기존 Product Behavior §5.1의 500ms debounce 정책을 유지한다. 마지막 저장 대상 변경 이후 추가 변경이 없을 때 저장을 실행하며 명시적 Save 및 문서 전환은 해당 대기 시간을 생략한다. History Transaction과 저장 호출 횟수를 동일시하지 않는다.

### 1.2. No-op 및 실패

의미 있는 상태 변경 여부를 Decision Set에서 판단한다. 기존 상태와 동일한 변경은 No-op으로 처리하며 해당 요청 자체로 History를 추가하거나 신규 저장을 요청하거나 불필요한 파생 결과 무효화를 발생시키지 않는다. 기존 저장 대기 및 오류 상태는 유지한다.

최종 표현값이 같아도 명시적 Override 또는 참조 관계가 변경되면 의미 있는 변경으로 처리한다. 구조적 제약 위반은 No-op이 아닌 거부로 구분하고 기존 상태를 보존한다. Applied / No-op / Rejected는 분석상 결과 구분이며 공통 Result 타입 또는 비동기 저장 완료 계약의 확정이 아니다.

## 2. Document Lifecycle

### 2.1. 생성과 활성화의 실행 경계 (합의, 2026-12-03)

| Mutation | 책임 |
| --- | --- |
| CreateDocument | 신규 문서 생성 및 저장 |
| DuplicateDocument | 독립 문서 복제 및 저장 |
| OpenDocument | 활성 작업 문서 전환 |
| CloseDocument | 활성 작업 문서 해제 |

생성 및 복제는 활성화를 포함하지 않는다. UI는 사용자 행동에 따라 기존 Mutation을 조합한다. 새 문서 만들기는 CreateDocument → OpenDocument, 복제 후 열기는 DuplicateDocument → OpenDocument, 복제만 요청한 경우에는 DuplicateDocument를 실행한다. 생성 또는 복제에 성공한 뒤 OpenDocument가 실패하거나 취소된 경우에도 생성된 문서를 유지한다. 문서 전환은 기존 Product Behavior §5.4를 따른다. 복합 실행 전체를 하나의 원자적 Mutation으로 간주하지 않는다.

개별 Mutation의 상세 변경 및 실패 처리, Identity, 참조, History, 저장 실행 계약은 후속 합의 대상으로 유지한다.

### 2.2. CreateDocument (합의, 2026-12-03)

| 항목 | 계약 |
| --- | --- |
| Read Set | 문서 종류, 초기 구성, 필요한 참조 자산 및 기존 문서 Identity |
| Decision Set | 문서 종류별 초기 구성과 구조적 유효성 검증, 신규 Document ID 부여 |
| Write Set | 신규 Document |
| Atomicity | 완전한 초기 구조를 가진 문서 하나의 생성 |
| Execution & Follow-up | Debounce 없이 즉시 영속 저장; 성공 후 생성 완료 |
| Failure Handling | 저장 실패 시 생성 성공으로 처리하지 않으며 기존 문서를 보존 |

Theme은 초기 Theme 구성, Composition은 Root Container를 포함한다. 생성 자체는 History에 기록하지 않는다. 활성화는 §2.1을 따른다. 구체적인 초기 구성 및 Library 전달의 복합 실행 계약은 후속 설계에서 결정한다.

### 2.3. RenameDocument (합의, 2026-12-03)

| 항목 | 계약 |
| --- | --- |
| Read Set | 대상 문서, 기존 이름, 요청 이름 |
| Decision Set | 이름 유효성 및 No-op 판단; 이름 중복 허용 |
| Write Set | 대상 문서 이름 |
| Atomicity | 단일 문서 Metadata 변경 |
| Execution & Follow-up | 변경 저장 |
| Failure Handling | 유효하지 않은 이름은 거부하고 저장 실패는 명시적으로 표시 |

문서 ID 및 참조 관계를 유지한다. 이름은 Identity가 아니며 유일성을 요구하지 않는다. 이름 변경은 Document Lifecycle의 Metadata 변경으로 취급하고 편집 History에 기록하지 않는다. 이름 유효성의 상세 규칙 및 저장 실행 정합성은 후속 계약에서 결정한다.

### 2.4. DuplicateDocument (합의, 2026-12-03)

| 항목 | 계약 |
| --- | --- |
| Read Set | 원본 문서의 현재 작업 내용, 내부 및 외부 참조, Composition에 귀속된 A/B 비교 조건 |
| Decision Set | 원본의 구조적 유효성 검증 및 신규 Identity 부여 |
| Write Set | 독립적인 신규 Document 및 해당 Composition의 평가 설정 |
| Atomicity | 복제본 전체의 논리적 생성; 내부 참조 정합성 유지 |
| Execution & Follow-up | Debounce 없이 즉시 영속 저장; 성공 후 복제 완료 |
| Failure Handling | 원본 보존; 불완전한 복제본을 성공으로 처리하지 않음 |

| 복제 대상 | 처리 |
| --- | --- |
| Document ID | 신규 부여 |
| 이름 | 원본 이름 (복사본)을 기본 이름으로 제공; 중복 허용 |
| Theme 구성 / Composition 구조 | 현재 작업 상태 복제 |
| Block ID | 신규 부여 |
| 문서 내부 Block 참조 | 신규 ID 기준으로 갱신 |
| 외부 Theme Document 및 Library Asset 참조 | 유지 |
| A/B 비교 조건 | 복제 |
| History / Selection / 일시적 UI 상태 | 복제하지 않음 |

활성 문서의 복제 원본은 마지막 영속 저장본이 아닌 현재 작업 상태다. 복제 자체는 History에 기록하지 않는다. 활성화는 §2.1을 따른다. 평가 설정의 물리 저장 범위, 저장 원자성의 구현 및 ID 생성 방식은 후속 설계에서 결정한다.

### 2.5. DeleteDocument (합의, 2026-12-03)

| 항목 | 계약 |
| --- | --- |
| Read Set | 대상 문서, 참조 관계, 활성 문서 및 저장 상태 |
| Decision Set | 명시적 삭제 확인; 참조 영향 안내; 활성 여부 및 저장 실행 확인 |
| Write Set | 대상 문서 제거; 활성 대상이면 활성 문서 해제 및 해당 History 초기화 |
| Atomicity | 영속 삭제 성공 후 문서 제거와 관련 활성 상태를 논리적으로 일관되게 반영 |
| Execution & Follow-up | 대기 저장 무효화, 진행 중 저장과 삭제의 순서 보장, 영속 삭제, 관련 평가 재해석 |
| Failure Handling | 삭제 실패 또는 취소 시 기존 문서 및 작업 상태 보존; 필요한 저장 실행 정합성 유지 |

Theme 삭제는 기존 Composition의 참조를 유지하는 Preserve Reference 정책을 따른다. 참조 중인 Composition의 존재만으로 삭제를 차단하지 않는다. 삭제 확인 과정에서 영향을 안내하고, 삭제 후 누락된 참조는 Unresolved Reference로 표시한다. 자동 참조 교체 및 Cascade 삭제는 하지 않는다. 활성 문서 삭제 성공 시 다른 문서를 임의로 열지 않는다. 삭제는 편집 History에 기록하지 않는다. 휴지통 및 삭제 복구는 초기 범위에서 제외한다.

삭제 이후 지연된 저장이 삭제 문서를 다시 생성하지 않도록 보장한다. 구체적인 저장 취소, 실패 후 저장 재개 및 동시성 제어는 Runtime 설계에서 결정한다.

Document Lifecycle은 디자인 자산의 편집 및 평가를 지원하는 보조 기능으로 유지한다. 필요한 문서 보존 및 변경 정합성에 집중하며 별도의 고도화된 문서 관리 기능을 선제 설계하지 않는다.

### 2.6. OpenDocument (합의, 2026-12-03)

| 항목 | 계약 |
| --- | --- |
| Read Set | 대상 문서, 현재 활성 문서, 저장 상태 및 History |
| Decision Set | 대상 문서 유효성 및 전환 가능 여부; 동일 문서 요청은 No-op |
| Write Set | 활성 문서 및 관련 작업 상태; 전환 완료 시 History 초기화 |
| Atomicity | 대상 문서 복원과 현재 문서의 저장 정합성이 확보된 뒤 활성 작업 맥락을 전환 |
| Execution & Follow-up | 현재 문서의 대기 저장 즉시 실행 또는 진행 저장 완료 확인; 대상 복원 및 평가/Selection 정합성 처리 |
| Failure Handling | 실패 또는 취소 시 기존 활성 작업 맥락 유지; 저장 실패는 Retry / Discard / Cancel 정책 적용 |

### 2.7. CloseDocument (합의, 2026-12-03)

| 항목 | 계약 |
| --- | --- |
| Read Set | 현재 활성 문서, 저장 상태 및 History |
| Decision Set | 종료 가능 여부; 활성 문서가 없으면 No-op |
| Write Set | 활성 문서 해제 및 관련 작업 상태 정리; 종료 완료 시 History 초기화 |
| Atomicity | 저장 정합성이 확보된 뒤 활성 작업 맥락 종료 |
| Execution & Follow-up | 현재 문서의 대기 저장 즉시 실행 또는 진행 저장 완료 확인; 일시적 작업 상태 정리 |
| Failure Handling | 저장 실패는 Retry / Discard / Cancel 정책 적용; 종료 실패 또는 취소 시 작업 맥락 유지 |

### 2.8. 공통 전환 계약 (합의, 2026-12-03)

OpenDocument와 CloseDocument는 Product Behavior §5.4 및 Architecture §21의 저장 정합성 정책을 공유한다. 저장 완료 상태에서는 별도 저장 대기 없이 전환 또는 종료한다. 저장 대기 및 진행 상태에서는 최신 변경의 저장 성공을 확인한다. 명시적 Discard는 기존 정책에 따라 저장되지 않은 변경만 폐기하는 예외 경로다. History 초기화는 실제 전환 또는 종료 완료 시점에 수행한다.

전환 및 종료가 진행되는 동안 추가 편집과 중복 전환 요청의 실행을 제한한다. 별도 전환 Queue 및 복잡한 문서 Session 관리 체계를 선제 도입하지 않는다. 저장 실행 식별, Discard의 지연 저장 무효화 및 구체적 동시성 제어는 Runtime 설계에서 결정한다.

## 3. Theme Authoring (확정, 2026-12-03; 위임된 세부 설계 포함)

Product Behavior §§2, 5, 6 및 Architecture §§9–13, 18–19, 22를 정본으로 한다. 기존 정책의 세부 실행 경계는 책임 영역 단위로 구체화한다. 제품 동작, 핵심 Domain 의미, Architecture 원칙 또는 기능 범위에 실질적 영향을 주는 신규 결정은 별도 사용자 합의 대상으로 유지한다.

### 3.1. 공통 변경 계약

각 작업은 대상 Theme Document와 필요한 Library 정의를 읽고 해당 Domain의 순수 규칙을 활용하여 변경 후보를 판단한다. 구조적으로 유효한 변경만 Authoring 정본에 반영한다. 표현 참조 오류는 편집 자체의 거부 조건이 아니며 Resolution 및 Evaluation에서 기존 정책에 따라 진단한다. Library 원본, 다른 사용자 문서 및 Preview 조건은 직접 변경하지 않는다.

의미 있는 확정 편집은 문서 변경과 해당 History 기록이 논리적으로 일치해야 한다. 연속 입력의 기록 경계는 Product Behavior §5.2를 따른다. Autosave를 요청하며 Resolution은 변경된 문서 및 평가 조건을 입력으로 사용하는 순수 계산으로 유지한다. Preview는 선언적으로 결과를 소비한다. 저장 실패는 정상적인 편집을 되돌리지 않고 저장 실패 상태를 제공한다. 거부된 변경과 No-op은 §1.2를 따른다. 공통 실행 Framework를 요구하지 않는다.

### 3.2. 개별 Mutation Shapes

아래 표의 각 작업은 §3.1의 공통 Read/Decision/Write 및 실패 계약을 함께 적용한다. History 변경은 의미 있는 확정 편집에 한정하여 공통 Write Set에 포함한다.

| Mutation | Read Set | Decision Set | Write Set | Atomicity |
| --- | --- | --- | --- | --- |
| ApplyThemePreset | 현재 구성, 대상 Preset 정의 및 적용 범위, 명시적 설정과 Override | 전체/부분 교체, 권장 설정 충돌 및 명시적 선택 우선 정책 | 대상 Preset 구성 및 필요한 참조, 해당 범위의 기존 구성; 전체 적용 시 Base Preset 참조 | 전체 적용 결과 하나; 기존 Override 보존 |
| ChangeThemeConfiguration | 현재 Foundation 구성, 요청 설정, 관련 Foundation 정의 및 권장 구성 | 대상 축의 선택/직접 구성 유효성, 권장 설정 우선순위 | 지정된 Foundation 구성 및 그 변경에 필요한 권장 구성 입력 | 명시적 변경과 그에 수반되는 권장 구성 변경 전체 |
| ChangeSemanticMapping | 현재 Mapping, Semantic Token 정의 및 참조 대상 | Mapping 대상 및 구조 검증, 표현 참조 진단 구분 | 지정 Semantic Mapping | 요청된 Mapping 변경 전체 |
| ChangeModeConfiguration | 대상 Mode 정의, 현재 Mode별 구성 및 관련 디자인 정의 | 지원 Mode 및 해당 구성의 유효성 | 지정 Mode의 변경 구성 | 해당 Mode의 요청 변경 전체 |
| SetThemeOverride | 현재 Override, 대상 Token/설정 정의 및 요청 값 | 허용된 Override 대상과 값 구조 검증 | 지정 명시적 Override | 요청된 Override 변경 전체 |
| ResetThemeConfiguration | 현재 구성, Reset 범위, 현재 Base Preset 및 관련 기본 정의 | Value/Section/Theme 또는 대상 Mode 설정의 기존 Reset 정책, 전체 Theme 확인 | 지정 범위의 구성 및 제거 대상 Override | 지정 범위 초기화 전체 |

| Mutation | Execution & Follow-up | Failure Handling |
| --- | --- | --- |
| ApplyThemePreset | 공통 실행; 전체 또는 부분 적용 한 번을 History 1 Transaction으로 기록 | 구조 위반 거부; 적용 후 발생한 표현 참조 오류는 보존 및 진단 |
| ChangeThemeConfiguration | 공통 실행; 연속 입력은 기존 History 병합 정책 적용 | 구조 위반 거부; 기존 Mapping 및 Override를 임의 제거하거나 치환하지 않음 |
| ChangeSemanticMapping | 공통 실행 | 구조 위반 거부; 표현 참조 오류는 보존 및 진단 |
| ChangeModeConfiguration | 공통 실행; 해당 Mode 정의의 변경만 반영 | 구조 위반 거부; 다른 Mode 및 Preview 선택 조건 유지 |
| SetThemeOverride | 공통 실행 | 구조 위반 거부; 표현 참조 오류는 보존 및 진단 |
| ResetThemeConfiguration | 공통 실행; Reset 1회는 History 1 Transaction | 취소 또는 구조 위반 시 기존 구성 유지; 필요한 Base Preset을 확인할 수 없는 Reset은 임의 기본값 치환 없이 실패 사유 제공 |

### 3.3. 구성 및 적용의 세부 원칙

Preset의 직접 교체 범위와 부수적인 권장 구성 범위를 구분한다. 명시적 선택과 권장 구성을 해석 시 구분할 수 있어야 한다. 동일 수준 권장 구성의 마지막 적용 우선 규칙은 결정적인 해석 입력으로 표현한다. 범용 deep merge 및 적용 이력 엔진은 도입하지 않는다. 실제 자료구조는 후속 설계 대상이다.

Mode 정의 변경은 현재 Preview의 Mode 선택을 변경하지 않는다. Override는 명시적 변경으로 유지하고 제거는 Reset 계약을 사용한다. Reset Value는 해당 명시적 변경을 제거한다. Reset Section/Theme은 현재 Base Preset 기준으로 지정 범위를 초기화하고 범위 내 Override를 제거한다. 범위 밖 설정, Document ID 및 이름을 보존한다. Mode 설정 초기화는 해당 Mode의 변경 설정에 한정한다. Mode별 Override의 상세 표현 및 지원 범위는 기존 Mode 정책의 후속 설계 대상으로 유지한다.

### 3.4. Base Preset 참조 (합의, 2026-12-03)

Base Preset은 Library의 Theme Preset Identity를 참조한다. 적용 당시 Preset 구성을 별도의 Snapshot으로 중복 보존하지 않는다. Library 정의 변경 시 해당 Preset을 참조하는 Theme Document의 상속값이 변경될 수 있다. 사용자 명시적 구성 및 Override의 우선순위는 유지한다.

전체 Theme Preset 적용 시 Base Preset 참조를 교체하고 전체 Theme 구성 교체 정책을 적용한다. 부분 Preset 적용 시 Base Preset 참조를 유지한다. Reset Section/Theme은 현재 Base Preset 정의를 기준으로 해당 범위의 명시적 변경을 초기화한다. Reset Value는 해당 명시적 변경의 제거로 처리한다. Base Preset이 누락된 경우 참조를 임의 교체하지 않으며 해당 정의가 필요한 Reset의 실패 사유를 제공한다.

Preset 버전별 Snapshot, 독립 Preset 버전 관리 시스템 및 복구 시스템은 도입하지 않는다. 참조의 물리 표현, API 및 상태 관리 구현은 후속 설계 대상으로 유지한다.

## 4. Composition Authoring (확정, 2026-12-04; 위임된 세부 설계)

Product Behavior §§3–5, Product Constraints §§3–5, Architecture §§12, 16, 18–19, Use Case Inventory §6 및 Workbench Surface Contract §§5, 8을 근거로 한다. 초기 Playground의 디자인 자산 조합 및 검증 목적을 유지한다.

### 4.1. 공통 변경 계약

대상 Composition Document의 현재 Block 구조와 요청 대상을 기준으로 변경 후보를 계산한다. Composition의 구조 규칙과 Pattern의 공개 Slot/Variant 계약을 재사용한다. 대상 존재, Identity 유일성, 단일 Root Container, 부모/자식 관계, 순환 방지 및 Slot 허용 관계를 검증한다. Presentation의 Action 활성화 및 DnD 사전 검사만으로 변경 검증을 대체하지 않는다.

복수 Block에 대한 요청은 전체 변경 후보를 검증하고 모두 반영하거나 모두 거부한다. 유효한 일부 대상만 조용히 반영하지 않는다. 구조적 무결성 위반과 표현 참조 오류를 구분한다. 구조적으로 유효한 기존 표현 참조 오류는 보존한다. 변경에 필요한 Slot 등 구조 규칙을 확인할 수 없다면 해당 구조 변경은 거부한다. 미적 권장 조합을 강제하지 않으며 기술적 무효성과 필수 접근성 검증 실패는 정상적인 표현 결과로 판정하지 않는다.

의미 있는 확정 편집은 문서 변경과 History 기록이 논리적으로 일치하도록 반영한다. 단일 구조 편집 및 복수 Block 편집은 각각 1 Transaction으로 기록한다. 연속 속성 입력은 기존 History 병합 정책을 따른다. Autosave는 500ms debounce를 적용한다. 저장 실패 시 편집 및 History를 유지하고 실패 상태를 제공한다. 거부 및 No-op은 §1.2를 따른다.

Theme Document, Library 원본, A/B 비교 조건을 직접 변경하지 않는다. 양쪽 Preview는 동일한 변경 결과를 독립 평가 조건에서 소비한다. Selection은 문서 정본 및 History와 분리하여 §4.4의 정합성 정책을 따른다.

### 4.2. 개별 Mutation Shapes

아래 작업에는 §4.1의 공통 계약을 적용한다. History 변경은 의미 있는 확정 편집의 공통 Write Set에 포함한다.

| Mutation | Read Set | Decision Set | Write Set | Atomicity |
| --- | --- | --- | --- | --- |
| AddBlocks | 대상 부모/Slot/삽입 위치, 추가할 Block 정의 및 하위 구조 | 신규 Identity, 삽입 위치 및 구조/Slot 유효성 | 신규 Block 및 하위 구조, 대상 자식 순서 | 요청된 전체 Block 삽입 |
| ChangeBlockConfiguration | 대상 Block, 현재 속성 및 Layout, 관련 정의 | 대상별 변경 가능 속성 및 구조 유효성 | 지정 Block 속성 및 Layout 구성 | 전체 요청 속성 변경; 기존 Identity와 하위 구조 유지 |
| ChangeBlockVariant | 대상 UiPatternBlock, Recipe 및 Variant Axis/Preset 정의 | 해당 Recipe의 축/값 및 조합 규칙, 구조 제약과 표현 진단 구분 | 지정 Block의 Variant 구성 | 전체 Variant 변경; 기존 Identity와 하위 구조 유지 |
| MoveBlocks | 대상 Block, 원본 부모/Slot/순서, 목적 위치 | Root 및 순환 방지, 대상 정규화, 목적 Slot 및 최종 구조 검증 | 원본 및 목적 부모의 자식 관계와 순서 | 전체 이동; 모든 기존 Block Identity 유지 |
| DuplicateBlocks | 대상 Block 및 하위 구조, 내부/외부 참조, 원본 위치 | 복제 대상 정규화, 신규 Identity, 참조 갱신 및 삽입 유효성 | 신규 하위 구조 및 해당 부모/Slot의 자식 순서 | 전체 복제 및 참조 갱신 |
| DeleteBlocks | 대상 Block 및 하위 구조, 부모 관계 및 관련 참조 | Root 보호, 대상 정규화, 삭제 후 구조 검증 | 대상 및 하위 구조 제거, 부모 자식 관계 정리 | 전체 삭제 |
| WrapBlocks | 동일 부모/Slot의 대상 Block 및 순서, 신규 Container 구성 | 연속된 형제 범위, 신규 Container/Slot 허용 및 최종 구조 검증 | 신규 Container, 기존 부모 자식 순서, 대상 Block의 부모 관계 | Container 생성 및 전체 재배치 |
| UnwrapBlocks | 대상 Container, 부모/Slot, 자식 순서 | Root 보호, Container 유형, 대상 간 중첩 여부, 상위 Slot 허용 및 최종 구조 검증 | 대상 Container 제거, 자식의 상위 부모 관계와 순서 | 전체 Container 해제 및 자식 재배치 |

| Mutation | Execution & Follow-up | Failure Handling |
| --- | --- | --- |
| AddBlocks | 공통 실행; 추가된 최상위 Block 선택 | 위치/Slot 또는 구조 위반 시 추가 전체 거부 |
| ChangeBlockConfiguration | 공통 실행; 기존 선택 유지 | 허용되지 않는 속성/구조 변경 거부; 하위 Block 임의 제거 금지 |
| ChangeBlockVariant | 공통 실행; 기존 선택 유지 및 표현 재평가 | 정의되지 않은 축/값 등 구조 위반 거부; 표현상 무효성은 기존 진단 계약 적용; Slot 위반을 자식 삭제로 해결하지 않음 |
| MoveBlocks | 공통 실행; 이동 대상 선택 유지 | 유효하지 않은 목적지 및 순환 발생 시 전체 거부; 동일 위치/순서 No-op |
| DuplicateBlocks | 공통 실행; 신규 복제 Block 선택 | 복제 또는 참조 갱신 실패 시 원본 보존 및 전체 거부 |
| DeleteBlocks | 공통 실행; 삭제된 선택 및 검사 대상 정리 | Root 또는 결과 구조 위반 시 전체 거부 |
| WrapBlocks | 공통 실행; 신규 Container 선택 | 비연속/상이한 부모 또는 Slot 위반 시 전체 거부 |
| UnwrapBlocks | 공통 실행; 상위로 이동한 자식 선택 | Root/중첩 대상/Slot 위반 시 전체 거부; 자식 임의 삭제 금지 |

### 4.3. Identity, 대상 정규화 및 구조 변경

- Add/Duplicate는 새로 생성되는 모든 Block에 신규 Identity를 부여한다. 복제하는 전체 대상 집합의 기존 ID와 신규 ID의 대응을 기준으로 복제 집합 내부 참조를 갱신한다. 복제 범위 밖의 유효한 기존 Block 참조 및 Library/Theme 참조는 유지한다. 문서 간 복사는 도입하지 않는다.
- Move, Duplicate, Delete는 중복 대상 ID를 제거하고 선택 대상에 조상이 포함되면 그 하위 선택을 별도 작업 대상으로 중복 처리하지 않는다. 존재하지 않는 요청 대상은 조용히 제외하지 않는다. 복수 이동은 원본 문서의 구조적 순서를 유지하며 목적 위치는 원본 제거 이후의 최종 구조를 기준으로 일관되게 판단한다.
- Duplicate는 각 최상위 원본 바로 뒤에 해당 복제본을 삽입한다. 복제 순서는 원본 문서 순서를 기준으로 결정한다.
- Root는 삭제, 이동, 복제, Wrap 및 Unwrap의 대상이 될 수 없다. Root의 허용된 Layout/구성 변경 및 자식 추가는 가능하다.
- Wrap은 동일 부모의 동일 Slot 또는 자식 목록에서 연속된 형제 Block만 대상으로 한다. 신규 Container는 선택 범위의 기존 위치를 차지하며 자식 순서와 Identity를 보존한다.
- Unwrap은 Root가 아닌 Container를 대상으로 한다. 서로 조상/하위 관계인 Container의 동시 Unwrap은 초기 범위에서 거부한다. 각 Container의 기존 위치에 자식을 순서대로 배치하며 자식 Identity를 보존한다. 빈 Container의 Unwrap은 해당 Container 제거로 처리한다.
- 구조적으로 필요한 참조의 무결성을 해치는 삭제/해제/이동은 거부한다. 표현 참조 오류는 기존 정책에 따라 보존 및 진단한다. 실제 참조 유형별 세부 검증은 Domain 모델의 공개 계약에서 정의하며 범용 참조 그래프 엔진을 선제 도입하지 않는다.

### 4.4. Selection 및 일시적 상태 정합성

Canvas와 Structure Tree는 하나의 Selection을 공유한다. Mutation 성공 이후 Add/Duplicate는 신규 최상위 Block, Wrap은 신규 Container, Unwrap은 상위로 이동한 자식을 선택하는 기본 UX를 적용한다. Move 및 속성/Variant 변경은 유효한 기존 선택을 유지한다. Delete는 제거된 Block 및 하위 Block을 Selection에서 제외하며 남은 선택이 없으면 선택을 해제한다. Selection anchor와 검사 대상이 더 이상 유효하지 않으면 정리한다.

Selection 갱신은 성공한 변경 결과에 대한 명시적 Presentation 상태 조정이며 문서 정본 또는 History 기록에 포함하지 않는다. 실패 및 No-op에서는 기존 Selection을 유지한다. Undo/Redo 이후에도 존재하는 선택만 유지하며 삭제되거나 복원된 Block의 과거 선택 이력을 별도로 복원하지 않는다. Edit/Preview 전환 시 유효한 Edit Selection 복원이라는 기존 Surface 계약을 유지한다.

### 4.5. 검증 및 후속 경계

구조적 검증의 필수 사례는 Root 보호, 순환 이동, Slot 불허, 복수 변경 중 일부 실패, 복제 ID 충돌 및 내부 참조 갱신, Wrap/Unwrap 순서 보존, No-op, History 단위 및 Selection 정합성이다. 저장 실패는 편집 실패와 구분한다.

자율 결정한 세부 정책은 대상 정규화, 결정적 순서, Root 구조 변경 보호, 신규 Identity, 중첩 Unwrap 제한 및 변경 후 Selection 기본 동작이다. 기존 기능 범위를 확대하지 않는다. 구체적 Block Schema, ID 생성 방식, 참조 유형, 명령 입력 형식, 상태 소유 위치 및 UI Focus 처리는 후속 설계 대상으로 유지한다.

## 5. Evaluation (확정, 2026-12-04; 위임된 세부 설계)

Product Behavior/Constraints §6, Architecture §§22–25, Use Case Inventory §7 및 Workbench Surface Contract §6을 따른다.

| Mutation | Read Set | Decision Set | Write Set | Atomicity |
| --- | --- | --- | --- | --- |
| ApplyPreviewTheme | 대상 Scope와 평가 맥락, 현재 Theme 선택, 요청 Theme 정의/참조 | 대상 Scope 및 선택 계약 검증; No-op 판단; 구조적으로 유효한 표현 참조 오류와 변경 거부 조건 구분 | 지정 Scope의 Theme 선택 조건 | 명시적으로 요청한 대상 Scope 전체의 선택 변경 |
| ChangePreviewCondition | 대상 Scope의 현재 조건, 요청 조건, 관련 표현 계약 | Mode/Density/Logical Viewport/Local Override의 대상별 허용 조건 및 No-op 판단 | 지정 Scope의 요청 표현 조건 | 명시적으로 요청한 조건 변경 전체 |

| Mutation | Execution & Follow-up | Failure Handling |
| --- | --- | --- |
| ApplyPreviewTheme | 변경된 조건으로 Resolution 및 선언적 렌더링; Composition에 귀속된 비교 설정이면 저장 요청 | 허용되지 않는 대상/구조 변경은 전체 거부; 유효한 조건 변경 후 Resolution 실패는 조건을 보존하고 진단 및 이전 유효 Preview 정책 적용 |
| ChangePreviewCondition | 변경된 조건을 소비하는 해석/렌더링/검사 계약 갱신; Composition에 귀속된 비교 설정이면 저장 요청 | 허용되지 않는 조건 변경은 전체 거부; Resolution 실패 및 실제 검사 실패를 구분하고 현재 조건과 이전 결과를 혼동하지 않음 |

### 5.1. Scope 및 평가 결과 정합성

Scope는 평가 맥락(대상 문서 또는 Library Specimen 등)과 해당 표현 Scope를 구분하는 안정적 논리 Identity를 사용한다. A/B는 동일 Composition을 참조하며 조건과 결과를 독립 관리한다. A/B 동시 적용을 명시적으로 요청한 경우 전체 조건 변경을 원자적으로 반영한다. Shell이나 다른 Scope로 암묵적으로 전파하지 않는다. Split/Switch는 변경 대상이 아니다.

현재 해석 결과는 문서 및 조건에서 파생되며 별도의 편집 정본이 아니다. 이전 유효 Preview는 동일 평가 맥락 및 Scope에서만 일시적으로 보존한다. 문서/Specimen 등 평가 대상의 교체 또는 Scope 종료 시 이전 결과를 재사용하지 않는다. 같은 맥락의 조건 변경은 기존 유효 결과를 실패 표시와 함께 유지할 수 있다. 이전 결과의 적용 조건 및 현재 실패 상태를 구분한다. 현재 해석이 성공하면 해당 Scope의 마지막 유효 결과를 갱신한다.

검사 결과는 검사 대상, Scope, 실제 렌더링 상태 및 조건과 대응해야 한다. 문서/조건/대상 변경으로 기존 검사 결과가 현재 상태에 대응하지 않으면 무효화하거나 이전 결과로 명시한다. 비동기 실행의 늦은 결과를 현재 결과로 반영하지 않는다. 자동 재검사 시점, 실행 식별 및 캐시 구현은 Runtime에서 결정한다. GetEvaluationResult는 읽기 계약, InspectTarget은 실제 브라우저 검사 실행 계약으로 유지한다.

### 5.2. 저장 및 실패 경계

Composition의 A/B 비교 조건만 Composition에 귀속되는 영속 평가 설정으로 관리한다. Library 및 기타 일시적 Scope의 평가 조건을 별도 영속 문서로 만들지 않는다. 비교 설정 변경은 문서 편집 History에서 제외하며 기존 저장 요청 및 정합성 정책을 활용한다. 저장 실패 시 변경된 비교 설정을 보존하고 실패 상태를 제공한다. 물리 저장 단위와 파일 교환의 세부 계약은 State Ownership 및 Portability 상세 설계에서 결정한다. 평가 결과, 검사 결과, Selection 및 실제 UI interaction 상태는 저장하지 않는다.

## 6. History (확정, 2026-12-04; 위임된 세부 설계)

Product Behavior/Constraints §§5.1–5.2, Architecture §§18–19, Use Case Inventory §8 및 Workbench Surface Contract §7.2를 따른다.

| Mutation | Read Set | Decision Set | Write Set | Atomicity |
| --- | --- | --- | --- | --- |
| UndoEdit | 현재 활성 문서, 현재 편집 상태, Undo 가능한 Transaction 및 History 위치 | 현재 문서의 이력인지 확인; 해당 변경의 역적용 및 결과 구조 검증 | 해당 문서의 편집 내용과 History 위치 | 하나의 Transaction 전체 취소 및 History 이동 |
| RedoEdit | 현재 활성 문서, 현재 편집 상태, Redo 가능한 Transaction 및 History 위치 | 현재 문서의 이력인지 확인; 해당 변경의 재적용 및 결과 구조 검증 | 해당 문서의 편집 내용과 History 위치 | 하나의 Transaction 전체 복원 및 History 이동 |

| Mutation | Execution & Follow-up | Failure Handling |
| --- | --- | --- |
| UndoEdit | Autosave 요청, 파생 결과 갱신 및 유효한 Selection 정리; 별도 History 항목 생성 금지 | 적용 불가 또는 구조 위반 시 문서와 History 유지; 저장 실패는 편집 취소 실패와 구분 |
| RedoEdit | Autosave 요청, 파생 결과 갱신 및 유효한 Selection 정리; 별도 History 항목 생성 금지 | 적용 불가 또는 구조 위반 시 문서와 History 유지; 저장 실패는 편집 복원 실패와 구분 |

### 6.1. 기록과 병합 경계

현재 열린 문서의 in-memory History만 유지하며 최대 100 Transaction으로 제한한다. 한도를 넘으면 가장 오래된 이력을 제거한다. Undo 후 의미 있는 신규 확정 편집이 발생하면 해당 Redo 분기를 제거한다. 실패, No-op, 이름 변경, 평가 조건 변경, 저장 및 UI 조작은 Redo 분기를 제거하지 않는다.

Slider/Color의 연속 조작은 조작 완료 시 하나의 Transaction으로 기록한다. 텍스트 등 연속 입력 병합은 동일 문서, 동일 필드 및 동일 편집 맥락의 연속된 변경에 한정한다. 다른 편집 행동, Undo/Redo, 작업 문서 전환 또는 명시적 편집 종료로 병합 경계를 끊는다. 구체적 시간 기준과 미확정 Control 입력의 Commit/Cancel 정합성은 후속 State Ownership/Runtime에서 결정한다. History 병합 시간과 Autosave debounce를 동일한 실행 경계로 간주하지 않는다.

Undo/Redo는 편집 대상 값 및 구조만 취소/복원한다. Document Identity, 이름, A/B 평가 조건, 저장 상태 및 UI Selection을 이전 편집 시점의 값으로 덮어쓰지 않는다. 복원되는 Block의 Identity는 해당 편집 변경의 취소/복원 의미에 따라 보존한다. 구조적 검증 및 표현 참조 오류 허용 정책은 동일하게 적용한다. 전환/종료/새로고침/활성 문서 Import 교체 완료 시 History를 초기화한다. 물리 자료구조와 구체적인 변경 전후 표현은 후속 설계 대상이다.

## 7. Portability (확정, 2026-12-04; 위임된 세부 설계)

Product Behavior/Constraints §§5–5.4, Architecture §§17, 20–21 및 Use Case Inventory §10을 따른다.

### 7.1. ImportDocument

| 항목 | 계약 |
| --- | --- |
| Read Set | 외부 작업 파일, 지원 Schema/Migration 계약, 관련 디자인 정의, 기존 문서 Identity 및 충돌 대상의 현재 작업/저장 상태 |
| Decision Set | 파싱, Version 검사, 승인된 Migration, 구조 검증 및 표현 참조 진단; ID 충돌 시 명시적 신규 생성/교체 선택; 교체 대상의 문서 종류 및 저장 정합성 확인 |
| Write Set | 신규 또는 명시적 교체 대상 Document 및 해당 문서에 귀속되는 영속 평가 설정; 활성 대상 교체 성공 시 현재 작업 상태 교체 및 History 초기화 |
| Atomicity | 검증된 문서의 완전한 신규 생성 또는 교체; 영속 실행 성공 후 일관된 작업 상태 반영 |
| Execution & Follow-up | Debounce 없이 즉시 저장; 교체 대상의 대기/진행 저장을 조정하여 이전 상태가 다시 저장되지 않게 함; 활성 교체 성공 시 관련 평가/Selection 정합성 갱신 |
| Failure Handling | 파싱/Version/구조 오류, 취소 및 저장 실패 시 기존 문서와 History 및 원본 파일 보존; 표현 참조 오류는 허용 및 진단 |

신규 생성은 CreateDocument의 저장 및 활성화 분리 정책을 재사용한다. 충돌하지 않는 Import 문서의 Identity는 보존한다. 신규 ID를 선택한 경우 새 Document Identity를 부여하고 변경된 Identity에 대한 내부 참조만 필요한 범위에서 갱신한다. 외부 Theme/Library 참조를 임의 수정하지 않는다. 기존 문서 교체는 같은 문서 종류의 명시적 대상에 한정한다. 다른 종류의 Identity 충돌은 신규 생성으로 해소할 수 있으며 암묵적으로 종류를 교체하지 않는다.

활성 문서 교체는 기존 작업 내용을 덮어쓰는 행동임을 명시적으로 확인한다. 저장되지 않은 변경의 폐기는 별도 명시적 동의 없이 수행하지 않는다. 대상의 추가 편집과 중복 교체 요청을 실행 중 제한한다. 교체 실패/취소 시 기존 문서 및 History를 유지하고 필요한 저장 작업을 다시 조정한다. 이전 비동기 저장이 교체 완료 문서를 덮어쓰지 않게 한다. 구체적 저장 취소 및 직렬화 방식은 Runtime에서 결정한다.

활성 문서 교체는 기존 활성 Identity의 작업 원본을 교체하는 것이며 새 Preview Theme 적용을 의미하지 않는다. 해당 문서를 소비하는 Scope는 기존 명시적 선택 조건을 유지하고 새로운 문서 내용을 해석한다. Composition에 귀속된 평가 설정의 복원 및 파일 교환 범위는 후속 State Ownership/Portability 계약에서 결정한다. 비활성 문서의 Import는 기존 활성 문서 및 History를 변경하지 않는다.

ExportDocument와 ExportDesign은 Runtime Operation으로 유지한다. 현재 작업 원본의 파일 산출과 현재 유효한 디자인 해석 결과의 산출을 구분한다. 저장 성공을 Export의 전제 조건으로 추가하지 않는다. 지원 Design Export 형식 및 Composition 외부 산출물의 제공 범위는 별도 설계 대상으로 유지한다.

## 8. 변경 및 실행 경계 검토 (2026-12-04)

| 책임 영역 | Mutation 수 | 정본 |
| --- | ---: | --- |
| Document Lifecycle | 6 | §2 |
| Theme Authoring | 6 | §3 |
| Composition Authoring | 8 | §4 |
| Evaluation | 2 | §5 |
| History | 2 | §6 |
| Portability | 1 | §7 |
| 합계 | 25 | |

의미 있는 작업에 대한 Use Case Inventory의 25개 Mutation을 모두 대응시킨다. 추가 Mutation 또는 중복 제거가 필요한 책임은 확인되지 않았다. SaveDocument, ExportDocument, ExportDesign, InspectTarget은 Runtime Operation으로 유지하며 5개 Query 및 기존 읽기 계약을 유지한다. Foundation 생성/Resolution/구조 검증은 Domain 순수 규칙을 재사용한다. Selection, Split/Switch 등 Presentation Action은 독립 Mutation ID를 추가하지 않는다.

### 8.1. Library 전달 및 실행 조합

Library → Workbench의 신규 문서 전달은 필요한 초기 구성을 하나의 유효한 신규 문서로 구성하여 CreateDocument의 생성 원자성을 재사용한다. 기존 문서 전달은 해당 Authoring 변경 계약을 사용한다. 하나의 전달 행동에서 복수 설정/Block 변경이 필요할 경우 각 변경 규칙을 적용한 전체 후보를 검증하고 하나의 의미 있는 편집 및 History 경계로 반영한다. 부분 적용을 성공으로 처리하지 않는다. 전달 대상 및 덮어쓰기 범위는 명시적 선택을 따른다. 범용 조합 실행 Framework 및 신규 Transfer Use Case는 도입하지 않는다. 구체적인 Payload와 복합 호출 계약은 Application Public API에서 결정한다.

### 8.2. 후속 설계 경계 및 검증 기준

- State Ownership: 문서 편집 정본, 미확정 Control 입력, 활성 작업 맥락, History, 저장 상태, 평가 조건/결과, Selection 및 Presentation 상태의 단일 소유권과 읽기/쓰기 권한. 비교 설정의 논리적 귀속 및 저장/파일 교환 경계.
- Application Public API: 입력 및 결과 계약, 대상 식별, 공통 읽기 상태, Library 전달 조합 및 실패 전달.
- Runtime: 저장 식별 및 최신 상태 정합성, 전환/종료/삭제/Import 교체 실행 순서, 실패 복구, 연속 입력 Commit/Cancel 및 History 병합, 검사 결과 식별 및 갱신.
- 후속 Domain/Physical Architecture: 구체적인 Block/Theme Schema, 참조 종류, 지원 Migration 및 저장 구현.
- 별도 제품 범위 결정: Design Export 지원 형식 및 Composition 외부 산출물 범위.

이번 설계는 논리적 변경 계약의 대응 검토이며 실제 Runtime 구현이나 테스트 통과를 의미하지 않는다. 기존 정책과 모순되지 않는 세부 실행 규칙은 위임된 설계 권한에 따라 결정했다. 새로운 기능 범위 및 Architecture 원칙 변경은 승인하지 않는다.
