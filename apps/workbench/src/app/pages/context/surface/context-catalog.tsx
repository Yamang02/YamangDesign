/* eslint-disable react-refresh/only-export-components -- this module is the single Contexts example catalog. */
import type { ReactNode } from 'react';
import type { LegacyPageName } from '@app/workbench-contract';
import { CONTEXT_PUBLICATION_STATUS, type ContextPublicationRecord } from '@app/content/context/context-publication';
import { AdminShell } from '@app/pages/context';
import { Service } from '@app/pages/context';
import { Shell } from '@app/pages/context';
import { LayoutArticle, LayoutDashboard, LayoutLanding } from '@app/pages/layouts';

export const CONTEXTS_PUBLIC_BUILD_MARKER = 'contexts-public-example-catalog';

export interface ContextComparisonDetails {
  readonly compareWithId: string;
  readonly informationHierarchy: string;
  readonly visualEmphasis: string;
  readonly responsiveBehavior: string;
  readonly selectionGuidance: string;
}

export interface ContextExample extends ContextPublicationRecord {
  readonly id: string;
  readonly legacyPageName: LegacyPageName;
  readonly title: string;
  readonly summary: string;
  readonly useCase: string;
  readonly comparison: ContextComparisonDetails;
  readonly supportsThemeControls: boolean;
  readonly render: (options: Readonly<{ showControls: boolean }>) => ReactNode;
}

