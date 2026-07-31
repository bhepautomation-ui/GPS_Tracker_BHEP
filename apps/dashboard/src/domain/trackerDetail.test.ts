import { describe, it, expect } from 'vitest';
import { trackerDetail, ordinal, duration } from './trackerDetail';
import type { Route, TrackerSnapshot } from './types';

// ~100 km straight route with a checkpoint at 60 km.
const route: Route = {
  id: 'r', name: 'Test', points: [{ lat: 0, lng: 0 }, { lat: 0, lng: 0.8993 }],
  checkpoints: [{ id: 'cp', name: 'CP', sequence: 1, position: { lat: 0, lng: 0.5396 }, distanceKm: 60 }],
};

function tr(over: Partial<TrackerSnapshot>): TrackerSnapshot {
  return {
    id: over.bib ?? '1', bib: over.bib ?? '1', name: `T${over.bib ?? '1'}`, categoryName: 'Solo',
    position: { lat: 0, lng: 0 }, progress: 0.5, freshness: 'fresh', battery: 90, speedKmh: 20,
    offRoute: false, resultStatus: 'started', lastUpdateS: 30, startNo: Number(over.bib ?? 1),
    avgSpeedKmh: 20, deviceModel: 'Queclink FMC', category: 'Solo', ...over,
  };
}

describe('trackerDetail', () => {
  it('derives distances, rank and next checkpoint', () => {
    const leader = tr({ bib: '2', progress: 0.7 });
    const me = tr({ bib: '1', progress: 0.5 });
    const d = trackerDetail(me, [leader, me], route);
    expect(d.distanceOnTrackKm).toBeCloseTo(50, 0);
    expect(d.distanceToGoKm).toBeCloseTo(50, 0);
    expect(d.rank).toBe(2);
    expect(d.peers).toBe(2);
    expect(d.distanceToLeaderKm).toBeCloseTo(20, 0); // (0.7-0.5)*100
    expect(d.nextCp?.name).toBe('CP');
    expect(d.nextCp?.distanceToKm).toBeCloseTo(10, 0); // 60 - 50
  });

  it('moving time < total time and route speed < moving speed (stops modeled)', () => {
    const d = trackerDetail(tr({ bib: '1', progress: 0.5, avgSpeedKmh: 20 }), [tr({ bib: '1' })], route);
    expect(d.movingHours).toBeCloseTo(50 / 20, 1);
    expect(d.totalHours).toBeGreaterThan(d.movingHours);
    expect(d.avgRouteSpeedKmh).toBeLessThan(d.avgMovingSpeedKmh);
    expect(d.weather.tempC).toBeGreaterThan(0);
  });

  it('leader has no distance-to-leader and formats helpers', () => {
    const d = trackerDetail(tr({ bib: '2', progress: 0.7 }), [tr({ bib: '2', progress: 0.7 }), tr({ bib: '1', progress: 0.5 })], route);
    expect(d.rank).toBe(1);
    expect(d.distanceToLeaderKm).toBeNull();
    expect(ordinal(1)).toBe('1st');
    expect(ordinal(7)).toBe('7th');
    expect(duration(9.42)).toBe('09 h 25 m');
  });
});
