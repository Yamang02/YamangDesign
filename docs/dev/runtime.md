# Runtime

- 상태: Runtime 실행 및 정합성 계약 확정 (2026-12-05; 사용자 합의 및 위임된 세부 설계). Production 구현 및 master 병합 승인 아님.
- 근거: [Development Architecture](architecture.md) §§1–4, 12, 18–25, 29; [Mutation Shapes](mutation-shapes.md); [State Ownership](state-ownership.md); [Application Public API](application-public-api.md); [Product Behavior](../product/behavior.md) §§5–6; [Workbench Surface Contract](../plans/2026-12-02-workbench-surface-contract-design.md) §§5–8.

## 1. 실행 원칙과 생명주기

Runtime은 Application 및 Infrastructure의 실제 실행 책임을 조정하는 논리적 경계다. 별도 Domain이나 필수 Layer, 범용 실행 Framework, Event Bus, DI Container, Scheduler 엔진을 추가하지 않는다. 각 Capability의 책임 및 State Ownership을 유지한다.

Application 단위 하나의 Runtime 인스턴스를 React 렌더링 전에 Bootstrap에서 구성한다. 저장 환경 준비, 필요한 읽기 상태 초기화 및 외부 이벤트 등록을 명시적으로 실행한다. 초기화 중과 실패를 정상 준비 상태로 표시하지 않는다. 저장 환경 실패를 무통보 memory-only 저장으로 치환하지 않는다. 준비된 읽기 상태 및 공개 계약을 React에 전달한다. 재렌더링이나 route 변경으로 Runtime을 재생성하지 않는다. 새 문서 자동 생성 또는 마지막 문서 자동 활성화 정책을 추가하지 않는다.

Runtime 종료는 Bootstrap의 명시적 종료 계약에서 담당한다. 등록한 이벤트/observer/구독 및 타이머의 해제, 새로운 실행 중단, 진행 결과의 생명주기 정합성을 처리한다. 종료 호출은 중복 해제에 안전해야 한다. 테스트 및 개발 HMR에서도 중복 등록이나 이전 인스턴스의 결과 반영을 방지한다. 강제 브라우저 종료에서 비동기 영속화 완료를 보장하지 않는다.

## 2. React 연결과 Effect Prohibited

React의 외부 상태 연결은 useSyncExternalStore를 기본으로 사용한다. subscribe는 변경 알림과 구독 해제만 담당한다. getSnapshot은 현재 읽기 전용 관점을 반환하며 상태가 변하지 않으면 안정적인 Snapshot identity를 유지한다. 동일한 논리적 Mutation의 문서/History 변경 등 관련 상태는 중간 불일치 없이 관찰할 수 있어야 한다. 필요한 읽기 범위 및 구독 단위는 책임에 맞게 구성한다.

일반 UI의 로컬 상태 및 이벤트 핸들러는 허용한다. 의미 있는 변경은 공개 Application 계약을 호출한다. 렌더링, getSnapshot, selector, useMemo 및 상태 초기화 함수에서 저장, History 기록, 평가 상태 갱신, 외부 검사 또는 이벤트 등록을 실행하지 않는다. React가 렌더링을 재시도하거나 Strict Mode에서 반복 호출해도 사용자 변경이 중복 실행되지 않아야 한다.

Architecture §3의 Effect Prohibited를 그대로 적용한다. useEffect, useLayoutEffect, useInsertionEffect 및 우회 방식은 Runtime 내부에서도 금지한다. Research Lab의 승인된 면제 경계만 유지한다. React 외부의 명시적인 timer, 파일/저장소 I/O, 이벤트 및 DOM 검사 실행은 허용한다. Callback ref 및 frame load 등은 실제 대상 연결/해제 또는 준비 상태 전달에 한정하며 범용 mount-effect 대체 통로로 사용하지 않는다. 등록/해제의 구체적 연결은 §7을 따른다.

## 3. 확정 변경과 History

### 3.1. 실행 경계

