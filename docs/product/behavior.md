# Product Behavior

- 상태: Domain별 동작 분석 및 순차 합의 진행 중 (2026-12-02).
- 의미와 소유권: [Product Domain](./domain.md).
- 불변 조건: [Product Constraints](./constraints.md).
- 기술적 실현: [Development Architecture](../dev/architecture.md).

## 1. Foundation — 탐색, 생성 및 적용 (합의, 2026-12-02)

| 행동 | 제품의 응답 |
| --- | --- |
| Library에서 표현 자원 탐색 및 조작 | 해당 탐색 맥락의 표현 조건을 일시적으로 변경하고 결과를 확인한다. |
| Foundation 생성 규칙 실행 | 입력에 따른 새로운 표현 데이터를 산출한다. |
| Theme Studio에서 자원 변경 | 사용자 Theme Document의 편집 변경으로 처리한다. |

Foundation의 생성은 그 자체로 원본 자산 또는 사용자 문서를 변경하지 않는다. 생성 결과를 사용자 Theme에 반영하는 것은 Authoring의 변경 행동이다. Library 원본은 변경되지 않는다. Library에서 조작한 설정의 Workbench 전달은 §1.1을 따른다.

Palette와 Scale의 구성은 기존 합의를 유지한다. Palette는 기존 5색 기본 Preset 외에 사용자 정의 명칭과 개수를 허용한다. Color Scale은 기존 10단계 기본 Preset 외에 사용자 정의 단계 구성을 허용하고 Generated, Explicit, Hybrid 방식을 지원한다. System Color Palette는 브랜드 Palette와 독립적으로 선택하거나 교체할 수 있다. 구체적 생성 규칙은 해당 Foundation의 책임이며 Theme의 Semantic Mapping 및 Resolution과 구분한다.

세부 근거: [Token Inventory & Foundation Taxonomy](../plans/2026-11-30-token-inventory-design.md) §§4–7, [Shared Language](../plans/2026-11-29-shared-language-design.md), [Workbench IA](../plans/2026-11-29-workbench-ia-design.md) §§4.5–4.7.

### 1.1. Library → Workbench 전달 (합의, 2026-12-03)

Library의 현재 탐색 자산 및 조작 설정을 명시적인 진입점으로 Workbench에 전달한다. Foundation, Theme 및 Style Preset은 Theme Studio로, UI Pattern 및 Composition은 Playground로 연결한다. 사용자는 새 작업 문서를 생성하거나 기존 작업 문서에 반영할 대상을 명시적으로 선택할 수 있다. 기존 문서 및 Library 원본을 암묵적으로 덮어쓰지 않는다. 기존 문서 반영은 Authoring의 검증 및 편집 History 계약을 따른다. Workbench에서 관련 Library 명세로 이동하는 역방향 진입점을 유지한다. 구체적인 전달 Payload, 복귀 상태 및 Navigation 계약은 후속 설계에서 결정한다.

## 2. Theme — Preset 적용 (합의, 2026-12-02)

| 행동 | 제품의 응답 |
| --- | --- |
| Theme Preset 적용 | 기존 Theme 구성 전체를 선택한 Preset의 구성으로 교체한다. 기존 명시적 Override는 유지한다. |
| 부분 Preset 적용 | Preset이 정의한 구성만 교체한다. 대상 외 구성과 기존 명시적 Override는 유지한다. |
| 명시적 Override Reset | 사용자가 지정한 범위의 Override를 제거하고 해당 구성의 해석값을 따른다. |

예를 들어 Brutalism Style Preset이 Shape 및 Stroke만 정의한다면 Palette와 Typography는 유지한다. Palette Preset은 대상 Palette의 구성만 교체한다. Preset 적용 시 기존 Override가 최종 표현값에 계속 영향을 줄 수 있다.

Theme Resolution의 우선순위는 Foundation Defaults → Preset → Theme → Mode → Override를 유지한다. Preset 적용에 의한 사용자 Theme Document 변경과 순수 Resolution을 구분한다. 부분 적용의 제품 단위는 §2.4를 따른다. 참조 무효화 시 편집 응답은 §2.1, 권장 구성과 명시적 선택의 충돌은 §2.2를 따른다. Reset 기준 및 Override 초기화 범위는 §5.1을 따른다.

### 2.1. 참조 충돌 및 불완전 Draft (합의, 2026-12-02)

