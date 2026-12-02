import { lazy, type ReactNode } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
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
import type { StoredSettings } from '@app/components/GlobalSettings';
import { RouteNotFound, AreaLandingPage, RouteNotice } from '@app/shell/ShellPages';
import { routeRegistry } from './routes';
import type { DesignSettingsTabId } from '@app/pages/labs/DesignSettingsLab';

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

export interface RouteElementsProps {
  readonly onDesignSettingsApply: (settings: StoredSettings) => void;
  readonly designSettingsInitialTab: DesignSettingsTabId;
}

export function RouteElements({
  onDesignSettingsApply,
  designSettingsInitialTab,
}: Readonly<RouteElementsProps>) {
  const navigate = useNavigate();

  return (
    <Routes>
      {routeRegistry.map((route) => (
        <Route
          key={route.routeId}
          path={route.path}
          element={renderRoute(route.routeId, route.target, route.redirectTo, {
            onDesignSettingsApply,
            designSettingsInitialTab,
            navigate,
          })}
        />
      ))}
    </Routes>
  );
}

interface RouteRenderContext extends RouteElementsProps {
  readonly navigate: (path: string) => void;
}

function renderRoute(
  routeId: string,
  target: 'page' | 'redirect' | 'not-found',
  redirectTo: string | undefined,
  context: RouteRenderContext,
): ReactNode {
  if (target === 'redirect') {
    return <Navigate to={redirectTo ?? '/'} replace />;
  }
  if (target === 'not-found') {
    return <RouteNotFound />;
  }

  return (
    <div data-route-id={routeId}>
      {renderRoutePage(routeId, context)}
    </div>
  );
}

function renderRoutePage(routeId: string, context: RouteRenderContext): ReactNode {
  switch (routeId) {
    case 'home':
      return <Main onNavigate={context.navigate} />;
    case 'library-root':
    case 'library-ui-patterns':
      return <UiPatternsPage />;
    case 'library-design-foundations':
      return (
        <AreaLandingPage
          title="Design Foundations"
          description="기존 Foundation Lab을 보존하면서 정식 Library 명세로 연결할 준비를 하고 있습니다."
          links={[
            { label: 'Typography', path: '/library/design-foundations/typography' },
            { label: 'Tokens', path: '/library/design-foundations/tokens' },
            { label: 'Space and Size', path: '/library/design-foundations/space-and-size' },
            { label: 'Grid', path: '/library/design-foundations/grid' },
            { label: 'Motion', path: '/library/design-foundations/motion' },
            { label: 'Responsive', path: '/library/design-foundations/responsive' },
          ]}
        />
      );
    case 'library-themes-presets':
      return (
        <AreaLandingPage
          title="Themes & Presets"
          description="기존 Palette와 Style 화면에서 테마 자산과 프리셋을 계속 탐색할 수 있습니다."
          links={[
            { label: 'Palettes', path: '/library/themes-presets/palettes' },
            { label: 'Styles', path: '/library/themes-presets/styles' },
          ]}
        />
      );
    case 'library-getting-started':
      return <RouteNotice title="Getting Started" description="시작 안내 페이지를 준비하고 있습니다." />;
    case 'library-palettes':
      return <PaletteLab />;
    case 'library-styles':
      return <StyleLab />;
    case 'library-typography':
      return <FontLab />;
    case 'library-tokens':
      return <TokenLab />;
    case 'library-space-and-size':
      return <SpacingLab />;
    case 'library-grid':
      return <GridLab />;
    case 'library-motion':
      return <MotionLab />;
    case 'library-responsive':
      return <ResponsiveLab />;
    case 'workbench-root':
      return (
        <AreaLandingPage
          title="Workbench"
          description="테마를 조정하고 조합을 시험하거나 Context 예시를 살펴보세요."
          links={[
            { label: 'Theme Studio', path: '/workbench/theme-studio' },
            { label: 'Playground', path: '/workbench/playground' },
            { label: 'Contexts', path: '/workbench/contexts' },
          ]}
        />
      );
    case 'theme-studio':
      return (
        <DesignSettingsLab
          onApply={context.onDesignSettingsApply}
          initialTab={context.designSettingsInitialTab}
        />
      );
    case 'playground':
      return <Playground />;
    case 'workbench-contexts':
      return (
        <AreaLandingPage
          title="Contexts"
          description="기존 서비스, Shell, Admin Shell 및 Layout 사례에 계속 접근할 수 있습니다."
          links={[
            { label: 'Landing', path: '/workbench/contexts/landing' },
            { label: 'Dashboard', path: '/workbench/contexts/dashboard' },
            { label: 'Article', path: '/workbench/contexts/article' },
            { label: 'Service', path: '/workbench/contexts/service' },
            { label: 'Shell', path: '/workbench/contexts/shell' },
            { label: 'Admin Shell', path: '/workbench/contexts/admin-shell' },
          ]}
        />
      );
    case 'context-layout-landing':
      return <LayoutLanding />;
    case 'context-layout-dashboard':
      return <LayoutDashboard />;
    case 'context-layout-article':
      return <LayoutArticle />;
    case 'context-service':
      return <Service />;
    case 'context-shell':
      return <Shell />;
    case 'context-admin-shell':
      return <AdminShell />;
    case 'workbench-specimens':
      return <SpecimenLibrary />;
    case 'workbench-verification':
      return <VerificationSurface />;
    case 'research-root':
      return (
        <AreaLandingPage
          title="Research"
          description="Craft 실험과 Art Reference Gallery를 한 곳에서 살펴보세요."
          links={[
            { label: 'Craft', path: '/research/craft' },
            { label: 'Art', path: '/research/art' },
          ]}
        />
      );
    case 'research-craft':
      return <CraftLab />;
    case 'research-art':
      return (
        <AreaLandingPage
          title="Art Reference Gallery"
          description="기존 작품별 아트 페이지를 보존하고 있습니다."
          links={[
            { label: 'Monet · Water Lilies', path: '/research/art/monet-water-lilies' },
            { label: 'Matisse · La Danse II', path: '/research/art/matisse-dance-ii' },
            { label: 'Mondri · Composition', path: '/research/art/mondri-composition' },
            { label: 'Golconda', path: '/research/art/golconda' },
            { label: 'Van Gogh · Starry Night', path: '/research/art/starry-night' },
          ]}
        />
      );
    case 'research-art-monet-water-lilies':
      return <MonetWaterLilies />;
    case 'research-art-matisse-dance-ii':
      return <MatisseDanceII />;
    case 'research-art-mondri-composition':
      return <MondriComposition />;
    case 'research-art-golconda':
      return <Golconda />;
    case 'research-art-starry-night':
      return <VanGoghStarryNight />;
    case 'legacy-dashboard':
      return <RouteNotice title="Dashboard" description="이전 Dashboard 화면의 접근 경로를 보존하고 있습니다." />;
    case 'legacy-card-grid':
      return <RouteNotice title="Card Grid" description="이전 Card Grid 화면의 접근 경로를 보존하고 있습니다." />;
    default:
      return <RouteNotFound />;
  }
}

function UiPatternsPage() {
  return (
    <>
      <Atoms />
      <Molecules />
      <Organisms />
    </>
  );
}
