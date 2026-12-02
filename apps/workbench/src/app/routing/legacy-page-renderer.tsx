import { lazy, type ReactNode } from 'react';
import { AdminShell } from '@app/pages/context/AdminShell';
import { Service } from '@app/pages/context/Service';
import { Shell } from '@app/pages/context/Shell';
import { LayoutArticle } from '@app/pages/layouts/LayoutArticle';
import { LayoutDashboard } from '@app/pages/layouts/LayoutDashboard';
import { LayoutLanding } from '@app/pages/layouts/LayoutLanding';
import { Main } from '@app/pages/main';
import { Atoms } from '@app/pages/build/Atoms';
import { Molecules } from '@app/pages/build/Molecules';
import { Organisms } from '@app/pages/build/Organisms';
import { CraftLab } from '@app/pages/labs/CraftLab';
import { DesignSettingsLab } from '@app/pages/labs/DesignSettingsLab';
import { FontLab } from '@app/pages/labs/FontLab';
import { GridLab } from '@app/pages/labs/GridLab';
import { MotionLab } from '@app/pages/labs/MotionLab';
import { PaletteLab } from '@app/pages/labs/PaletteLab';
import { Playground } from '@app/pages/labs/Playground';
import { ResponsiveLab } from '@app/pages/labs/ResponsiveLab';
import { SpacingLab } from '@app/pages/labs/SpacingLab';
import { StyleLab } from '@app/pages/labs/StyleLab';
import { TokenLab } from '@app/pages/labs/TokenLab';
import type { LegacyPageName } from '@app/workbench-contract/contracts.type';
import type { StoredSettings } from '@app/components/GlobalSettings';
import { RouteNotice } from '@app/shell/ShellPages';

const SpecimenLibrary = lazy(() =>
  import('@app/specimens/specimen-library').then((module) => ({ default: module.SpecimenLibrary })),
);
const VerificationSurface = lazy(() =>
  import('@app/specimens/verification-surface').then((module) => ({ default: module.VerificationSurface })),
);
const MonetWaterLilies = lazy(() =>
  import('@app/pages/art/MonetWaterLilies').then((module) => ({ default: module.MonetWaterLilies })),
);
const MatisseDanceII = lazy(() =>
  import('@app/pages/art/MatisseDanceII').then((module) => ({ default: module.MatisseDanceII })),
);
const MondriComposition = lazy(() =>
  import('@app/pages/art/MondriComposition').then((module) => ({ default: module.MondriComposition })),
);
const Golconda = lazy(() =>
  import('@app/pages/art/Golconda').then((module) => ({ default: module.Golconda })),
);
const VanGoghStarryNight = lazy(() =>
  import('@app/pages/art/VanGoghStarryNight').then((module) => ({ default: module.VanGoghStarryNight })),
);

export interface LegacyPageRendererProps {
  readonly page: LegacyPageName;
  readonly onNavigate: (path: string) => void;
  readonly onDesignSettingsApply: (settings: StoredSettings) => void;
}

export function LegacyPageRenderer({
  page,
  onNavigate,
  onDesignSettingsApply,
}: Readonly<LegacyPageRendererProps>) {
  return renderLegacyPage(page, onNavigate, onDesignSettingsApply);
}

function renderLegacyPage(
  page: LegacyPageName,
  onNavigate: (path: string) => void,
  onDesignSettingsApply: (settings: StoredSettings) => void,
): ReactNode {
  switch (page) {
    case 'main':
    case 'landing':
      return <Main onNavigate={onNavigate} />;
    case 'dashboard':
      return <RouteNotice title="Dashboard" description="이전 Dashboard 화면의 접근 경로를 보존하고 있습니다." />;
    case 'card-grid':
      return <RouteNotice title="Card Grid" description="이전 Card Grid 화면의 접근 경로를 보존하고 있습니다." />;
    case 'design-settings':
      return <DesignSettingsLab onApply={onDesignSettingsApply} initialTab="preset" />;
    case 'palette':
      return <PaletteLab />;
    case 'style':
      return <StyleLab />;
    case 'font':
      return <FontLab />;
    case 'tokens':
      return <TokenLab />;
    case 'atoms':
      return <Atoms />;
    case 'molecules':
      return <Molecules />;
    case 'organisms':
      return <Organisms />;
    case 'service':
      return <Service />;
    case 'shell':
      return <Shell />;
    case 'admin-shell':
      return <AdminShell />;
    case 'layout-landing':
      return <LayoutLanding />;
    case 'layout-dashboard':
      return <LayoutDashboard />;
    case 'layout-article':
      return <LayoutArticle />;
    case 'playground':
      return <Playground />;
    case 'spacing':
      return <SpacingLab />;
    case 'grid':
      return <GridLab />;
    case 'motion':
      return <MotionLab />;
    case 'responsive':
      return <ResponsiveLab />;
    case 'craft':
      return <CraftLab />;
    case 'monet-water-lilies':
      return <MonetWaterLilies />;
    case 'matisse-dance-ii':
      return <MatisseDanceII />;
    case 'mondri-composition':
      return <MondriComposition />;
    case 'golconda':
      return <Golconda />;
    case 'starry-night':
      return <VanGoghStarryNight />;
    case 'specimens':
      return <SpecimenLibrary />;
    case 'verification':
      return <VerificationSurface />;
    default:
      return <RouteNotice title="Page unavailable" description="The requested legacy page is unavailable." />;
  }
}
