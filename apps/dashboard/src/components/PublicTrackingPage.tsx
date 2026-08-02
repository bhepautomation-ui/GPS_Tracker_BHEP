import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { routesToGpx } from '../domain/gpx';
import { PublicDemoMap } from './PublicDemoMap';
import { useSharedSource } from '../state/sourceContext';
import { accentColor } from '../lib/theme';
import { popupContent } from '../lib/leafletPopup';

const ACCENT = accentColor();

// Follow the shared source: simulation → spectator map on the shared engine (no backend);
// live → the Supabase privacy projection. This keeps the public map in step with Race Control.
export function PublicTrackingPage() {
  const source = useSharedSource();
  return source?.mode === 'live' ? <PublicSupabaseMap /> : <PublicDemoMap />;
}
import { IconRoute, IconSatellite } from './icons';

type PublicTracker = {
  event_id: string;
  event_name: string;
  event_status: string;
  category_id: string;
  category_name: string;
  tracker_id: string;
  bib: string | null;
  display_name: string;
  public_status: string;
  latitude: number;
  longitude: number;
  location_recorded_at: string;
  last_update_minute: string;
};
type PublicRoute = { route_id: string; category_id: string; category_name: string; route_name: string; geometry: GeoJSON.GeoJSON };

const liveEvents = [
  { name: 'Jakarta Ultra City Challenge', discipline: 'Trail running', place: 'Jakarta, Indonesia', state: 'Live now', className: 'public-event-card--coast', href: '/dashboard' },
  { name: 'Bromo Ridge Ride', discipline: 'Cycling', place: 'East Java, Indonesia', state: 'Starts this weekend', className: 'public-event-card--ridge' },
  { name: 'Bandung Night Run', discipline: 'Road running', place: 'Bandung, Indonesia', state: 'Tracking opens soon', className: 'public-event-card--city' },
  { name: 'Lombok Coast to Coast', discipline: 'Endurance', place: 'Lombok, Indonesia', state: 'Registration open', className: 'public-event-card--island' },
];

function PublicSupabaseMap() {
  const eventId = new URLSearchParams(window.location.search).get('event');
  const [trackers, setTrackers] = useState<PublicTracker[]>([]);
  const [routes, setRoutes] = useState<PublicRoute[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(Boolean(eventId));
  const [error, setError] = useState('');
  const [lightweight, setLightweight] = useState(false);
  const mapElement = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>();
  const markers = useRef<L.LayerGroup>();
  const routeLayer = useRef<L.LayerGroup>();

  const categories = useMemo(() => Array.from(new Map(trackers.map((t) => [t.category_id, t.category_name])).entries()), [trackers]);

  useEffect(() => {
    if (!eventId || !supabase) return;
    const client = supabase;
    let cancelled = false;
    const load = async () => {
      setLoading(true); setError('');
      const { data, error: rpcError } = await client.rpc('get_public_event_tracking', {
        p_event_id: eventId, p_category_id: category || null, p_search: search || null,
      });
      if (cancelled) return;
      if (rpcError) setError('Public tracking belum tersedia atau tidak dapat dimuat.');
      else setTrackers((data ?? []) as PublicTracker[]);
      setLoading(false);
    };
    void load();
    return () => { cancelled = true; };
  }, [eventId, category, search]);

  useEffect(() => {
    if (!eventId || !supabase) return;
    let cancelled = false;
    void supabase.rpc('get_public_event_routes', { p_event_id: eventId }).then(({ data }) => {
      if (!cancelled) setRoutes((data ?? []) as PublicRoute[]);
    });
    return () => { cancelled = true; };
  }, [eventId]);

  useEffect(() => {
    if (lightweight || !mapElement.current || map.current) return;
    map.current = L.map(mapElement.current, { zoomControl: true }).setView([-2.5, 118], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors', maxZoom: 18,
    }).addTo(map.current);
    markers.current = L.layerGroup().addTo(map.current);
    routeLayer.current = L.layerGroup().addTo(map.current);
    return () => { map.current?.remove(); map.current = undefined; markers.current = undefined; routeLayer.current = undefined; };
  }, [lightweight]);

  useEffect(() => {
    if (!routeLayer.current) return;
    routeLayer.current.clearLayers();
    for (const route of routes) {
      L.geoJSON(route.geometry, { style: { color: ACCENT, weight: 4, opacity: .75 } })
        .bindPopup(popupContent(route.route_name, route.category_name)).addTo(routeLayer.current);
    }
  }, [routes]);

  useEffect(() => {
    if (!map.current || !markers.current) return;
    markers.current.clearLayers();
    const points: L.LatLngExpression[] = [];
    for (const tracker of trackers) {
      const point: L.LatLngExpression = [tracker.latitude, tracker.longitude];
      points.push(point);
      L.circleMarker(point, { radius: 7, color: ACCENT, fillColor: ACCENT, fillOpacity: .9, weight: 2 })
        .bindPopup(popupContent(`${tracker.bib ?? '—'} ${tracker.display_name}`, tracker.category_name, tracker.public_status))
        .addTo(markers.current);
    }
    if (points.length === 1) map.current.setView(points[0], 14);
    if (points.length > 1) map.current.fitBounds(L.latLngBounds(points), { padding: [32, 32], maxZoom: 14 });
  }, [trackers]);

  if (!eventId) return <PublicEventDirectory />;
  if (!isSupabaseConfigured) return <PublicState title="Public map is not configured" message="A Supabase public key is required to load privacy-protected data." />;

  return <main className="public-tracking">
    <header className="public-tracking__header">
      <div><p className="eyebrow">Public tracking</p><h1>{trackers[0]?.event_name ?? 'Event tracking'}</h1></div>
      <div className="public-tracking__actions">
        {routes.length > 0 && <button className="btn" onClick={() => downloadRoutesGpx(routes, trackers[0]?.event_name)}>Download route (GPX)</button>}
        <button className="btn" onClick={() => setLightweight((value) => !value)}>{lightweight ? 'Show map' : 'Lightweight mode'}</button>
      </div>
    </header>
    <p className="public-tracking__notice">Positions are delayed and rounded to protect participant privacy.</p>
    <section className="public-tracking__filters" aria-label="Public tracking filters">
      <label>Search participants<input className="input public-tracking__input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="BIB or name" /></label>
      <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}><option value="">All categories</option>{categories.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
    </section>
    {error && <PublicState title="Unable to load tracking" message={error} />}
    {loading && <PublicState title="Loading tracking" message="Fetching the latest public positions…" />}
    {!loading && !error && <section className={lightweight ? 'public-tracking__content public-tracking__content--light' : 'public-tracking__content'}>
      {!lightweight && <div ref={mapElement} className="public-tracking__map" aria-label="Public participant positions map" />}
      <div className="public-tracking__list" aria-live="polite">
        <h2>Participants <span>{trackers.length}</span></h2>
        {trackers.length === 0 ? <p className="public-tracking__empty">No participants match these filters.</p> : trackers.map((tracker) => <article key={tracker.tracker_id} className="public-tracking__row">
          <strong>{tracker.bib ?? '—'} · {tracker.display_name}</strong><span>{tracker.category_name} · {tracker.public_status}</span><small>Updated {new Date(tracker.last_update_minute).toLocaleTimeString('en-GB')}</small>
        </article>)}
      </div>
    </section>}
  </main>;
}

