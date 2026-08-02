import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import type { Freshness, TrackerSnapshot } from '../domain/types';
import { useSharedSource } from '../state/sourceContext';
import { demoRoute } from '../simulation/defaultScenario';
import { trackerDetail } from '../domain/trackerDetail';
import { routesToGpx } from '../domain/gpx';
import { TrackerDetailCard } from './TrackerDetailCard';
import { Leaderboard } from './Leaderboard';
import { ElevationChart } from './ElevationChart';
import { routeLengthMeters } from '../domain/geometry';
import { accentColor } from '../lib/theme';
import { popupContent } from '../lib/leafletPopup';

const ACCENT = accentColor();
const round3 = (v: number) => Math.round(v * 1000) / 1000;
const COLOR: Record<Freshness, string> = {
  fresh: '#16a34a', delayed: '#ca8a04', stale: '#d97706', offline: '#6b7280', critical: '#dc2626',
};

// Public spectator map — reads the shared simulation engine (no backend) and shows
// privacy-projected positions (rounded to ~100 m; exact telemetry withheld from the list).
export function PublicDemoMap() {
  const source = useSharedSource();
  const [raw, setRaw] = useState<TrackerSnapshot[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [selectedBib, setSelectedBib] = useState<string | null>(null);
  const [view, setView] = useState<'map' | 'board'>('map');
  const mapEl = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>();
  const markers = useRef(new Map<string, L.CircleMarker>());

  useEffect(() => {
    if (!source) return;
    source.start(); // one shared engine — make the public view live even if visited first
    return source.subscribe((frame) => setRaw(frame.trackers));
  }, [source]);

  // Privacy projection: round every coordinate before it leaves for display.
  const trackers = useMemo(() => raw.map((t) => ({ ...t, position: { lat: round3(t.position.lat), lng: round3(t.position.lng) } })), [raw]);
  const categories = useMemo(() => Array.from(new Set(trackers.map((t) => t.categoryName))), [trackers]);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return trackers.filter((t) => (!category || t.categoryName === category)
      && (!q || t.bib.includes(q) || t.name.toLowerCase().includes(q) || String(t.startNo ?? '').includes(q)));
  }, [trackers, search, category]);
  const selected = trackers.find((t) => t.bib === selectedBib);

  useEffect(() => {
    if (view !== 'map' || !mapEl.current || map.current) return;
    const m = L.map(mapEl.current, { zoomControl: true, attributionControl: false }).setView([46.8, 9.2], 8);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', { maxZoom: 19 }).addTo(m);
    const points = demoRoute.points.map((p) => [p.lat, p.lng] as [number, number]);
    L.polyline(points, { color: ACCENT, weight: 3, opacity: 0.6 }).addTo(m);
    demoRoute.checkpoints.forEach((c) => L.circleMarker([c.position.lat, c.position.lng], { radius: 4, color: '#64748b', fillColor: '#64748b', fillOpacity: 0.8 }).addTo(m).bindPopup(popupContent(c.name)));
    m.fitBounds(L.latLngBounds(points), { padding: [40, 40] });
    map.current = m;
    const marks = markers.current;
    return () => { m.remove(); map.current = undefined; marks.clear(); };
  }, [view]);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const seen = new Set<string>();
    for (const t of filtered) {
      seen.add(t.bib);
      const pos: [number, number] = [t.position.lat, t.position.lng];
      const mk = markers.current.get(t.bib);
      if (mk) { mk.setLatLng(pos); mk.setStyle({ color: t.bib === selectedBib ? ACCENT : COLOR[t.freshness], weight: t.bib === selectedBib ? 4 : 2 }); }
      else {
        const nm = L.circleMarker(pos, { radius: 7, color: COLOR[t.freshness], fillColor: COLOR[t.freshness], fillOpacity: 0.9, weight: 2 })
          .addTo(m).bindPopup(popupContent(`#${t.startNo ?? t.bib}`, t.name));
        nm.on('click', () => setSelectedBib(t.bib));
        markers.current.set(t.bib, nm);
      }
    }
    for (const [bib, mk] of markers.current) if (!seen.has(bib)) { mk.remove(); markers.current.delete(bib); }
  }, [filtered, selectedBib]);

  const markerKm = selected ? selected.progress * (routeLengthMeters(demoRoute.points) / 1000) : undefined;

  const downloadGpx = () => {
    const geometry: GeoJSON.LineString = { type: 'LineString', coordinates: demoRoute.points.map((p) => [p.lng, p.lat]) };
    const blob = new Blob([routesToGpx([{ route_name: demoRoute.name, geometry }])], { type: 'application/gpx+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = 'meridian-divide-route.gpx'; link.click();
    URL.revokeObjectURL(url);
  };

  return <main className="public-tracking">
    <header className="public-tracking__header">
      <div><p className="eyebrow">Public tracking</p><h1>{demoRoute.name}</h1></div>
      <div className="public-tracking__actions">
        <button className="btn" onClick={downloadGpx}>Download route (GPX)</button>
        <div className="viewtabs viewtabs--inline" role="tablist" aria-label="View">
          <button role="tab" aria-selected={view === 'map'} className="chip-btn" onClick={() => setView('map')}>Map</button>
          <button role="tab" aria-selected={view === 'board'} className="chip-btn" onClick={() => setView('board')}>Leaderboard</button>
        </div>
      </div>
    </header>
    <p className="public-tracking__notice">Positions are delayed and rounded to protect participant privacy.</p>
    <section className="public-tracking__filters" aria-label="Public tracking filters">
      <label>Search participants<input className="input public-tracking__input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="BIB, start #, or name" /></label>
      <label>Category<select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All categories</option>{categories.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
    </section>

    {view === 'board'
      ? <div className="public-tracking__board"><Leaderboard trackers={trackers} route={demoRoute} selectedBib={selectedBib} onSelect={setSelectedBib} /></div>
      : <section className="public-tracking__content">
          <div className="public-tracking__mapwrap">
            <div ref={mapEl} className="public-tracking__map" aria-label="Public participant positions map" />
            <ElevationChart route={demoRoute} markerKm={markerKm} markerLabel={selected ? `#${selected.startNo ?? selected.bib} ${selected.name}` : undefined} />
            {selected && <TrackerDetailCard detail={trackerDetail(selected, trackers, demoRoute)} onClose={() => setSelectedBib(null)} />}
          </div>
          <div className="public-tracking__list" aria-live="polite">
            <h2>Participants <span>{filtered.length}</span></h2>
            {filtered.length === 0 ? <p className="public-tracking__empty">No participants match these filters.</p>
              : filtered.map((t) => <button key={t.bib} className="public-tracking__row" onClick={() => setSelectedBib(t.bib)}>
                  <strong>#{t.startNo ?? t.bib} · {t.name}</strong><span>{t.categoryName} · {Math.round(t.progress * 100)}%</span>
                </button>)}
          </div>
        </section>}
  </main>;
}
