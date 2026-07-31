import type { Route, TrackerSnapshot } from './types';
import { routeLengthMeters } from './geometry';
import { buildElevationProfile } from '../simulation/defaultScenario';
import { trackerDetail, elapsedRaceHours } from './trackerDetail';

// Fixed demo race start (UTC) so per-checkpoint clocks are deterministic everywhere.
const RACE_START = Date.UTC(2026, 6, 31, 8, 0, 0);
const pad = (n: number) => String(n).padStart(2, '0');
export function clockAt(hoursAfterStart: number): string {
  const d = new Date(RACE_START + hoursAfterStart * 3_600_000);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} ${pad(d.getUTCDate())}-${pad(d.getUTCMonth() + 1)}-${d.getUTCFullYear()}`;
}
export function segDuration(hours: number): string {
  const total = Math.max(0, Math.round(hours * 60));
  const h = Math.floor(total / 60), m = total % 60;
  return h > 0 ? `${h} hrs ${m} mins` : `${m} mins`;
}

// Per-checkpoint split for one participant (Layer B).
export type SegmentCell = {
  cpId: string; cpName: string;
  arrivalClock: string | null; segmentTime: string | null; position: number | null; delta: number;
};

// Leaderboard Core (Layer A) — one row per participant, derived from the frame + route.
export type LeaderRow = {
  bib: string; position: number; startNo?: number; name: string; category: string; result: string;
  currentSpeedKmh: number; avgSpeedKmh: number; avgMovingSpeedKmh: number;
  distanceKm: number; progressPct: number; dailyAvgKm: number;
  distanceToNextKm: number | null; distanceToLeaderKm: number | null; dtfKm: number;
  movingHours: number; idleHours: number; totalHours: number; etaFinishHours: number;
  altitudeM: number; ascentM: number; checkpointsPassed: number; checkpointsTotal: number;
  battery: number; seenSeconds: number; segments: SegmentCell[];
};

function interp(xs: number[], ys: number[], x: number): number {
  if (x <= xs[0]) return ys[0];
  if (x >= xs[xs.length - 1]) return ys[ys.length - 1];
  for (let i = 1; i < xs.length; i++) {
    if (xs[i] >= x) {
      const f = (x - xs[i - 1]) / (xs[i] - xs[i - 1] || 1);
      return ys[i - 1] + (ys[i] - ys[i - 1]) * f;
    }
  }
  return ys[ys.length - 1];
}

export function leaderboardRows(trackers: TrackerSnapshot[], route: Route, categoryName?: string): LeaderRow[] {
  const routeKm = routeLengthMeters(route.points) / 1000;
  const profile = buildElevationProfile(routeKm);
  // Prefix ascent (cumulative positive climb) at each elevation sample.
  const kmAxis = profile.map((p) => p.km);
  const ascentAxis: number[] = [0];
  for (let i = 1; i < profile.length; i++) {
    ascentAxis.push(ascentAxis[i - 1] + Math.max(0, profile[i].elevationM - profile[i - 1].elevationM));
  }
  const elevAxis = profile.map((p) => p.elevationM);
  const checkpointsTotal = route.checkpoints.length;
  const field = trackers.filter((t) => !categoryName || t.categoryName === categoryName);

  // --- Per-checkpoint splits (Layer B): arrival hours, ranking, and rank movement ---
  const cps = route.checkpoints.filter((c) => c.distanceKm != null).sort((a, b) => a.distanceKm! - b.distanceKm!);
  const arrivals = new Map<string, (number | null)[]>();
  for (const t of field) {
    const dist = Math.min(1, Math.max(0, t.progress)) * routeKm;
    arrivals.set(t.bib, cps.map((c) => (c.distanceKm! <= dist + 0.01 ? elapsedRaceHours(t, c.distanceKm!) : null)));
  }
  // position[bib][ci] = 1-based rank at that checkpoint among reachers.
  const positions = new Map<string, (number | null)[]>(field.map((t) => [t.bib, cps.map(() => null as number | null)]));
  cps.forEach((_, ci) => {
    field.filter((t) => arrivals.get(t.bib)![ci] != null)
      .sort((a, b) => arrivals.get(a.bib)![ci]! - arrivals.get(b.bib)![ci]!)
      .forEach((t, i) => { positions.get(t.bib)![ci] = i + 1; });
  });
  const segmentsFor = (bib: string): SegmentCell[] => cps.map((c, ci) => {
    const arr = arrivals.get(bib)![ci];
    const pos = positions.get(bib)![ci];
    const prevPos = ci > 0 ? positions.get(bib)![ci - 1] : null;
    const prevArr = ci > 0 ? arrivals.get(bib)![ci - 1] : 0;
    return {
      cpId: c.id, cpName: c.name,
      arrivalClock: arr == null ? null : clockAt(arr),
      segmentTime: arr == null ? null : segDuration(arr - (prevArr ?? 0)),
      position: pos,
      delta: pos != null && prevPos != null ? prevPos - pos : 0,
    };
  });

  const rows = field
    .map((t): LeaderRow => {
      const d = trackerDetail(t, trackers, route);
      return {
        bib: t.bib, position: d.rank, startNo: t.startNo, name: t.name, category: d.category, result: t.resultStatus,
        currentSpeedKmh: d.speedOnTrackKmh, avgSpeedKmh: d.avgRouteSpeedKmh, avgMovingSpeedKmh: d.avgMovingSpeedKmh,
        distanceKm: d.distanceOnTrackKm, progressPct: d.progressPct, dailyAvgKm: d.dailyAvgKm,
        distanceToNextKm: d.distanceToNextKm, distanceToLeaderKm: d.distanceToLeaderKm, dtfKm: d.distanceToGoKm,
        movingHours: d.movingHours, idleHours: d.stoppedHours, totalHours: d.totalHours, etaFinishHours: d.etaFinishHours,
        altitudeM: Math.round(interp(kmAxis, elevAxis, d.distanceOnTrackKm)),
        ascentM: Math.round(interp(kmAxis, ascentAxis, d.distanceOnTrackKm)),
        checkpointsPassed: route.checkpoints.filter((c) => (c.distanceKm ?? Infinity) <= d.distanceOnTrackKm).length,
        checkpointsTotal, battery: t.battery, seenSeconds: t.lastUpdateS, segments: segmentsFor(t.bib),
      };
    });
  return rows.sort((a, b) => a.position - b.position);
}
