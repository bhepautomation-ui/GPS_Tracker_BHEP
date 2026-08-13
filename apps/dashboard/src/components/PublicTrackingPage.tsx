import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import L from 'leaflet';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { routesToGpx } from '../domain/gpx';
import { PublicDemoMap } from './PublicDemoMap';
import { useSharedSource } from '../state/sourceContext';
import { accentColor } from '../lib/theme';
import { popupContent } from '../lib/leafletPopup';
import { IconList, IconRoute, IconSatellite } from './icons';

const ACCENT = accentColor();

// Follow the shared source: simulation -> spectator map on the shared engine (no backend);
// live -> the Supabase privacy projection. This keeps the public map in step with Race Control.
export function PublicTrackingPage({ directory = false, eventSlug }: { directory?: boolean; eventSlug?: string }) {
  const source = useSharedSource();
  if (eventSlug) return <PublicLiveEvent slug={eventSlug} />;
  if (directory) return <PublicEventDirectory />;
  return source?.mode === 'live' ? <PublicSupabaseMap /> : <PublicDemoMap />;
}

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

type DirectoryEvent = {
  slug: string;
  name: string;
  discipline: string;
  place: string;
  date: string;
  state: 'Live now' | 'Starting soon' | 'Finished';
  distance: string;
  participants: string;
  section: 'live' | 'soon' | 'archive';
  className: string;
  leaderboard?: boolean;
};

type LiveParticipant = {
  id: string;
  rank: string;
  name: string;
  bib: string;
  category: string;
  penalty: string;
  tracker: string;
  seen: string;
  nextCp: string;
  distanceOnTrack: string;
  distanceToGo: string;
  dailyAvg: string;
  speedOnTrack: string;
  avgMovingSpeed: string;
  avgRouteSpeed: string;
  eta: string;
  movingTime: string;
  stoppedTime: string;
  totalTime: string;
  weather: string;
  wind: string;
  sunrise: string;
  battery: string;
  marker: { x: number; y: number };
};

const liveEventTabs = ['Live', 'Windy', 'Leaderboard', 'Replay', 'Analytics', '#Photo'] as const;
type LiveEventTab = typeof liveEventTabs[number];

const liveEvents: DirectoryEvent[] = [
  { slug: 'munich-milan-gravel-2026', name: 'Munich Milan Gravel 2026', discipline: 'Gravel cycling', place: 'Munich, Germany to Milan, Italy', date: 'Aug 2026', state: 'Live now', distance: '766 km', participants: '118 riders', section: 'live', className: 'public-event-card--alps' },
  { slug: 'ciaran-lucy-cycle-the-world', name: 'Ciaran & Lucy Cycle the World', discipline: 'Bikepacking', place: 'Europe to Asia', date: 'Rolling expedition', state: 'Live now', distance: 'Open route', participants: '2 riders', section: 'live', className: 'public-event-card--coast' },
  { slug: 'rhino-cup-i', name: 'Rhino Cup I', discipline: 'Trail endurance', place: 'Dolomites, Italy', date: 'Live demo', state: 'Live now', distance: '160 km', participants: '64 athletes', section: 'live', className: 'public-event-card--ridge', leaderboard: false },
  { slug: 'jakarta-ultra-city-challenge', name: 'Jakarta Ultra City Challenge', discipline: 'Urban cycling', place: 'Jakarta, Indonesia', date: 'Aug 19, 2026', state: 'Starting soon', distance: '150 km', participants: '72 riders', section: 'soon', className: 'public-event-card--city' },
  { slug: 'bromo-ridge-ride', name: 'Bromo Ridge Ride', discipline: 'Cycling', place: 'East Java, Indonesia', date: 'Aug 22, 2026', state: 'Starting soon', distance: '92 km', participants: '45 riders', section: 'soon', className: 'public-event-card--volcano' },
  { slug: 'lombok-coast-to-coast', name: 'Lombok Coast to Coast', discipline: 'Endurance', place: 'Lombok, Indonesia', date: 'Sep 6, 2026', state: 'Starting soon', distance: '118 km', participants: '33 athletes', section: 'soon', className: 'public-event-card--island' },
  { slug: 'meridian-divide-demo', name: 'Meridian Divide Demo', discipline: 'Trail running', place: 'Demo route', date: 'Finished demo', state: 'Finished', distance: '64 km', participants: '12 athletes', section: 'archive', className: 'public-event-card--coast' },
];

