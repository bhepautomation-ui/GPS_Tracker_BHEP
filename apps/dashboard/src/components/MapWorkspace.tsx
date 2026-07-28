import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { IconRoute } from './icons';
import { useDashboard } from '../state/dashboardContext';
import { demoRoute } from '../simulation/defaultScenario';
import type { Freshness } from '../domain/types';

const FRESH_COLOR: Record<Freshness, string> = {
  fresh: '#22c55e', delayed: '#eab308', stale: '#f59e0b', offline: '#6b7280', critical: '#ef4444',
};
const routeLatLng = demoRoute.points.map((p) => [p.lat, p.lng]) as [number, number][];

export function MapWorkspace() {
  const { trackers, selectedBib, actions } = useDashboard();
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markers = useRef<Map<string, L.CircleMarker>>(new Map());
  const selectRef = useRef(actions.select);
  selectRef.current = actions.select;

  // Init peta sekali: tiles, rute, checkpoint, start/finish.
  useEffect(() => {
    if (!el.current || map.current) return;
    const m = L.map(el.current, { zoomControl: true, attributionControl: false }).setView([-6.2555, 106.82], 14);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', { maxZoom: 19 }).addTo(m);
    L.polyline(routeLatLng, { color: '#22d3ee', weight: 3, opacity: 0.55 }).addTo(m);
    demoRoute.checkpoints.forEach((cp) =>
      L.circleMarker([cp.position.lat, cp.position.lng], { radius: 4, color: '#8b90a0', fillColor: '#8b90a0', fillOpacity: 0.8 })
        .addTo(m).bindPopup(cp.name));
    L.circleMarker(routeLatLng[0], { radius: 6, color: '#22c55e', fillColor: '#22c55e', fillOpacity: 0.9 }).addTo(m).bindPopup('Start');
    L.circleMarker(routeLatLng[routeLatLng.length - 1], { radius: 6, color: '#e6e8ee', fillColor: '#e6e8ee', fillOpacity: 0.9 }).addTo(m).bindPopup('Finish');
    map.current = m;
    const marks = markers.current;
    return () => { m.remove(); map.current = null; marks.clear(); };
  }, []);

  // Update marker tracker tiap frame — pindah posisi tanpa membuat ulang peta.
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const seen = new Set<string>();
    for (const t of trackers) {
      seen.add(t.bib);
      const pos: [number, number] = [t.position.lat, t.position.lng];
      const color = FRESH_COLOR[t.freshness];
      const selected = t.bib === selectedBib;
      let mk = markers.current.get(t.bib);
      if (mk) {
        mk.setLatLng(pos);
        mk.setStyle({ color: selected ? '#22d3ee' : color, fillColor: color, weight: selected ? 4 : 2 });
      } else {
        mk = L.circleMarker(pos, { radius: 7, color, fillColor: color, fillOpacity: 0.9, weight: 2 })
          .addTo(m).bindPopup(`BIB ${t.bib} · ${t.name}`);
        mk.on('click', () => selectRef.current(t.bib));
        markers.current.set(t.bib, mk);
      }
    }
    // Buang marker yang hilang dari filter/frame.
    for (const [bib, mk] of markers.current) {
      if (!seen.has(bib)) { mk.remove(); markers.current.delete(bib); }
    }
  }, [trackers, selectedBib]);

  return (
    <div className="workspace">
      <div ref={el} style={{ position: 'absolute', inset: 0 }} />
      <span className="map-note"><IconRoute /> {demoRoute.name} · {trackers.length} tracker</span>
    </div>
  );
}
