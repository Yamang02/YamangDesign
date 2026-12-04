# State Ownership

- 상태: 논리적 상태 소유권 및 변경 권한 확정 (2026-12-04; 위임된 세부 설계). 물리 Store, 공개 API 타입, Runtime 구현 및 Production 구현 승인 아님.
- 근거: [Development Architecture](architecture.md) §§1–3, 7, 17–27, 29; [Use Case Inventory](use-case-inventory.md); [Mutation Shapes](mutation-shapes.md); [Product Domain](../product/domain.md) §§4–9; [Product Behavior](../product/behavior.md) §§1–6; [Product Constraints](../product/constraints.md); [Workbench Surface Contract](../plans/2026-12-02-workbench-surface-contract-design.md) §§2–8.

## 1. 소유권 원칙

Single Ownership은 동일 의미의 상태에 하나의 변경 권한을 부여하는 원칙이다. 하나의 전역 Store를 요구하지 않으며 Domain별 Store/Package 분할을 강제하지 않는다. 논리적 소유권, 데이터의 물리 위치, 영속화 책임, 파생 결과 소비를 구분한다.

- 의미 있는 작업 상태 변경은 공개 Application 계약을 통한다. Application은 해당 소유자의 변경 및 순수 Domain 규칙을 조합한다. Presentation은 내부 Store setter, 저장소 또는 Domain 내부 구현으로 이 경계를 우회하지 않는다.
- 순수 파생 데이터는 원본 입력에서 계산하며 별도의 편집 정본을 두지 않는다. 성능상의 캐시는 정본이 아니며 원본과의 정합성이 보장되어야 한다.
- 외부 실행의 결과는 해당 Application 책임의 검증된 입력으로 처리한다. Infrastructure가 현재 작업 문서, 평가 조건 및 UI 상태를 직접 변경하지 않는다.
- 단순 UI 조작은 Presentation 내부의 명시적 Action 또는 UI Mechanism으로 처리한다. 새로운 Application Use Case ID를 부여하지 않는다.
- 정적 정의, 확정 작업 내용, 미확정 입력, 파생 결과, 실행 상태 및 UI Preference를 구분한다. 렌더링 생명주기로 의미 있는 변경을 실행하지 않는다.
- Research Lab의 승인된 면제 범위는 유지한다.

## 2. 소유권 인벤토리