Palette 또는 Preset 변경으로 Semantic Mapping이나 Override의 기존 참조가 무효해진 경우 다음과 같이 처리한다.

| 단계 | 제품의 응답 |
| --- | --- |
| Draft 편집 | 변경을 허용하고 유효하지 않은 참조를 사용자에게 표시한다. |
| Resolution | 기술적 오류가 있으면 해석에 실패하며 유효한 Resolved Theme을 산출하지 않는다. |
| Preview | 현재 해석 오류를 표시한다. 유효한 현재 표현으로 오인하게 하지 않는다. |
| 디자인 산출물 Export | 유효한 디자인 산출물의 생성을 차단한다. |

사용자의 기존 Mapping 및 Override를 자동 삭제하거나 유사한 자원으로 임의 교체하지 않는다. 사용자가 명시적으로 참조를 수정하거나 Reset하여 복구할 수 있다.

기존 [Library Distribution](../plans/2026-11-29-library-distribution-design.md) §3.3의 Error / Warning / Recommendation 구분을 유지한다. 불완전한 Draft의 편집 허용은 유효한 해석 결과를 보장한다는 의미가 아니다. 접근성 위험 경고와 기술적 오류를 구분한다.

불완전한 Draft의 로컬 저장 및 편집용 문서 Export 허용 정책은 §5를 따른다. Import 허용 및 복구 범위는 §5.3을 따른다. 오류 상태에서 이전 유효 Preview 유지 정책은 §6을 따른다.

### 2.2. 복수 Preset의 구성 충돌 (합의, 2026-12-02)

Preset이 제안하는 권장 구성과 사용자가 해당 표현 축에서 명시적으로 선택한 구성이 겹치면 명시적 선택을 우선한다. Style Preset의 Typography 및 Density 권장 설정이나 Palette의 권장 Semantic Mapping은 독립적으로 선택한 해당 구성을 덮어쓰지 않는다. 명시적 선택이 없는 경우 권장 구성을 활용할 수 있다.

이 정책은 §2의 Theme Preset 전체 교체 및 부분 Preset의 대상 구성 교체 정책을 유지한다. 사용자가 명시적으로 전체 교체 또는 해당 구성 교체를 요청하는 행동과 부수적으로 제안되는 권장 설정을 구분한다. 기존 Override의 최종 우선순위는 유지한다.

동일 수준의 복수 Preset 권장값이 같은 설정에 관여하면 마지막으로 적용한 Preset의 권장값을 우선한다. 이 충돌만으로 편집을 차단하거나 사용자에게 별도 선택을 요구하지 않는다. 명시적 선택, Mode 및 Override의 기존 우선순위는 유지한다.

최종 해석 순서는 Foundation Defaults → Preset 권장 구성(동일 수준 충돌 시 마지막 적용 우선) → Theme의 명시적 구성 → Mode → Override이다. 권장 설정의 구체적 적용 단위 및 자료 표현 방식은 후속 설계에서 결정한다.

### 2.3. Mode — 기본값과 선택/편집 경계 (합의, 2026-12-02)

Light Mode를 기본 Mode로 설정한다. 명시적인 Mode 선택이 없는 표현 조건은 Light Mode를 사용한다. Mode는 동일 Theme의 조건별 부분 구성을 표현하며 독립적인 완성 Theme을 강제하지 않는다.

| 행동 | 변경 대상 |
| --- | --- |
| Preview에서 Mode 선택 | 해당 Preview의 표현 조건 |
| Theme Studio에서 Mode 정의 편집 | 사용자 Theme Document |
| Mode 설정 초기화 | 해당 Mode의 변경 설정 |

현재 선택된 Mode와 Mode 정의를 구분한다. Preview의 Mode 선택 자체는 문서 변경이나 문서 History의 기록 대상이 아니다. Mode 정의 편집 및 초기화는 Authoring의 문서 변경으로 처리한다.

Mode의 상위 계약과 Light 기본값만 확정한다. 구체적인 Dark Mode 표현, 추가 Mode의 지원 범위, Mode별 Mapping/Override 및 초기화 세부 계약은 후속 필요에 따라 결정한다. 기존 Shell의 고정 Light 정책과 Preview Scope 독립성을 유지한다.

### 2.4. Preset 적용 단위 (합의, 2026-12-03)

