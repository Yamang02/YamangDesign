import { Landing } from '@app/pages/labs';
import { useLayoutPreviewControls } from '@app/context/LayoutPreviewControlsContext';
import { FloatingLayoutControlPanel } from './FloatingLayoutControlPanel';

interface LayoutLandingProps {
  readonly showControls?: boolean;
}

export function LayoutLanding({ showControls = true }: Readonly<LayoutLandingProps> = {}) {
  const { themeVars, fontFamilyValue } = useLayoutPreviewControls();

  return (
    <div style={{ ...themeVars, fontFamily: fontFamilyValue }}>
      <Landing />
      {showControls && <FloatingLayoutControlPanel />}
    </div>
  );
}
