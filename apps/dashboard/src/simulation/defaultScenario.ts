import type { Coordinate, Route, Tracker } from '../domain/types';
import { routeLengthMeters } from '../domain/geometry';
import { makeRng } from './seededRandom';

export const DEFAULT_SEED = 20261025;

// Rute demo melengkung dekat Antasari Place (Jakarta Selatan).
const ROUTE_POINTS: Coordinate[] = [
  { lat: -6.2600, lng: 106.8100 },
  { lat: -6.2585, lng: 106.8140 },
  { lat: -6.2560, lng: 106.8175 },
  { lat: -6.2540, lng: 106.8210 },
  { lat: -6.2525, lng: 106.8255 },
  { lat: -6.2510, lng: 106.8300 },
];

export const demoRoute: Route = {
  id: 'route-demo',
  name: 'Demo Loop UCC',
  points: ROUTE_POINTS,
  checkpoints: [
    { id: 'cp1', name: 'CP1 · Feed Zone', sequence: 1, position: ROUTE_POINTS[1] },
    { id: 'cp2', name: 'CP2 · KOM', sequence: 2, position: ROUTE_POINTS[3] },
    { id: 'cp3', name: 'CP3 · Sprint', sequence: 3, position: ROUTE_POINTS[4] },
  ],
};

export const CATEGORIES = [
  { id: 'cat-200', name: 'UCC 200K', count: 13 },
  { id: 'cat-100', name: 'UCC 100K', count: 12 },
] as const;

// Parameter simulasi per tracker (deterministik dari seed).
export type ScenarioTracker = Tracker & {
  pacePerMs: number;      // progress (0..1) per ms virtual
  startDelayMs: number;
  batteryStart: number;
  batteryDrainPerMin: number;
  avgSpeedKmh: number;
  gaps: { startMs: number; endMs: number }[]; // jendela telemetri terputus
};

export type Scenario = { route: Route; trackers: ScenarioTracker[] };

export function buildScenario(seed: number = DEFAULT_SEED): Scenario {
  const rng = makeRng(seed);
  const routeKm = routeLengthMeters(demoRoute.points) / 1000;
  const trackers: ScenarioTracker[] = [];
  let bib = 101;

  for (const cat of CATEGORIES) {
    for (let i = 0; i < cat.count; i++) {
      const durationMin = rng.range(cat.id === 'cat-200' ? 7 : 5.5, cat.id === 'cat-200' ? 11 : 9);
      const durationMs = durationMin * 60_000;
      const startDelayMs = rng.range(0, 25_000);
      const batteryStart = rng.range(55, 100);
      // ~25% tracker punya jendela telemetri terputus deterministik.
      const gaps: { startMs: number; endMs: number }[] = [];
      if (rng.next() < 0.25) {
        const gs = rng.range(60_000, 240_000);
        gaps.push({ startMs: gs, endMs: gs + rng.range(20_000, 90_000) });
      }
      trackers.push({
        id: `trk-${bib}`,
        bib: String(bib),
        name: `Rider ${bib}`,
        categoryId: cat.id,
        categoryName: cat.name,
        pacePerMs: 1 / durationMs,
        startDelayMs,
        batteryStart,
        batteryDrainPerMin: rng.range(0.4, 1.4),
        avgSpeedKmh: routeKm / (durationMin / 60),
        gaps,
      });
      bib++;
    }
  }
  return { route: demoRoute, trackers };
}