일반 편집 요청의 대상, 현재 작업 맥락 및 입력을 검증한다. Domain 순수 규칙으로 전체 변경 후보와 변경 전후 정보를 계산한다. No-op 또는 거부는 기존 상태와 History를 유지한다. Applied이면 문서 변경과 History 변경을 하나의 논리적 실행 경계에서 반영하고 관련 읽기 관점을 일관되게 공개한다. 그 이후 필요한 저장을 요청한다. 평가 입력 변경과 이전 결과의 정합성은 §6을 따른다. 이 순서는 공통 middleware 또는 범용 pipeline의 도입을 요구하지 않는다.

### 3.2. Typed Operation

History는 해당 편집 의미에 필요한 변경 전후 값을 기록하는 Typed Operation을 사용한다. 구조 편집은 삭제/복원할 하위 구조, 기존/변경 부모 및 순서, Identity와 필요한 참조 등 정확한 역적용/재적용에 필요한 정보를 보존한다. 전체 문서 Snapshot을 일괄 기록하거나 이름/평가 조건/저장 상태를 함께 덮어쓰지 않는다. 구체적 operation 타입은 Physical Architecture에서 정한다.

Undo/Redo는 현재 문서 및 해당 이력의 정합성을 확인하고 전체 후보를 검증한 뒤 문서와 History 위치를 함께 변경한다. 이력 자체를 추가 기록하지 않는다. 복원된 Block Identity를 유지한다. 실패 시 둘 다 유지하며 성공 시 Autosave를 요청한다. 새 의미 있는 확정 편집은 Redo 분기를 제거한다. 현재 활성 문서의 최대 100 Transaction 정책을 유지하며 초과 시 가장 오래된 기록을 제거한다.

### 3.3. 입력 병합

Slider/Color 연속 조작은 조작 종료 후 한 번의 확정 편집으로 기록한다. Text/Number 등의 연속 확정 입력은 동일 문서, 동일 편집 대상/필드, 동일 작업 맥락 및 병합 가능한 변경 종류에서 직전 확정 입력 후 500ms 이내인 경우 병합한다. 최초 변경 전 값과 최종 변경 후 값을 보존한다. 다른 편집, 대상 변경, 명시적 편집 종료, Undo/Redo 및 문서 전환은 병합을 종료한다. 별개의 drag, Preset, Reset, 구조 변경을 시간만으로 병합하지 않는다. 병합된 변경이 최초 상태와 동일해진 경우 의미 없는 해당 이력은 제거할 수 있으며 이미 제거된 Redo 분기를 임의 복원하지 않는다.

History 병합의 500ms와 Autosave debounce의 500ms는 서로 독립적이다. 저장 호출 횟수가 History Transaction 수를 결정하지 않는다.

## 4. 미확정 Control 입력

Presentation의 동일 필드 편집 맥락에서 미확정 값을 소유한다. 대상 문서, 필드/Block 및 조작 세션을 식별하며 이전 조작의 늦은 이벤트를 새 대상에 반영하지 않는다. Slider와 Picker 등은 기존 Surface 계약대로 유효한 후보를 Preview에 전달하고 pointer-up/blur 등 종료 시 Commit한다. Text/Number는 Enter/blur로 Commit하고 Escape로 Cancel한다. Select/Toggle은 즉시 Commit한다. 동일 조작의 중복 종료 이벤트는 중복 Mutation을 발생시키지 않는다.

| 행동 | 미확정 입력 처리 |
| --- | --- |
| 일반 입력/조작 | 유효한 후보만 읽기 전용 평가 입력으로 사용; 확정 문서/저장/History 불변 |
| Enter, blur, 조작 완료 | 현재 대상 검증 후 대응 Mutation으로 Commit; 성공/No-op 시 조작 종료 |
| Escape, 명시적 조작 취소 | 미확정 입력 제거; 현재 확정값으로 복귀 |
| Save, Export, 전환, 다른 편집 | 해당 작업 전에 현재 유효 입력 Commit; 구조적으로 무효한 입력은 실패 안내 후 작업 보류 |
| Undo/Redo | 텍스트 입력의 자체 Undo를 우선 존중; 문서 Undo/Redo 요청이면 미확정 입력의 Commit/Cancel 경계를 먼저 완료한 뒤 실행 |
| 문서/필드 삭제 또는 교체 | 기존 대상 조작의 종료를 먼저 확인; 오래된 입력 재적용 금지 |

