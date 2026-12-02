# YamangDesign — Purpose & Values

- Status: 합의 완료 (2026-11-29). 세부 설계 및 구현 승인 아님.
- Methodology: [Alla Kholmatova — Design Systems](../references/design-systems-kholmatova.md).

## Purpose

YamangDesign은 디자인 표현을 연구하고 체계화하여 다양한 제품에서 재사용할 수 있도록 제공한다.

| 영역 | 존재 목적 |
| --- | --- |
| Library | 체계화된 디자인 자산의 독립적 재사용 |
| Workbench | 정의된 디자인 자산의 탐색·조합·편집 및 실제 UI 검증 |
| Research | 기존 디자인 체계 안팎의 자유로운 표현 및 기술 연구 |

## Design Identity

Generative Design System을 중심으로 Configurable Preset을 지원한다.

- Generative: 다양한 디자인 언어를 구성할 수 있는 디자인 정의, 해석 체계 및 표현 자산을 제공한다.
- Configurable: 검증된 디자인 조합을 Preset으로 제공하여 제품이 선택하고 확장할 수 있도록 한다.
- 하나의 고정된 시각 언어를 모든 제품에 강제하지 않는다.
- Generative는 디자인 조합 및 파생 규칙을 의미하며 AI 생성 기능의 제공을 전제하지 않는다.

이는 Kholmatova의 방법론을 참고한 YamangDesign의 자체 정체성 정의이다.

## Values

| 가치 | 의미 |
| --- | --- |
| 표현의 다양성 | 다양한 Palette와 Style을 활용한 디자인 탐구 |
| 체계적 일관성 | 공통 디자인 언어를 통한 표현의 일관성 확보 |
| 구현 독립성 | Framework 및 Interaction Mechanism과 독립적인 디자인 자산 |
| 재사용성 | 여러 제품과 사용 환경에서 디자인 자산 활용 |
| 확장성 | 새로운 표현과 패턴의 지속적인 편입 |
| 검증 가능성 | 실제 UI 환경에서 디자인 표현과 사용성 검증 |

## Scope and boundaries

Library는 디자인 데이터, 순수 해석 로직, 표현 자산 및 명세를 제공한다. 소비 제품이 Headless UI 선정, 결합, Interaction 구현과 제품 접근성을 책임진다. Workbench는 다양한 실제 Mechanism을 활용해 정의된 표현과 패턴을 조합하고 검증한다. Research는 기존 체계에 종속되지 않는 독립적인 표현 연구 영역이다. Lab 내부의 구현 정책 면제 및 제품 영역과의 경계는 [Target Re-architecture](./2026-12-02-target-rearchitecture-design.md) §3.1을 따른다. 정적 CSS와 동적 API는 동일한 Hybrid SSOT를 기반으로 한다.

- [Library Distribution Architecture](./2026-11-29-library-distribution-design.md)
- [Workbench IA & UI Direction](./2026-11-29-workbench-ia-design.md)

## Next design decision

[Design Principles](./2026-11-29-design-principles-design.md)를 확정했으며 Shared Language 및 Functional/Perceptual Pattern Inventory를 진행한다. 후속 기술 계약, IA 및 package의 구체적인 설계는 이 문서에서 확정하지 않는다. [설계 인계 문서](./2026-11-29-library-architecture-handoff.md)를 참조한다.