export const CONTEXT_EXAMPLES = [
  {
    id: 'landing',
    legacyPageName: 'layout-landing',
    title: 'Landing',
    summary: '서비스의 첫 화면에서 가치 제안, 주요 행동, 신뢰 정보를 단계적으로 보여주는 레이아웃입니다.',
    useCase: '방문자가 서비스의 목적을 빠르게 이해하고 다음 행동을 선택해야 할 때 살펴봅니다.',
    publicationStatus: CONTEXT_PUBLICATION_STATUS.example,
    supportsThemeControls: true,
    comparison: {
      compareWithId: 'article',
      informationHierarchy: '짧은 가치 제안과 주요 행동을 먼저 보여주고, 보조 설명을 아래로 확장합니다.',
      visualEmphasis: '넓은 Hero와 단일 주 행동으로 첫 화면의 초점을 만듭니다.',
      responsiveBehavior: '주요 행동을 앞에 두고 보조 섹션을 세로 흐름으로 재배치합니다.',
      selectionGuidance: '첫 방문자의 이해와 전환이 핵심이면 Landing 구성을 선택합니다.',
    },
    render: ({ showControls }) => <LayoutLanding showControls={showControls} />,
  },
  {
    id: 'dashboard',
    legacyPageName: 'layout-dashboard',
    title: 'Dashboard',
    summary: '요약 지표와 항목별 상태를 함께 배치해 현재 상황과 세부 정보를 탐색하는 레이아웃입니다.',
    useCase: '사용자가 여러 지표와 작업 상태를 반복해서 확인해야 할 때 살펴봅니다.',
    publicationStatus: CONTEXT_PUBLICATION_STATUS.example,
    supportsThemeControls: true,
    comparison: {
      compareWithId: 'service',
      informationHierarchy: '요약 지표를 표보다 먼저 배치하고, 세부 행은 다음 단계로 둡니다.',
      visualEmphasis: '숫자 카드와 상태 표가 정보 밀도를 나누어 보여줍니다.',
      responsiveBehavior: '지표 카드를 한 열로 전환하고 표는 콘텐츠 폭을 기준으로 읽게 합니다.',
      selectionGuidance: '반복 확인할 지표와 여러 항목의 상태가 함께 필요하면 Dashboard를 선택합니다.',
    },
    render: ({ showControls }) => <LayoutDashboard showControls={showControls} />,
  },
  {
    id: 'article',
    legacyPageName: 'layout-article',
    title: 'Article',
    summary: '읽기 흐름과 문단 위계를 중심으로 제목, 메타 정보, 본문을 구성하는 콘텐츠 레이아웃입니다.',
    useCase: '하나의 주제를 집중해서 읽고 이해하는 시간이 중요한 경우 살펴봅니다.',
    publicationStatus: CONTEXT_PUBLICATION_STATUS.example,
    supportsThemeControls: true,
    comparison: {
      compareWithId: 'landing',
      informationHierarchy: '제목과 게시 정보를 제시한 뒤 본문을 순서대로 이어갑니다.',
      visualEmphasis: '본문 폭을 제한해 긴 글의 줄 길이와 읽기 집중도를 관리합니다.',
      responsiveBehavior: '본문 폭과 바깥 여백을 줄여 작은 화면에서도 읽기 흐름을 유지합니다.',
      selectionGuidance: '한 콘텐츠의 깊은 읽기가 목적이면 Article을, 여러 행동으로 연결하려면 Landing을 선택합니다.',
    },
    render: ({ showControls }) => <LayoutArticle showControls={showControls} />,
  },
  {
    id: 'service',
    legacyPageName: 'service',
    title: 'Service',
    summary: '서비스 UI의 컴포넌트 구성과 디자인 토큰 연결을 한 화면에서 살펴보는 예제입니다.',
    useCase: '서비스 화면을 구성하는 UI 조각과 스타일 책임을 함께 검토할 때 살펴봅니다.',
    publicationStatus: CONTEXT_PUBLICATION_STATUS.example,
    supportsThemeControls: false,
    comparison: {
      compareWithId: 'dashboard',
      informationHierarchy: '컴포넌트 인벤토리와 토큰 맵으로 화면을 이루는 자원을 설명합니다.',
      visualEmphasis: '완성 화면의 수치보다 UI 조각과 표현 규칙의 관계를 강조합니다.',
      responsiveBehavior: '설명용 인벤토리를 읽는 흐름을 유지하며 실제 제품 기능은 제공하지 않습니다.',
      selectionGuidance: '구성 요소와 토큰 연결을 확인하려면 Service를, 업무 데이터 위계를 확인하려면 Dashboard를 살펴봅니다.',
    },
    render: () => <Service />,
  },
  {
    id: 'shell',
    legacyPageName: 'shell',
    title: 'Shell',
    summary: 'Header, Navigation, Footer의 역할과 고정된 앱 크롬의 구성 방식을 보여주는 예제입니다.',
    useCase: '콘텐츠 영역과 앱 크롬의 경계를 검토할 때 살펴봅니다.',
    publicationStatus: CONTEXT_PUBLICATION_STATUS.example,
    supportsThemeControls: false,
    comparison: {
      compareWithId: 'admin-shell',
      informationHierarchy: '전역 이동과 브랜딩을 중심으로 여러 영역에서 공통으로 쓰는 크롬을 구성합니다.',
      visualEmphasis: '고정된 헤더·내비게이션·푸터가 각 영역의 콘텐츠를 감쌉니다.',
      responsiveBehavior: '전역 이동 경로를 유지하면서 콘텐츠 영역을 중심으로 화면을 좁힙니다.',
      selectionGuidance: '제품 전체의 공통 이동과 크롬을 검토하려면 Shell을 살펴봅니다.',
    },
    render: () => <Shell />,
  },
  {
    id: 'admin-shell',
    legacyPageName: 'admin-shell',
    title: 'Admin Shell',
    summary: '관리 화면의 사이드바, 헤더, 표, 모달 슬롯 관계를 설명하는 정적 데모 예제입니다.',
    useCase: '관리자 영역에서 탐색 구조와 반복 작업 화면의 배치를 비교할 때 살펴봅니다.',
    publicationStatus: CONTEXT_PUBLICATION_STATUS.example,
    supportsThemeControls: false,
    comparison: {
      compareWithId: 'shell',
      informationHierarchy: '업무 탐색과 페이지 동작을 사이드바·상단바·콘텐츠 슬롯에 나눕니다.',
      visualEmphasis: '작업 표와 국소 액션을 중심으로 정보 밀도를 높입니다.',
      responsiveBehavior: '사이드바 접힘과 테이블 중심 콘텐츠로 관리 작업의 우선순위를 유지합니다.',
      selectionGuidance: '역할 기반 업무 탐색이 필요하면 Admin Shell을, 여러 영역의 공통 크롬이면 Shell을 살펴봅니다.',
    },
    render: () => <AdminShell />,
  },
] as const satisfies readonly ContextExample[];

export type ContextExampleId = (typeof CONTEXT_EXAMPLES)[number]['id'];

export function getContextExample(contextId: string): ContextExample | undefined {
  return CONTEXT_EXAMPLES.find((example) => example.id === contextId);
}

export function getComparisonExample(example: ContextExample): ContextExample | undefined {
  return getContextExample(example.comparison.compareWithId);
}
