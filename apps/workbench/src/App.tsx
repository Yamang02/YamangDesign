import { Suspense, useCallback, useMemo, useState } from 'react';
import { HashRouter, useNavigate } from 'react-router-dom';
import { ComponentInspectorPanel } from '@app/components/ComponentInspector/ComponentInspectorPanel';
import {
  GLOBAL_SETTINGS_STORAGE_KEY,
  isStoredSettingsV1,
  migrateV1ToV2,
  normalizeStoredSettings,
  type StoredSettings,
} from '@app/components/GlobalSettings';
import { DesignSettingsNavContext } from '@app/context/DesignSettingsNavContext';
import { InspectorProvider } from '@app/context/InspectorContext';
import { LayoutPreviewControlsProvider } from '@app/context/LayoutPreviewControlsContext';
import { createCustomSelection, loadPaletteSelection } from '@app/state/palette-selection';
import { findThemeById } from '@domain/palettes/presets/registry';
import { saveComponentMappingOverrides } from '@app/infra/storage';
import { ThemeProvider } from '@app/providers/ThemeProvider';
import { LegacyPageRenderer } from '@app/routing/legacy-page-renderer';
import { HashRouteCanonicalizer } from '@app/routing/hash-route-canonicalizer';
import { RouteElements } from '@app/routing/route-elements';
import { RouteFallback, WorkbenchShell } from '@app/shell/WorkbenchShell';
import type { LegacyPageName } from '@app/workbench-contract';
import type { DesignSettingsTabId } from '@app/pages/labs/DesignSettingsLab';

export type PageName = LegacyPageName;
export type AppPageName = PageName;

/** P08: design-settings 블롭에서 componentMapping 동기화 후 설정만 반환 */
function parseDesignSystemBlob(raw: string): StoredSettings | null {
  const parsed = JSON.parse(raw) as Record<string, unknown> & { componentMapping?: unknown };
  if (!parsed || typeof parsed !== 'object' || !parsed.palette) return null;
  const componentMapping = parsed.componentMapping;
  if (componentMapping && typeof componentMapping === 'object' && !Array.isArray(componentMapping)) {
    saveComponentMappingOverrides(componentMapping as Record<string, Record<string, string>>);
  }
  const { componentMapping: _componentMapping, ...rest } = parsed;
  const migrated = isStoredSettingsV1(rest)
    ? migrateV1ToV2(rest as Parameters<typeof migrateV1ToV2>[0])
    : (rest as unknown as StoredSettings);
  return normalizeStoredSettings(migrated) as StoredSettings;
}

/** P08: palette-selection만 있을 때 design-settings 1회 생성 */
function migratePaletteSelectionToDesignSettings(): StoredSettings | null {
  const selection = loadPaletteSelection();
  let palette: StoredSettings['palette'] = { ...defaultPalette };
  if (selection?.type === 'custom') {
    palette = selection.colors;
  } else if (selection?.type === 'preset') {
    const definition = findThemeById(selection.presetId);
    if (definition?.colors) palette = definition.colors as StoredSettings['palette'];
  }
  const settings: StoredSettings = {
    version: '2.0',
    palette,
    semanticMapping: null,
    styleName: 'minimal',
    systemPreset: 'default',
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(GLOBAL_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    return null;
  }
  return settings;
}

function loadAppliedSettings(): StoredSettings | null {
  try {
    const raw = localStorage.getItem(GLOBAL_SETTINGS_STORAGE_KEY);
    if (!raw) return migratePaletteSelectionToDesignSettings();
    return parseDesignSystemBlob(raw);
  } catch {
    return null;
  }
}

const defaultPalette = {
  primary: '#6366F1',
  secondary: '#8B5CF6',
  accent: '#F59E0B',
  neutral: '#E5E7EB',
} as const;

function App({ initialPage }: Readonly<{ initialPage?: AppPageName }>) {
  const [appliedSettings, setAppliedSettings] = useState<StoredSettings | null>(loadAppliedSettings);
  const [initialSettings] = useState(loadAppliedSettings);
  const [designSettingsInitialTab, setDesignSettingsInitialTab] = useState<DesignSettingsTabId>('preset');

  const handleDesignSettingsApply = useCallback((draft: StoredSettings) => {
    setAppliedSettings(draft);
  }, []);

  return (
    <InspectorProvider>
      <ThemeProvider
        initialStyleName={initialSettings?.styleName ?? 'minimal'}
        initialSelection={createCustomSelection(initialSettings?.palette ?? defaultPalette)}
        systemPreset={initialSettings?.systemPreset ?? 'default'}
        appliedSettings={appliedSettings}
      >
        <HashRouter>
          <Application
            initialPage={initialPage}
            designSettingsInitialTab={designSettingsInitialTab}
            setDesignSettingsInitialTab={setDesignSettingsInitialTab}
            onDesignSettingsApply={handleDesignSettingsApply}
          />
          <ComponentInspectorPanel />
        </HashRouter>
      </ThemeProvider>
    </InspectorProvider>
  );
}

interface ApplicationProps {
  readonly initialPage?: AppPageName;
  readonly designSettingsInitialTab: DesignSettingsTabId;
  readonly setDesignSettingsInitialTab: (tab: DesignSettingsTabId) => void;
  readonly onDesignSettingsApply: (settings: StoredSettings) => void;
}

function Application({
  initialPage,
  designSettingsInitialTab,
  setDesignSettingsInitialTab,
  onDesignSettingsApply,
}: Readonly<ApplicationProps>) {
  const navigate = useNavigate();
  const openDesignSettings = useCallback((initialTab?: DesignSettingsTabId) => {
    setDesignSettingsInitialTab(initialTab ?? 'preset');
    navigate('/workbench/theme-studio');
  }, [navigate, setDesignSettingsInitialTab]);

  const designSettingsNavValue = useMemo(
    () => ({ openDesignSettings }),
    [openDesignSettings],
  );

  return (
    <DesignSettingsNavContext.Provider value={designSettingsNavValue}>
      <HashRouteCanonicalizer isEnabled={!initialPage} />
      <WorkbenchShell onOpenDesignSettings={() => openDesignSettings('preset')}>
        <LayoutPreviewControlsProvider>
          <Suspense fallback={<RouteFallback />}>
            {initialPage ? (
              <div data-route-id={`legacy-standalone-${initialPage}`}>
                <LegacyPageRenderer
                  page={initialPage}
                  onNavigate={navigate}
                  onDesignSettingsApply={onDesignSettingsApply}
                />
              </div>
            ) : (
              <RouteElements
                onDesignSettingsApply={onDesignSettingsApply}
                designSettingsInitialTab={designSettingsInitialTab}
              />
            )}
          </Suspense>
        </LayoutPreviewControlsProvider>
      </WorkbenchShell>
    </DesignSettingsNavContext.Provider>
  );
}

export default App;
