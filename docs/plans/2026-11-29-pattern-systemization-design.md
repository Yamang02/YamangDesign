# YamangDesign — Pattern Systemization

- Status: 부분 합의 (2026-11-29). Variant의 다축 구성, 자유 조합 및 Preset 제공 정책, Anatomy 및 Visual State 정책, Recipe / Composition 책임 구분 및 Token 계층 및 Realization 용어 정책 확정. Pattern Specification 최소 구성 및 명세 책임 합의 완료 (2026-11-30). 대표 Specimen 선정 및 검증 기준 합의 완료 (2026-11-30). 초기 구현 및 배포 전략(Vertical Slice) 합의 완료 (2026-11-30). 세부 기술 계약 및 초기 대상은 미확정.
- [Shared Language](./2026-11-29-shared-language-design.md)
- [Functional Pattern Inventory](./2026-11-29-functional-pattern-inventory-design.md)
- [Perceptual Pattern Inventory](./2026-11-29-perceptual-pattern-inventory-design.md)

## 1. 체계화 구조 (검토안)

Functional Pattern과 Perceptual Pattern을 Pattern Specification으로 연결하고 Recipe 및 Composition을 통해 표현 계약을 제공한다. Reference Specimen으로 실제 표현 및 사용 조건을 검증한다. 이는 개념적 관계이며 일대일 대응이나 물리적 계층을 강제하지 않는다.

### Pattern Specification 최소 구성 (합의, 2026-11-30)

모든 Pattern에 동일한 Schema를 강제하지 않는다. 공통 최소 명세와 필요한 책임에 따른 선택적 확장 명세를 구분한다.

| 공통 항목 | 책임 |
| --- | --- |
| Identity | Pattern의 식별 및 명칭 |
| Purpose | 해결하려는 사용자 목적 또는 지각적 목적 |
| Context | 적용 대상과 사용 조건 |

Functional Pattern, Perceptual Pattern, Recipe, Composition을 설명하는 공통 기반이다.

| 확장 항목 | 적용 기준 |
| --- | --- |
| Perception | 전달하려는 시각적 의미나 인상이 중요한 경우 |
| Anatomy | 구분할 표현 영역이 있는 Recipe |
| Variant | 선택 가능한 표현 축이 있는 Recipe |
| Visual State | 상태별 표현이 필요한 Recipe |
| Composition | 요소 간 배치와 관계를 정의하는 경우 |
| Constraints | 접근성 및 기술적 필수 제약이 있는 경우 |
| Verification | 검증할 구체적인 조건이나 사례가 있는 경우 |

선택적 명세의 생략은 해당 책임의 면제를 의미하지 않는다. 공통 접근성 및 기술 제약과 검증 기준은 별도 항목이 없어도 적용한다. 복잡도에 따른 필수 필드 증설 대신 실제 표현 책임에 따라 명세를 확장한다.

### 명세 책임 및 정본 (합의)

- Usage Specification: 사람이 읽는 목적, 사용 맥락, 표현 의도, 주의사항 및 설계 근거.
- Expression Contract: 기계 판독 및 소비에 필요한 Anatomy, Variant Axis, Visual State, Preset, 표현 규칙 및 필요한 제약.
- Resolved Presentation: 공통 정의를 해석한 CSS 및 TypeScript·JSON 소비 결과. CSS 자체가 표현 규칙의 적절한 원본인 경우 이를 허용한다.

동일 정의를 Markdown, Metadata, CSS에 수작업으로 중복 관리하지 않는다. 문서는 기계 판독 가능한 정의를 참조하거나 파생하여 표시한다. 모든 표현을 선언적 Schema로 옮기도록 강제하지 않는다. 위 구분은 개념적 책임이며 물리적인 파일 분리를 의미하지 않는다. Pattern Specification은 표현 계약의 범위와 의미를 규정하며 구체적인 파일 형식, Schema, CSS selector 및 TypeScript 타입은 Technical Architecture에서 결정한다.

### 명세 수준 예시 (설명용)