const liveParticipants: LiveParticipant[] = [
  {
    id: 'laurensjan',
    rank: '51st',
    name: 'Laurensjan Steinfort',
    bib: '52',
    category: 'Male',
    penalty: '2 Hour Penalty',
    tracker: 'BHEP Tracker: Queclink',
    seen: '6 hrs ago',
    nextCp: 'Checkpoint 4: Belvedere Dosso Pallanza in 71.45 km (ETA: ~6 h 12 m)',
    distanceOnTrack: '606.93 km (79.2%)',
    distanceToGo: '159.61 km (20.8%)',
    dailyAvg: '129.60 km',
    speedOnTrack: '0.00 km/h',
    avgMovingSpeed: '11.52 km/h',
    avgRouteSpeed: '5.14 km/h',
    eta: '~13 h 51 m',
    movingTime: '2 d 04 h 41 m (47%)',
    stoppedTime: '2 d 11 h 41 m (53%)',
    totalTime: '4 d 16 h 23 m',
    weather: '29.17 C Light Rain',
    wind: '2.24 m/s',
    sunrise: 'in 1 hr 25 min',
    battery: '56%',
    marker: { x: 62, y: 30 },
  },
  {
    id: 'christopher',
    rank: '37th',
    name: 'Christopher Kraus',
    bib: '80',
    category: 'Male',
    penalty: 'Clean',
    tracker: 'BHEP Tracker: Queclink',
    seen: '11 min ago',
    nextCp: 'Checkpoint 4: Belvedere Dosso Pallanza in 93.20 km (ETA: ~7 h 35 m)',
    distanceOnTrack: '584.15 km (76.2%)',
    distanceToGo: '182.39 km (23.8%)',
    dailyAvg: '141.20 km',
    speedOnTrack: '18.40 km/h',
    avgMovingSpeed: '13.80 km/h',
    avgRouteSpeed: '6.25 km/h',
    eta: '~11 h 18 m',
    movingTime: '1 d 22 h 10 m (55%)',
    stoppedTime: '1 d 14 h 02 m (45%)',
    totalTime: '3 d 12 h 12 m',
    weather: '26.80 C Cloudy',
    wind: '1.90 m/s',
    sunrise: 'in 1 hr 12 min',
    battery: '74%',
    marker: { x: 56, y: 24 },
  },
  {
    id: 'miguel',
    rank: '44th',
    name: 'Miguel Valderrama',
    bib: '44',
    category: 'Male',
    penalty: 'Clean',
    tracker: 'BHEP Tracker: Teltonika',
    seen: '34 min ago',
    nextCp: 'Checkpoint 3: Lago Maggiore in 18.10 km (ETA: ~1 h 40 m)',
    distanceOnTrack: '541.02 km (70.6%)',
    distanceToGo: '225.52 km (29.4%)',
    dailyAvg: '122.40 km',
    speedOnTrack: '16.20 km/h',
    avgMovingSpeed: '12.22 km/h',
    avgRouteSpeed: '5.71 km/h',
    eta: '~17 h 05 m',
    movingTime: '1 d 20 h 14 m (49%)',
    stoppedTime: '1 d 21 h 05 m (51%)',
    totalTime: '3 d 17 h 19 m',
    weather: '24.60 C Overcast',
    wind: '3.10 m/s',
    sunrise: 'in 1 hr 42 min',
    battery: '68%',
    marker: { x: 45, y: 36 },
  },
  {
    id: 'laurent',
    rank: '58th',
    name: 'Laurent Dujols',
    bib: '4',
    category: 'Male',
    penalty: 'Clean',
    tracker: 'BHEP Tracker: App',
    seen: '1 hr ago',
    nextCp: 'Checkpoint 4: Belvedere Dosso Pallanza in 103.44 km (ETA: ~8 h 10 m)',
    distanceOnTrack: '520.34 km (67.9%)',
    distanceToGo: '246.20 km (32.1%)',
    dailyAvg: '116.10 km',
    speedOnTrack: '9.70 km/h',
    avgMovingSpeed: '10.85 km/h',
    avgRouteSpeed: '4.88 km/h',
    eta: '~19 h 22 m',
    movingTime: '2 d 01 h 00 m (48%)',
    stoppedTime: '2 d 04 h 20 m (52%)',
    totalTime: '4 d 05 h 20 m',
    weather: '22.90 C Light Rain',
    wind: '2.70 m/s',
    sunrise: 'in 1 hr 30 min',
    battery: '41%',
    marker: { x: 50, y: 50 },
  },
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
    <section className="public-directory__hero">
      <div className="public-directory__hero-copy">
        <p className="landing__eyebrow"><i className="sdot sdot--fresh" /> PUBLIC EVENT TRACKING</p>
        <h1>Live maps for every active course.</h1>
        <p>Open a public tracking map, follow rider markers, checkpoints, route progress, and participant updates from one event view.</p>
        <a className="public-directory__scroll" href="#live-now">View live maps <span>↓</span></a>
      </div>
      <div className="public-directory__map-art" aria-hidden="true">
        <div className="public-directory__map-route" />
        <i className="public-directory__map-marker public-directory__map-marker--one" />
        <i className="public-directory__map-marker public-directory__map-marker--two" />
        <i className="public-directory__map-marker public-directory__map-marker--three" />
        <span>LIVE MAP</span>
      </div>
    </section>

    <EventSection id="live-now" title="Live Now" copy="Events currently publishing tracking positions." events={liveEvents.filter((event) => event.section === 'live')} />
    <EventSection id="starting-soon" title="Starting in the next seven days" copy="Tracking pages are ready and will move to live when timing starts." events={liveEvents.filter((event) => event.section === 'soon')} />
    <EventSection id="archive" title="Recent finished maps" copy="Finished maps remain available for review and sponsor reporting." events={liveEvents.filter((event) => event.section === 'archive')} compact />

    <footer className="public-directory__footer"><span>GPS Tracker BHEP</span><span>Public positions are delayed and rounded to protect participant privacy.</span><a href="/">Back to home</a></footer>
  </main>;
}

