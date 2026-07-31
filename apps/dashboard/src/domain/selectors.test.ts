import { describe, it, expect } from 'vitest';
import { filterTrackers, sortAlerts, computeKpis } from './selectors';
import type { Alert, TrackerSnapshot } from './types';

function tr(over: Partial<TrackerSnapshot>): TrackerSnapshot {
  return {
    id: over.bib ?? '1', bib: over.bib ?? '1', name: `Rider ${over.bib ?? '1'}`,
    categoryName: 'UCC 100K', position: { lat: 0, lng: 0 }, progress: 0.5,
    freshness: 'fresh', battery: 80, speedKmh: 20, offRoute: false,
    resultStatus: 'started', lastUpdateS: 1, ...over,
  };
}
function al(over: Partial<Alert>): Alert {
  return {
    id: over.id ?? 'x', kind: 'off_route', severity: 'warning', state: 'new',
    trackerId: '1', bib: '1', message: '', createdAtMs: 0, updatedAtMs: 0, ...over,
  };
}

describe('filterTrackers', () => {
  const list = [tr({ bib: '10', name: 'Alpha' }), tr({ bib: '2', name: 'Bravo', freshness: 'offline' }), tr({ bib: '3', name: 'Charlie', categoryName: 'UCC 200K' })];
  it('urut BIB numerik', () => {
    expect(filterTrackers(list, { query: '', categoryId: 'all', status: 'all' }).map((t) => t.bib)).toEqual(['2', '3', '10']);
  });
  it('search case-insensitive BIB/nama/device', () => {
    expect(filterTrackers(list, { query: 'alph', categoryId: 'all', status: 'all' }).map((t) => t.bib)).toEqual(['10']);
    expect(filterTrackers(list, { query: '3', categoryId: 'all', status: 'all' }).map((t) => t.bib)).toEqual(['3']);
    expect(filterTrackers([tr({ bib: '7', deviceIdentifier: 'IMEI-ALPHA-7' })], { query: 'imei-alpha', categoryId: 'all', status: 'all' }).map((t) => t.bib)).toEqual(['7']);
  });
  it('filter kategori', () => {
    expect(filterTrackers(list, { query: '', categoryId: 'UCC 200K', status: 'all' }).map((t) => t.bib)).toEqual(['3']);
  });
  it('filter issues (offline/off-route)', () => {
    expect(filterTrackers(list, { query: '', categoryId: 'all', status: 'issues' }).map((t) => t.bib)).toEqual(['2']);
  });
  it('empty result saat tak ada match', () => {
    expect(filterTrackers(list, { query: 'zzz', categoryId: 'all', status: 'all' })).toHaveLength(0);
  });
});

describe('sortAlerts', () => {
  it('belum-selesai dulu, lalu critical→warning→info, lalu terbaru', () => {
    const a = [
      al({ id: 'resolved', state: 'resolved', severity: 'critical', createdAtMs: 100 }),
      al({ id: 'info', severity: 'info', createdAtMs: 10 }),
      al({ id: 'crit', severity: 'critical', createdAtMs: 20 }),
      al({ id: 'warn', severity: 'warning', createdAtMs: 30 }),
    ];
    expect(sortAlerts(a).map((x) => x.id)).toEqual(['crit', 'warn', 'info', 'resolved']);
  });
});

describe('computeKpis', () => {
  it('dataset kosong', () => {
    expect(computeKpis([], [])).toEqual({ online: 0, total: 0, delayedOffline: 0, offRoute: 0, emergency: 0, finished: 0 });
  });
  it('campuran status', () => {
    const trs = [
      tr({ bib: '1', freshness: 'fresh' }),
      tr({ bib: '2', freshness: 'offline' }),
      tr({ bib: '3', freshness: 'fresh', offRoute: true }),
      tr({ bib: '4', resultStatus: 'finished', freshness: 'fresh' }),
    ];
    const alerts = [al({ kind: 'emergency', severity: 'critical', state: 'new' })];
    expect(computeKpis(trs, alerts)).toEqual({ online: 3, total: 4, delayedOffline: 1, offRoute: 1, emergency: 1, finished: 1 });
  });
});
