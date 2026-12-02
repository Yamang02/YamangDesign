export interface MainModule {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly icon: string;
  readonly cta: string;
  readonly variant: 'feature' | 'default';
  readonly submenuBadges?: ReadonlyArray<string>;
}

export const mainHero = {
  badge: 'Yamang Design System',
  titleAccent: '디자인 시스템',
  titleAccentSuffix: '을',
  titleLead: '탐색하고 실험하는',
  titleBrand: '야망',
  titleTrail: '의 워크벤치',
  subtitle:
    '검증된 UI 패턴과 디자인 기초를 탐색하고, Theme Studio와 Playground에서 직접 실험하며, 연구와 아트 레퍼런스로 확장해 보세요.',
  primaryCta: { label: 'Playground 입장', target: '/workbench/playground' },
  secondaryCta: { label: 'Library 둘러보기', target: '/library' },
} as const;

export const mainSections = {
  ecosystem: {
    title: '작업 영역',
    subtitle: 'Library, Workbench, Research에서 필요한 작업으로 바로 이동할 수 있습니다.',
  },
} as const;

export const mainModules: ReadonlyArray<MainModule> = [
  {
    id: '/library',
    title: 'Library',
    description: 'UI Patterns와 Design Foundations, Themes & Presets를 탐색합니다.',
    icon: 'auto-awesome',
    cta: 'Library 열기',
    variant: 'feature',
    submenuBadges: ['UI Patterns', 'Design Foundations', 'Themes & Presets', 'Getting Started'],
  },
  {
    id: '/workbench',
    title: 'Workbench',
    description: '테마를 조정하고 UI 조합과 Context를 직접 검증합니다.',
    icon: 'build',
    cta: 'Workbench 열기',
    variant: 'default',
    submenuBadges: ['Theme Studio', 'Playground', 'Contexts'],
  },
  {
    id: '/research',
    title: 'Research',
    description: 'Craft 사례와 Art Reference Gallery에서 디자인 표현을 연구합니다.',
    icon: 'science',
    cta: 'Research 열기',
    variant: 'default',
    submenuBadges: ['Craft', 'Art'],
  },
];