function EventSection({ id, title, copy, events, compact = false }: {
  id: string; title: string; copy: string; events: DirectoryEvent[]; compact?: boolean;
}) {
  return <section id={id} className={compact ? 'public-directory__events public-directory__events--compact' : 'public-directory__events'} aria-labelledby={`${id}-heading`}>
    <div className="public-directory__section-heading">
      <p className="landing__eyebrow">EVENT DIRECTORY</p>
      <h2 id={`${id}-heading`}>{title}</h2>
      <p>{copy}</p>
    </div>
    <div className="public-directory__grid">
      {events.map((event) => <article className={`public-event-card ${event.className}`} key={event.slug}>
        <div className="public-event-card__map" aria-hidden="true"><IconRoute /></div>
        <div className="public-event-card__body">
          <span className="public-event-card__discipline">{event.discipline}</span>
          <h3>{event.name}</h3>
          <p>{event.place}</p>
          <dl className="public-event-card__meta">
            <div><dt>Date</dt><dd>{event.date}</dd></div>
            <div><dt>Route</dt><dd>{event.distance}</dd></div>
            <div><dt>Field</dt><dd>{event.participants}</dd></div>
          </dl>
          <span className={`public-event-card__status public-event-card__status--${event.section}`}><i className="sdot sdot--fresh" /> {event.state}</span>
          <a href={`/events/${event.slug}`}>Open tracking <span>→</span></a>
        </div>
      </article>)}
    </div>
  </section>;
}

