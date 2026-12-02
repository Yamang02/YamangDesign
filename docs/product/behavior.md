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

Foundation의 생성은 그 자체로 원본 자산 또는 사용자 문서를 변경하지 않는다. 생성 결과를 사용자 Theme에 반영하는 것은 Authoring의 변경 행동이다. Library 원본은 변경되지 않는다. Library에서 조작한 설정의 Workbench 전달 방식은 기존 IA의 미확정 사항으로 유지한다.

Palette와 Scale의 구성은 기존 합의를 유지한다. Palette는 기존 5색 기본 Preset 외에 사용자 정의 명칭과 개수를 허용한다. Color Scale은 기존 10단계 기본 Preset 외에 사용자 정의 단계 구성을 허용하고 Generated, Explicit, Hybrid 방식을 지원한다. System Color Palette는 브랜드 Palette와 독립적으로 선택하거나 교체할 수 있다. 구체적 생성 규칙은 해당 Foundation의 책임이며 Theme의 Semantic Mapping 및 Resolution과 구분한다.

세부 근거: [Token Inventory & Foundation Taxonomy](../plans/2026-11-30-token-inventory-design.md) §§4–7, [Shared Language](../plans/2026-11-29-shared-language-design.md), [Workbench IA](../plans/2026-11-29-workbench-ia-design.md) §§4.5–4.7.

## 2. 후속 분석

Theme → Pattern → Composition → Authoring → Evaluation → Governance. 기존 승인된 동작을 유지하며 미확정 사항과 충돌을 구분하여 정본으로 이관한다. 현재 문서의 미수록 항목을 기능 제거로 해석하지 않는다.
