import type { Coordinate } from './types';

const R = 6371000; // radius bumi (m)
const rad = (d: number) => (d * Math.PI) / 180;

/** Jarak haversine antar dua koordinat (meter). */
export function haversineMeters(a: Coordinate, b: Coordinate): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const la1 = rad(a.lat), la2 = rad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Panjang kumulatif tiap titik polyline (meter), termasuk total di elemen terakhir. */
function cumulative(points: Coordinate[]): number[] {
  const acc = [0];
  for (let i = 1; i < points.length; i++) acc.push(acc[i - 1] + haversineMeters(points[i - 1], points[i]));
  return acc;
}

/** Posisi pada polyline berdasarkan progress 0..1 dari total panjang. */
export function interpolateAlongPolyline(points: Coordinate[], progress: number): Coordinate {
  if (points.length === 0) throw new Error('polyline kosong');
  if (points.length === 1) return points[0];
  const p = Math.min(1, Math.max(0, progress));
  const acc = cumulative(points);
  const total = acc[acc.length - 1];
  if (total === 0) return points[0];
  const target = p * total;
  for (let i = 1; i < points.length; i++) {
    if (acc[i] >= target) {
      const segLen = acc[i] - acc[i - 1];
      const t = segLen === 0 ? 0 : (target - acc[i - 1]) / segLen;
      return {
        lat: points[i - 1].lat + (points[i].lat - points[i - 1].lat) * t,
        lng: points[i - 1].lng + (points[i].lng - points[i - 1].lng) * t,
      };
    }
  }
  return points[points.length - 1];
}

// Proyeksi equirectangular lokal (akurat untuk skala event) → meter (x,y).
function toXY(p: Coordinate, ref: Coordinate): [number, number] {
  const x = rad(p.lng - ref.lng) * Math.cos(rad(ref.lat)) * R;
  const y = rad(p.lat - ref.lat) * R;
  return [x, y];
}

function distToSegment(p: Coordinate, a: Coordinate, b: Coordinate): number {
  const [px, py] = toXY(p, a);
  const [bx, by] = toXY(b, a); // a = origin → a di (0,0)
  const len2 = bx * bx + by * by;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, (px * bx + py * by) / len2));
  const cx = bx * t, cy = by * t;
  return Math.hypot(px - cx, py - cy);
}

/** Jarak titik ke polyline (meter) — untuk deteksi off-route. */
export function distancePointToPolylineMeters(p: Coordinate, points: Coordinate[]): number {
  if (points.length === 0) return Infinity;
  if (points.length === 1) return haversineMeters(p, points[0]);
  let min = Infinity;
  for (let i = 1; i < points.length; i++) min = Math.min(min, distToSegment(p, points[i - 1], points[i]));
  return min;
}

export function routeLengthMeters(points: Coordinate[]): number {
  const acc = cumulative(points);
  return acc[acc.length - 1];
}

/** Cumulative distance (m) at each vertex — acc[0] = 0, acc[last] = route length. */
export function cumulativeDistancesMeters(points: Coordinate[]): number[] {
  return cumulative(points);
}

/** Distance along the route (m) to the vertex nearest `target` (checkpoints sit on vertices). */
export function distanceAlongRouteMeters(points: Coordinate[], target: Coordinate): number {
  const acc = cumulative(points);
  let best = 0, bestDist = Infinity;
  for (let i = 0; i < points.length; i++) {
    const d = haversineMeters(points[i], target);
    if (d < bestDist) { bestDist = d; best = acc[i]; }
  }
  return best;
}
