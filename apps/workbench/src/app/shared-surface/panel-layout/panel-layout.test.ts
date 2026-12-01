import { describe, expect, it } from 'vitest';
import { PANEL_LAYOUT_FIXTURE } from '@app/workbench-contract/fixtures';
import { resolvePanelLayout } from './panel-layout-model';

describe('shared Panel layout contract', () => {
  it('docks Explorer and the active right panel on wide surfaces', () => {
    const layout = resolvePanelLayout(PANEL_LAYOUT_FIXTURE, 1440);
    expect(layout.tier).toBe('wide');
    expect(layout.panels.explorer.presentation).toBe('docked');
    expect(layout.panels.controls.presentation).toBe('docked');
    expect(layout.panels.main.minWidth).toBe(640);
  });

  it('moves Explorer to a drawer while keeping one right panel docked at medium width', () => {
    const layout = resolvePanelLayout(PANEL_LAYOUT_FIXTURE, 1024);
    expect(layout.tier).toBe('medium');
    expect(layout.panels.explorer.presentation).toBe('drawer');
    expect(layout.panels.controls.presentation).toBe('docked');
    expect(layout.mainMinWidth).toBe(640);
  });

  it('moves a medium right panel to a Sheet when its minimum width would squeeze Main', () => {
    const layout = resolvePanelLayout(PANEL_LAYOUT_FIXTURE, 900);
    expect(layout.tier).toBe('medium');
    expect(layout.panels.controls.presentation).toBe('sheet');
    expect(layout.mainMinWidth).toBe(640);
  });

  it('uses Sheets and preserves a 320px Main surface on narrow workspaces', () => {
    const layout = resolvePanelLayout(PANEL_LAYOUT_FIXTURE, 768);
    expect(layout.tier).toBe('narrow');
    expect(layout.panels.explorer.presentation).toBe('sheet');
    expect(layout.panels.controls.presentation).toBe('sheet');
    expect(layout.mainMinWidth).toBe(320);
  });

  it('hides secondary panels in Focus mode without changing their widths or collapsed preferences', () => {
    const initial = { ...PANEL_LAYOUT_FIXTURE, isFocusMode: true };
    const layout = resolvePanelLayout(initial, 1440);
    expect(layout.panels.explorer.presentation).toBe('hidden');
    expect(layout.panels.controls.presentation).toBe('hidden');
    expect(layout.panels.explorer.width).toBe(PANEL_LAYOUT_FIXTURE.panels.explorer.width);
    expect(layout.panels.explorer.isCollapsed).toBe(false);
  });
});