| 상태 | 논리 소유자 / 변경 경계 | 생명주기 및 보존 |
| --- | --- | --- |
| Foundation 자산 및 Primitive Token 정의 | Foundation; Repository의 승인된 정의 변경 | 정적 Library 정의 |
| Theme 정의, Semantic Token/Mapping 및 해당 Preset 정의 | Theme; Repository의 승인된 정의 변경 | 정적 Library 정의 |
| Pattern/Recipe, Variant, Visual State, 해당 Component Token 정의 | Pattern; Repository의 승인된 정의 변경 | 정적 Library 정의 |
| Composition/Layout/Slot 관계에 관한 Composition 정의 및 해당 Component Token | Composition; Repository의 승인된 정의 변경; Pattern 소유 Slot 계약 참조 | 정적 Library 정의 |
| 각 자산의 성숙도/공개 metadata | 각 자산 소유 Domain; Governance 정책 적용 | 정적 Library 정의 |
| 자산 Catalog/Manifest/검색 결과 | Catalog 또는 Distribution의 파생 읽기 계약; 원본 자산이 정본 | 재계산 또는 Build 산출물 |
| Theme Document ID/이름/확정 구성 및 참조 | Authoring; Application의 Lifecycle/Theme/History/Import 변경 계약 | 문서별 로컬 영속화 및 파일 교환 |
| Composition Document ID/이름/확정 Block 구조/속성/Variant | Authoring; Application의 Lifecycle/Composition/History/Import 변경 계약 | 문서별 로컬 영속화 및 파일 교환 |
| 작업 문서 목록 및 요약 | Authoring의 읽기 계약; 현재 작업 상태 및 영속 문서에서 파생 | 별도 편집 정본 없음 |
| 활성 작업 문서 Identity 및 전환/종료/교체 실행 맥락 | Application의 Document Lifecycle 책임 | 현재 Workbench 작업 맥락; 미영속 |
| 미확정 Control 입력 및 조작 세션 | Presentation의 해당 편집 맥락 | Commit/Cancel/대상 종료까지; 미영속 |
| Undo/Redo Transaction 및 위치 | History Capability | 현재 활성 문서; 최대 100개; 미영속 |
| 저장 대상 변경 식별 및 저장 완료/진행/실패 상태 | Persistence Capability의 실행 상태 | 현재 실행 맥락; 미영속 |
| 영속 문서 기록 | Persistence의 저장 계약; Authoring/평가 설정의 보존본 | 문서별 로컬 저장; 독립 편집 정본 아님 |
| Theme 선택, Mode, Density, Logical Viewport, Local Override | Evaluation Capability; ApplyPreviewTheme/ChangePreviewCondition | 평가 맥락별; A/B 설정만 Composition에 귀속하여 영속 |
| 현재 Resolution 및 진단 | Domain 순수 규칙의 파생 결과; Evaluation의 읽기 계약 | 입력 및 평가 맥락에 대응; 미영속 |
| 마지막 유효 Preview | Evaluation Capability | 동일 평가 맥락/Scope; 미영속 |
| 실제 검사 요청 대상, 실행 식별 및 검사 결과 | Evaluation Capability; InspectTarget 실행 및 결과 처리 | 검사 대상/Scope/실제 렌더링에 대응; 미영속 |
| Block Selection 및 anchor | Presentation의 Playground 편집 맥락 | 현재 편집 맥락; 미영속 |
| Inspector의 UI 대상 선택, Subtab 및 표시 상태 | Presentation | 현재 Surface; 미영속 |
| 실제 UI Interaction (Pressed/Open 등) | 해당 UI Mechanism 또는 Specimen | 해당 실제 UI 인스턴스; 미영속 |
| 편집/Preview 표시 모드, Focus, Drawer/Overlay, DnD 일시 상태 | Presentation | 해당 Surface; 미영속 |
| Panel open/collapsed, 사용자 폭, Split/Switch Preference | Presentation | Surface/tier별 관련 설정; 문서와 독립된 Preference 저장 |
| 현재 경로/탐색 대상 | Router/Presentation; URL의 canonical 경로 | URL 및 브라우저 navigation |
| Shell 표현 조건 | Shell의 고정 Light 계약 | 정적 정의; 작업 Theme과 분리 |
| Import/Export 실행 중 입력/오류/완료 정보 | Portability 실행 책임 | 요청 단위; 원본 파일 및 산출물 제외 미영속 |

이 분류는 새 Domain, 전역 Store, 공통 상태 관리 Framework 또는 개별 상태별 물리 Store를 추가하는 근거가 아니다. Token 및 Preset은 각 정의의 소유 Domain을 따른다. Contexts/Research 콘텐츠 및 Lab은 기존 정책을 유지한다.

## 3. Authoring과 미확정 입력

### 3.1. 확정 작업 상태

현재 작업 문서의 확정된 편집 내용이 편집, Undo/Redo, Autosave 및 Document Export의 정본이다. 비활성 문서는 저장된 문서로 조회할 수 있으며 활성 문서는 최신 확정 작업 상태를 사용한다. 저장본과 현재 작업 상태는 영속화 시점의 차이일 뿐 독립적인 수동 저장본/Draft 이중 편집 모델이 아니다.

활성 문서 Identity는 Application Lifecycle이 소유한다. 문서 종류별 화면 및 URL이 독립적인 활성 문서 정본을 만들지 않는다. 화면 전환 자체가 작업 내용을 지우지 않으며 실제 문서 전환/종료는 Mutation Shapes §2.8의 실행 계약을 따른다. 별도 다중 문서 Session 및 multi-document Undo 체계를 도입하지 않는다.