구조적으로 무효한 입력은 임의 폐기하거나 정상 확정값으로 간주하지 않는다. 사용자가 수정 또는 명시적 Cancel을 선택할 수 있게 한다. 입력 자체가 구조적으로 유효하나 표현 참조가 무효인 경우 기존 Authoring 허용 및 진단 정책을 따른다. 작업이 실행되기 전에 필요한 Commit/Cancel을 수행하는 것은 Presentation의 명시적 사용자 행동 조합 책임이며 Application이 UI 내부 상태를 직접 읽는 계약이 아니다.

입력 경계 완료 후 Save/Export/전환 등은 최신 확정 상태를 소비한다. 별개의 후속 작업 실패 시 앞서 성공한 확정 편집을 임의로 취소하지 않는다. Autosave는 미확정 입력의 종료를 강제하지 않으며 현재 확정 저장 대상만 저장한다.

## 5. Persistence와 Lifecycle 정합성

### 5.1. 저장 식별 및 직렬화

문서별 확정 저장 대상 변경에 단조 증가하는 논리 Revision을 부여한다. Revision은 실행 정합성을 위한 식별이며 Version History 또는 외부 교환 Schema Version이 아니다. 작업 맥락의 generation 및 요청 식별을 함께 사용하여 같은 DocumentId의 삭제/재열기/교체 이전 실행과 구분한다. Undo/Redo도 새로운 저장 대상 변경으로 식별한다. A/B의 영속 설정과 문서 Metadata 변경도 동일 문서의 저장 대상 Revision에 포함한다.

저장 입력은 해당 Revision의 확정 문서 및 귀속 평가 설정을 일관된 값으로 수집한다. 저장 시작 이후 참조 객체가 변경되어 다른 Revision이 기록되지 않도록 한다. 동일 문서에 대한 모든 영속 쓰기와 삭제/교체는 하나의 문서별 실행 조정 경계를 통과한다. 동시에 여러 쓰기를 실행하지 않는다. 별도 전역 Queue나 범용 Scheduler를 만들지 않는다. 문서가 다른 실행은 독립적으로 처리할 수 있다.

Autosave는 마지막 의미 있는 저장 대상 변경 후 500ms debounce로 실행한다. 진행 중 새 변경이 생기면 최신 저장 필요 Revision을 유지한다. 아직 시작하지 않은 중간 저장은 최신 변경으로 합칠 수 있다. 명시적 Save 또는 문서 전환은 대기를 생략하고 해당 요청 시점까지 필요한 변경의 저장을 요청한다. 동일 Revision의 진행 저장은 중복 실행하지 않는다. 진행 중인 저장이 끝나면 필요한 최신 저장을 실행하며 이전 저장 결과로 새 변경을 저장 완료로 표시하지 않는다.

| 실행 사실 | 공개 읽기 상태의 의미 |
| --- | --- |
| 현재 저장 대상과 마지막 성공 저장이 일치 | 저장 완료 |
| 최신 변경이 아직 시작되지 않음 | 저장 필요/대기 |
| 특정 Revision 저장 중 | 진행 중; 더 최신 변경 존재 여부 별도 |
| 해당 저장 실패 | 실패 사유와 저장 필요 상태 유지 |
| 이전 generation의 완료 | 현재 작업 상태 갱신 금지; 영속 쓰기 자체의 정합성은 실행 순서로 보장 |

저장 성공은 실제 저장한 Revision에 대해서만 반영한다. 실패 시 확정 문서와 History를 보존한다. 명시적 재시도 및 이후 정상 변경으로 기존 저장 계약을 다시 실행할 수 있다. 무한 자동 Retry를 도입하지 않는다. 실패한 과거 요청의 완료 상태와 현재 요청의 상태를 혼동하지 않는다.

### 5.2. Open/Close

대상과 전환 가능 여부를 먼저 확인한다. 동일 문서 Open 및 활성 문서 없는 Close는 No-op이다. 실제 전환 중 현재 활성 작업의 추가 편집과 중복 전환 요청을 제한한다. 새 문서의 복원 후보를 검증하고 기존 문서에 필요한 저장을 완료한 후 실제 활성 상태를 전환한다. 완료 전 기존 활성 상태 및 History는 유지한다.

