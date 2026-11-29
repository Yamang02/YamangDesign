# Design Systems — Alla Kholmatova

- Role: YamangDesign의 상위 디자인 방법론 (채택 방향 합의).
- Reviewed: 2026-11-29.
- Evidence: 출판사 공식 소개/목차, 저자의 공개 기고문 및 발표 자료. 저서 전체를 읽거나 모든 장의 내용을 검증한 것은 아니다.
- 이 문서는 외부 근거 및 프로젝트 해석을 구분한다. 기술 설계의 세부 계약은 별도 설계 문서에서 합의한다.

## 1. Reference register

| ID | 서지 정보 / 출처 | 확인 범위 |
| --- | --- | --- |
| REF-01 | Alla Kholmatova, *Design Systems*, Smashing Media AG, September 2017. [공식 출판사 소개](https://www.smashingmagazine.com/design-systems-book/) | Foundations/Process, patterns/practices, 조사 및 라이브러리의 역할 |
| REF-02 | [공식 eBook 소개 및 목차](https://shop.smashingmagazine.com/ebooks/design-systems-ebook/). ISBN (PDF) 978-3-945749-58-6 | 장별 주제 및 서지 정보 |
| REF-03 | Alla Kholmatova, [The Language of Modular Design](https://alistapart.com/article/language-of-modular-design/), A List Apart, 2015-08-11 | 공개 기고문 본문 |
| REF-04 | Alla Kholmatova, [From Purpose to Patterns](https://speakerdeck.com/craftui/from-purpose-to-patterns), 2018-06-16 | 저자 발표 자료 transcript |
| REF-05 | Alla Kholmatova, [Integrating Animation into a Design System](https://alistapart.com/article/integrating-animation-into-a-design-system/), A List Apart, 2017-08-17 | 공개 기고문 본문 |

REF-01/02는 동일 저서의 공식 소개이다. REF-03~05는 독립 방법론이 아니라 동일 저자의 설명 및 사례를 보충한다. 출판사에서 제공하는 Chapter 2 무료 PDF는 공식 소개에 링크되어 있으나 이번 조회에서 접근하지 못했다. 원문 PDF 및 기고문 전문은 저장소에 복제하지 않는다.

## 2. 출처에서 확인한 내용

### REF-01/02 — Patterns and Practices

디자인 시스템은 연결된 재사용 패턴과 이를 다루는 공동의 실천 방식으로 이해할 수 있다. 기능을 담당하는 UI 요소와 시각적 성격을 이루는 표현 요소가 제품의 언어를 구성한다. 시스템의 발전에는 기존 인터페이스 조사, 패턴의 정의, 문서화와 유지 관리가 필요하다.

장별 참고 범위 (목차 기준):

| Chapter | 주제 | 후속 검토에 활용할 영역 |
| --- | --- | --- |
| 1 | Design Systems | 시스템의 정의 |
| 2 | Design Principles | 원칙 수립 |
| 3 | Functional Patterns | 기능의 의미 및 패턴 |
| 4 | Perceptual Patterns | 지각적 표현 체계 |
| 5 | Shared Language | 용어, 의미, 사용 맥락 |
| 6 | Parameters of Your System | 시스템 운영 범위 |
| 7 | Planning and Practicalities | 도입 및 운영 준비 |
| 8 | Systemizing Functional Patterns | 목적 중심 기능 조사 |
| 9 | Systemizing Perceptual Patterns | 스타일 인벤토리 및 체계화 |
| 10 | Pattern Libraries | 패턴 기록 및 공유 |

장별 세부 논증은 원문 확인 전 단정하지 않는다.

### REF-03 — Shared Language

저자는 FutureLearn의 경험을 바탕으로 모듈의 명명 이전에 그 기능과 재사용 범위를 이해할 필요성을 설명한다. 표면적인 외형 또는 특정 콘텐츠를 중심으로 이름을 정하면 유사한 목적의 패턴이 중복될 수 있다. 팀에서 합의한 용어를 실제 설계와 CSS 구조에 연결하고 사용 과정에서 검증하는 것이 중요하다.

참조 절: Start with language; Name things collaboratively, based on their high-level function; Define CSS architecture at the design stage; Takeaways.

Atomic Design은 저자가 활용한 모듈화 방법 중 하나다. Kholmatova의 방법론을 채택한다고 해서 Atomic Design을 배제해야 하는 것은 아니다.

### REF-04 — Purpose, Principles, Patterns

발표 자료는 목적과 가치에서 원칙을 도출하고 원칙을 패턴으로 구체화하는 관계를 설명한다. 원칙은 실제 제품에서 확인할 수 있어야 하고, 선택의 방향을 제시하며, 행동으로 옮기기 쉽고, 기억할 수 있어야 한다. 원칙을 사례에 적용해 검토하고 발전시키는 과정도 중요하다.

참조 슬라이드: 2–44 (원칙의 성격), 46–47 (목적과 원칙 및 패턴), 54–56 (워크숍), 68–74 (검증과 발전).

### REF-05 — Animation as a System

Motion을 시스템화할 때 애니메이션의 목적과 전달하려는 인상을 먼저 확인한다. 기존 표현을 조사하고 사용 목적별 패턴을 정리한 뒤 시간, easing, 변화 속성 등 재사용할 수 있는 값으로 구체화한다. 저자는 실험을 통해 패턴이 자연스럽게 형성될 수 있다는 점도 설명한다.

참조 절: Start with purpose and feel; Audit existing animations; Define patterns of usage; Specify building blocks; To sum up.

## 3. YamangDesign 적용 해석

아래는 프로젝트의 해석이며 저자가 Token 계층, CSS 배포 또는 Headless UI 아키텍처를 규정했다는 의미가 아니다.

| 원전 개념 | 프로젝트 적용 후보 |
| --- | --- |
| Purpose & Values | Library와 Workbench의 존재 목적 및 대상 사용자 |
| Design Principles | 표현 재사용, 독립 소비, 실험과 공개 계약의 경계 등에 대한 판단 기준 |
| Functional Patterns | Action, Selection, Navigation, Overlay 등의 목적, 사용 맥락 및 UI 패턴 명세 |
| Perceptual Patterns | Color, Typography, Shape, Spacing, Elevation, Motion 등 일관된 인상 |
| Shared Language | 용어집, semantic token 명명, recipe/anatomy/state 의미 및 사용 계약 |
| Shared Practices | 인벤토리, 실험, 검증, 편입, 배포 및 변경 관리 |
| Pattern Library | Workbench 및 공개 패턴 문서 |

Functional Pattern은 Interaction Mechanism과 동일한 개념이 아니다. YamangDesign은 기능 패턴의 의미와 표현/사용 규칙을 정의할 수 있다. 실제 상태 관리, 키보드 조작, focus trap 등의 메커니즘은 제품 또는 제품이 선택한 Headless UI가 담당한다.

Perceptual Pattern은 개별 Token과 동일한 개념이 아니다. Token은 표현을 재사용하기 위한 기술적 표현 단위이며, Recipe는 기능적 목적과 지각적 표현을 연결하는 프로젝트의 기술적 계약 후보이다.

Design Foundation, Presentation Contract, Distribution Contract는 YamangDesign의 구현 책임 구분이다. Functional/Perceptual Pattern을 그대로 package 또는 폴더 계층으로 대응시키지 않는다.

## 4. 후속 설계 조사 질문

1. Purpose: YamangDesign의 외부 소비자와 연구자는 각각 무엇을 달성해야 하는가?
2. Principles: 실제 대안을 선택할 때 적용할 수 있는 원칙은 무엇인가?
3. Shared Language: Palette, Style, Theme, Token, Recipe, Pattern의 의미 및 경계는 무엇인가?
4. Functional inventory: 기존 UI와 ClipPro에서 실제로 반복되는 기능 및 목적은 무엇인가?
5. Perceptual inventory: 현재 색상, typography, spacing, border, elevation, motion에서 반복되는 표현 및 중복은 무엇인가?
6. Pattern specification: 의미, 사용 조건, 표현 규칙, 상태, anatomy, 예외 및 검증 방법을 어떻게 기록할 것인가?
7. Shared practices: 실험 자산이 stable/public 계약에 편입되는 조건은 무엇인가?

후속 Audit은 기존 코드와 실제 UI에서 근거를 확보한다. 위 질문의 답과 세부 기술 계약은 아직 미확정이다.

## 5. 기술 참고 자료와의 관계

DTCG, Adobe Spectrum, Carbon, Chakra UI, Radix 등의 사례는 데이터 형식과 배포 및 구현 전략을 검토하기 위한 기술적 참고 자료다. 상위 디자인 방법론은 REF-01의 저서를 기준으로 유지한다. 세부 기술 선택은 소비 제품의 요구 및 검증 결과에 따른다.

관련 프로젝트 설계 문서:
- [Library Distribution Architecture](../plans/2026-11-29-library-distribution-design.md)
- [Workbench IA & UI Direction](../plans/2026-11-29-workbench-ia-design.md)