Palette Preset은 Palette 구성, Typography Preset은 Typography 구성, Density Preset은 Density 구성, Style Preset은 명시적으로 정의한 표현 영역, Theme Preset은 전체 Theme 구성을 교체한다. 기타 부분 Preset은 기존 §2 및 §2.2의 대상 범위와 권장 설정 정책을 따른다. 기존 명시적 Override는 유지한다. 적용 범위를 사용자에게 표시하며 Preset 적용마다 확인 모달을 강제하지 않는다. 실제 설정 단위의 자료구조 및 병합 구현은 후속 기술 설계에서 결정한다.

## 3. Pattern — Variant (합의, 2026-12-02)

| 행동 및 조건 | 제품의 응답 |
| --- | --- |
| Variant Preset 선택 | Recipe가 제공하는 검증된 권장 조합을 적용한다. |
| 개별 Variant Axis 변경 | Recipe가 정의한 축에서 자유롭게 값을 선택하고 Preset의 일부를 변경하거나 직접 조합할 수 있다. |
| 기술적 또는 필수 접근성 제약 위반 | 해당 조합을 유효한 조합으로 판정하지 않으며 위반 사유를 제공한다. |
| 미적 적합성 또는 일반적인 권장 조합과의 차이 | 필요한 경우 권장 정보를 제공한다. 해당 이유만으로 조합을 제한하지 않는다. |

Variant Preset은 권장 조합이며 허용 조합의 목록이 아니다. 구체적인 축, 값, 기본값 및 제약은 개별 Recipe의 표현 책임에 따라 정의한다. Library의 표현 조건 조작과 사용자 Composition Document의 Variant 변경을 구분하며 후자는 Authoring의 변경 정책을 따른다.

[Pattern Systemization](../plans/2026-11-29-pattern-systemization-design.md) §2 및 [Shared Language](../plans/2026-11-29-shared-language-design.md)의 기존 합의를 계승한다.

### 3.1. Anatomy 및 Visual State 조합 (합의, 2026-12-02)

Anatomy는 Recipe별 필요한 의미적 표현 영역을 정의한다. Visual State는 공통 상태 어휘에서 Recipe별 필요한 상태를 선택한다. 서로 양립 가능한 복수 상태를 동시에 표현한다.

| 상태의 표현 책임 | 공통 UX 원칙 |
| --- | --- |
| Availability (Disabled, Readonly) | 허용되지 않는 상호작용의 피드백을 억제한다. |
| Focus Visible | 필요한 포커스 식별 표현을 보존한다. |
| Validation (Invalid) | 오류 식별 표현을 유지한다. |
| Progress (Loading, Pending) | 처리 중임을 전달한다. |
| Selection / Disclosure / Navigation | Selected, Checked, Open, Current 등의 실제 상태 의미를 유지한다. |
| Interaction (Pressed, Hovered) | 허용된 상호작용의 일시적인 피드백을 제공한다. |

위 표는 표현 책임과 UX 원칙이며 상태의 전역 순위나 기존 상태 분류의 교체를 뜻하지 않는다.

동일 Anatomy의 동일 표현 속성에서 실제 충돌이 발생할 때 공통 기본 우선순위(Default Priority)를 적용한다. 개별 Recipe는 필요한 경우 Recipe Priority로 재정의할 수 있다. State Policy의 필수 접근성 및 기술 제약은 우선순위 재정의로 무효화할 수 없다. 충돌하지 않는 표현 속성과 양립 가능한 상태 의미는 함께 유지한다.

예를 들어 Selected의 배경색과 Focus Visible의 Focus Ring은 함께 표현할 수 있다. Disabled에 따른 Hover 피드백 억제는 Selected 자체의 의미를 제거하지 않는다. 구체적인 상태 어휘, 기본 우선순위 값, 수치형 점수의 필요성, 복합 상태 및 CSS 연결 계약은 후속 기술 설계에서 결정한다.

Library는 상태에 따른 표현 규칙을 제공하며 실제 UI 상태 및 Mechanism Binding은 소비 제품이 관리한다. Workbench는 해당 표현 계약을 Specimen에서 검증한다. 기존 [Pattern Systemization](../plans/2026-11-29-pattern-systemization-design.md) §3의 의미와 Mechanism 독립성을 유지하며 충돌 정책은 본 절의 Hybrid 방식으로 구체화한다.

