import type { Route, TrackerSnapshot } from './types';
import { routeLengthMeters } from './geometry';
import { buildElevationProfile } from '../simulation/defaultScenario';
import { trackerDetail } from './trackerDetail';

// Leaderboard Core (Layer A) — one row per participant, derived from the frame + route.
export type LeaderRow = {
  bib: string; position: number; startNo?: number; name: string; category: string; result: string;
  currentSpeedKmh: number; avgSpeedKmh: number; avgMovingSpeedKmh: number;
  distanceKm: number; progressPct: number; dailyAvgKm: number;
  distanceToNextKm: number | null; distanceToLeaderKm: number | null; dtfKm: number;
  movingHours: number; idleHours: number; totalHours: number; etaFinishHours: number;
  altitudeM: number; ascentM: number; checkpointsPassed: number; checkpointsTotal: number;
  battery: number; seenSeconds: number;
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

  const rows = trackers
    .filter((t) => !categoryName || t.categoryName === categoryName)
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
        checkpointsTotal, battery: t.battery, seenSeconds: t.lastUpdateS,
      };
    });
  return rows.sort((a, b) => a.position - b.position);
}
