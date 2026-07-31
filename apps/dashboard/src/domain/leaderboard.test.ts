import { describe, it, expect } from 'vitest';
import { leaderboardRows } from './leaderboard';
import type { Route, TrackerSnapshot } from './types';

const route: Route = {
  id: 'r', name: 'Test', points: [{ lat: 0, lng: 0 }, { lat: 0, lng: 0.8993 }],
  checkpoints: [
    { id: 'a', name: 'A', sequence: 1, position: { lat: 0, lng: 0.27 }, distanceKm: 30 },
    { id: 'b', name: 'B', sequence: 2, position: { lat: 0, lng: 0.54 }, distanceKm: 60 },
  ],
};
function tr(over: Partial<TrackerSnapshot>): TrackerSnapshot {
  return {
    id: over.bib ?? '1', bib: over.bib ?? '1', name: `T${over.bib ?? '1'}`, categoryName: over.categoryName ?? 'Solo',
    position: { lat: 0, lng: 0 }, progress: 0.5, freshness: 'fresh', battery: 90, speedKmh: 18,
    offRoute: false, resultStatus: 'started', lastUpdateS: 30, startNo: Number(over.bib ?? 1),
    avgSpeedKmh: 18, deviceModel: 'X', category: over.categoryName ?? 'Solo', ...over,
  };
}

describe('leaderboardRows', () => {
  it('ranks by distance and counts checkpoints passed', () => {
    const rows = leaderboardRows([tr({ bib: '1', progress: 0.5 }), tr({ bib: '2', progress: 0.8 })], route);
    expect(rows.map((r) => r.bib)).toEqual(['2', '1']);      // sorted by position
    expect(rows[0].position).toBe(1);
    expect(rows[0].checkpointsPassed).toBe(2);               // 0.8*100=80km ≥ both CPs
    expect(rows[1].checkpointsPassed).toBe(1);               // 50km ≥ 30 only
    expect(rows[0].ascentM).toBeGreaterThanOrEqual(0);
  });

  it('computes per-checkpoint splits, positions and rank movement', () => {
    // fast rider reaches both CPs; slow rider only the first.
    const fast = tr({ bib: '1', progress: 0.9, avgSpeedKmh: 30 });
    const slow = tr({ bib: '2', progress: 0.5, avgSpeedKmh: 12 });
    const rows = leaderboardRows([fast, slow], route);
    const f = rows.find((r) => r.bib === '1')!;
    expect(f.segments).toHaveLength(2);
    expect(f.segments[0].arrivalClock).toMatch(/^\d\d:\d\d /);   // reached CP A
    expect(f.segments[0].position).toBe(1);                       // fastest to A
    expect(f.segments[1].arrivalClock).not.toBeNull();           // reached CP B
    const s = rows.find((r) => r.bib === '2')!;
    expect(s.segments[1].arrivalClock).toBeNull();               // never reached B (50km < 60km)
    expect(s.segments[0].position).toBe(2);
  });

  it('filters by category', () => {
    const rows = leaderboardRows(
      [tr({ bib: '1', categoryName: 'Solo' }), tr({ bib: '2', categoryName: 'Pairs' })], route, 'Pairs');
    expect(rows).toHaveLength(1);
    expect(rows[0].bib).toBe('2');
  });
});
