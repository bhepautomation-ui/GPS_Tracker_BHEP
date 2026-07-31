import { describe, it, expect } from 'vitest';
import { buildScenario, demoRoute, CATEGORIES } from './defaultScenario';

describe('buildScenario (generic ultra event)', () => {
  it('is a point-to-point route with 6 CPs + finish', () => {
    const pts = demoRoute.points, cps = demoRoute.checkpoints;
    expect(pts.length).toBeGreaterThan(6);
    expect(pts[0]).not.toEqual(pts[pts.length - 1]);
    expect(cps).toHaveLength(7);
    expect(cps[cps.length - 1].name).toMatch(/Finish/);
  });

  it('builds Solo/Pairs/Crew with expected counts and unique start numbers', () => {
    const { trackers } = buildScenario();
    const total = CATEGORIES.reduce((s, c) => s + c.count, 0);
    expect(trackers).toHaveLength(total);
    for (const cat of CATEGORIES) {
      expect(trackers.filter((t) => t.categoryName === cat.name)).toHaveLength(cat.count);
    }
    const startNos = trackers.map((t) => t.startNo);
    expect(new Set(startNos).size).toBe(total);
    expect(trackers.every((t) => t.deviceModel && t.avgSpeedKmh > 0)).toBe(true);
  });

  it('produces a varied elevation profile and is deterministic per seed', () => {
    const a = buildScenario();
    const b = buildScenario();
    expect(a.trackers[0].name).toBe(b.trackers[0].name);
    const elevations = a.elevationProfile.map((p) => p.elevationM);
    expect(a.elevationProfile.length).toBeGreaterThan(10);
    expect(Math.max(...elevations)).toBeGreaterThan(Math.min(...elevations));
  });
});