| 대상 | 명세 범위 예시 |
| --- | --- |
| Button | 공통 명세, 필요한 Anatomy/Variant/Visual State. 독립 배치 규칙이 없다면 Composition 생략. |
| Form Field | Label/Control/Description/Message의 표현과 영역 간 간격·정렬·배치 관계, 오류 상태 및 표현 조건. |
| Dialog | Title/Content/Actions/Close 등 표현 영역, 필요한 Visual State, 영역 배치 및 크기 관계, 사용 조건과 접근성 책임 경계. Focus Trap/Dismiss 등 실제 상호작용은 소비 제품의 Mechanism 책임. |

예시는 개별 자산의 최종 계약이나 구현 범위를 확정하지 않는다.

## 2. Variant (합의)

Variant는 서로 다른 의미적 표현 축으로 구성한다. 검증된 조합은 기본 Variant Preset으로 제공하는 Hybrid 방식을 채택한다.

| 축 | 책임 | 예시 |
| --- | --- | --- |
| Emphasis | 상대적 중요도 | Primary, Secondary |
| Intent | 기능적 의도 | Neutral, Danger, Success |
| Appearance | 시각적 표현 방식 | Filled, Outline, Ghost |
| Size | Density 내 상대적 크기 | Small, Default, Large |

Visual State는 사용자 또는 시스템 상태에 의해 결정되는 표현 조건으로 Variant와 구분한다. 모든 Recipe에 동일 축을 강제하거나 모든 조합을 사전 생성하지 않는다. 축과 값은 예시이며 실제 public API 명칭, 기본값, 조합 해석 및 CSS 표현 방법은 후속 설계에서 확정한다.

As-Is: [ButtonProps](../../src/app/components/Button/Button.types.ts)의 variant는 primary/secondary/accent/outline/ghost/subtle을 단일 union으로 정의한다. [Button CSS](../../src/app/components/Button/Button.module.css)는 data-variant별 배경, 텍스트, stroke, shadow 및 hover/active 표현을 제공한다. 기존 primary/secondary/accent가 색상 역할을 포함하므로 새 Emphasis/Intent와 기계적으로 일대일 대응시키지 않는다. Migration은 실제 사용 맥락에 따라 결정한다.

### Variant 조합 정책 (합의)

| 개념 | 책임 |
| --- | --- |
| Variant Axis | 선택 가능한 표현 기준 정의 |
| Variant Preset | 검증된 권장 표현 조합 제공 |
| Custom Variant | 소비자가 직접 구성한 표현 조합 |
| Constraint | 접근성 및 기술적으로 반드시 필요한 제약 |

각 Recipe가 정의한 축은 자유 조합을 기본으로 한다. 소비자는 Preset을 선택하거나 일부 축을 변경하거나 직접 조합할 수 있다. 권장 조합은 Preset으로 일원화하며 Recommended / Supported / Unsupported의 별도 분류 체계를 도입하지 않는다. 미적 적합성 또는 일반적인 선호만으로 조합을 제한하지 않는다. 접근성 및 기술적 필수 제약은 필요한 범위에서 명시한다. 자유 조합은 모든 가능한 조합의 사전 검증이나 접근성 보장을 의미하지 않는다. Custom Variant는 별도 물리적 타입이나 등록 절차를 강제하지 않는 개념적 명칭이다.

## 3. Anatomy 및 Visual State (합의)

Anatomy는 UI를 구성하는 의미 있는 표현 영역이다. Recipe별 필요한 영역을 정의한다. Dialog의 Root, Title, Content, Actions, Close 등은 예시이며 DOM 계층이나 React Component 구조를 강제하지 않는다.

Visual State는 실제 UI 상태에 대응하는 표현 조건이다. 공통 의미 체계에서 Recipe별 필요한 상태를 선택한다.

| 분류 | 상태 예시 |
| --- | --- |
| Interaction | Hovered, Pressed, Focused, Focus Visible |
| Availability | Disabled, Readonly |
| Selection | Selected, Checked, Indeterminate |
| Disclosure | Expanded, Open |
| Validation | Invalid |
| Progress | Pending, Loading |
| Navigation | Current |