## 4. Composition — 구조적 무결성 및 표현 자유도 (합의, 2026-12-02)

Playground의 Composition은 구조적 무결성을 유지하며 표현상의 불완전성을 허용한다.

| 행동 또는 조건 | 제품의 응답 |
| --- | --- |
| Root Container 삭제 | 변경을 거부한다. |
| 자신의 하위 Block으로 이동하여 순환 관계 발생 | 변경을 거부한다. |
| 허용되지 않은 Slot으로 Block 배치 | 변경을 거부한다. |
| Container Layout 변경 | 기존 Block과 하위 구조를 유지하고 Layout 설정을 변경한다. |
| 비권장 배치, 간격 및 미적 불균형 | 편집을 허용하고 필요한 경우 Evaluation 진단을 제공한다. |

구조적으로 무효한 변경은 반영하지 않으며 실패 사유를 제공한다. 표현상의 문제는 구조적 무결성 위반과 구분하고 Evaluation에서 검증한다. 필수 접근성 및 기술적 표현 제약은 유지하며 미적 선호만으로 편집을 차단하지 않는다.

기존 [Workbench Surface Contract](../plans/2026-12-02-workbench-surface-contract-design.md) §8.1의 Root ContainerBlock, 중첩 Container, UiPatternBlock의 허용 Slot 및 ContentBlock 계약을 계승한다. 편집 명령은 §4.1, History는 §5.2를 따른다.

### 4.1. Block 편집 명령 (합의, 2026-12-03)

| 행동 | 동작 |
| --- | --- |
| Add | 지정한 삽입 위치에 추가 |
| Duplicate | 원본 바로 뒤에 복제 |
| Wrap | 동일 부모의 연속된 Block을 Container로 묶음 |
| Unwrap | Container 제거 및 자식 Block을 상위로 이동 |
| Delete | 선택 Block 및 하위 Block 제거 |
| Move | 지정한 위치 및 소속으로 이동 |

모든 편집은 Root, 순환, Slot 등 기존 구조 제약을 준수한다. 일반적인 삭제는 Undo로 복구할 수 있게 한다. 텍스트 입력 중 Block 삭제 단축키를 실행하지 않는다. 복수 Block 변경은 원자적으로 반영한다. Playground의 초기 범위는 디자인 자산의 조합 및 표현 검증에 필요한 편집에 한정한다. Cut/Copy/Paste와 문서 간 Block 복사는 초기 범위에서 보류한다. 기존 Clipboard 계약은 초기 구현 요구사항으로 취급하지 않는다. 명령별 ID 및 참조 처리, 선택 복원, 복수 Duplicate 배치 등 세부 실행 계약은 후속 Mutation Shapes 및 Surface 설계에서 결정한다.

## 5. Authoring — 작업 문서와 디자인 산출물 (합의, 2026-12-02)

Document는 사용자 작업을 보존하고 다시 편집하기 위한 원본이다. ThemeDocument는 사용자 Theme 구성 및 참조를, CompositionDocument는 Block 계층과 배치 및 Variant 설정을 보존한다. 기존 문서 교환 형식은 .yamang-theme.json 및 .yamang-composition.json이다.

디자인 산출물은 외부 소비에 필요한 해석 결과다. Theme의 유효한 CSS 변수 및 Resolved Token JSON이 대표 사례다. Composition의 외부 소비 산출물은 제공 범위와 형식을 별도로 결정한다. 이 정책으로 완성 UI 코드나 Composition Export 기능을 신규 승인하지 않는다.

| 상태 | 정상 편집 | 로컬 저장 | 작업 문서 Export | 유효한 디자인 산출물 Export |
| --- | --- | --- | --- | --- |
| 구조 및 표현 참조 유효 | 허용 | 허용 | 허용 | 허용 |
| 문서 구조 유효, 표현 참조 오류 | 허용 | 허용 | 허용 | 차단 |
| 문서 구조적 무결성 위반 | 차단 | 차단 | 차단 | 차단 |

허용은 해당 기능이 지원되는 경우의 유효성 정책이며 모든 문서 종류의 디자인 산출물 Export 지원을 의미하지 않는다. 표현 참조 오류를 포함하는 작업 문서도 보존할 수 있어야 한다. 유효한 디자인 산출물로 표시하지 않는다. 접근성 필수 검증과 기술적 해석 성공을 구분하는 기존 정책을 유지한다.