function PublicEventDirectory() {
  return <main className="public-directory">
    <nav className="public-directory__nav" aria-label="Main navigation">
      <a className="landing__brand" href="/"><IconSatellite /> GPS Tracker <span>BHEP</span></a>
      <div className="public-directory__links"><a href="/#overview">Features</a><a href="/#features">Solutions</a><a href="/#operations">For organisers</a><a aria-current="page" href="/public">Live map</a></div>
      <span className="landing__access"><a href="/login">Log in</a><a className="landing__demo-link" href="/signup">Sign up</a></span>
    </nav>

    <section className="public-directory__hero">
      <div className="public-directory__hero-copy">
        <p className="landing__eyebrow"><i className="sdot sdot--fresh" /> PUBLIC EVENT TRACKING</p>
        <h1>Follow every moment.<br /><em>Live on the map.</em></h1>
        <p>Find an event, follow its public route, and see privacy-protected participant progress as it unfolds.</p>
        <a className="public-directory__scroll" href="#live-events">Explore live events <span>↓</span></a>
      </div>
      <div className="public-directory__map-art" aria-hidden="true"><div className="public-directory__map-route" /><i className="public-directory__map-marker public-directory__map-marker--one" /><i className="public-directory__map-marker public-directory__map-marker--two" /><i className="public-directory__map-marker public-directory__map-marker--three" /><span>LIVE MAP</span></div>
    </section>

    <section id="live-events" className="public-directory__events" aria-labelledby="live-events-heading">
      <div className="public-directory__section-heading"><p className="landing__eyebrow">EVENT DIRECTORY</p><h2 id="live-events-heading">Live and upcoming events</h2><p>Choose an event to open its public tracking page.</p></div>
      <div className="public-directory__grid">
        {liveEvents.map((event) => <article className={`public-event-card ${event.className}`} key={event.name}>
          <div className="public-event-card__map" aria-hidden="true"><IconRoute /></div>
          <div className="public-event-card__body"><span className="public-event-card__discipline">{event.discipline}</span><h3>{event.name}</h3><p>{event.place}</p><span className="public-event-card__status"><i className="sdot sdot--fresh" /> {event.state}</span>{event.href ? <a href={event.href}>Open demo map <span>→</span></a> : <span className="public-event-card__pending">Tracking link available when the event is live</span>}</div>
        </article>)}
      </div>
    </section>

    <footer className="public-directory__footer"><span>GPS Tracker BHEP</span><span>Public positions are delayed and rounded to protect participant privacy.</span><a href="/">Back to home</a></footer>
  </main>;
}

function downloadRoutesGpx(routes: PublicRoute[], eventName?: string) {
  const blob = new Blob([routesToGpx(routes)], { type: 'application/gpx+xml' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${(eventName ?? 'event').trim().replace(/\s+/g, '-').toLowerCase()}-routes.gpx`;
  link.click();
  URL.revokeObjectURL(url);
}

function PublicState({ title, message }: { title: string; message: string }) {
  return <main className="public-tracking public-tracking--state"><h1>{title}</h1><p>{message}</p></main>;
}