function PublicLiveEvent({ slug }: { slug: string }) {
  const event = liveEvents.find((item) => item.slug === slug) ?? liveEvents[0];
  const [activeTab, setActiveTab] = useState<LiveEventTab>('Live');
  const [selectedId, setSelectedId] = useState('');
  const availableTabs = useMemo(() => tabsForEvent(event), [event]);
  const selected = liveParticipants.find((participant) => participant.id === selectedId);

  useEffect(() => {
    if (!availableTabs.includes(activeTab)) setActiveTab('Live');
  }, [activeTab, availableTabs]);

  return <main className="live-event">
    <header className="live-event__topbar">
      <a className="live-event__brand" href="/events"><IconSatellite /> GPS Tracker <span>BHEP</span></a>
      <div className="live-event__title"><i className="sdot sdot--fresh" /><strong>{event.name}</strong><span>{event.distance} / {event.participants}</span></div>
      <nav className="live-event__tabs" aria-label="Live event views">
        {availableTabs.map((item) => <button
          key={item}
          aria-current={activeTab === item ? 'page' : undefined}
          onClick={() => {
            setActiveTab(item);
            if (item !== 'Live') setSelectedId('');
          }}
        >{item}</button>)}
      </nav>
    </header>

    {activeTab === 'Analytics' && <LiveAnalyticsSurface participants={liveParticipants} />}
    {activeTab === '#Photo' && <LivePhotoSurface />}
    {activeTab === 'Leaderboard' && <LiveLeaderboardSurface participants={liveParticipants} />}
    {(activeTab === 'Live' || activeTab === 'Windy' || activeTab === 'Replay') && <LiveMapSurface
      event={event}
      mode={activeTab}
      selected={selected}
      selectedId={selectedId}
      onSelect={setSelectedId}
    />}
  </main>;
}

function tabsForEvent(event: DirectoryEvent): LiveEventTab[] {
  return liveEventTabs.filter((tab) => tab !== 'Leaderboard' || event.leaderboard !== false);
}

