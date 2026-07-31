import { useMemo } from 'react';
import type { Route } from '../domain/types';
import { routeLengthMeters } from '../domain/geometry';
import { buildElevationProfile } from '../simulation/defaultScenario';

const W = 1000, H = 130, PAD_TOP = 12, PAD_BOTTOM = 16;

// Interpolate elevation (m) at a given distance along the profile.
function elevationAt(profile: { km: number; elevationM: number }[], km: number): number {
  if (km <= profile[0].km) return profile[0].elevationM;
  const last = profile[profile.length - 1];
  if (km >= last.km) return last.elevationM;
  for (let i = 1; i < profile.length; i++) {
    if (profile[i].km >= km) {
      const a = profile[i - 1], b = profile[i];
      const f = (km - a.km) / (b.km - a.km || 1);
      return a.elevationM + (b.elevationM - a.elevationM) * f;
    }
  }
  return last.elevationM;
}

/** Pure-SVG route elevation profile with checkpoint ticks and a live position marker. */
export function ElevationChart({ route, markerKm, markerLabel }: {
  route: Route; markerKm?: number; markerLabel?: string;
}) {
  const totalKm = useMemo(() => routeLengthMeters(route.points) / 1000, [route]);
  const profile = useMemo(() => buildElevationProfile(totalKm), [totalKm]);

  const elevs = profile.map((p) => p.elevationM);
  const min = Math.min(...elevs), max = Math.max(...elevs);
  const x = (km: number) => (km / totalKm) * W;
  const y = (m: number) => PAD_TOP + (1 - (m - min) / (max - min || 1)) * (H - PAD_TOP - PAD_BOTTOM);

  const line = profile.map((p, i) => `${i ? 'L' : 'M'}${x(p.km).toFixed(1)},${y(p.elevationM).toFixed(1)}`).join(' ');
  const area = `${line} L${W},${H - PAD_BOTTOM} L0,${H - PAD_BOTTOM} Z`;
  const checkpoints = route.checkpoints.filter((c) => c.distanceKm != null);

  return <div className="elevation">
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img"
      aria-label={`Route elevation profile, ${Math.round(min)} to ${Math.round(max)} metres`}>
      <path d={area} className="elevation__area" />
      <path d={line} className="elevation__line" />
      {checkpoints.map((c) => (
        <line key={c.id} x1={x(c.distanceKm!)} x2={x(c.distanceKm!)} y1={PAD_TOP} y2={H - PAD_BOTTOM} className="elevation__cp">
          <title>{c.name} · {c.distanceKm} km</title>
        </line>
      ))}
      {markerKm != null && markerKm >= 0 && <g>
        <line x1={x(markerKm)} x2={x(markerKm)} y1={PAD_TOP} y2={H - PAD_BOTTOM} className="elevation__marker" />
        <circle cx={x(markerKm)} cy={y(elevationAt(profile, markerKm))} r={4} className="elevation__dot" />
      </g>}
    </svg>
    <div className="elevation__labels">
      <span>{Math.round(min)} m</span>
      <span className="elevation__title">Elevation{markerLabel ? ` · ${markerLabel}` : ''}</span>
      <span>{Math.round(max)} m</span>
    </div>
  </div>;
}
