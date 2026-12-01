# Package Release Policy

P09에서 `@yamang/design` 빌드·패키징 검증을 추가한다. 이 문서는 기존 Asset Governance 결정을 Package Release에 적용하는 방법을 기록하며 정본을 재정의하지 않는다.

2026-12-01 사용자 결정: lifecycle과 배포 채널을 분리한다. Candidate 자산은 별도 Package 없이 같은 Package의 Experimental 경로에서 소비할 수 있다. 실 npm publish와 `private: true` 해제는 별도 승인 대상이다.

## 배포 채널

- 정식 경로에는 Registry metadata의 `lifecycle: stable` 및 `packageIncluded: true`를 모두 충족한 자산만 포함한다.
- `experimental` 경로에는 Candidate 및 Stable 자산을 포함한다. Experimental lifecycle 자산은 Package에서 제외한다. `packageIncluded`는 정식 경로의 편입 여부를 결정한다.
- 정식 자산은 `dist/package`, Experimental 채널 자산은 `dist/experimental`에서 생성하며 하나의 `build`가 두 경로를 함께 만든다. Manifest는 각각 `channel: stable` 또는 `channel: experimental`과 SemVer 보장 범위를 기록한다.
- Experimental 경로는 SemVer 호환을 보장하지 않는다. Candidate 자산은 Patch/Minor Release에서도 변경 또는 제거할 수 있다. 이 경로는 Preview Release가 아니며 별도 버전, tag, Registry Package 또는 release candidate를 만들지 않는다.
- Contract 타입과 Foundation Resolver/CSS 생성 함수는 자산이 아니므로 정식 및 Experimental 진입점에서 제공한다. Palette·Preset·Theme 정의 데이터는 lifecycle 및 채널 gate를 적용한다.
- `package.json`은 `dist/package/**`와 `dist/experimental/**`만 패키징한다. 소스, 스크립트, 테스트, fixture는 pack 입력이 아니다. 생성 중 fixture를 읽은 뒤 패키징 전에 컴파일된 fixture를 각 출력에서 제거한다.
- CSS는 명시적 stylesheet subpath로 소비한다. JavaScript 진입점에서 CSS를 암묵 import하지 않는다. 각 채널의 `styles/tokens.css`가 동일한 cascade layer 순서 `@layer ds.tokens, ds.content, ds.recipes, ds.compositions;`를 선언한다. Content CSS는 독립 `ds.content` layer 파일로 유지한다.

## SemVer

Asset Governance §6을 따른다. Package를 버전 관리 단위로 하고 Changeset은 공개 소비 계약의 변경을 설명한다. 변경의 종류가 아니라 호환성 영향으로 수준을 정한다.

- **Patch:** 기존 계약을 위반한 동작의 수정
- **Minor:** 하위 호환성을 유지하는 Token, Recipe, Variant, Preset 또는 기타 계약 추가
- **Major:** 공개 Token 제거, 기존 Anatomy 또는 기타 계약의 비호환 변경

실제 소비자 영향에 따라 Asset Governance §6의 기준을 적용한다.

정식 경로는 SemVer 계약 대상이다. Experimental 경로는 호환성 보장 대상에서 제외되어 Patch/Minor에서도 변경·제거할 수 있다. Candidate 자산을 Stable로 수동 승격하고 `packageIncluded` 편입을 승인하면 정식 subpath에 새 소비 경로를 추가한다. 기존 정식 계약이 유지되는 이 추가는 Minor 변경으로 기록한다. Stable 자산은 Experimental 경로에서도 소비할 수 있다.

## Deprecation 및 제거

Asset Governance §7을 따른다. 공개 계약을 제거하기 전에 Deprecated로 표시하고 대체 자산 또는 Migration 방법을 문서화한다. Major Release에서 제거할 때까지 기존 계약의 호환성을 유지한다. 고정된 유예 기간이나 Release 횟수는 요구하지 않는다.

## Stable 승격 및 Package 편입

Asset Governance §1 및 §5에 따라 Stable 상태와 Package 편입을 별도로 결정한다. 승격은 수동으로 하며 사용자 승인을 필요로 한다. Stable 자산도 `packageIncluded`가 명시적으로 참이어야 정식 빌드에 포함된다.

