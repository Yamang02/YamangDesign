# YamangDesign — Asset Governance

- Status: 부분 합의. 구현 승인 아님.
- Date: 2026-11-30.

## 1. Asset Lifecycle 및 배포 자격 (합의)

Lifecycle은 디자인 자산의 성숙도를 나타낸다.

| 상태 | 의미 |
| --- | --- |
| Experimental | 목적과 식별 정보가 있는 실험 자산 |
| Candidate | 재사용 가능한 표현 계약이 정의된 검증 대상 |
| Stable | 필수 검증을 통과하고 소비 계약이 확정된 자산 |

Stable은 검증된 소비 계약을 의미한다. 실제 Package 포함 여부와 독립적이다. 승격은 자동으로 처리하지 않으며 별도 승인 조직이나 심사 절차를 요구하지 않는다.

콘텐츠 공개 여부, Package 배포 여부 및 Integration 검증 여부는 각각 독립적으로 판단한다. 공개 Research 실험 자산은 Package 배포 없이 존재할 수 있으며 Stable 자산이 반드시 Package에 포함될 필요는 없다. 실험 자산을 Package Export에 자동 포함하지 않는다.

기존 [Pattern Systemization](./2026-11-29-pattern-systemization-design.md) §7의 대표 Specimen 검증 기준 및 [Library Distribution](./2026-11-29-library-distribution-design.md) §3.3의 기술적 유효성/접근성/권장 사항 구분을 유지한다.

## 2. 후속 논의 (미확정)

단계별 승격의 구체적 필수 조건, Integration 검증 상태와 근거, 등록 기준 및 Metadata, 공개/Package 편입 조건, 변경 및 호환성, Deprecation 및 제거, 문서와 구현 계약 일관성, 접근성 및 기술 검증의 구체적 운영 정책을 논의한다. Schema 및 자동화 상세는 필요한 경우 Vertical Slice로 이관한다.