저장 실패 시 해당 전환 작업에 귀속된 Retry/Discard/Cancel 결정 상태로 전환한다. Retry는 최신 저장 대상의 저장을 다시 시도한다. Cancel은 전환만 취소하며 기존 작업 내용과 History를 유지하고 편집/저장 실행 제한을 해제한다. Discard는 명시적으로 승인된 미영속 변경만 폐기한다. 진행 쓰기의 실제 종료와 영속 기록을 확인하고 미시작 저장을 무효화한다. 이미 성공한 영속 변경까지 되돌린다고 가정하지 않는다. 실제 전환에 실패하면 기존 작업 내용을 임의 폐기하지 않는다. 이후 폐기된 입력이 지연 실행으로 다시 저장되지 않아야 한다.

성공한 전환/종료 시 활성 작업 맥락, History, Selection 및 Evaluation의 관련 상태를 기존 계약에 따라 정리한다. 대상 복원 실패 및 결정 취소는 기존 활성 작업을 보존한다. URL 탐색과 실제 활성 문서는 일치하는 완료 결과를 소비하며 실패 시 필요한 Navigation 복구를 수행한다. 브라우저 back/forward 및 직접 접근 역시 작업 내용을 암묵적으로 폐기하지 않는다.

### 5.3. 생성, 복제, 이름 변경, 삭제, Import 교체

Create/Duplicate/Import 신규 생성은 완전한 문서 및 귀속 설정의 즉시 영속 성공 후 성공을 공개한다. 신규 Identity의 충돌을 검증한다. 활성화는 OpenDocument로 분리한다. 활성 Rename은 일반 저장 대상 변경으로 관리하고 비활성 Rename은 해당 문서의 영속 쓰기 성공을 완료 경계로 삼는다.

Delete 및 Import 교체는 대상의 명시적 확인과 현재 상태를 재검증한다. 해당 대상의 추가 편집 및 미시작 저장을 제한한다. 진행 중인 쓰기를 안전하게 종료하거나 실제 취소 완료를 확인한 다음 영속 삭제/교체를 실행한다. 단순히 완료 callback을 무시하는 것으로 이전 쓰기의 영속화 자체를 막았다고 간주하지 않는다.

삭제/교체 성공 후에만 문서 목록 및 관련 활성 상태를 변경하고 필요한 History를 초기화한다. 이전 generation의 저장 작업은 다시 실행되지 않아야 한다. 삭제 후 다른 문서를 임의로 열지 않으며 기존 외부 참조는 Preserve Reference 정책으로 유지한다. Import 교체는 같은 문서 종류의 명시적 대상에 한정하고 미영속 변경 폐기를 별도 동의 없이 실행하지 않는다.

실패/취소 시 기존 확정 문서, 귀속 평가 설정 및 History를 보존한다. 필요한 저장 실행을 재조정하고 실제 성공한 이전 저장의 상태를 반영한다. 영속 실행의 원자성은 저장 환경의 실제 보장에 의존하며 여러 개별 쓰기 성공을 하나의 성공으로 가정하지 않는다.

### 5.4. 사용자 결정 및 종료 제한

Decision Required는 해당 실행 종류, 대상 및 확인한 변경 내용에 귀속한다. 결정 응답은 현재 요청과 일치해야 하며 만료/변경된 대상은 재검증한다. 새로운 공개 Use Case ID나 범용 continuation 엔진은 도입하지 않는다.

브라우저 강제 종료/새로고침에서는 비동기 Save 성공을 보장하지 않는다. 미영속 확정 변경 또는 손실 위험이 있는 미확정 입력을 보호하기 위한 제한적인 종료 경고는 실제 브라우저 지원 범위 안에서 사용한다. 경고를 저장 성공으로 표시하지 않는다. 브라우저 API 세부 적용과 지원 환경은 Physical Architecture에서 확인한다. 다중 탭 동시 편집/동기화는 이번 설계가 보장하는 범위가 아니며 단일 Runtime 직렬화가 다른 탭의 쓰기까지 보호한다고 주장하지 않는다.

