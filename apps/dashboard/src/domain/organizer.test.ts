import { describe, it, expect } from 'vitest';
import { organizerSummary } from './organizer';
import type { Route, TrackerSnapshot } from './types';

const route: Route = {
  id: 'r', name: 'Test', points: [{ lat: 0, lng: 0 }, { lat: 0, lng: 1 }],
  checkpoints: [{ id: 'a', name: 'A', sequence: 1, position: { lat: 0, lng: 0.5 } }],
};
function tr(over: Partial<TrackerSnapshot>): TrackerSnapshot {
  return {
    id: over.bib ?? '1', bib: over.bib ?? '1', name: `T${over.bib ?? '1'}`, categoryName: over.categoryName ?? 'Solo',
    position: { lat: 0, lng: 0 }, progress: 0, freshness: 'fresh', battery: 90, speedKmh: 0,
    offRoute: false, resultStatus: 'registered', lastUpdateS: 1, deviceModel: 'Queclink FMC', ...over,
  };
}

describe('organizerSummary', () => {
  it('counts participants, categories, devices and readiness', () => {
    const s = organizerSummary([tr({ bib: '1' }), tr({ bib: '2', categoryName: 'Pairs' }), tr({ bib: '3', deviceModel: undefined })], route);
    expect(s.participants).toBe(3);
    expect(s.byCategory).toEqual([{ name: 'Solo', count: 2 }, { name: 'Pairs', count: 1 }]);
    expect(s.devicesAssigned).toBe(2);
    expect(s.devicesTotal).toBe(3);
    expect(s.checkpoints).toBe(1);
    expect(s.readiness.find((r) => r.label === 'Devices assigned')!.ok).toBe(false); // 2/3
    expect(s.readiness.find((r) => r.label === 'Route published')!.ok).toBe(true);
  });

  it('handles no route', () => {
    const s = organizerSummary([tr({ bib: '1' })], null);
    expect(s.routes).toBe(0);
    expect(s.readiness.find((r) => r.label === 'Route published')!.ok).toBe(false);
  });
});