Stable 승격을 요청하기 전에 자산이 소유하는 소비 계약을 아래 증거에 연결한다. 모든 자산에 같은 검증 목록을 일괄 적용하지 않는다.

| 책임 / 요구 | Stable 승격 전 증거 |
| --- | --- |
| 사용 문서 (Asset Governance §2) | 목적, 사용 맥락, 공개 식별자와 selector, 필수 import, 지원 값·variant, 제약 및 소비 예시를 문서화한다. 한계와 외부 지원 조건도 기록한다. |
| Palette (Asset Governance §2) | 색상 정의와 선언된 참조를 검증한다. |
| Theme (Asset Governance §2) | 지원 맥락에서 Resolution, Semantic Mapping 및 필수 접근성 기준을 검증한다. |
| Recipe (Asset Governance §2) | 표현 계약, 대표 Specimen 및 필수 접근성 기준을 검증한다. |
| Composition (Asset Governance §2) | 배치와 관계, 지원 대상과의 조합 가능성을 검증한다. |
| Preset (Asset Governance §2) | 구성 유효성, 해석 결과 및 적용 맥락을 검증한다. |
| Technical (Asset Governance §9) | 해당 계약의 참조, 타입, Resolution, Build, Export 및 F-01 배포 참조 완결성 검증을 통과한다. 실패 시 승격과 배포를 차단한다. |
| Accessibility (Asset Governance §9) | 자산 소유 기준의 대비, 가독성, 상태 식별을 통과한다. 실패 시 Stable 승격과 배포를 차단한다. |
| Compatibility (Asset Governance §9) | 영향을 받는 공개 계약을 확인하고 실제 호환성 영향으로 SemVer 수준을 정한다. |
| Recommendation (Asset Governance §9) | 미적 권장 사항을 필수 검증과 분리해 기록한다. 소비자 안내에 활용하되 필수 검증을 대체하지 않는다. |
| 수동 맥락 검토 (Asset Governance §9) | Workbench에서 의도된 사용 맥락의 대표 Specimen을 검토한다. 제품 소유 Interaction 및 제품 접근성 검증은 소비 제품의 책임으로 유지한다. |

Stable 승인 후 `packageIncluded`를 별도로 결정한다. 승인된 Candidate를 Stable로 승격하면 정식 subpath에 export를 추가하고 Minor Changeset으로 기록한다. Stable 자산은 Experimental 경로에도 남아 안정 경로와 실험 경로 양쪽에서 참조할 수 있다. 필수 소비 시점 참조가 정식 또는 Experimental 결과의 해당 채널에 포함되어 있는지, 빌드 시점 참조가 각 산출물에 완전히 해석되었는지 확인한다. 정식 자산이 Experimental 전용 자산을 소비 시점에 참조하면 배포를 차단한다. 참조가 대상의 공개나 편입을 자동 결정하지 않는다. Registry와 manifest에서 사이트 공개 여부, lifecycle, 채널 및 정식 편입을 구분한다.

## Changesets 및 publish 상태

Root workspace에 `@changesets/cli`를 두고 `.changeset/config.json`의 비교 기준 Branch를 `master`로 설정한다. Publish 결정이 승인될 때까지 `access`는 설정하지 않는다. `packages/design`은 `private: true`를 유지한다.

Changesets 설정은 Release 준비만을 위한 것이다. Publish, Release 자동화, npm 인증, `changeset version`, `changeset publish`는 P09에서 승인하지 않았다. Preview Release도 만들지 않는다. Package 공개 설정, Registry 접근 또는 Release 자동화는 별도 승인이 필요하다.

## 검증 명령과 빌드 경계

`pnpm --filter @yamang/design build`는 한 tarball에 정식 및 Experimental subpath를 모두 만든다. `verify:pack`은 그 tarball을 깨끗한 임시 소비 프로젝트에 설치해 두 채널의 ESM, declaration, Node Resolver, CSS 경로를 확인한다. Root `pnpm build`는 기존처럼 Workbench만 빌드하며 `pnpm build:library`를 Library 전용 진입점으로 둔다. P09에서는 CI workflow를 변경하지 않으므로 CI에서 Library 빌드를 자동 실행하려면 별도 승인이 필요하다.

위 gate와 정책은 Asset Governance §§1, 2, 5, 5.1, 6, 7, 9 및 Library Distribution §§4.1, 7, 8.1을 따른다.