function LiveMapSurface({ event, mode, selected, selectedId, onSelect }: {
  event: DirectoryEvent;
  mode: 'Live' | 'Windy' | 'Replay';
  selected?: LiveParticipant;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const modeClass = mode.toLowerCase();
  const showParticipants = mode !== 'Replay';

  return <section className={`live-event__map live-event__map--${modeClass}`} aria-label={`${event.name} public live tracking map`}>
    <div className="live-event__terrain" aria-hidden="true" />
    {mode === 'Windy' && <div className="live-event__wind-field" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>}
    {mode === 'Live' && <div className="live-event__stylebar" aria-label="Map style controls">
      {['Terrain', 'Satellite', 'Hybrid', 'Roads', 'Dark'].map((item) => <button key={item} aria-pressed={item === 'Terrain'}>{item}</button>)}
    </div>}
    {mode === 'Live' && <button className="live-event__select"><IconList /> Select Elements</button>}
    {mode === 'Windy' && <>
      <strong className="live-event__windy-brand">Windy.com</strong>
      <button className="live-event__change-layer">Change Layer</button>
    </>}
    {mode === 'Replay' && <ReplaySidebar />}

    <div className="live-event__route live-event__route--shadow" aria-hidden="true" />
    <div className="live-event__route live-event__route--main" aria-hidden="true" />
    {['CP1', 'CP2', 'CP3', 'CP4', 'FIN'].map((checkpoint, index) => <span key={checkpoint} className={`live-event__checkpoint live-event__checkpoint--${index + 1}`}>{checkpoint}</span>)}
    {mode !== 'Replay' && ['300', '400', '500', '600', '700'].map((distance, index) => <span key={distance} className={`live-event__distance live-event__distance--${index + 1}`}>{distance}</span>)}
    {showParticipants && liveParticipants.map((participant) => <button
      key={participant.id}
      className={participant.id === selectedId ? 'live-event__marker is-selected' : 'live-event__marker'}
      style={{ '--x': `${participant.marker.x}%`, '--y': `${participant.marker.y}%` } as CSSProperties}
      aria-label={`Open ${participant.name} participant popup`}
      onClick={() => onSelect(participant.id)}
    >
      <span>#{participant.bib}</span>
      <strong>{participant.name.split(' ')[0]}</strong>
    </button>)}

    {mode === 'Live' && selected && <ParticipantPopup participant={selected} onClose={() => onSelect('')} />}

    <div className="live-event__controls" aria-label="Map controls">
      <button aria-label="Zoom in">+</button>
      <button aria-label="Zoom out">-</button>
      <button aria-label="Reset bearing">^</button>
      <button aria-label="Fullscreen">[]</button>
      <button aria-label="Help">?</button>
    </div>
    {mode === 'Live' && <button className="live-event__details-tab">Details</button>}
    <div className="live-event__scale">5 km</div>
    {mode === 'Live' && <div className="live-event__sponsors"><span>BHEP</span><span>GPS Tracker</span><span>SafeMap</span></div>}
    {mode === 'Windy' && <WindyTimeline />}
    {mode === 'Replay' && <ReplayTimeline />}
    <footer className="live-event__statusbar"><span>Positions delayed for public safety</span><span>Next update in 1 min 25 sec</span></footer>
  </section>;
}

function ReplaySidebar() {
  const sections: Array<[string, string[]]> = [
    ['Global Controls', ['Show All Markers', 'Hide All Markers', 'Fit Bounds']],
    ['Status Controls', ['Active', 'Stopped', 'Finished']],
    ['Tag Filters', ['Male', 'Solo', 'Teams']],
    ['Group Controls', ['All groups', 'Leaders', 'Chase']],
    ['Participants', ['Laurensjan Steinfort', 'Christopher Kraus', 'Miguel Valderrama']],
  ];

  return <aside className="live-event__replay-sidebar" aria-label="Replay controls">
    {sections.map(([title, items]) => <section key={title}>
      <h2>{title}</h2>
      {items.map((item, index) => <label key={item}>
        <input type="checkbox" defaultChecked={index < 2} /> {item}
      </label>)}
    </section>)}
  </aside>;
}

function WindyTimeline() {
  return <div className="live-event__windy-timeline" aria-label="Windy forecast timeline">
    <button>Play wind forecast</button>
    <strong>Thursday 13 - 10:00</strong>
    <div><span /><i style={{ left: '14%' }} /><i style={{ left: '32%' }} /><i style={{ left: '50%' }} /><i style={{ left: '68%' }} /><i style={{ left: '86%' }} /></div>
  </div>;
}

function ReplayTimeline() {
  return <div className="live-event__replay-timeline" aria-label="Replay timeline">
    <button>Play</button>
    <strong>1x</strong>
    <div><span /><i style={{ left: '18%' }} /><i style={{ left: '42%' }} /><i style={{ left: '69%' }} /></div>
    <small>Aug 13, 10:25</small>
  </div>;
}

function LiveLeaderboardSurface({ participants }: { participants: LiveParticipant[] }) {
  return <section className="live-event__leaderboard-page" aria-label="Live leaderboard">
    <header>
      <div><p>Leaderboard</p><h1>Current race order</h1></div>
      <div><button>Male</button><button>Female</button><button>Teams</button></div>
    </header>
    <table>
      <thead><tr><th>Rank</th><th>Participant</th><th>Start No.</th><th>On Track</th><th>To Go</th><th>ETA</th><th>Status</th></tr></thead>
      <tbody>{participants.map((participant) => <tr key={participant.id}>
        <td>{participant.rank}</td>
        <td>{participant.name}</td>
        <td>#{participant.bib}</td>
        <td>{participant.distanceOnTrack}</td>
        <td>{participant.distanceToGo}</td>
        <td>{participant.eta}</td>
        <td>{participant.seen}</td>
      </tr>)}</tbody>
    </table>
  </section>;
}

function LiveAnalyticsSurface({ participants }: { participants: LiveParticipant[] }) {
  return <section className="live-event__analytics" aria-label="Analytics dashboard">
    <header className="live-event__analytics-top">
      <div><p>Analytics Dashboard</p><h1>Public event stats</h1></div>
      <div className="live-event__analytics-actions"><button>Jump to</button><button>Group</button></div>
    </header>
    <section className="live-event__analytics-card">
      <h2>Participants Overview</h2>
      <div className="live-event__donuts">
        <Donut label="Race status" value="82%" segments="DNS 3 / DNF 6 / DSQ 1 / Active 76 / Finished 18" />
        <Donut label="Moving vs Idle" value="54%" segments="Moving 54 / Idle 46" />
        <Donut label="Per Group" value="64" segments="Solo 42 / Pair 14 / Team 8" />
      </div>
    </section>
    <section className="live-event__analytics-grid">
      <article><h2>Recent Progress</h2><p>Front group crossed CP4. Chase group remains spread over 31 km.</p></article>
      <article><h2>Last 6 hours - Top 10 by Distance</h2><div className="live-event__bars" aria-label="Distance gain chart"><i style={{ height: '72%' }} /><i style={{ height: '64%' }} /><i style={{ height: '58%' }} /><i style={{ height: '45%' }} /><i style={{ height: '38%' }} /></div></article>
    </section>
    <table className="live-event__progress-table">
      <thead><tr><th>Name</th><th>Start No.</th><th>Group</th><th>Current Position</th><th>Distance (6H)</th><th>Dist Behind (6H)</th><th>Avg Speed (6H)</th><th>Total Distance</th></tr></thead>
      <tbody>{participants.map((participant, index) => <tr key={participant.id}>
        <td>{participant.name}</td><td>#{participant.bib}</td><td>{participant.category}</td><td>CP{4 - Math.min(index, 2)}</td><td>{148 - index * 11}.2 km</td><td>{index === 0 ? '-' : `${index * 12}.4 km`}</td><td>{13.8 - index}.0 km/h</td><td>{participant.distanceOnTrack}</td>
      </tr>)}</tbody>
    </table>
  </section>;
}

function Donut({ label, value, segments }: { label: string; value: string; segments: string }) {
  return <figure className="live-event__donut">
    <span aria-hidden="true"><strong>{value}</strong></span>
    <figcaption><b>{label}</b><small>{segments}</small></figcaption>
  </figure>;
}

function LivePhotoSurface() {
  const photos = [
    ['Checkpoint ridge', '12 likes', 'Crew reached CP3 before sunrise.'],
    ['Wet descent', '8 comments', 'Light rain and low cloud over the gravel sector.'],
    ['Refill stop', '21 likes', 'Volunteers opened the lakeside refill station.'],
    ['Finish gantry', '5 comments', 'Finish crew preparing timing mats.'],
    ['Night train', '18 likes', 'Lead markers moved through the valley after dark.'],
    ['Media moto', '9 likes', 'Photo team posted a new field update.'],
  ];

  return <section className="live-event__photo-feed" aria-label="Event photo feed">
    <header><p>#Photo</p><h1>Social feed</h1><button>Load more</button></header>
    <div className="live-event__photo-masonry">
      {photos.map(([title, meta, caption], index) => <figure key={title} className={`live-event__photo-tile live-event__photo-tile--${index + 1}`}>
        <span aria-hidden="true" />
        <figcaption><b>{title}</b><small>{meta}</small><p>{caption}</p></figcaption>
      </figure>)}
    </div>
  </section>;
}

function ParticipantPopup({ participant, onClose }: { participant: LiveParticipant; onClose: () => void }) {
  const rows = [
    ['Seen', participant.seen, 'GOOGLE MAPS'],
    ['Next CP', participant.nextCp],
    ['Distance On Track', participant.distanceOnTrack],
    ['Distance To Go', participant.distanceToGo],
    ['Daily AVG', participant.dailyAvg],
    ['Speed On Track', participant.speedOnTrack],
    ['AVG Moving Speed', participant.avgMovingSpeed],
    ['AVG Route Speed', participant.avgRouteSpeed],
    ['ETA', participant.eta],
    ['Moving Time', participant.movingTime],
    ['Stopped Time', participant.stoppedTime],
    ['Total Time', participant.totalTime],
  ];

  return <aside className="live-popup" role="dialog" aria-label={`${participant.name} participant details`}>
    <button className="live-popup__close" aria-label="Close participant popup" onClick={onClose}>x</button>
    <h2>{participant.rank} | {participant.name} <span aria-hidden="true">↗</span></h2>
    <div className="live-popup__chips">
      <span>Start #{participant.bib}</span>
      <span>{participant.category}</span>
      <span>{participant.penalty}</span>
      <span>Instagram</span>
      <span>{participant.tracker}</span>
    </div>
    <dl className="live-popup__metrics">
      {rows.map(([label, value, extra]) => <div key={label}>
        <dt>{label}:</dt>
        <dd>{value}</dd>
        {extra && <a href="https://maps.google.com" target="_blank" rel="noreferrer">{extra}</a>}
      </div>)}
    </dl>
    <div className="live-popup__weather">
      <div>
        <span>{participant.weather}</span>
        <span>Wind: {participant.wind}</span>
        <span>Sunrise {participant.sunrise}</span>
      </div>
      <i aria-hidden="true" />
    </div>
    <div className="live-popup__battery">Batt: {participant.battery}</div>
    <div className="live-popup__track"><span>Track:</span><button>Show</button><span>/</span><button>Hide</button></div>
  </aside>;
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
