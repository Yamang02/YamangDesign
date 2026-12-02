import { describe, expect, it } from 'vitest';
import { researchRouteRegistrationRequests } from './research-route-registration-request';
import { getResearchEntryPath, researchEntries } from './research-entries';

describe('Research Gallery catalog', () => {
  it('defines five Art works and two Craft techniques in one catalog', () => {
    expect(researchEntries).toHaveLength(7);
    expect(researchEntries.filter((entry) => entry.category === 'art')).toHaveLength(5);
    expect(researchEntries.filter((entry) => entry.category === 'craft')).toHaveLength(2);
    expect(new Set(researchEntries.map((entry) => entry.id)).size).toBe(7);
  });

  it('derives detail route requests from the Gallery catalog', () => {
    const detailRequests = researchRouteRegistrationRequests.filter((request) => request.navigation?.level === 2);
    expect(detailRequests).toHaveLength(researchEntries.length);
    expect(detailRequests.map((request) => request.path)).toEqual(researchEntries.map(getResearchEntryPath));
    expect(detailRequests.every((request) => request.owner === 'p24' && request.area === 'research' && request.target === 'page')).toBe(true);
  });

  it('keeps the Gallery root and the Craft and Art level-one routes', () => {
    expect(researchRouteRegistrationRequests.map((request) => request.path).slice(0, 3)).toEqual([
      '/research',
      '/research/craft',
      '/research/art',
    ]);
    expect(researchRouteRegistrationRequests[1].legacyPageNames).toEqual(['craft']);
  });

  it('retains all five legacy Art page identifiers as route aliases', () => {
    const legacyNames = researchRouteRegistrationRequests.flatMap((request) => request.legacyPageNames ?? []);
    expect(legacyNames).toEqual([
      'craft',
      'monet-water-lilies',
      'matisse-dance-ii',
      'mondri-composition',
      'golconda',
      'starry-night',
    ]);
  });
});