문서의 이름, 설정, Block 구조 등 확정 값은 Presentation에 독립 편집 복제본으로 유지하지 않는다. Canvas, Tree, Controls는 동일 확정 문서를 읽는다. 목록/상세 조회는 저장 지연으로 최신 확정 상태가 이전 저장본에 가려지지 않아야 한다.

### 3.2. Control draft

Workbench Surface Contract §5.2를 계승한다. 미확정 입력은 Presentation의 대상 문서 및 필드/편집 맥락에 귀속되는 일시적 편집 상태다. Slider/field 또는 picker/field처럼 동일 입력을 공유하는 Control은 하나의 미확정 값을 소비한다.

입력 문자열 등 아직 유효한 업무 값으로 변환되지 않은 상태는 문서 변경으로 처리하지 않는다. Preview에 반영 가능한 후보 값은 확정 문서와 미확정 입력을 명시적으로 합성한 읽기 전용 평가 입력으로 사용한다. Evaluation이 미확정 입력의 두 번째 편집 소유자가 되지 않는다. 후보의 구조가 무효하면 정상 문서/정상 해석값으로 취급하지 않는다.

Commit은 해당 공개 Authoring Mutation을 호출한다. 성공 시 확정된 값을 읽고 해당 미확정 입력을 종료한다. 거부 시 기존 문서 및 History를 유지하고 오류를 표시한다. Cancel은 미확정 입력을 제거하여 현재 확정 값으로 복귀하며 별도의 Undo를 생성하지 않는다. Select/Toggle 등 기존 즉시 Commit 정책은 유지한다.

미확정 입력 그 자체는 Autosave, History 및 파일 교환의 대상이 아니다. 저장/Export/전환/Undo 등과 미확정 입력이 동시에 존재할 때는 해당 작업 전에 명시적 Commit/Cancel 경계를 적용해야 한다. 구체적인 선후 관계와 유효하지 않은 입력의 처리 UX는 Runtime/Surface 계약에서 결정한다. 오래된 문서/필드의 입력이 전환, 삭제, 교체 또는 Undo 후 새 상태를 덮어쓰지 않도록 대상 정합성을 검증한다.

## 4. History 및 Persistence

History는 확정 편집 Transaction 및 취소/복원 위치를 소유하며 현재 문서의 별도 정본을 소유하지 않는다. 변경 전후 데이터는 취소/복원을 위한 기록이다. Undo/Redo 가능 여부는 History에서 파생한다. 이름, 평가 조건, Selection, 저장 상태는 편집 History의 대상이 아니다. 문서 및 History의 변경은 해당 Application 계약에서 논리적으로 일치하도록 처리한다.

Persistence는 저장 요청 대상, 진행/실패, 완료된 저장의 대응 관계를 소유한다. 최신 확정 저장 대상 내용과 마지막 성공한 영속화의 대응 관계로 저장 필요 여부를 판단한다. 단일 Boolean을 여러 소유자가 독립적으로 갱신하지 않는다. 진행 중에도 더 최신 변경이 존재할 수 있고, 실패와 저장 필요 상태가 함께 존재할 수 있다. 표시용 상태는 실행 사실에서 파생한다.

저장 입력은 Authoring의 확정 문서와 해당 문서에 귀속되는 영속 평가 설정을 명시적으로 수집한 값이다. 저장 실행 결과는 실제 저장한 대상 및 변경에 대응해야 한다. 저장 성공 자체가 현재 문서 내용을 교체하거나 더 최신 변경을 저장 완료로 표시해서는 안 된다. 복원은 OpenDocument 또는 승인된 Import/교체/Discard 실행 계약에서만 현재 작업에 반영한다.

문서 목록을 위한 별도의 독립 Metadata 정본, 범용 저장 상태 동기화 엔진 및 중앙 이벤트 Bus를 도입하지 않는다. 저장 요청 식별, debounce, 순서 및 실패 처리 구현은 Runtime에서 결정한다.

## 5. Evaluation, A/B 및 파일 교환

### 5.1. 조건과 결과의 소유권

