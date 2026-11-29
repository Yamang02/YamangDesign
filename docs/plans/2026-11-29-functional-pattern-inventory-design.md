# YamangDesign — Functional Pattern Inventory

- Status: 초기 분류 체계 합의 (2026-11-29). 개별 Recipe 후보, 구현 범위 및 우선순위 미확정.
- [Purpose & Values](./2026-11-29-purpose-and-values-design.md)
- [Design Principles](./2026-11-29-design-principles-design.md)
- [Shared Language](./2026-11-29-shared-language-design.md)
- [Methodology](../references/design-systems-kholmatova.md)

## 1. 분류 정책

Functional Pattern은 반복되는 사용자 요구 및 기능적 목적을 기준으로 분류한다. Atomic Design은 조합 구조를 설명하는 보조 관점으로 사용할 수 있다. Component Catalog는 실제 구현체의 목록이다. Functional Pattern Family를 상위 분류 기준으로 사용하며 Recipe 및 Composition은 해당 목적의 실현 후보로 연결한다. 하나의 UI가 여러 Family에 해당할 수 있다. 분류는 package, 폴더 구조 및 일대일 Recipe 대응을 강제하지 않는다.

## 2. 초기 Pattern Family

| ID | Family | 사용자 목적 | Recipe 및 Composition 후보 |
| --- | --- | --- | --- |
| FP-01 | Action | 작업 실행 | Button, Icon Button, Action Group, Toolbar |
| FP-02 | Input | 정보 입력 및 수정 | Text Input, Textarea, Number Input, Form Field |
| FP-03 | Selection | 대상 및 값 선택 | Checkbox, Radio, Select, Combobox, Chip |
| FP-04 | Navigation | 위치 이동 및 탐색 | Link, Tabs, Breadcrumb, Sidebar, Pagination, TOC |
| FP-05 | Discovery | 원하는 정보 찾기 | Search Bar, Filter Bar, Sort Control |
| FP-06 | Collection | 복수 대상 탐색 및 관리 | List, Grid, Table, Tree, List Row |
| FP-07 | Disclosure | 정보의 단계적 노출 | Accordion, Collapsible, Detail Panel |
| FP-08 | Feedback | 상태 및 결과 인지 | Alert, Toast, Progress, Skeleton, Empty State |
| FP-09 | Confirmation | 작업의 영향 확인 및 결정 | Confirmation Dialog, Impact Summary |
| FP-10 | Identity | 대상 식별 및 분류 | Avatar, Badge, Profile, Tag |
| FP-11 | Content | 정보 열람 및 이해 | Article, Metadata, Timeline, Code Block |
| FP-12 | Arrangement | 대상의 순서 및 구조 변경 | Reorder List, Drag Handle |
| FP-13 | Preview | 대상의 상세 표현 확인 | Image Preview, Media Viewer, Document Preview |
| FP-14 | Visualization | 수치 및 관계 이해 | Metric, Chart, Calendar |

이 목록은 초기 taxonomy이며 exhaustive catalog 또는 구현 backlog가 아니다. 실제 목적에 따라 동일 Recipe를 여러 Family에서 참조할 수 있다. 예: Chip은 분류 표시에 쓰일 때 Identity, 선택 상태를 조작할 때 Selection이다.

## 3. 독립적인 분류 관점

| 관점 | 예시 |
| --- | --- |
| Functional Pattern | Action, Selection, Confirmation |
| Surface / 표현 컨테이너 | Dialog, Popover, Drawer |
| Visual State | Hover, Focus, Disabled |
| Variant | Primary, Secondary, Ghost |
| Layout / Composition | Shell, Split Pane, Rail |
| Mechanism | Native HTML, RAC |
| 표현 자원 | Color, Shape, Elevation |

Dialog는 확인, 입력, 선택, 미리보기 등 여러 목적에 사용될 수 있다. Dialog 자체를 별도 Functional Family로 강제하지 않는다. Composition은 복수 Pattern 및 표현 요소의 조합을 기술한다.

Asset Picker 예시: Discovery(Search/Filter), Collection(Asset Grid), Selection(Item Selection), Identity(Filename/File Type), Preview(Thumbnail), Action(Cancel/Insert). 이 조합은 범용 composition 후보이며 제품의 Asset lifecycle, validation 및 persistence는 소비 제품 소유이다.

## 4. 조사 근거

| 대상 | 확인된 사례 | 근거 |
| --- | --- | --- |
| YamangDesign | Button/Input/Select/Card/Badge/Avatar, FormField/SearchBar/ProfileCard/ActionCard/TagGroup, HeaderBar/SidebarNav/CardGrid/FormCard/StatusBanner, Admin Table/Filter/Shell/Modal | [Build Content](../../src/app/content/build-content.ts), [Atoms](../../src/app/pages/build/Atoms/Atoms.tsx), [Molecules](../../src/app/pages/build/Molecules.tsx), [Organisms](../../src/app/pages/build/Organisms.tsx), [Components](../../src/app/components/) |
| ClipPro | Button, PlainIconButton, TextInput, Select, Chip, ListRow, CollapsibleSection, Dialog, collection/rail/content-state 표현 정책 | [Design System](https://github.com/Yamang02/clipPro/blob/design/clip-working-context/docs/dev/frontend/design-system.md), [Storybook Specimens](https://github.com/Yamang02/clipPro/blob/design/clip-working-context/docs/workflow/briefs/2026-11-17-storybook-design-system-specimens.md) |
| Portfolio Public | content navigation, search/filter/sort, card/list, article/TOC, timeline, image preview, related content | [Public Surfaces](https://github.com/Yamang02/AI_Portfolio/blob/redesign/portfolio-v2/docs/product/experience/public-surfaces.md) |
| Portfolio Admin | form, table, asset picker, reorder, confirmation, feedback, preview, metrics/calendar | [Admin Surfaces](https://github.com/Yamang02/AI_Portfolio/blob/redesign/portfolio-v2/docs/product/experience/admin-surfaces.md), [Behavior](https://github.com/Yamang02/AI_Portfolio/blob/redesign/portfolio-v2/docs/product/behavior.md) |

YamangDesign 조사 기준 commit: 01802aae1c3feb51056fd6d77845f2c61f3475ee. ClipPro는 명세와 Storybook brief, Portfolio는 product 설계 문서를 근거로 했다. 외부 링크는 조사 당시 branch 경로이며 고정 commit permalink가 아니다. 모든 UI의 실행 검증, Company 요구 조사 및 소비처 전수 census는 미수행이다. 문서에 명시된 계획을 구현 완료로 간주하지 않는다.

## 5. 후속 설계

Perceptual Pattern Inventory에서 표현 목적 및 반복 표현을 조사한다. Pattern Systemization에서 중복/변형, 실제 사용 맥락, Recipe/Composition 경계, 대표 Specimen 및 초기 구현/배포 전략을 검토했다. 선정 정책 및 Vertical Slice 전략은 [Pattern Systemization](./2026-11-29-pattern-systemization-design.md)을 따르며 개별 Recipe의 초기 범위와 우선순위는 미확정이다. Workbench는 Native HTML + RAC를 기본으로 하며 실질적인 차이 검증에 한해 다른 Mechanism을 추가한다. 공용 Library는 Mechanism 독립성을 유지한다.
