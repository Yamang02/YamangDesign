import type { ComponentType } from 'react';
import type { RouteRegistrationRequest } from '@app/workbench-contract';

export type ResearchEntryId =
  | 'border-image'
  | 'pretext-layout'
  | 'monet-water-lilies'
  | 'matisse-dance-ii'
  | 'mondri-composition'
  | 'golconda'
  | 'starry-night';

export type ResearchCategory = 'craft' | 'art';

interface ResearchEntryDefinition {
  readonly id: ResearchEntryId;
  readonly category: ResearchCategory;
  readonly title: string;
  readonly description: string;
  readonly imageUrl?: string;
  readonly imageAlt?: string;
  readonly legacyPageName?: 'monet-water-lilies' | 'matisse-dance-ii' | 'mondri-composition' | 'golconda' | 'starry-night';
  readonly loadSurface: () => Promise<{ default: ComponentType }>;
}

export const researchEntries: readonly ResearchEntryDefinition[] = [
  {
    id: 'border-image',
    category: 'craft',
    title: 'Border image',
    description: 'CSS border-image의 9-slice, 반복 방식과 gradient source를 살펴봅니다.',
    loadSurface: async () => {
      const { BorderImageCraft } = await import('../../labs/CraftLab/crafts/BorderImage');
      return { default: BorderImageCraft };
    },
  },
  {
    id: 'pretext-layout',
    category: 'craft',
    title: 'Pretext layout',
    description: '텍스트 줄바꿈 메트릭을 Canvas 렌더링으로 연결하는 흐름을 살펴봅니다.',
    loadSurface: async () => {
      const { PretextLayoutCraft } = await import('../../labs/CraftLab/crafts/PretextLayout');
      return { default: PretextLayoutCraft };
    },
  },
  {
    id: 'monet-water-lilies',
    category: 'art',
    title: 'Water Lilies',
    description: '수면과 빛의 색을 디지털 화면의 질감과 인터랙션으로 재해석합니다.',
    imageUrl: '/art/monet-water-lilies/hero.png',
    imageAlt: 'Monet의 Water Lilies를 바탕으로 한 디지털 작품 미리보기',
    legacyPageName: 'monet-water-lilies',
    loadSurface: async () => {
      const { MonetWaterLilies } = await import('../MonetWaterLilies');
      return { default: MonetWaterLilies };
    },
  },
  {
    id: 'matisse-dance-ii',
    category: 'art',
    title: 'La Danse II',
    description: 'Matisse의 선명한 색과 움직임을 실험적인 표현으로 이어갑니다.',
    imageUrl: '/art/matisse-dance-ii/hero.png',
    imageAlt: 'Matisse의 La Danse II를 바탕으로 한 디지털 작품 미리보기',
    legacyPageName: 'matisse-dance-ii',
    loadSurface: async () => {
      const { MatisseDanceII } = await import('../MatisseDanceII');
      return { default: MatisseDanceII };
    },
  },
  {
    id: 'mondri-composition',
    category: 'art',
    title: 'Composition',
    description: 'Mondrian의 면과 선을 화면 속 기하학적 구성으로 탐구합니다.',
    imageUrl: '/art/mondri-composition/hero.png',
    imageAlt: 'Mondrian의 Composition을 바탕으로 한 디지털 작품 미리보기',
    legacyPageName: 'mondri-composition',
    loadSurface: async () => {
      const { MondriComposition } = await import('../MondriComposition');
      return { default: MondriComposition };
    },
  },
  {
    id: 'golconda',
    category: 'art',
    title: 'Golconda',
    description: '반복되는 인물과 도시의 장면을 움직임과 깊이로 다시 그립니다.',
    imageUrl: '/art/golconda/hero.jpg',
    imageAlt: 'Magritte의 Golconda를 바탕으로 한 디지털 작품 미리보기',
    legacyPageName: 'golconda',
    loadSurface: async () => {
      const { Golconda } = await import('../Golconda');
      return { default: Golconda };
    },
  },
  {
    id: 'starry-night',
    category: 'art',
    title: 'The Starry Night',
    description: '소용돌이치는 하늘과 붓질을 Canvas와 프레임 상호작용으로 표현합니다.',
    imageUrl: '/art/starry-night/hero.jpg',
    imageAlt: 'Van Gogh의 The Starry Night를 바탕으로 한 디지털 작품 미리보기',
    legacyPageName: 'starry-night',
    loadSurface: async () => {
      const { VanGoghStarryNight } = await import('../VanGoghStarryNight');
      return { default: VanGoghStarryNight };
    },
  },
] as const satisfies readonly ResearchEntryDefinition[];

export type ResearchEntry = (typeof researchEntries)[number];

export function getResearchEntryPath(entry: Pick<ResearchEntry, 'category' | 'id'>): string {
  return `/research/${entry.category}/${entry.id}`;
}

export function getResearchEntryHref(entry: Pick<ResearchEntry, 'category' | 'id'>): string {
  return `#${getResearchEntryPath(entry)}`;
}

export function createResearchEntryRouteRequests(): readonly RouteRegistrationRequest[] {
  return researchEntries.map((entry) => ({
    routeId: `research.${entry.category}.${entry.id}`,
    owner: 'p24',
    path: getResearchEntryPath(entry),
    area: 'research',
    title: entry.title,
    navigation: {
      level: 2,
      parentRouteId: `research.${entry.category}`,
      showInNavigation: false,
    },
    ...(entry.legacyPageName ? { legacyPageNames: [entry.legacyPageName] } : {}),
    target: 'page',
  } satisfies RouteRegistrationRequest));
}