Evaluation은 Scope별 평가 조건 및 검사 실행의 책임을 소유한다. Theme Document의 Mode 정의/Override와 Preview Mode 선택/Local Override는 서로 다른 상태다. 평가 조건은 문서 편집 정본을 변경하지 않는다.

동일 Composition에 대한 A/B는 독립적인 Theme 선택, Mode, Density, Logical Viewport, Local Override를 보유하며 하나의 Composition 내용을 참조한다. Theme 정의 또는 문서 내용을 복제하여 조건마다 저장하지 않는다. 실제 frame의 표시 크기, Split/Switch, Edit/Preview는 Presentation 상태이며 평가 조건의 Logical Viewport와 분리한다.

현재 Resolution은 정의, 해당 작업 입력 및 조건에서 파생한다. 마지막 유효 Preview는 Evaluation이 평가 맥락과 Scope별로 보존하는 일시적 결과다. 이는 실패 시 표시를 위한 데이터이며 현재 결과와 구분한다. 이전 유효 결과는 저장하거나 Design Export의 유효 결과로 재사용하지 않는다. 미확정 입력이 반영된 Preview도 확정 작업 입력을 위한 Export 결과와 구분한다.

Inspector의 UI 대상 선택과 검사 실행을 구분한다. Presentation은 선택을 소유하고 InspectTarget에 대상과 Scope를 명시한다. Evaluation은 해당 실행의 요청 식별, 실제 검사 결과 및 진단을 소유한다. 브라우저 DOM/React ref 등은 Infrastructure/Runtime 실행 경계에서만 사용하고 공통 문서 및 공개 Domain 계약의 상태로 저장하지 않는다. 동일 대상의 다른 Scope나 이전 렌더링에서 얻은 결과를 현재 검사값으로 표시하지 않는다.

### 5.2. Composition 귀속 평가 설정

A/B의 저장 가능한 조건은 Evaluation이 변경 권한을 소유하며 Composition Document Identity에 귀속된다. Authoring이 같은 조건을 별도 수정 가능한 상태로 보유하지 않는다. 문서별 영속화 시 Composition의 확정 내용과 A/B 조건을 하나의 논리적인 저장 단위로 취급한다. 이는 하나의 물리 Store/record 형식을 강제하지 않는다.

기존 Surface Contract §7.1의 단일 작업 문서 파일 교환 권장안을 채택한다. Composition Document Export에 귀속된 A/B 조건을 포함하며 Import/Duplicate/Open에서 해당 설정을 함께 검증·복원/복제한다. Theme은 참조 ID만 포함하며 Theme Definition을 embed하지 않는다. 참조 누락은 기존 표현 진단 계약을 따른다. 평가 결과, 검사 결과, Selection, History, 미확정 입력, 실제 UI 상태 및 Split/Switch Preference는 파일에 포함하지 않는다.

Open 및 Import 교체에서는 승인된 문서 Lifecycle 실행이 Evaluation의 소유 계약을 통해 해당 귀속 조건을 복원한다. Delete는 귀속된 조건을 함께 제거한다. Duplicate는 신규 Document Identity에 조건을 복제한다. 평가 조건은 독립 변경 책임을 가지더라도 문서 보존 단위와 분리된 독립 사용자 문서가 아니다. 별도의 저장소 트랜잭션 구현 및 Schema/Migration은 후속 설계 대상으로 유지한다.

## 6. Presentation 소유권

Selection은 Canvas와 Structure Tree가 공유하는 하나의 상태다. 문서 변경 성공에 따른 Selection 조정은 Mutation Shapes §4.4를 따른다. Preview의 실제 UI Selection/Checked 등 Interaction 상태와 편집 대상 Block Selection은 구분한다. Undo/Redo는 과거 Selection을 복원하지 않으며 현재 유효한 대상만 유지한다.

Panel/Focus/Overlay/탭/Inspector 표시, Edit/Preview 및 Split/Switch는 Presentation Action이다. 지속되는 Panel Preference와 일시적 Drawer/Focus 상태는 Workbench Surface Contract §4.2를 따른다. Preference는 문서 보존 단위 및 편집 History와 분리한다. Preference의 물리 저장 방식은 후속 설계에서 결정한다.