구조적으로 손상된 외부 문서의 Import 및 복구 범위는 §5.3을 따른다. 로컬 저장, 작업 문서 Export 및 디자인 산출물 Export는 독립적이다. 구체적 저장 동작은 §5.1을 따른다.

### 5.1. Autosave, Save, Reset (합의, 2026-12-02)

ThemeDocument와 CompositionDocument는 현재 작업 원본을 자동 저장하는 Autosave 정책을 채택한다. 별도의 명시적 저장본 및 Draft 이중 저장 모델을 도입하지 않는다.

| 행동 | 제품의 응답 |
| --- | --- |
| Autosave | 현재 작업 문서의 변경을 기존 500ms debounce 정책에 따라 로컬 저장한다. |
| Save | 현재 문서에 대한 대기 중인 저장을 즉시 실행한다. 저장 실패 후에도 명시적으로 다시 저장할 수 있다. |
| Undo / Redo | 문서 편집 변경을 취소하거나 복원한다. |
| Reset Value | 해당 설정의 명시적 변경을 제거한다. |
| Reset Section | 선택한 영역을 현재 Base Preset의 기본 구성으로 초기화한다. |
| Reset Theme | 전체 Theme을 현재 Base Preset의 기본 구성으로 초기화한다. |

Reset은 마지막 저장 시점으로 돌아가는 행동이 아니다. 지정한 Reset 범위의 Override를 제거하고 범위 외 구성은 유지한다. 문서 ID 및 이름을 유지한다. Reset은 문서 편집 변경으로 처리하며 Undo/Redo 및 Autosave 정책을 따른다. Reset Theme에만 확인 절차를 제공한다. Base Preset의 구체적 참조 및 범위별 설정 표현은 후속 기술 설계에서 결정한다.

Save와 Autosave는 동일한 문서 저장 계약을 사용한다. 현재 문서의 저장 대기 및 저장 실패 상태를 명시적으로 표시한다. 저장 실패 시 작업 내용을 임의로 폐기하거나 정상 저장으로 표시하지 않는다. 작업 문서 Export와 디자인 산출물 Export는 로컬 저장 성공을 대신하지 않으며 로컬 저장을 선행 조건으로 요구하지 않는다. Preview Apply도 저장과 독립적인 행동으로 유지한다.

기존 [Workbench Surface Contract](../plans/2026-12-02-workbench-surface-contract-design.md) §§7.1, 9.2의 저장 정책을 계승하며 Reset Theme의 마지막 저장 snapshot 복구 정책은 본 절로 대체한다.

### 5.2. History — 편집 Transaction (합의, 2026-12-03)

History는 현재 열린 ThemeDocument 또는 CompositionDocument의 편집 행동을 취소하고 복원하는 기능이다.

| 행동 | 기록 단위 |
| --- | --- |
| Preset 적용 | 1 Transaction |
| Slider/Color 연속 조작 | 조작 완료 시 1 Transaction |
| 연속 텍스트 입력 | 동일 필드 및 동일 편집 맥락의 연속 입력을 병합 |
| Block 추가/삭제/이동/그룹화/그룹 해제 및 속성 변경 | 의미 있는 편집 행동별 1 Transaction |
| 복수 Block 이동 및 그룹화 | 전체 변경을 1 Transaction으로 기록 |
| Reset Value / Reset Section / Reset Theme | 1 Transaction |
| Preview 조건 변경, 선택 및 일시적 UI 상태 변경 | 기록하지 않음 |
| Autosave / Save | 기록하지 않음 |

현재 열린 문서 단위의 in-memory History를 사용하며 최대 100개 Transaction을 유지한다. 문서 전환, 종료, 새로고침 시 History를 초기화한다. History 자체는 영속화하지 않는다. Version History와 multi-document Undo를 도입하지 않는다.

Undo/Redo로 반영된 문서 변경도 기존 Autosave 정책을 따른다. 기록 단위는 실제 영속화 호출 횟수와 구분한다. 구조적 무결성과 실패 처리 정책을 유지한다.

기존 [Workbench Surface Contract](../plans/2026-12-02-workbench-surface-contract-design.md) §7.2를 계승한다. 입력 병합의 구체적 시간 및 종료 조건, 키보드 계약, 실제 History 자료구조는 후속 설계에서 결정한다.

