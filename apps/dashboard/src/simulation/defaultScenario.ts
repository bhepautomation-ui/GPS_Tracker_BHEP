import type { Coordinate, Route, Tracker } from '../domain/types';
import { routeLengthMeters, distanceAlongRouteMeters } from '../domain/geometry';
import { makeRng } from './seededRandom';

export const DEFAULT_SEED = 20261025;

// Generic fictional point-to-point ultra event — no real event/location (CR-004).
// A ~360 km alpine-style traverse with six named checkpoints and a finish.
const ROUTE_POINTS: Coordinate[] = [
  { lat: 46.32, lng: 7.05 }, { lat: 46.40, lng: 7.35 }, { lat: 46.51, lng: 7.66 },
  { lat: 46.58, lng: 8.02 }, { lat: 46.69, lng: 8.33 }, { lat: 46.77, lng: 8.70 },
  { lat: 46.86, lng: 9.02 }, { lat: 46.95, lng: 9.38 }, { lat: 47.01, lng: 9.74 },
  { lat: 47.10, lng: 10.06 }, { lat: 47.18, lng: 10.41 }, { lat: 47.24, lng: 10.77 },
  { lat: 47.31, lng: 11.08 }, { lat: 47.38, lng: 11.38 },
];

const CHECKPOINTS = [
  { id: 'cp1', name: 'CP1 · Hollinsby', sequence: 1, position: ROUTE_POINTS[2] },
  { id: 'cp2', name: 'CP2 · Draymont Pass', sequence: 2, position: ROUTE_POINTS[4] },
  { id: 'cp3', name: 'CP3 · Kalvernik', sequence: 3, position: ROUTE_POINTS[6] },
  { id: 'cp4', name: 'CP4 · Sarnthal Ridge', sequence: 4, position: ROUTE_POINTS[8] },
  { id: 'cp5', name: 'CP5 · Weissfeld', sequence: 5, position: ROUTE_POINTS[10] },
  { id: 'cp6', name: 'CP6 · Oster Fell', sequence: 6, position: ROUTE_POINTS[12] },
  { id: 'finish', name: 'Finish · Verholt', sequence: 7, position: ROUTE_POINTS[13] },
];

export const demoRoute: Route = {
  id: 'route-meridian',
  name: 'Meridian Divide · Grand Traverse',
  points: ROUTE_POINTS,
  // distanceKm along the route to each checkpoint — used by rich detail + leaderboard.
  checkpoints: CHECKPOINTS.map((cp) => ({
    ...cp,
    distanceKm: Math.round(distanceAlongRouteMeters(ROUTE_POINTS, cp.position) / 10) / 100,
  })),
};

export type CategoryId = 'solo' | 'pairs' | 'crew';
export const CATEGORIES = [
  { id: 'solo', name: 'Solo', count: 16 },
  { id: 'pairs', name: 'Pairs', count: 8 },
  { id: 'crew', name: 'Crew', count: 4 },
] as const;

const NAMES: Record<CategoryId, string[]> = {
  solo: ['Rafael Otten', 'Milan Brecht', 'Ivo Sanders', 'Lena Hartl', 'Timo Falk', 'Nora Vidmar',
    'Kaspar Roth', 'Elias Vogt', 'Marek Dubois', 'Sven Aalto', 'Yara Kessler', 'Bram de Vries',
    'Nils Ostberg', 'Petra Simunek', 'Onno Faber', 'Klara Weiss'],
  pairs: ['Team Northwind', 'Team Kestrel', 'Team Halcyon', 'Team Verdant', 'Team Ember',
    'Team Meridian', 'Team Sable', 'Team Bracken'],
  crew: ['CREW MEDIA CAR Vega', 'CREW SUPPORT Orion', 'CREW MEDIA CAR Lyra', 'CREW SUPPORT Draco'],
};
const DEVICES = ['Queclink FMC', 'Teltonika FMB920', 'Queclink GV58', 'Concox JM-VL'];

// Parameter simulasi per tracker (deterministik dari seed).
export type ScenarioTracker = Tracker & {
  startNo: number;         // nomor start (unik) — dipakai sebagai bib
  category: CategoryId;
  deviceModel: string;
  pacePerMs: number;       // progress (0..1) per ms virtual
  startDelayMs: number;
  batteryStart: number;
  batteryDrainPerMin: number;
  avgSpeedKmh: number;     // kecepatan tampilan realistis (bukan turunan routeKm/durasi)
  gaps: { startMs: number; endMs: number }[]; // jendela telemetri terputus
};

export type ElevationPoint = { km: number; elevationM: number };
export type Scenario = { route: Route; trackers: ScenarioTracker[]; elevationProfile: ElevationPoint[] };

/** Deterministic mountainous profile along the route (synthetic — swap for a real DEM later). */
export function buildElevationProfile(totalKm: number, samples = 72): ElevationPoint[] {
  const out: ElevationPoint[] = [];
  for (let i = 0; i <= samples; i++) {
    const km = (totalKm * i) / samples;
    const m = 600 + 520 * Math.sin(km / 41) + 300 * Math.sin(km / 13 + 1.3) + 180 * Math.sin(km / 6.5 + 0.7);
    out.push({ km: Math.round(km * 100) / 100, elevationM: Math.max(210, Math.round(m)) });
  }
  return out;
}

export function buildScenario(seed: number = DEFAULT_SEED): Scenario {
  const rng = makeRng(seed);
  const routeKm = routeLengthMeters(demoRoute.points) / 1000;

  // Shuffle start numbers deterministically so they read like a real start list.
  const total = CATEGORIES.reduce((sum, c) => sum + c.count, 0);
  const startNumbers = Array.from({ length: total }, (_, i) => i + 1);
  for (let i = startNumbers.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [startNumbers[i], startNumbers[j]] = [startNumbers[j], startNumbers[i]];
  }

  const trackers: ScenarioTracker[] = [];
  let index = 0;
  for (const cat of CATEGORIES) {
    const isCrew = cat.id === 'crew';
    for (let i = 0; i < cat.count; i++) {
      const startNo = startNumbers[index++];
      const durationMin = isCrew ? rng.range(4, 7) : rng.range(6, 11);
      // ~25% of trackers get one deterministic telemetry-gap window.
      const gaps: ScenarioTracker['gaps'] = [];
      if (rng.next() < 0.25) {
        const startMs = rng.range(60_000, 240_000);
        gaps.push({ startMs, endMs: startMs + rng.range(20_000, 90_000) });
      }
      trackers.push({
        id: `trk-${startNo}`,
        bib: String(startNo),
        name: NAMES[cat.id][i % NAMES[cat.id].length],
        categoryId: cat.id,
        categoryName: cat.name,
        startNo,
        category: cat.id,
        deviceModel: DEVICES[Math.floor(rng.next() * DEVICES.length)],
        pacePerMs: 1 / (durationMin * 60_000),
        startDelayMs: rng.range(0, 25_000),
        batteryStart: rng.range(80, 100),
        batteryDrainPerMin: rng.range(0.4, 1.4),
        avgSpeedKmh: isCrew ? rng.range(30, 50) : rng.range(12, 26),
        gaps,
      });
    }
  }
  return { route: demoRoute, trackers, elevationProfile: buildElevationProfile(routeKm) };
}