Router는 canonical URL 및 탐색 위치를 소유한다. 현재 화면/자산/route를 별도 PageName 정본으로 중복 관리하지 않는다. URL의 문서 ID는 명시적 Open 요청 입력으로 활용할 수 있으나 활성 문서 상태를 직접 덮어쓰지 않는다. 실제 문서 전환 실패 또는 취소 시 기존 작업 맥락을 보존하는 Navigation 정합성 계약을 Runtime/Surface에서 결정한다. 기존 route registry의 구체적 구현 및 E33 Phase 배정은 별도 재설계 대상이다.

## 7. 변경 권한 대응

| Mutation 그룹 | 정본 변경 권한 | 함께 조정되는 소유 책임 |
| --- | --- | --- |
| Lifecycle 6개 | Authoring 및 Application Lifecycle | Persistence, History, Evaluation의 귀속 조건, Presentation 정합성 |
| Theme Authoring 6개 | Authoring | History, Persistence; Evaluation은 결과 소비 |
| Composition Authoring 8개 | Authoring | History, Persistence, Presentation Selection; Evaluation은 결과 소비 |
| Evaluation 2개 | Evaluation | 귀속 조건 저장 시 Persistence; Authoring 편집 및 History 불변 |
| History 2개 | Authoring 및 History의 조합 실행 | Persistence, Evaluation 결과 및 Presentation 정합성 |
| Portability 1개 | Authoring; 승인된 교체/생성 실행 | Persistence, 활성 교체 시 History, Evaluation 귀속 조건 및 Presentation 정합성 |

총 25개 Mutation의 Write Set과 상태 소유권을 대응한다. 조합 실행은 각 소유자의 변경 계약을 활용한다. 다른 소유자의 내부 상태를 직접 변경하는 범용 setter를 제공하지 않는다. 논리적 원자성은 Mutation Shapes의 계약을 따르며 물리적 Store가 분리된 경우에도 해당 원자적 결과가 관찰되어야 한다.

ListAssets/GetAsset은 정의 기반 읽기 계약, ListDocuments/GetDocument는 문서 읽기 계약, GetEvaluationResult는 평가 결과 읽기 계약이다. History 및 Persistence의 읽기 상태는 각 책임의 공개 읽기 계약으로 제공한다. 새로운 Query ID를 추가하지 않는다. SaveDocument/InspectTarget/ExportDocument/ExportDesign의 외부 실행 계약은 기존 분류를 유지한다.

## 8. 설계 범위 및 검증 기준

자율 결정한 세부 사항은 미확정 입력의 Presentation 소유, 단일 확정 문서 읽기 기준, 현재/영속 상태의 구분, 저장 상태 파생 원칙, 검사 요청과 UI 선택 분리, Composition 파일의 A/B 조건 포함, Preference의 문서 독립성이다. 기존 Product 및 Surface 정책을 재사용하며 신규 제품 기능이나 Architecture 원칙을 추가하지 않는다.

검증 기준: 의미 있는 변경의 공개 API 통과, 상태별 단일 변경 권한, Control draft의 저장/History 제외, 최신 확정 상태의 읽기 정합성, 문서와 History의 원자적 변경, 오래된 저장/검사 결과의 배제, A/B 격리, 귀속 평가 설정의 보존/복원, Selection과 실제 UI 상태의 분리, Shell 고정 Light, 기존 Research Lab 예외. 이번 검토는 논리 설계의 대응 검토이며 실제 구현 검증은 아니다.

후속 Application Public API에서 입력/출력, 읽기 계약, 조합 실행 및 공개 변경 경계를 결정한다. Runtime에서 저장/전환/교체/검사 및 미확정 입력 실행 정합성의 구체적인 절차를 결정한다. Physical Architecture에서 Store, 자료구조, 모듈 경계, 브라우저 저장 방식 및 구체적 구현 기술을 결정한다. Architecture Enforcement에서 정적 검사와 CI의 강제 방식을 결정한다.