### 5.3. Document Import (합의, 2026-12-03)

| Import 대상 | 제품의 응답 |
| --- | --- |
| 구조 및 표현 참조 유효 | Import 허용 |
| 구조 유효, 표현 참조 오류 | Import 허용 및 오류 표시 |
| 구조적 무결성 위반 또는 파싱 불가 | Import 거부 및 사유 표시 |
| 지원하는 이전 Schema Version | Migration 후 현재 Schema 및 구조 검증 |
| 지원하지 않는 미래 Schema Version | Import 거부 및 버전 오류 표시 |
| 기존 문서와 ID 중복 | 새 문서로 생성 또는 기존 문서 교체를 사용자에게 선택하게 한다. |

Import는 검증 및 필요한 Migration을 거친 작업 문서를 명시적인 문서 변경으로 저장한다. 표현 참조 누락을 임의로 제거하거나 대체하지 않는다. 승인된 Schema Migration과 사용자가 선택한 신규 ID 부여는 해당 목적에 한정한다. 기존 문서의 교체는 명시적 선택이 있을 때만 수행한다. Import 실패 또는 취소 시 기존 문서와 원본 파일을 보존한다. Import 직후 Shell 또는 Preview Scope에 자동 적용하지 않는다.

별도의 손상 문서 복구 기능은 초기 범위에서 제외한다. 지원 Migration 목록, ID 충돌 및 참조 갱신의 상세 계약, 활성 문서 교체 시 History 및 대기 저장 처리 방식은 후속 기술 설계에서 결정한다.

### 5.4. 문서 전환 및 저장 실패 (합의, 2026-12-03)

| 현재 문서의 저장 상태 | 문서 전환 응답 |
| --- | --- |
| 저장 완료 | 즉시 전환 |
| 저장 대기 | 대기 시간을 생략하고 저장 성공 후 전환 |
| 저장 진행 중 | 현재 변경까지 저장이 완료된 후 전환 |
| 저장 실패 | 전환을 보류하고 Retry / Discard / Cancel 선택 제공 |

Retry는 저장을 재시도하고 성공 시 전환한다. Discard는 저장되지 않은 변경만 명시적으로 폐기하고 전환한다. Cancel은 전환 요청을 취소하고 현재 작업 문서와 History를 유지한다. 실제 문서 전환이 완료된 경우에만 §5.2의 History 초기화 정책을 적용한다.

문서 전환으로 저장되지 않은 작업이 암묵적으로 유실되어서는 안 된다. 위 정책은 애플리케이션에서 제어하는 문서 전환에 적용한다. 브라우저 종료 및 강제 새로고침 등 제어가 제한되는 상황의 보호 방식은 별도 기술 설계 대상이다.

## 6. Evaluation — Resolution 실패 시 Preview (합의, 2026-12-03)

| 조건 | 제품의 응답 |
| --- | --- |
| 현재 Resolution 성공 | 현재 유효 결과로 Preview를 갱신한다. |
| 현재 Resolution 실패, 해당 평가 맥락에 이전 유효 결과 존재 | 마지막 유효 Preview를 유지하며 현재 편집 결과가 반영되지 않았음을 명시하고 오류를 표시한다. |
| 현재 Resolution 실패, 이전 유효 결과 없음 | 오류 화면을 표시한다. |

마지막 유효 결과는 일시적인 평가 데이터로 관리한다. 현재 작업 문서 및 현재 Resolution 결과와 구분한다. 다른 문서 또는 독립적인 A/B Scope의 결과를 현재 평가 맥락의 이전 유효 결과로 임의 사용하지 않는다. 실패한 참조만 기본값으로 치환하여 성공 결과로 표시하지 않는다. Resolution이 다시 성공하면 정상 Preview로 갱신한다.

Design Export는 현재 Export 대상 문서 및 해석 조건의 기술적 유효성을 기준으로 한다. 이전 유효 Preview의 존재만으로 현재 무효한 디자인 산출물의 Export를 허용하지 않는다. Document Export 및 로컬 저장은 §5의 기존 정책을 따른다.

별도의 영속 Snapshot, 평가 이력 또는 문서 저장 모델을 도입하지 않는다. 이전 유효 결과의 정확한 보존 단위, 평가 맥락 전환 시 초기화 조건, Inspector 표시 및 비동기 결과 정합성은 후속 설계에서 결정한다.