## 6. Evaluation 및 Inspector 실행

### 6.1. 순수 계산 및 마지막 유효 결과

현재 평가 입력은 문서 또는 Library 정의, 명시적 평가 조건, 필요한 미확정 후보를 조합한 읽기 전용 값이다. Theme Resolution과 기타 순수 검증은 해당 Domain 규칙을 사용한다. 문서 및 조건의 변경 또는 명시적 미확정 입력 전달이라는 실행 경계에서 해당 Scope의 현재 평가 결과와 마지막 유효 결과를 조정한다. 읽기 및 React 렌더링에서 Evaluation의 정본을 변경하지 않는다. 불필요한 전역 재계산이나 범용 반응형 엔진을 도입하지 않는다.

평가 맥락, Scope 및 입력 변경 식별을 유지한다. 조건 변경 후 현재 Resolution 실패 시 동일 평가 맥락/Scope의 마지막 유효 Preview를 이전 결과로 표시한다. 이전 결과가 없다면 오류 상태를 표시한다. 다른 문서/Specimen, 종료된 Scope 또는 A/B 상대 측의 결과를 대신 사용하지 않는다. 문서 교체/Scope 종료는 해당 평가 생명주기를 구분한다. 현재 입력과 일치하지 않는 비동기 결과를 정상 현재 결과로 반영하지 않는다.

미확정 입력의 조작 완료/취소는 명시적으로 평가 입력을 확정 문서로 복귀시킨다. 미확정 후보에 대한 결과를 현재 확정 문서의 정상 해석으로 표시하거나 파일 산출에 사용하지 않는다. Design Export는 현재 확정 입력 및 명시적 조건을 별도로 검증한다.

### 6.2. 실제 브라우저 검사

InspectTarget은 대상과 Scope를 명시하는 읽기 전용 외부 실행이다. 현재 평가 입력과 실제 렌더링된 대상의 준비 여부를 확인한다. DOM이 아직 새 결과를 반영하지 않았다면 이전 DOM을 현재 결과로 검사하지 않는다. 검사를 보류하거나 미검증 상태를 반환한다.

실제 대상 연결/해제, iframe load, 명시적 렌더링 준비 신호 및 필요한 브라우저 이벤트를 활용하여 검사 가능 시점을 식별한다. 단순 지연 시간이나 requestAnimationFrame 호출만으로 React/iframe의 최신 렌더링 완료를 보장한다고 가정하지 않는다. 연결된 대상과 표현 세대가 요청한 입력에 대응함을 검증해야 한다. 구체적인 frame/render 준비 연결 계약은 Physical Architecture에서 결정한다.

사용자의 검사 요청, 검사 대상 변경 및 검사 중인 표현의 명시적 변경을 필요한 재검사 실행의 입력으로 사용한다. 최신 대상이 준비되지 않은 동안 결과는 미검증 또는 이전 결과로 구분한다. Scope가 종료되거나 검사 대상/조건/렌더링 상태가 바뀌면 기존 실행 결과는 현재 결과로 반영하지 않는다. 검사 실패, 값 비교 불가, 실제 불일치 및 정상 일치를 구분한다. DOM 검사에서 문서 편집을 실행하지 않는다.

A/B는 동일 Composition의 독립 Scope이며 실제 viewport, Theme, Mode, Local Override와 각 측의 검사 결과를 격리한다. Split/Switch는 표시 방식으로만 처리한다. UI의 실제 Interaction에 따른 표현 변화 역시 해당 검사 맥락에서 구분한다.

## 7. 외부 이벤트 및 파일 실행

브라우저 전역 이벤트는 Bootstrap/Runtime의 명시적 등록·해제 계약에서 관리한다. 대상별 이벤트/observer는 해당 Infrastructure 실행 책임이 실제 대상 연결 및 해제와 함께 관리한다. React의 대상 연결 신호는 등록된 실제 대상의 생명주기를 전달할 뿐 저장/History/문서 변경을 실행하지 않는다. React Strict Mode의 재연결 및 반복 해제에 안전해야 한다. 지연 callback의 대상과 실행 맥락을 검증한다.

