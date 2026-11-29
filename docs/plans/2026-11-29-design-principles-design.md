# YamangDesign — Design Principles

- Status: 합의 완료 (2026-11-29). 세부 기술 계약 및 구현 승인 아님.
- [Purpose & Values](./2026-11-29-purpose-and-values-design.md)
- [Methodology — Alla Kholmatova](../references/design-systems-kholmatova.md)

| ID | Principle | 원칙 | 판단 질문 |
| --- | --- | --- | --- |
| DP-01 | Generative by Design | 새로운 디자인 언어를 구성할 수 있는 체계를 제공한다. | 새 palette/style을 기존 체계로 구성 가능한가? |
| DP-02 | Semantic Consistency | 동일한 의미를 갖는 디자인 요소는 일관된 계약을 사용한다. | 토큰의 독립적인 의미 및 재사용 가치가 있는가? |
| DP-03 | Composability | 디자인 자산은 독립적으로 선택하고 조합할 수 있어야 한다. | 새 표현이 기존 자산과 조합 가능한가? |
| DP-04 | Mechanism Independence | 표현 자산은 특정 UI 구현 기술에 종속되지 않는다. | RAC 등의 mechanism 없이 표현을 소비 가능한가? |
| DP-05 | Progressive Consumption | 소비자는 필요한 수준의 디자인 자산만 사용할 수 있다. | CSS-only 소비에 불필요한 runtime 의존성이 없는가? |
| DP-06 | Evidence-based Systemization | 실제 사용과 실험을 통해 검증된 패턴을 체계화한다. | 실험 자산의 범용성과 적용 조건을 검증했는가? |
| DP-07 | Accessible Expression | 디자인 표현은 정보 전달과 접근성을 보장해야 한다. | 조합된 표현의 대비 및 상태 구분이 적절한가? |

DP-01은 YamangDesign의 정체성을 대표하는 최상위 원칙이다. 다른 원칙을 무효화하는 우선순위로 해석하지 않는다. 접근성은 표현 수준의 책임을 의미하며 제품의 실제 interaction/accessibility 검증 책임을 대체하지 않는다.

원칙은 설계 대안의 선택과 pattern 편입 판단에 사용한다. 세부 검증 방법, 예외 및 기술 구조는 후속 설계에서 정한다.

초기 Shared Language 및 Functional/Perceptual Pattern Family의 분류를 합의했다. 현재 Pattern Systemization 진행 중이다. [설계 인계 문서](./2026-11-29-library-architecture-handoff.md)를 참조한다.
