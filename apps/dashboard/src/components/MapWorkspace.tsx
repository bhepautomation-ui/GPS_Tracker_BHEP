import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { IconRoute } from './icons';
import { useDashboard } from '../state/dashboardContext';
import type { Freshness } from '../domain/types';
import { TrackerDetailPanel } from './TrackerDetailPanel';
import { ElevationChart } from './ElevationChart';
import { Leaderboard } from './Leaderboard';
import { StatePanel } from './StatePanel';
import { routeLengthMeters } from '../domain/geometry';
import { accentColor } from '../lib/theme';
import { popupContent } from '../lib/leafletPopup';

const FRESH_COLOR: Record<Freshness, string> = {
  fresh: '#22c55e', delayed: '#eab308', stale: '#f59e0b', offline: '#6b7280', critical: '#ef4444',
};
const ACCENT = accentColor();
export function MapWorkspace() {
  const { trackers, selectedBib, actions, routes, error, kpis, status } = useDashboard();
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markers = useRef<Map<string, L.CircleMarker>>(new Map());
  const routeLayer = useRef<L.LayerGroup | null>(null);
  const selectRef = useRef(actions.select);
  selectRef.current = actions.select;

  // Init peta sekali; rute/checkpoint digambar dari snapshot data source.
  useEffect(() => {
    if (!el.current || map.current) return;
    const m = L.map(el.current, { zoomControl: true, attributionControl: false }).setView([-6.2555, 106.82], 14);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', { maxZoom: 19 }).addTo(m);
    routeLayer.current = L.layerGroup().addTo(m);
    map.current = m;
    const marks = markers.current;
    return () => { m.remove(); map.current = null; marks.clear(); };
  }, []);

  useEffect(() => {
    const layer = routeLayer.current;
    if (!layer) return;
    layer.clearLayers();
    for (const route of routes) {
      const points = route.points.map((point) => [point.lat, point.lng] as [number, number]);
      L.polyline(points, { color: ACCENT, weight: 3, opacity: 0.55 }).addTo(layer);
      route.checkpoints.forEach((checkpoint) =>
        L.circleMarker([checkpoint.position.lat, checkpoint.position.lng], { radius: 4, color: '#8b90a0', fillColor: '#8b90a0', fillOpacity: 0.8 })
          .addTo(layer).bindPopup(popupContent(checkpoint.name)));
      L.circleMarker(points[0], { radius: 6, color: '#22c55e', fillColor: '#22c55e', fillOpacity: 0.9 }).addTo(layer).bindPopup(popupContent(route.name, 'Start'));
      L.circleMarker(points[points.length - 1], { radius: 6, color: '#e6e8ee', fillColor: '#e6e8ee', fillOpacity: 0.9 }).addTo(layer).bindPopup(popupContent(route.name, 'Finish'));
    }
    // Frame the route once it loads so the map isn't left on its initial center.
    const all = routes.flatMap((route) => route.points.map((p) => [p.lat, p.lng] as [number, number]));
    if (all.length && map.current) map.current.fitBounds(L.latLngBounds(all), { padding: [40, 40] });
  }, [routes]);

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
        mk.setStyle({ color: selected ? ACCENT : color, fillColor: color, weight: selected ? 4 : 2 });
      } else {
        mk = L.circleMarker(pos, { radius: 7, color, fillColor: color, fillOpacity: 0.9, weight: 2 })
          .addTo(m).bindPopup(popupContent(`BIB ${t.bib}`, t.name));
        mk.on('click', () => selectRef.current(t.bib));
        markers.current.set(t.bib, mk);
      }
    }
    // Buang marker yang hilang dari filter/frame.
    for (const [bib, mk] of markers.current) {
      if (!seen.has(bib)) { mk.remove(); markers.current.delete(bib); }
    }
  }, [trackers, selectedBib]);

  const elevationRoute = routes[0] ?? null;
  const selected = trackers.find((t) => t.bib === selectedBib);
  const markerKm = selected && elevationRoute
    ? selected.progress * (routeLengthMeters(elevationRoute.points) / 1000) : undefined;
  const markerLabel = selected ? `#${selected.startNo ?? selected.bib} ${selected.name}` : undefined;
  const [view, setView] = useState<'map' | 'board'>('map');

  return (
    <div className="workspace">
      <div ref={el} style={{ position: 'absolute', inset: 0 }} />
      <div className="viewtabs" role="tablist" aria-label="Workspace view">
        <button role="tab" aria-selected={view === 'map'} className="chip-btn" onClick={() => setView('map')}>Map</button>
        <button role="tab" aria-selected={view === 'board'} className="chip-btn" onClick={() => setView('board')}>Leaderboard</button>
      </div>
      {view === 'board' && elevationRoute && (
        <div className="board-overlay">
          <Leaderboard trackers={trackers} route={elevationRoute} selectedBib={selectedBib} onSelect={(bib) => actions.select(bib)} />
        </div>
      )}
      <section className="map-hud" aria-label="Ringkasan live map">
        <div className="map-hud__eyebrow"><span className={`sdot sdot--${status === 'running' ? 'fresh' : 'offline'}`} /> LIVE TRACKING</div>
        <strong>{trackers.length} participants visible</strong>
        <span>{kpis.online} online · {routes.reduce((count, route) => count + route.checkpoints.length, 0)} checkpoint</span>
      </section>
      <section className="map-legend" aria-label="Legenda status tracker">
        <span><i className="sdot sdot--fresh" /> Live</span>
        <span><i className="sdot sdot--delayed" /> Delayed</span>
        <span><i className="sdot sdot--offline" /> Offline</span>
        <span><i className="sdot sdot--critical" /> Critical</span>
      </section>
      <span className="map-note"><IconRoute /> {routes.length ? routes.map((route) => route.name).join(' · ') : 'Route unavailable'} · {trackers.length} trackers</span>
      {error && <div className="workspace__error" role="alert"><StatePanel state="error" message={error} /></div>}
      <TrackerDetailPanel />
      {elevationRoute && <ElevationChart route={elevationRoute} markerKm={markerKm} markerLabel={markerLabel} />}
    </div>
  );
}
