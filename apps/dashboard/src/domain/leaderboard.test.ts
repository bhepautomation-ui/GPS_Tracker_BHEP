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

  it('filters by category', () => {
    const rows = leaderboardRows(
      [tr({ bib: '1', categoryName: 'Solo' }), tr({ bib: '2', categoryName: 'Pairs' })], route, 'Pairs');
    expect(rows).toHaveLength(1);
    expect(rows[0].bib).toBe('2');
  });
});