### 6.1. Inspector — 표현 정보와 검증 (합의, 2026-12-03)

Inspector는 지정된 Specimen 또는 Block과 해당 Preview Scope의 표현 계약 및 실제 적용 결과를 읽기 전용으로 검사한다.

| 정보 | 의미 |
| --- | --- |
| Definition | 현재 구성에서 선택한 값 또는 참조 |
| Resolved Value | 해당 조건에서 Resolver가 해석한 기대값 |
| Computed Value | 검사 대상 요소에 브라우저가 실제 적용한 값 |

정상적인 단위 및 표기 변환과 표현 계약에서 의도한 Cascade, 국소 Override, Visual State의 차이는 오류로 취급하지 않는다. 비교 가능한 동일 조건 및 표현 계약을 기준으로 실제 불일치를 진단한다. 값 확인 실패나 비교 불가능 상태를 불일치 또는 검증 성공으로 단정하지 않는다.

Resolution 실패 시 현재 Definition 및 오류와 이전 유효 Preview에서 검사한 값을 구분한다. 이전 Resolved Value 및 Computed Value를 현재 해석값으로 표시하지 않는다.

Inspector의 정보는 사용자가 확인하려는 대상과 질문을 기준으로 구분하며 함께 확인할 필요가 있는 정보를 동일한 맥락에 배치한다. 기술적 데이터 유형, Domain 또는 Layer 구분을 그대로 정보 구조로 사용하지 않는다. 정보량이 많을 경우 Subtab 구조로 필요한 정보에 집중할 수 있게 한다. 예를 들어 색상을 검사하는 맥락에서는 Palette, Mapping, 해석값, 실제 적용색 및 대비를 필요한 범위에서 함께 확인한다. 이 예시는 고정 Subtab 목록을 의미하지 않는다. 모든 정보를 한 화면에 동시에 표시하거나 모든 Surface에 동일한 Subtab을 강제하지 않는다. 탭 전환과 검사 대상 변경은 문서 변경이 아니다. 구체적인 Subtab 구성 및 기본 선택은 후속 Surface 설계에서 결정한다.

기존 [Workbench IA](../plans/2026-11-29-workbench-ia-design.md) 및 [Workbench Surface Contract](../plans/2026-12-02-workbench-surface-contract-design.md) §6의 Scope 검사, nearest declaration 및 읽기 전용 정책을 계승한다. 범용 DOM Inspector 및 CSS 편집 기능은 도입하지 않는다.

### 6.2. A/B Comparison (합의, 2026-12-03)

A/B Comparison은 동일한 Composition을 독립적인 표현 조건에서 확인하고 검증하는 기능이다.

| 항목 | 관리 범위 |
| --- | --- |
| Composition 구조 및 콘텐츠 | A/B 공유 |
| Theme 선택 | A/B 독립 |
| Mode | A/B 독립 |
| Density | A/B 독립 |
| Logical Viewport | A/B 독립 |
| Local Override | A/B 독립 |
| Split / Switch | 표시 방식만 변경 |

한쪽 표현 조건의 변경을 다른 쪽에 암묵적으로 전파하지 않는다. Split/Switch 전환 및 화면 크기에 따른 표시 영역 변화로 각 비교 조건 또는 logical viewport를 변경하지 않는다. Inspector는 지정한 비교 측과 대상의 실제 Scope를 검사한다. Resolution 실패 및 이전 유효 결과 표시도 비교 측별로 구분한다.

두 개의 Composition을 독립 편집하는 기능은 초기 범위에 포함하지 않는다. 기존 [Workbench Surface Contract](../plans/2026-12-02-workbench-surface-contract-design.md) §§6.2, 8.3의 비교 및 Edit/Preview 계약을 계승한다. A/B의 Theme 선택, Mode, Density, Logical Viewport 및 Local Override는 Composition에 귀속되는 평가 설정으로 저장하고 문서를 다시 열 때 복원한다. 해당 설정 변경은 편집 History에서 제외한다. Split/Switch는 UI Preference로 관리한다. 현재 선택 Block, 실제 UI Interaction State 및 검사 결과는 저장하지 않는다. 평가 설정의 물리적 저장 및 파일 교환 범위와 복원 실행 계약은 후속 기술 설계에서 결정한다.

### 6.3. Evaluation 진단 및 검증 결과 (합의, 2026-12-03)

