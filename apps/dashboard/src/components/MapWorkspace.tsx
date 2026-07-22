import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { IconRoute } from './icons';

// Rute demo dekat Antasari Place (samakan dengan seed.sql / scenario nanti).
const ROUTE: [number, number][] = [[-6.26, 106.81], [-6.255, 106.82], [-6.25, 106.83]];
const FRESH_COLOR: Record<string, string> = {
  fresh: '#22c55e', delayed: '#eab308', stale: '#f59e0b', offline: '#6b7280', critical: '#ef4444',
};
// Marker statis untuk preview (Task 2). Task 6 menggerakkannya dari data source.
const MARKERS = [
  { bib: '101', pos: [-6.2585, 106.813], fresh: 'fresh' },
  { bib: '102', pos: [-6.2565, 106.816], fresh: 'fresh' },
  { bib: '118', pos: [-6.253, 106.8225], fresh: 'stale' },
  { bib: '124', pos: [-6.251, 106.827], fresh: 'critical' },
] as const;

export function MapWorkspace() {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!el.current || map.current) return;
    const m = L.map(el.current, { zoomControl: true, attributionControl: false }).setView([-6.2555, 106.82], 14);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', { maxZoom: 19 }).addTo(m);

    L.polyline(ROUTE, { color: '#22d3ee', weight: 3, opacity: 0.6, dashArray: '1 6' }).addTo(m);
    L.circleMarker(ROUTE[0], { radius: 6, color: '#22c55e', fillColor: '#22c55e', fillOpacity: 0.9 })
      .addTo(m).bindPopup('Start');
    L.circleMarker(ROUTE[ROUTE.length - 1], { radius: 6, color: '#e6e8ee', fillColor: '#e6e8ee', fillOpacity: 0.9 })
      .addTo(m).bindPopup('Finish');
    MARKERS.forEach((mk) => {
      const c = FRESH_COLOR[mk.fresh];
      L.circleMarker(mk.pos as [number, number], { radius: 7, color: c, fillColor: c, fillOpacity: 0.9, weight: 2 })
        .addTo(m).bindPopup(`BIB ${mk.bib}`);
    });

    map.current = m;
    return () => { m.remove(); map.current = null; };
  }, []);

  return (
    <div className="workspace">
      <div ref={el} style={{ position: 'absolute', inset: 0 }} />
      <span className="map-note"><IconRoute /> Rute UCC Demo · preview statis (Task 2)</span>
    </div>
  );
}