Resize, 실제 viewport 변화, iframe load 및 UI Interaction의 실행은 각각 필요한 읽기 상태나 검사 준비 정보만 갱신한다. 표시 너비 변경을 Logical Viewport 또는 문서 변경으로 취급하지 않는다. 모든 외부 이벤트를 범용 Event Bus로 중계하지 않는다.

파일 Import의 파싱/Version/Migration/검증 및 사용자 결정은 기존 ImportDocument 계약에서 처리한다. ExportDocument/ExportDesign은 실행 시작 시점의 명시적 확정 입력과 대상에 대응하는 산출물을 생성한다. 중간의 새로운 편집으로 파일 입력이 섞이지 않게 한다. 다운로드 요청의 성공과 실제 사용자 디스크 저장 성공을 구분한다. Browser File/Blob/URL 등 자원의 생성 및 해제는 해당 실행 책임의 경계 안에서 관리한다.

## 8. 실패 전달 및 검증

Architecture §12의 예상 가능한 Result와 예상하지 못한 예외의 처리 경계를 유지한다. 외부 실행 실패는 작업/대상/실행 식별과 복구에 필요한 정보로 전달한다. 비동기 Promise rejection을 누락하지 않는다. React Error Boundary가 이벤트 및 비동기 실패를 자동으로 포착한다고 가정하지 않는다. 오류를 무시하거나 임의 fallback으로 정상 결과를 만드는 처리를 금지한다.

| 검증 영역 | 필수 시나리오 |
| --- | --- |
| Bootstrap/React | 중복 초기화 방지, 구독 해제, 동일 snapshot 안정성, Strict Mode 재연결, Effect 금지 |
| 편집/History | 원자적 반영, No-op/실패 보존, 500ms 동일 맥락 병합, Redo 분기, 100개 제한, Identity 복원 |
| Control | Commit/Cancel, 중복 blur/pointer-up, 무효 입력, 저장/전환 전 경계, 오래된 입력 |
| Persistence | 500ms debounce, Save 즉시 실행, 진행 중 추가 변경, 오래된 완료, 실패 후 Retry, 귀속 A/B 설정 |
| Lifecycle | Open/Close 실패와 취소, Discard 이후 늦은 쓰기, 삭제 후 재생성 방지, Import 교체의 이전 쓰기 차단 |
| Evaluation | 현재/이전 유효 결과, 미확정 후보 종료, A/B 격리, 이전 Scope의 결과 배제 |
| Inspector | 미준비 DOM, frame 교체/종료, 실제 적용 조건 불일치, 비교 불가, 검사 실패 |
| Portability | 확정 입력의 일관된 산출, 표현 참조 오류 허용, 구조 오류 거부, 영속 실패 보존 |

테스트는 필요한 시간/실행 순서를 제어할 수 있는 경계에서 작성한다. 실제 브라우저 Scope/DOM 및 저장 동작 검증을 순수 함수 테스트만으로 대체하지 않는다. 실제 테스트 코드와 CI는 구현 단계에서 작성하고 실행한다.

## 9. 결정 범위 및 후속 설계

사용자와 합의한 Bootstrap, 단일 Runtime, useSyncExternalStore, 문서별 직렬 저장과 Revision, 오래된 결과 배제, Typed Operation, 500ms 입력 병합, 명시적 DOM 검사 및 외부 이벤트 등록/해제를 채택한다. 위임된 세부 결정은 입력 작업 보류/취소 경계, generation 식별, 미시작 저장 합치기, 진행 쓰기 종료 확인, 검사 준비 상태 및 종료 위험의 명시적 구분이다. 제품의 기능 범위와 34개 작업 Inventory는 유지한다.

Physical Architecture에서 모듈/Package와 Store의 실제 구조, TypeScript 공개 타입, 저장 Schema 및 구현 기술, iframe/React 준비 연결, 브라우저 지원 경계와 자원 관리를 결정한다. Architecture Enforcement에서는 Effect Prohibited, 공개 API 및 import 경계의 Lint/정적 검사/CI와 우회 검증 fixture를 결정한다. Distribution과 E33 재편은 별도 단계로 유지한다. 이번 확정은 논리 실행 계약의 설계이며 Production 구현 및 테스트 통과를 의미하지 않는다.