기존 [Library Distribution](../plans/2026-11-29-library-distribution-design.md) §3.3의 진단 체계를 계승한다.

| 수준 | 판단 기준 | 제품의 응답 |
| --- | --- | --- |
| Error | 해당 계약의 기술적 무효성 | 원인 표시 및 해당 유효성에 의존하는 작업 차단 |
| Warning | 접근성 위험 및 표현상 문제 | 진단 제공, 해당 위험만으로 해석 차단하지 않음 |
| Recommendation | 미적 조화, 권장 조합 및 사용 맥락 | 선택적 개선 정보 제공 |

진단 수준과 작업의 실행 허용 여부를 구분한다. 예를 들어 누락된 표현 참조는 Resolution 실패 및 Design Export 차단의 근거가 되지만 구조적으로 유효한 Document의 편집, 저장 및 Document Export를 차단하지 않는다. 구조적 무결성 위반은 해당 Mutation을 차단한다.

필수 접근성 기준 위반이 확인되면 별도의 검증에서 적합 판정을 차단한다. Warning이 해석을 허용한다는 이유로 필수 검증을 면제하지 않는다. 검증 실패와 미검증을 구분하고 해석 성공을 실제 UI의 적합성 보장으로 표시하지 않는다. Stable 승격 및 배포의 필수 검증 조건은 기존 Asset Governance 정책을 유지한다.

진단은 사용자의 검사 대상과 관련 설정을 식별할 수 있도록 제공한다. 구체적 진단 코드, 검증 항목, 사용자 표시 방식 및 자동/수동 검증 분담은 후속 설계에서 결정한다.

## 7. Asset Governance — 성숙도 및 소비 계약 (합의, 2026-12-03)

기존 [Asset Governance](../plans/2026-11-30-asset-governance-design.md) 및 [Package Release Policy](../plans/2026-12-01-package-release-policy-design.md)의 상위 정책을 계승한다.

| Lifecycle | 진입 조건 | 사이트 공개 | 정식 Package 경로 | Experimental subpath |
| --- | --- | --- | --- | --- |
| Experimental | 식별 정보, 연구 목적 | 가능 | 불가 | 불가 |
| Candidate | 재사용 목적, 사용 맥락, 소비 계약 정의 | 가능 | 불가 | 가능 |
| Stable | 소비 계약 확정, 필수 검증 통과, 사용 문서 구비 | 가능 | 선택적 허용 | 가능 |

위 표는 자격을 뜻하며 자동 공개, 승격 또는 편입을 뜻하지 않는다. Stable 승격과 정식 Package 편입은 별도의 사용자 결정이다. 자산 책임에 따른 필수 기술 및 접근성 검증을 적용한다. Integration 검증은 Lifecycle과 독립적으로 Mechanism, 검증 대상 Version, 범위, 결과 및 제약을 기록하며 미검증을 검증 성공으로 표시하지 않는다.

정식 경로는 stable 및 packageIncluded 조건을 모두 충족한 자산을 대상으로 한다. Experimental subpath는 동일 Package 내 Candidate 및 Stable의 소비 경로이며 SemVer 호환성을 보장하지 않는다. 사이트 공개 제한 및 채널별 소비 참조 완결성 정책을 유지한다. 빌드 시 완전히 해석되는 내부 참조는 소비 시점 참조와 구분한다.

공개 소비 계약의 호환성에 따라 Package 단위 SemVer를 적용하며 Changeset 및 Changelog로 변경을 추적한다. 정식 공개 계약의 비호환 제거는 사전 Deprecation 안내와 Migration 방법을 제공한 후 Major Release에서 수행한다. 실제 Publish와 private 설정 해제는 별도 승인 대상이다.

Governance는 공통 정책이며 별도의 관리 UI, 승인 시스템, 독립 자산 Version 관리 체계를 도입하지 않는다. 상세 운영 및 배포 정책은 위 선행 문서의 해당 절을 참조한다.

## 8. 후속 분석

상위 Behavior 및 Constraints 이관을 완료했다. 다섯 잔여 UX 계약을 확정했으며 Use Case Inventory 설계로 진행한다. 기존 승인된 동작을 유지하며 미확정 사항과 충돌을 구분하여 정본으로 이관한다. 현재 문서의 미수록 항목을 기능 제거로 해석하지 않는다.
