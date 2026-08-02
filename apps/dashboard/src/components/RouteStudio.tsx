import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import type { Coordinate } from '../domain/types';
import { demoRoute } from '../simulation/defaultScenario';
import { routeLengthMeters } from '../domain/geometry';
import { parseGpx } from '../domain/gpx';
import { accentColor } from '../lib/theme';

const ACCENT = accentColor();
type RouteVersion = { id: number; points: Coordinate[]; distanceKm: number; source: 'manual' | 'gpx'; publishedAt: string };
const distanceKm = (pts: Coordinate[]) => Math.round(routeLengthMeters(pts) / 10) / 100;

// Route Studio (demo, local state): draft a route by GPX import or waypoint editing, then publish
// an immutable version. No backend — publishing appends to a local version history.
export function RouteStudio() {
  const [draft, setDraft] = useState<Coordinate[]>(demoRoute.points);
  const [source, setSource] = useState<'manual' | 'gpx'>('manual');
  const [selected, setSelected] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [versions, setVersions] = useState<RouteVersion[]>([
    { id: 1, points: demoRoute.points, distanceKm: distanceKm(demoRoute.points), source: 'gpx', publishedAt: 'active' },
  ]);
  const mapEl = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>();
  const layer = useRef<L.LayerGroup>();

  useEffect(() => {
    if (!mapEl.current || map.current) return;
    const m = L.map(mapEl.current, { zoomControl: true, attributionControl: false }).setView([46.8, 9.2], 7);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', { maxZoom: 19 }).addTo(m);
    layer.current = L.layerGroup().addTo(m);
    m.on('click', (e: L.LeafletMouseEvent) => {
      setDraft((d) => [...d, { lat: e.latlng.lat, lng: e.latlng.lng }]);
      setSource('manual');
    });
    map.current = m;
    const lyr = layer.current;
    return () => { m.remove(); map.current = undefined; lyr?.clearLayers(); };
  }, []);

  useEffect(() => {
    const lyr = layer.current;
    if (!lyr) return;
    lyr.clearLayers();
    const pts = draft.map((p) => [p.lat, p.lng] as [number, number]);
    if (pts.length >= 2) L.polyline(pts, { color: ACCENT, weight: 3, opacity: 0.7 }).addTo(lyr);
    draft.forEach((p, i) => {
      const mk = L.marker([p.lat, p.lng], {
        draggable: true,
        icon: L.divIcon({ className: `studio__pin${i === selected ? ' is-selected' : ''}`, html: String(i + 1), iconSize: [22, 22] }),
      }).addTo(lyr);
      mk.on('click', () => setSelected(i));
      mk.on('dragend', () => {
        const ll = mk.getLatLng();
        setDraft((d) => d.map((q, idx) => (idx === i ? { lat: ll.lat, lng: ll.lng } : q)));
      });
    });
  }, [draft, selected]);

  const km = useMemo(() => distanceKm(draft), [draft]);
  const move = (i: number, dir: -1 | 1) => setDraft((d) => {
    const j = i + dir;
    if (j < 0 || j >= d.length) return d;
    const next = [...d];[next[i], next[j]] = [next[j], next[i]]; return next;
  });
  const remove = (i: number) => { setDraft((d) => d.filter((_, idx) => idx !== i)); setSelected(null); };

  const importGpx = async (file: File) => {
    setError('');
    const { points, error: err } = parseGpx(await file.text());
    if (err) { setError(err); return; }
    setDraft(points); setSource('gpx'); setSelected(null);
  };

  const publish = () => {
    if (draft.length < 2) { setError('A route needs at least 2 waypoints to publish.'); return; }
    setError('');
    setVersions((v) => [
      { id: (v[0]?.id ?? 0) + 1, points: draft, distanceKm: km, source, publishedAt: new Date().toLocaleString('en-GB') },
      ...v,
    ]);
  };

  return <section className="studio" aria-label="Route Studio">
    <div className="organizer__head">
      <h1>Route Studio</h1>
      <div className="studio__actions">
        <label className="btn">Import GPX<input type="file" accept=".gpx,application/gpx+xml,text/xml" style={{ display: 'none' }}
          onChange={(e) => { const f = e.target.files?.[0]; if (f) void importGpx(f); e.target.value = ''; }} /></label>
        <button className="btn btn--primary" onClick={publish}>Publish version</button>
      </div>
    </div>
    {error && <p className="studio__error" role="alert">{error}</p>}
    <p className="studio__meta">{draft.length} waypoints · {km.toFixed(2)} km · source: {source}{draft.length < 2 ? ' · needs ≥2 to publish' : ''}</p>

    <div className="studio__grid">
      <div ref={mapEl} className="studio__map" aria-label="Route waypoint map" />
      <div className="studio__side">
        <h2 className="organizer__h2">Waypoints</h2>
        <ol className="studio__list">
          {draft.map((p, i) => <li key={i} className={i === selected ? 'is-selected' : undefined} onClick={() => setSelected(i)}>
            <span className="studio__wp">{i + 1}. {p.lat.toFixed(3)}, {p.lng.toFixed(3)}</span>
            <span className="studio__wpbtns">
              <button className="btn btn--icon" aria-label={`Move waypoint ${i + 1} up`} onClick={(e) => { e.stopPropagation(); move(i, -1); }}>↑</button>
              <button className="btn btn--icon" aria-label={`Move waypoint ${i + 1} down`} onClick={(e) => { e.stopPropagation(); move(i, 1); }}>↓</button>
              <button className="btn btn--icon" aria-label={`Delete waypoint ${i + 1}`} onClick={(e) => { e.stopPropagation(); remove(i); }}>×</button>
            </span>
          </li>)}
        </ol>
        <p className="studio__hint">Click the map to add a waypoint · drag a pin to move it.</p>

        <h2 className="organizer__h2">Published versions</h2>
        <ul className="studio__versions">
          {versions.map((v) => <li key={v.id}>
            <strong>v{v.id}</strong> · {v.distanceKm.toFixed(2)} km · {v.source} · <span>{v.publishedAt}</span>
          </li>)}
        </ul>
      </div>
    </div>
  </section>;
}
