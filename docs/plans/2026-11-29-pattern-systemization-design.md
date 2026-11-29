# YamangDesign — Pattern Systemization

- Status: 부분 합의 (2026-11-29). Variant의 다축 구성, 자유 조합 및 Preset 제공 정책 확정. Pattern Specification과 나머지 세부 계약은 검토안.
- [Shared Language](./2026-11-29-shared-language-design.md)
- [Functional Pattern Inventory](./2026-11-29-functional-pattern-inventory-design.md)
- [Perceptual Pattern Inventory](./2026-11-29-perceptual-pattern-inventory-design.md)

## 1. 체계화 구조 (검토안)

Functional Pattern과 Perceptual Pattern을 Pattern Specification으로 연결하고 Recipe 및 Composition을 통해 표현 계약을 제공한다. Reference Specimen으로 실제 표현 및 사용 조건을 검증한다. 이는 개념적 관계이며 일대일 대응이나 물리적 계층을 강제하지 않는다.

Pattern Specification의 항목 후보: Identity, Purpose, Context, Perception, Anatomy, Variant, Visual State, Composition, Constraints, Verification.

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

## 3. 후속 검토

Preset override 및 기본값 해석, 접근성·기술적 필수 제약의 검증 방식, Anatomy 및 Visual State 조합, Recipe/Composition 경계, Pattern Specification의 최소 요구사항, 대표 Specimen 및 우선순위를 검토한다. Library의 Mechanism 독립성과 Density 기반 상대 크기 정책을 유지한다. 구현이나 CSS 변경은 수행하지 않는다.