복수 상태의 동시 적용을 허용한다. Selected와 Focus Visible 등 서로 다른 의미를 유지한다. 상태 전체의 전역 우선순위를 강제하지 않는다. 충돌하는 표현 속성의 기본 우선순위 및 Recipe별 재정의 정책은 후속 합의인 [Product Behavior §3.1](../product/behavior.md)과 [Product Constraints §3.1](../product/constraints.md)을 따른다. 실제 상태와 Anatomy를 표현 계약에 연결하는 Mechanism Binding은 소비 제품의 책임이다. 모든 Recipe에 동일한 Anatomy나 State를 강제하지 않으며 특정 Headless UI의 상태 모델을 공용 계약으로 채택하지 않는다.

표의 상태 명칭 및 분류는 예시이다. 실제 state vocabulary, 적용 범위, 충돌 처리 및 CSS selector 계약은 후속 기술 설계에서 검증한다.

## 4. Recipe 및 Composition (합의)

Recipe는 표현 대상의 시각적 규칙이며 디자인 자원을 구체적인 UI 표현에 연결한다. Composition은 표현 대상 간의 배치 및 관계 규칙이다. 두 개념은 자산의 크기나 복잡도가 아닌 설계 책임에 따라 구분한다.

하나의 표현 대상은 Recipe와 Composition을 모두 가질 수 있다. 독립적으로 재사용할 수 있도록 하되 파일 및 Package의 물리적 분리를 강제하지 않는다.

예: Form Field의 Label, Input, Message 표현은 Recipe의 책임이며 배치 순서, 간격, 영역 간 관계는 Composition의 책임이다. Card, Toolbar, Dialog는 두 책임을 모두 가질 수 있다. Split Pane과 Shell Layout은 Composition 중심으로 정의할 수 있다. 위 사례는 책임 구분을 설명하기 위한 예시이며 개별 자산의 구현 범위를 확정하지 않는다.

## 5. Token 계층 (합의)

Token은 식별 가능한 이름을 가진 재사용 가능한 디자인 값 또는 참조이다. 세 계층은 디자인 결정의 의미와 변경 범위를 기준으로 구분한다.

| 계층 | 책임 |
| --- | --- |
| Primitive Token (기존 Global의 기초 자원) | 재사용 가능한 기초 디자인 값 |
| Semantic Token | 공통된 의미적 디자인 결정 |
| Component Token | 특정 표현 대상의 독립적인 디자인 결정 및 변경 지점 |
| Local Value (Token 계층 아님) | 외부에 노출할 필요가 없는 구현 값 |

세 계층을 정의하되 모든 계층의 참조를 강제하지 않는다. Recipe는 Semantic Token을 직접 참조할 수 있으며 Spacing, Radius 등 기초 규격 자체가 의미 있는 자원은 Primitive Token을 직접 참조할 수 있다. Component Token은 특정 표현 대상의 독립적인 변경 지점이 필요한 경우에만 도입한다. 단순히 값이 같거나 참조를 추가할 수 있다는 이유로 Token을 생성하지 않는다. 예: 공통 action background를 Button이 그대로 사용하고 독립적인 변경 필요성이 없다면 별도의 button background Token을 생성하지 않는다. Button만의 변경 계약이 필요할 경우 Component Token을 도입한다. 물리적 namespace, public/private 계약, 참조 검증 및 구체적인 Token inventory는 후속 Technical Architecture에서 결정한다.

## 6. Realization (합의)

| 용어 | 합의된 정의 |
| --- | --- |
| Component | 실제 UI를 렌더링하는 구현 단위 |
| Mechanism | UI의 기능과 상호작용을 실현하는 구현 방식 |
| Integration | 표현 계약과 실제 구현체를 연결하는 작업 및 결과 |
| Specimen | 디자인 표현 및 실제 동작을 검증하기 위한 표본 구현 |

Integration은 Anatomy, Variant, Visual State 등의 표현 계약을 실제 구현체에 연결한다. 별도의 Adapter 또는 Wrapper를 강제하지 않으며 CSS Class 및 Attribute 연결만으로 충분할 수 있다. Specimen은 Component의 별도 계층이 아니라 검증 목적의 구현이다. 소비 제품은 실제 Component와 Mechanism을 소유한다. Workbench는 Native HTML + RAC를 기본으로 대표 Specimen을 제공하고 필요한 경우에만 다른 Mechanism을 연구한다. 배포 Library에 해당 실행 의존성을 포함하지 않는다.

