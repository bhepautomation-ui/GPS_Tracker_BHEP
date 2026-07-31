import type { Route, TrackerSnapshot } from './types';
import { routeLengthMeters } from './geometry';

// Rich per-participant view derived purely from the frame + route (CR-004 Increment 3).
// Race-scale times/speeds come from distance ÷ characteristic speed, not virtual time,
// so the demo shows plausible hours instead of the few virtual minutes it actually runs.
export type Weather = { tempC: number; condition: string; windMs: number; sunsetInHours: number };

export type RichDetail = {
  bib: string; startNo?: number; name: string; category: string; deviceModel: string;
  rank: number; peers: number;
  freshness: TrackerSnapshot['freshness']; battery: number; resultStatus: string;
  offRoute: boolean; position: TrackerSnapshot['position']; seenSeconds: number;
  distanceOnTrackKm: number; distanceToGoKm: number; progressPct: number; dailyAvgKm: number;
  distanceToLeaderKm: number | null; distanceToNextKm: number | null;
  nextCp: { name: string; distanceToKm: number; etaHours: number } | null;
  speedOnTrackKmh: number; avgMovingSpeedKmh: number; avgRouteSpeedKmh: number;
  movingHours: number; stoppedHours: number; totalHours: number; stoppedPct: number; etaFinishHours: number;
  weather: Weather;
};

const CONDITIONS = ['Clear Sky', 'Few Clouds', 'Scattered Clouds', 'Light Breeze', 'Overcast'];

// Deterministic pseudo-weather from the start number (synthetic; swap for a real API later).
function fakeWeather(seed: number): Weather {
  const f = (mul: number, add: number) => ((Math.sin(seed * mul + add) + 1) / 2);
  return {
    tempC: Math.round((6 + f(12.9, 0) * 26) * 100) / 100,
    condition: CONDITIONS[Math.floor(f(4.7, 1.3) * CONDITIONS.length)],
    windMs: Math.round(f(7.1, 2.4) * 6 * 100) / 100,
    sunsetInHours: Math.round((1 + f(3.3, 0.6) * 5) * 100) / 100,
  };
}

// Deterministic stopped-time fraction (5%–20%) so moving/total times read realistically.
function stoppedFraction(seed: number): number {
  return 0.05 + ((Math.sin(seed * 9.1 + 0.4) + 1) / 2) * 0.15;
}

const seedOf = (t: TrackerSnapshot) => t.startNo ?? (Number(t.bib) || 1);
export const raceSpeedKmh = (t: TrackerSnapshot) => (t.avgSpeedKmh && t.avgSpeedKmh > 0 ? t.avgSpeedKmh : Math.max(1, t.speedKmh));
export const stoppedFractionOf = (t: TrackerSnapshot) => stoppedFraction(seedOf(t));
/** Total race-scale hours a tracker takes to cover `distanceKm` (moving + proportional stops). */
export const elapsedRaceHours = (t: TrackerSnapshot, distanceKm: number) =>
  (distanceKm / raceSpeedKmh(t)) / (1 - stoppedFractionOf(t));

export function trackerDetail(tracker: TrackerSnapshot, trackers: TrackerSnapshot[], route: Route): RichDetail {
  const routeKm = routeLengthMeters(route.points) / 1000;
  const progress = Math.min(1, Math.max(0, tracker.progress));
  const distanceOnTrackKm = progress * routeKm;
  const distanceToGoKm = routeKm - distanceOnTrackKm;

  // Rank within the same category, by distance covered.
  const peers = trackers.filter((t) => t.categoryName === tracker.categoryName)
    .sort((a, b) => b.progress - a.progress);
  const rank = Math.max(1, peers.findIndex((t) => t.bib === tracker.bib) + 1);
  const leader = peers[0];
  const ahead = peers[rank - 2];
  const distanceToLeaderKm = leader && leader.bib !== tracker.bib ? (leader.progress - progress) * routeKm : null;
  const distanceToNextKm = ahead ? (ahead.progress - progress) * routeKm : null;

  const avgMovingSpeedKmh = raceSpeedKmh(tracker);
  const movingHours = distanceOnTrackKm / avgMovingSpeedKmh;
  const sf = stoppedFractionOf(tracker);
  const totalHours = elapsedRaceHours(tracker, distanceOnTrackKm);
  const stoppedHours = totalHours - movingHours;
  const avgRouteSpeedKmh = totalHours > 0 ? distanceOnTrackKm / totalHours : 0;
  const etaFinishHours = distanceToGoKm / avgMovingSpeedKmh;

  // Next checkpoint ahead by route distance.
  const cps = route.checkpoints.filter((c) => c.distanceKm != null).sort((a, b) => a.distanceKm! - b.distanceKm!);
  const next = cps.find((c) => c.distanceKm! > distanceOnTrackKm + 0.01);
  const nextCp = next ? {
    name: next.name,
    distanceToKm: next.distanceKm! - distanceOnTrackKm,
    etaHours: (next.distanceKm! - distanceOnTrackKm) / avgMovingSpeedKmh,
  } : null;

  return {
    bib: tracker.bib, startNo: tracker.startNo, name: tracker.name,
    category: tracker.category ?? tracker.categoryName, deviceModel: tracker.deviceModel ?? '—',
    rank, peers: peers.length,
    freshness: tracker.freshness, battery: tracker.battery, resultStatus: tracker.resultStatus,
    offRoute: tracker.offRoute, position: tracker.position, seenSeconds: tracker.lastUpdateS,
    distanceOnTrackKm, distanceToGoKm, progressPct: progress * 100, dailyAvgKm: distanceOnTrackKm,
    distanceToLeaderKm, distanceToNextKm, nextCp,
    speedOnTrackKmh: tracker.speedKmh, avgMovingSpeedKmh, avgRouteSpeedKmh,
    movingHours, stoppedHours, totalHours, stoppedPct: sf * 100, etaFinishHours,
    weather: fakeWeather(tracker.startNo ?? (Number(tracker.bib) || 1)),
  };
}

// --- formatting helpers (shared by the card UI) ---
export function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return `${n}${s[(v - 20) % 10] ?? s[v] ?? s[0]}`;
}
export const km = (v: number) => `${v.toFixed(2)} km`;
export const kmh = (v: number) => `${v.toFixed(2)} km/h`;

export function duration(hours: number): string {
  if (!Number.isFinite(hours) || hours < 0) hours = 0;
  const total = Math.round(hours * 60);
  const h = Math.floor(total / 60), m = total % 60;
  return `${String(h).padStart(2, '0')} h ${String(m).padStart(2, '0')} m`;
}

export function seenAgo(seconds: number): string {
  if (!Number.isFinite(seconds)) return 'No fix';
  if (seconds < 60) return `${Math.round(seconds)} s ago`;
  const m = Math.round(seconds / 60);
  return m < 60 ? `${m} m ago` : `${Math.floor(m / 60)} h ${m % 60} m ago`;
}