## 7. 대표 Specimen 선정 및 검증 기준 (합의, 2026-11-30)

Recipe마다 일반적인 실제 사용 맥락을 대표하는 Specimen 하나를 선정한다(Representative 방식). 실제 표현 계약 및 동작을 검증할 수 있어야 하며 불필요한 기능은 제외한다. Native HTML + RAC 기본 Mechanism 정책을 유지한다. 단순 표현 및 동작은 Native HTML을 우선하며 복합 상호작용은 RAC를 우선한다.

| 검증 항목 | 검증 내용 |
| --- | --- |
| Contract | 정의된 표현 계약이 실제 UI에 반영되는가 |
| Adaptability | Theme, Mode, Density 변경에 대응하는가 |
| Composability | 다른 표현 자산과 자연스럽게 조합되는가 |
| Accessibility | 가독성, 대비, 상태 식별이 확보되는가 |
| Integration | 특정 Mechanism에 표현 계약이 종속되지 않는가 |

대표 Specimen에 모든 Variant 및 Visual State 조합을 별도 구현하지 않는다. Workbench의 공통 기능으로 동일 Specimen의 표현 조건을 변경하며 검증한다. 별도의 사용 사례는 실제 Composition 또는 Interaction 차이를 검증해야 할 때만 추가한다. 다른 Mechanism은 기존 합의대로 실질적인 연구 가치가 있는 경우에만 추가한다. 대표 Specimen 하나가 모든 조합 또는 Mechanism의 접근성과 호환성을 보증하는 것은 아니다.

Button의 Native HTML, Select/Dialog의 RAC, Form Field의 Native HTML 또는 RAC, Card의 Native HTML은 설명용 예시이며 개별 구현체 선정은 미확정이다. 검증 자동화, Workbench UI, 세부 검증 절차는 후속 설계에서 결정한다.

## 8. 초기 구현 및 배포 전략 (합의, 2026-11-30)

Vertical Slice를 채택한다. Foundation 전체 또는 특정 제품의 UI 전체를 먼저 완성하는 것을 요구하지 않는다. 대표 사례를 통해 Foundation → Definition / Resolver → Recipe / Composition → Workbench Specimen → Library Distribution → Consumer Integration의 연결을 조기에 검증한다. 각 사례에 필요한 자산을 구축하고 검증 결과와 실제 소비 제품의 요구에 따라 확장한다.

| 초기 검증 대상 후보 | 주요 검증 가치 |
| --- | --- |
| Button | Variant Axis, Preset, Density |
| Form Field | Anatomy, Composition, Validation |
| Select | 복합 Visual State, Mechanism Binding |
| Dialog | Overlay, Portal, Theme Scope |
| Card | Style, Surface, Elevation |
| Typography | 정보 위계, 콘텐츠 표현 |

위 목록은 기존 Functional Pattern Inventory에 근거한 후보이며 초기 구현 범위, 순서 또는 배포 목록의 확정이 아니다. 소비처 전수 조사 결과가 아니며 구체적인 대상은 Technical Architecture 설계 이후 실제 사용 근거와 표현 계약 검증 가치를 바탕으로 확정한다. 현재 합의는 전략에 한정되며 구현 승인을 의미하지 않는다.

## 9. 후속 검토

Foundation 분류 및 Color Palette/Scale의 상위 정책은 [Token Inventory & Foundation Taxonomy](./2026-11-30-token-inventory-design.md)에서 합의했다. 개별 자원 및 Recipe의 상세 명세는 Vertical Slice 구현 계획 및 검증으로 이관한다. 다음 안건은 통합 Definition / Resolver / Theme 설계이다. 이후 Technical Architecture에서 Preset override 및 기본값 해석, 접근성·기술적 필수 제약의 검증 방식, Anatomy 및 Visual State의 물리적 연결 계약, Recipe/Composition의 물리적 제공 계약을 검토한다. [설계 인계 문서](./2026-11-29-library-architecture-handoff.md)를 참조한다. Library의 Mechanism 독립성과 Density 기반 상대 크기 정책을 유지한다. 구현이나 CSS 변경은 수행하지 않는다.
