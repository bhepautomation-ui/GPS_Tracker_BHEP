import { useEffect, useMemo, useState } from 'react';
import type { TrackerSnapshot } from '../domain/types';
import { useSharedSource } from '../state/sourceContext';
import { demoRoute } from '../simulation/defaultScenario';
import { organizerSummary } from '../domain/organizer';
import {
  seedRoster, addParticipant, parseParticipantsCsv, importParticipants, addDevice, assignDevice, unassignDevice,
  type RosterEntry, type Device,
} from '../domain/roster';
import { validateAccess, type AccessErrors } from './AccessPage';
import {
  IconChevronDown, IconEdit, IconFilter, IconFlag, IconList, IconMap, IconMore, IconPlus, IconRadio, IconRoute,
  IconRunner, IconSatellite, IconSearch, IconWarning, IconInbox,
} from './icons';
import { RaceControl } from './RaceControl';
import type { TrackerDataSource } from '../data/TrackerDataSource';

const STAFF_KEY = 'org-staff';

type View = 'maps' | 'event-admin' | 'race-control' | 'tracker-management' | 'message-template' | 'simcard' | 'support' | 'create';
type MapStatus = 'all' | 'ongoing' | 'upcoming' | 'finished';
type CreateTab =
  | 'basic' | 'map' | 'visualisation' | 'participants' | 'documentation'
  | 'prediction' | 'dataapi' | 'sponsor' | 'leaderboard'
  | 'advanced' | 'passcode' | 'analytics' | 'integrations';

const FILTERS: { id: MapStatus; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ongoing', label: 'Ongoing' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'finished', label: 'Finished' },
];

type EventMap = {
  id: string;
  name: string;
  start: string;
  end: string;
  status: Exclude<MapStatus, 'all'>;
  trial: boolean;
};

const EVENT_MAPS: EventMap[] = [
  {
    id: '6a7c70c26067e925feadbc76',
    name: 'Meridian Divide Demo Event',
    start: '2026-08-19 20:00',
    end: '2026-08-20 01:00',
    status: 'ongoing' as const,
    trial: true,
  },
  {
    id: '6a7c68e13836e0af39d1ab27',
    name: 'Jakarta UCC Night Segment',
    start: '2026-08-19 19:00',
    end: '2026-08-20 00:00',
    status: 'upcoming' as const,
    trial: true,
  },
  {
    id: '68c80dda48d0be901e9bd6bd',
    name: 'Ridge Archive Review',
    start: '2025-09-22 20:00',
    end: '2025-09-23 01:00',
    status: 'finished' as const,
    trial: true,
  },
];

const TRACKER_FILTER_GROUPS = [
  { label: 'Tags', expanded: true, options: [{ label: 'Add tag', count: '' }] },
  { label: 'Events', expanded: false, options: [] },
  { label: 'Connection', expanded: true, options: [{ label: 'No connection', count: '2' }, { label: 'Connected with GPS Tracker', count: '0' }] },
  { label: 'SIM Network', expanded: false, options: [] },
  { label: 'SIM Card Status', expanded: false, options: [] },
  { label: 'Type', expanded: false, options: [] },
  {
    label: 'Messages',
    expanded: true,
    options: [
      { label: 'No new message', count: '2' },
      { label: 'With error messages', count: '0' },
      { label: 'With pending messages', count: '0' },
      { label: 'With scheduled Messages', count: '0' },
    ],
  },
  {
    label: 'Location',
    expanded: true,
    options: [
      { label: 'No location', count: '0' },
      { label: 'Mobilecell based', count: '0' },
      { label: 'GPS No Fix', count: '1' },
      { label: 'GPS Fix', count: '1' },
    ],
  },
  {
    label: 'Battery',
    expanded: true,
    options: [
      { label: 'Almost empty', count: '0' },
      { label: '15%-25%', count: '0' },
      { label: '25%-50%', count: '1' },
      { label: '50%-75%', count: '0' },
      { label: '75%-90%', count: '0' },
      { label: 'Full', count: '1' },
    ],
  },
  { label: 'State', expanded: false, options: [] },
  { label: 'Logistics', expanded: true, options: [{ label: 'In stock', count: '2' }, { label: 'Out of stock', count: '0' }] },
  {
    label: 'Last Data At',
    expanded: true,
    options: [
      { label: 'Recently', count: '0' },
      { label: '1min-5min', count: '0' },
      { label: '5min-30min', count: '0' },
      { label: '>30min', count: '2' },
    ],
  },
  { label: 'Users', expanded: false, options: [] },
  { label: 'Last Connected At', expanded: false, options: [] },
  { label: 'Last Disconnected At', expanded: false, options: [] },
];

const TEMPLATE_ROWS = [
  { name: 'Activate Crash Alert', id: '...e9733', variant: 'command', public: true, types: ['GL320LTE-MG', 'GL300', 'GL300W', 'GL300LTE-MA', 'GL300LTE-ME', 'PrimeII'] },
  { name: 'Activate Heartbeat', id: '...db442', variant: 'command', public: true, types: ['GL300LTE-ME', 'GL300LTE-MA', 'GL300LTE-MG', 'GL310LTE-MG', 'GL320LTE-MG'] },
  { name: 'Activate Heartbeat', id: '...833ee', variant: 'command', public: true, types: ['LK106-2G', 'LK106-3G'] },
  { name: 'Activate Non-Movement-Detection', id: '...57841', variant: 'message', public: true, types: ['GL320LTE-MG', 'GL300', 'GL300W', 'GL300LTE-MA', 'PrimeII'] },
  { name: 'Activate Server Acknowledge', id: '...26aec', variant: 'command', public: true, types: ['GL300', 'GL300W', 'GL300LTE-ME', 'GL300LTE-MA', 'GL300LTE-MG'] },
  { name: 'Activate SMS Report Mode', id: '...a6e5d', variant: 'command', public: true, types: ['GL320LTE-MG', 'GL300', 'GL300W', 'GL310LTE-MG', 'PrimeII'] },
  { name: 'Activate the SOS Button', id: '...f23fc', variant: 'command', public: true, types: ['GL320LTE-MG', 'GL300', 'GL300LTE-MA', 'GL310LTE-MG', 'PrimeII'] },
  { name: 'Activate the SOS SMS', id: '...4784d', variant: 'message', public: true, types: ['M20', 'GL320LTE-MG', 'GL300', 'GL300LTE-ME', 'PrimeII'] },
  { name: 'Activate Vibration Alarm', id: '...9e2c3', variant: 'command', public: true, types: ['M20'] },
  { name: 'Advanced: Set GPS Report Information', id: '...f2460', variant: 'command', public: true, types: ['GL320LTE-MG', 'GL300', 'GL300W', 'GL300LTE-MA', 'PrimeII'] },
  { name: 'Blacklist Network Operator', id: '...6cfa8', variant: 'command', public: true, types: ['GL320LTE-MG', 'GL310LTE-MG'] },
  { name: 'Change the backend server', id: '...bdc88', variant: 'message', public: true, types: ['GL320LTE-MG', 'GL300', 'LK106-3G', 'LK106-2G', 'Mictrack'] },
];

const CREATE_NAV: { group: string; items: { id: CreateTab; label: string; icon: React.ReactNode }[] }[] = [
  {
    group: 'Essentials',
    items: [
      { id: 'basic', label: 'Basic', icon: <IconFlag /> },
      { id: 'map', label: 'Map', icon: <IconMap /> },
      { id: 'visualisation', label: 'Visualisation', icon: <IconFilter /> },
      { id: 'participants', label: 'Participants', icon: <IconRunner /> },
      { id: 'documentation', label: 'Documentation', icon: <IconList /> },
    ],
  },
  {
    group: 'Available',
    items: [
      { id: 'prediction', label: 'Prediction', icon: <IconRoute /> },
      { id: 'dataapi', label: 'Data API', icon: <IconMore /> },
      { id: 'sponsor', label: 'Sponsor Logo', icon: <IconSatellite /> },
      { id: 'leaderboard', label: 'Leaderboard', icon: <IconList /> },
    ],
  },
  {
    group: 'Expert',
    items: [
      { id: 'advanced', label: 'Advanced', icon: <IconEdit /> },
      { id: 'passcode', label: 'Passcode/Keys', icon: <IconSearch /> },
      { id: 'analytics', label: 'Analytics', icon: <IconList /> },
      { id: 'integrations', label: 'Integrations', icon: <IconMap /> },
    ],
  },
];

export function OrganizerWorkspace() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(STAFF_KEY) === '1');
  if (!authed) return <OrganizerSignIn onSignIn={() => { sessionStorage.setItem(STAFF_KEY, '1'); setAuthed(true); }} />;
  return <OrganizerApp onSignOut={() => { sessionStorage.removeItem(STAFF_KEY); setAuthed(false); }} />;
}

// Demo staff gate: an event-staff sign-in façade guards /organizer. Real Supabase staff auth +
// event-scoped route guard is the deferred backend track.
function OrganizerSignIn({ onSignIn }: { onSignIn: () => void }) {
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState<AccessErrors>({});
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const found = validateAccess('login', values);
    setErrors(found);
    if (!Object.keys(found).length) onSignIn();
  };
  return <main className="access-page">
    <a className="access-page__brand" href="/"><IconSatellite /> GPS Tracker <span>BHEP</span></a>
    <section className="access-card" aria-labelledby="org-signin">
      <p className="landing__eyebrow">ORGANIZER WORKSPACE</p>
      <h1 id="org-signin">Staff sign in</h1>
      <p>Event staff only. Sign in to manage routes, participants, and devices.</p>
      <form className="access-form" onSubmit={submit} noValidate>
        <div className="access-field"><label>Email<input type="email" autoComplete="email" value={values.email} onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))} placeholder="staff@organisation.com" /></label>{errors.email && <small className="access-form__error" role="alert">{errors.email}</small>}</div>
        <div className="access-field"><label>Password<input type="password" autoComplete="current-password" value={values.password} onChange={(e) => setValues((v) => ({ ...v, password: e.target.value }))} placeholder="Enter your password" /></label>{errors.password && <small className="access-form__error" role="alert">{errors.password}</small>}</div>
        <button className="btn btn--primary" type="submit">Sign in</button>
        <p className="access-form__note">Demo · no real account is created</p>
      </form>
      <a className="access-card__back" href="/">← Back to overview</a>
    </section>
  </main>;
}

function OrganizerApp({ onSignOut }: { onSignOut: () => void }) {
  const source = useSharedSource();
  const [trackers, setTrackers] = useState<TrackerSnapshot[]>([]);
  const [view, setView] = useState<View>('maps');
  const [trackersOpen, setTrackersOpen] = useState(false);
  const [eventMaps, setEventMaps] = useState<EventMap[]>(EVENT_MAPS);
  const [activeMap, setActiveMap] = useState<EventMap>(EVENT_MAPS[0]);
  const [activeEventTab, setActiveEventTab] = useState<CreateTab>('basic');
  const [roster, setRoster] = useState<RosterEntry[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [seeded, setSeeded] = useState(false);

  useEffect(() => {
    if (!source) return;
    return source.subscribe((frame) => setTrackers(frame.trackers));
  }, [source]);

  useEffect(() => {
    if (seeded || trackers.length === 0) return;
    const seed = seedRoster(trackers);
    setRoster(seed.roster); setDevices(seed.devices); setSeeded(true);
  }, [trackers, seeded]);

  const setWorkspaceView = (next: View) => {
    setView(next);
    setTrackersOpen(false);
  };
  const openEventAdmin = (event: EventMap, tab: CreateTab = 'basic') => {
    setActiveMap(event);
    setActiveEventTab(tab);
    setView('event-admin');
  };
  const openRaceControl = (event: EventMap) => {
    setActiveMap(event);
    setView('race-control');
  };
  const saveCreatedMap = (event: EventMap) => {
    setEventMaps((current) => {
      const existing = current.find((item) => item.id === event.id);
      if (existing) return current.map((item) => (item.id === event.id ? event : item));
      return [event, ...current];
    });
    setActiveMap(event);
  };
  const trackerActive = view === 'tracker-management' || view === 'message-template' || view === 'simcard';

  return <div className="organizer">
    <header className="organizer__nav" aria-label="Organizer navigation">
      <a className="organizer__brand" href="/"><IconSatellite /> GPS Tracker <span>BHEP</span></a>
      <nav className="organizer__tabs" aria-label="Workspace sections">
        <button aria-current={view === 'maps' || view === 'event-admin' || view === 'race-control' ? 'page' : undefined} className="organizer__navitem" onClick={() => setWorkspaceView('maps')}>Tracking Maps</button>
        <div className="organizer__menu">
          <button
            aria-current={trackerActive ? 'page' : undefined}
            aria-expanded={trackersOpen}
            aria-haspopup="menu"
            className="organizer__navitem"
            onClick={() => setTrackersOpen((open) => !open)}
          >
            Trackers <IconChevronDown />
          </button>
          {trackersOpen && <div className="organizer__dropdown" role="menu">
            <button role="menuitem" onClick={() => setWorkspaceView('tracker-management')}>Management</button>
            <button role="menuitem" onClick={() => setWorkspaceView('message-template')}>Message Template</button>
            <button role="menuitem" onClick={() => setWorkspaceView('simcard')}>Simcard</button>
          </div>}
        </div>
        <button aria-current={view === 'support' ? 'page' : undefined} className="organizer__navitem" onClick={() => setWorkspaceView('support')}>Support</button>
        <button className="organizer__create" aria-label="+ Create Map" onClick={() => setWorkspaceView('create')}><IconPlus /> Create Map</button>
      </nav>
      <div className="organizer__user">
        <a className="organizer__public" href="/">Public site</a>
        <strong>bayu heraldi</strong>
        <button className="organizer__avatar" onClick={onSignOut} aria-label="Sign out demo staff">
          BH<span>10</span>
        </button>
      </div>
    </header>
    <main className="organizer__main">
      {view === 'maps' && <TrackingMapsView trackers={trackers} devices={devices} eventMaps={eventMaps} onOpenEventAdmin={openEventAdmin} onCreateMap={() => setWorkspaceView('create')} />}
      {view === 'event-admin' && <CreateMapView key={activeMap.id} initialEvent={activeMap} initialTab={activeEventTab} onClose={() => setWorkspaceView('maps')} onSaveMap={saveCreatedMap} onOpenRaceControl={openRaceControl} />}
      {view === 'race-control' && source && <RaceControlWorkspace source={source} event={activeMap} onBack={() => setView('event-admin')} />}
      {view === 'tracker-management' && <TrackersWorkspace roster={roster} setRoster={setRoster} devices={devices} setDevices={setDevices} />}
      {view === 'message-template' && <MessageTemplateView />}
      {view === 'simcard' && <SimcardView />}
      {view === 'support' && <SupportsView />}
      {view === 'create' && <CreateMapView onClose={() => setWorkspaceView('maps')} onSaveMap={saveCreatedMap} />}
    </main>
    <button className="organizer__help" type="button">Get Help</button>
  </div>;
}

function TrackingMapsView({ trackers, devices, eventMaps, onOpenEventAdmin, onCreateMap }: {
  trackers: TrackerSnapshot[]; devices: Device[]; eventMaps: EventMap[]; onOpenEventAdmin: (event: EventMap, tab?: CreateTab) => void; onCreateMap: () => void;
}) {
  const s = useMemo(() => organizerSummary(trackers, demoRoute), [trackers]);
  const assigned = devices.filter((d) => d.assignedTo != null).length;
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<MapStatus>('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return eventMaps.filter((event) => {
      const statusMatch = status === 'all' || event.status === status;
      const queryMatch = !q || event.id.toLowerCase().includes(q) || event.name.toLowerCase().includes(q);
      return statusMatch && queryMatch;
    });
  }, [eventMaps, query, status]);

  return <section className="organizer__maps" aria-label="Tracking Maps">
    <div className="organizer__content">
      <div className="organizer__head">
        <div>
          <h1>Tracking Maps</h1>
          <button className="btn btn--primary organizer__mobile-create" onClick={onCreateMap}><IconPlus /> Create Map</button>
        </div>
        <div className="organizer__tools" role="search">
          <label className="organizer__search">
            <span className="sr-only">Search events</span>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search events..." />
            <IconSearchButton />
          </label>
          <button className="organizer__tool is-active" type="button" aria-pressed="true"><IconList /> List</button>
          <div className="organizer__filter">
            <button className="organizer__tool" type="button" aria-label="Filter tracking maps" aria-expanded={filterOpen} onClick={() => setFilterOpen((open) => !open)}><IconFilter /></button>
            {filterOpen && <div className="organizer__filtermenu" role="menu">
              {FILTERS.map((item) => (
                <button
                  key={item.id}
                  role="menuitemradio"
                  aria-checked={status === item.id}
                  onClick={() => { setStatus(item.id); setFilterOpen(false); }}
                >
                  {item.label}
                </button>
              ))}
            </div>}
          </div>
        </div>
      </div>
      <button className="btn btn--primary organizer__desktop-create" onClick={onCreateMap}><IconPlus /> Create Map</button>
      <div className="organizer__maplist" aria-label="Event maps">
        {rows.map((event) => <MapRow key={event.id} event={event} onOpenEventAdmin={onOpenEventAdmin} />)}
        {!rows.length && <div className="organizer__empty" role="status">No tracking maps match this search.</div>}
      </div>
      <div className="organizer__end"><strong>Nothing more to load</strong><span>You reached the end</span></div>
    </div>
    <aside className="organizer__usage" aria-label="Current usage">
      <h2>Current usage</h2>
      <Usage label="API and Leaderboard Loads" value={`${s.participants ? s.participants * 12 : 0}`} max="5K free" percent={32} />
      <Usage label="GPS Device" value={String(assigned)} max="10 free" percent={Math.min(100, assigned * 10)} />
      <Usage label="Map and Monitor Loads" value={String(s.routes)} max="1K free" percent={18} />
      <Usage label="Transponder" value={String(devices.length)} max="50 free" percent={Math.min(100, devices.length * 2)} />
      <a href="/trackers">More details</a>
    </aside>
  </section>;
}

function MapRow({ event, onOpenEventAdmin }: {
  event: EventMap; onOpenEventAdmin: (event: EventMap, tab?: CreateTab) => void;
}) {
  const statusLabel = event.status === 'ongoing' ? 'Ongoing' : event.status === 'upcoming' ? 'Upcoming' : 'Finished';
  return <article className="organizer__maprow" aria-label={`${event.name} tracking map`}>
    <div className="organizer__thumb"><IconSatellite /></div>
    <div className="organizer__mapmeta">
      <h2><button className="organizer__maplink" type="button" onClick={() => onOpenEventAdmin(event, 'basic')}>{event.id}</button><button type="button" onClick={() => onOpenEventAdmin(event, 'basic')} aria-label={`Edit ${event.name}`}><IconEdit /></button></h2>
      <h3>{event.name}</h3>
      <p><strong>Start:</strong> {event.start} <strong>End:</strong> {event.end}</p>
      <div className="organizer__tags">
        <span><IconMap /> SINGLE MAP</span>
        <span className={`is-${event.status}`}>{statusLabel}</span>
        {event.trial && <span className="is-trial">TRIAL</span>}
      </div>
    </div>
    <div className="organizer__rowactions">
      <button type="button" onClick={() => onOpenEventAdmin(event, 'participants')} aria-label={`Open participants for ${event.name}`}><IconRunner /><span>-</span></button>
      <button type="button" onClick={() => onOpenEventAdmin(event, 'map')}><IconMap /> Map</button>
      <button type="button" aria-label={`More actions for ${event.name}`}><IconMore /></button>
    </div>
  </article>;
}

function RaceControlWorkspace({ source, event, onBack }: { source: TrackerDataSource; event: EventMap; onBack: () => void }) {
  return <section className="organizer__raceview" aria-label="Race Control">
    <div className="organizer__racebar">
      <button className="btn" onClick={onBack}>Back to Event Settings</button>
      <span><i className="sdot sdot--fresh" /> {event.name} · {event.id}</span>
    </div>
    <div className="organizer__race"><RaceControl source={source} /></div>
  </section>;
}

function TrackersWorkspace({ roster, setRoster, devices, setDevices }: {
  roster: RosterEntry[]; setRoster: (r: RosterEntry[]) => void; devices: Device[]; setDevices: (d: Device[]) => void;
}) {
  const [query, setQuery] = useState('');
  const selected = devices[0];
  const trackerRows = devices.map((device, index) => {
    const participant = roster.find((entry) => entry.startNo === device.assignedTo);
    const stale = index % 2 === 1;
    return {
      id: index + 1,
      name: participant?.name.split(' ')[0] || device.model || 'Tracker',
      location: stale ? '25 days' : '10 mo',
      con: '---',
      lastData: stale ? '25 days' : '10 mo',
      err: '-',
      battery: stale ? 50 : 100,
      state: 'Unused',
    };
  }).filter((row) => row.name.toLowerCase().includes(query.trim().toLowerCase()));
  const selectedBattery = selected?.assignedTo == null ? 50 : 100;
  return <section className="organizer__subpage organizer__subpage--trackers" aria-label="Trackers">
    <div className="trackers-admin">
      <aside className="trackers-admin__filters" aria-label="Tracker filters">
        <div className="trackers-admin__filterbar">
          <span>Filter:</span>
          <button className="btn" type="button">Reset</button>
        </div>
        {TRACKER_FILTER_GROUPS.map((group) => <div key={group.label} className="trackers-admin__filtergroup">
          <button type="button" aria-expanded={group.expanded}>
            <span>{group.expanded ? '-' : '+'}</span>{group.label}
          </button>
          {group.expanded && <div className="trackers-admin__filteroptions">
            {group.options.map((option) => <label key={option.label}>
              {option.label === 'Add tag' ? <IconPlus /> : <input type="checkbox" />}
              <span>{option.label}</span>
              {option.count && <strong>{option.count}</strong>}
            </label>)}
          </div>}
        </div>)}
      </aside>
      <div className="trackers-admin__main">
        <div className="trackers-admin__toolbar">
          <button className="btn btn--primary" type="button"><IconPlus /> Add Tracker</button>
          <label className="trackers-admin__search">
            <span className="sr-only">Search trackers</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search..." />
            <IconSearch />
          </label>
          <button className="btn" type="button">Actions <IconChevronDown /></button>
        </div>
        <div className="trackers-admin__split">
          <TrackerGrid rows={[]} empty="No data" />
          <div className="trackers-admin__splitter"><IconChevronDown /><IconChevronDown /></div>
          <div className="trackers-admin__status">
            <strong>{trackerRows.length} filtered</strong>
            <span>0 selected</span>
          </div>
          <TrackerGrid rows={trackerRows} />
        </div>
        <div className="trackers-admin__reuse">
          <DeviceFleetView devices={devices} setDevices={setDevices} roster={roster} />
          <ParticipantsView roster={roster} setRoster={setRoster} devices={devices} />
        </div>
      </div>
      <aside className="trackers-admin__inspector" aria-label="Tracker inspector">
        <div className="trackers-admin__inspecttabs" role="tablist" aria-label="Tracker detail tabs">
          <button role="tab" aria-selected="true">Tracker</button>
          <button role="tab" aria-selected="false">Cell</button>
          <button role="tab" aria-selected="false">Cell Range</button>
        </div>
        {selected ? <>
          <h2>Tracker</h2>
          <strong>{selected.model}</strong>
          <span className="trackers-admin__chip">Unused</span>
          <dl>
            <div><dt>IMEI</dt><dd>{selected.imei}</dd></div>
            <div><dt>Connection</dt><dd>Connected</dd></div>
            <div><dt>Battery</dt><dd>{selectedBattery}%</dd></div>
            <div><dt>Last data</dt><dd>25 days</dd></div>
          </dl>
        </> : <p>Choose a tracker per click on the left tables.</p>}
      </aside>
    </div>
  </section>;
}

function TrackerGrid({ rows, empty }: { rows: Array<{ id: number; name: string; location: string; con: string; lastData: string; err: string; battery: number; state: string }>; empty?: string }) {
  return <div className="trackers-admin__grid" role="region" aria-label={empty ? 'Unfiltered tracker table' : 'Filtered tracker table'}>
    <table>
      <thead>
        <tr><th><input type="checkbox" aria-label="Select all trackers" /></th><th>#</th><th>Name</th><th>Location</th><th>CON</th><th>Last data</th><th>ERR</th><th>Battery</th><th>State</th></tr>
      </thead>
      <tbody>
        {!rows.length && empty && <tr><td colSpan={9}><div className="trackers-admin__empty"><IconInbox />{empty}</div></td></tr>}
        {rows.map((row) => <tr key={row.id}>
          <td><input type="checkbox" aria-label={`Select tracker ${row.name}`} /></td>
          <td>{row.id}</td>
          <td>{row.name}</td>
          <td>{row.location}</td>
          <td>{row.con}</td>
          <td>{row.lastData}</td>
          <td>{row.err}</td>
          <td><span className="trackers-admin__battery"><i style={{ width: `${row.battery}%` }} />{row.battery}%</span></td>
          <td><span className="trackers-admin__state">{row.state}</span></td>
        </tr>)}
      </tbody>
    </table>
  </div>;
}

function SupportsView() {
  return <section className="organizer__subpage" aria-label="Support">
    <h1>Support</h1>
    <div className="organizer__placeholder-grid">
      <article><h2>Docs</h2><p>Operating guides, setup references, privacy notes, and release checklists will live here.</p></article>
      <article><h2>How to</h2><p>Step-by-step support for creating maps, assigning trackers, preparing SIM cards, and opening Race Control.</p></article>
    </div>
  </section>;
}

function MessageTemplateView() {
  const [query, setQuery] = useState('');
  const rows = TEMPLATE_ROWS.filter((row) => row.name.toLowerCase().includes(query.trim().toLowerCase()) || row.types.some((type) => type.toLowerCase().includes(query.trim().toLowerCase())));
  return <section className="organizer__subpage organizer__subpage--trackers" aria-label="Message Template">
    <div className="trackers-admin__templates">
      <h1>Message Template</h1>
      <div className="trackers-admin__templatebar">
        <label className="trackers-admin__search">
          <span className="sr-only">Search message templates</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search" />
          <IconSearch />
        </label>
        <button className="btn" type="button">Export</button>
        <button className="btn btn--primary" type="button"><IconPlus /> Add Template</button>
        <button className="btn" type="button" aria-label="Template actions"><IconChevronDown /></button>
      </div>
      <h2>Your templates:</h2>
      <TemplateTable rows={[]} empty="No data" />
      <hr />
      <div className="trackers-admin__templatebar trackers-admin__templatebar--public">
        <h2>Public templates:</h2>
        <label className="trackers-admin__search">
          <span className="sr-only">Search public templates</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search" />
          <IconSearch />
        </label>
      </div>
      <TemplateTable rows={rows} />
    </div>
  </section>;
}

function TemplateTable({ rows, empty }: { rows: typeof TEMPLATE_ROWS; empty?: string }) {
  return <div className="organizer__tablewrap trackers-admin__templategrid">
    <table className="organizer__table">
      <thead><tr><th>Name</th><th>Id</th><th>Variant</th><th>Public</th><th>Tracker Types</th><th>Action</th></tr></thead>
      <tbody>
        {!rows.length && empty && <tr><td colSpan={6}><div className="trackers-admin__empty"><IconInbox />{empty}</div></td></tr>}
        {rows.map((row) => <tr key={row.id}>
          <td>{row.name}</td>
          <td className="num"><span className="trackers-admin__copy">{row.id}<IconEdit /></span></td>
          <td><span className="trackers-admin__variant" aria-label={`${row.variant} variant`} /></td>
          <td><input type="checkbox" checked={row.public} readOnly aria-label={`${row.name} public`} /></td>
          <td><div className="trackers-admin__typechips">{row.types.map((type) => <span key={type}>{type}</span>)}</div></td>
          <td><button className="btn" type="button">Activate</button></td>
        </tr>)}
      </tbody>
    </table>
  </div>;
}

function SimcardView() {
  return <section className="organizer__subpage organizer__subpage--trackers" aria-label="Simcard">
    <div className="trackers-admin__simcard">
      <h2>SIM-Cards</h2>
      <div className="trackers-admin__simtools">
        <strong>Loaded: 0</strong>
        <label className="trackers-admin__search">
          <span className="sr-only">Search SIM cards</span>
          <input placeholder="ICCID, Name or MSISDN..." />
          <IconSearch />
        </label>
      </div>
      <div className="organizer__tablewrap">
        <table className="organizer__table">
          <thead><tr><th><input type="checkbox" aria-label="Select all SIM cards" /></th><th>#</th><th>ICCID</th><th>Tracker Name</th><th>MSISDN</th><th>Data Usage</th><th>Status</th><th /></tr></thead>
          <tbody><tr><td colSpan={8}><div className="trackers-admin__simempty"><IconRadio /><h3>No SIM Cards subscribed!</h3><p>For more details about our SIM card solution, look here.</p></div></td></tr></tbody>
        </table>
      </div>
    </div>
  </section>;
}

function makeDemoEventId(seed: string) {
  const base = `${seed || 'tracking-map'}-${Date.now()}`;
  let hash = 0;
  for (let index = 0; index < base.length; index += 1) hash = (hash * 31 + base.charCodeAt(index)) >>> 0;
  return `demo${hash.toString(16).padStart(8, '0')}`;
}

function CreateMapView({
  onClose,
  onSaveMap,
  initialEvent,
  initialTab = 'basic',
  onOpenRaceControl,
}: {
  onClose: () => void;
  onSaveMap: (event: EventMap) => void;
  initialEvent?: EventMap;
  initialTab?: CreateTab;
  onOpenRaceControl?: (event: EventMap) => void;
}) {
  const editingExisting = initialEvent != null;
  const [draftId] = useState(() => initialEvent?.id ?? makeDemoEventId('single-map'));
  const [trialStarted, setTrialStarted] = useState(editingExisting);
  const [activeTab, setActiveTab] = useState<CreateTab>(initialTab);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: initialEvent?.name ?? '',
    location: '',
    sport: '',
    start: initialEvent?.start ?? '2026-08-19 20:00:00',
    end: initialEvent?.end ?? '2026-08-20 01:00:00',
  });
  const [logoName, setLogoName] = useState('No logo selected');
  const [trackName, setTrackName] = useState('Place your file here');
  const currentEvent: EventMap = {
    id: draftId,
    name: form.name.trim() || initialEvent?.name || 'Untitled Tracking Map',
    start: form.start.slice(0, 16),
    end: form.end.slice(0, 16),
    status: initialEvent?.status ?? 'upcoming',
    trial: initialEvent?.trial ?? true,
  };
  const update = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setSaved(false);
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    onSaveMap(currentEvent);
    setSaved(true);
  };
  const showBasic = () => setActiveTab('basic');

  return <section className="organizer__createpage" aria-label="Create Map">
    {!trialStarted && <CreateMapTypeDialog onClose={onClose} onCreateSingle={() => { setTrialStarted(true); showBasic(); }} />}
    <div className="create-map__eventbar">
      <div className="create-map__eventid">
        <button className="btn create-map__back" type="button" onClick={onClose}>Back</button>
        <div className="create-map__eventlogo"><IconSatellite /></div>
        <div><strong>{currentEvent.name}</strong><span><i className={`sdot sdot--${currentEvent.status === 'ongoing' ? 'fresh' : 'delayed'}`} /> {currentEvent.status.toUpperCase()} <b>TRIAL</b></span><small>{draftId}</small></div>
      </div>
      <div className="create-map__eventactions">
        <strong>Base Price: €25.00 excl. VAT</strong>
        <button className="btn" type="button">Ask for help...</button>
        <button className="btn" type="button"><IconMap /> Preview</button>
        {onOpenRaceControl && <button className="btn" type="button" onClick={() => onOpenRaceControl(currentEvent)}><IconRadio /> Race Control</button>}
        <button className="btn" type="button">Pay now</button>
      </div>
    </div>
    <div className="create-map__layout">
      <aside className="create-map__steps" aria-label="Create map setup sections">
        {CREATE_NAV.map((group) => <div className="create-map__stepgroup" key={group.group}>
          <span>{group.group}</span>
          {group.items.map((item) => <button
            key={item.id}
            type="button"
            aria-current={activeTab === item.id ? 'page' : undefined}
            onClick={() => setActiveTab(item.id)}
          >
            {item.icon} {item.label}
          </button>)}
        </div>)}
      </aside>

      <div className="create-map__main">
        {activeTab === 'basic' && <>
        <div className="create-map__intro">
          <h1>Create your own live tracking</h1>
          <p>Use our free trial to test live tracking. Customize live tracking for your event. All settings and every information can be changed at any time.</p>
        </div>

        <section className="create-map__panel create-map__qr" aria-label="Live tracking app link">
          <h2>Live tracking with GPS Tracker App right now</h2>
          <div>
            <p>Easily test your tracking map and show your location with the mobile tracking app.</p>
            <p>Scan the QR code or open the link to connect your phone for live tracking at your event.</p>
            <p>For all your participants live tracking is that convenient.</p>
          </div>
          <div className="create-map__qrbox" aria-hidden="true">
            <i />
            <input readOnly value="https://gps-tracker.app/redeem_key?key=83PU8V" aria-label="Tracking app key link" />
          </div>
        </section>

        <form id="create-map-basic" className="create-map__form" onSubmit={submit}>
          <fieldset id="basic-setup" className="create-map__panel">
            <legend>Provide event information</legend>
            <div className="create-map__grid create-map__grid--event">
              <label><span>* Name</span><input value={form.name} onChange={update('name')} placeholder="e.g. Berlin Marathon" /></label>
              <label><span>* Location</span><input name="location" value={form.location} onChange={update('location')} placeholder="e.g. Berlin, Germany" /></label>
              <label><span>* Sport</span><select value={form.sport} onChange={update('sport')}><option value="">Choose a sport</option><option>Cycling</option><option>Running</option><option>Trail running</option><option>Triathlon</option><option>Motorsport</option><option>Other</option></select></label>
              <label><span>* Eventtimes</span><span className="create-map__times"><input value={form.start} onChange={update('start')} aria-label="Start date" /><b>→</b><input value={form.end} onChange={update('end')} aria-label="End date" /></span><small>For relevant timezones</small></label>
            </div>
          </fieldset>

          <fieldset className="create-map__panel">
            <legend>Upload event logo</legend>
            <label className="create-map__upload create-map__upload--logo">
              <IconPlus />
              <span>Drop image here, or click</span>
              <strong>{logoName}</strong>
              <input type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" onChange={(e) => { setLogoName(e.target.files?.[0]?.name ?? 'No logo selected'); setSaved(false); }} />
            </label>
          </fieldset>

          <fieldset id="route-setup" className="create-map__panel">
            <legend>Add tracks, POIs and Splits</legend>
            <div className="create-map__trackgrid">
              <label className="create-map__upload">
                <span>Upload your track</span>
                <IconPlus />
                <strong>*.gpx, *.kml, *.geojson</strong>
                <small>{trackName}</small>
                <input type="file" accept=".gpx,.kml,.geojson,application/gpx+xml,application/geo+json" onChange={(e) => { setTrackName(e.target.files?.[0]?.name ?? 'Place your file here'); setSaved(false); }} />
              </label>
              <div className="create-map__draw" aria-label="Draw your track">
                <span>Draw your track</span>
                <div><IconMap /></div>
              </div>
            </div>
          </fieldset>

          <section className="create-map__panel create-map__checkout" aria-label="Checkout">
            <h2>Checkout</h2>
            <div>
              <div>
                <strong>€25.00 excl. VAT</strong>
                <ul>
                  <li>Show your event public without watermark.</li>
                  <li>Up to 7 days event running time.</li>
                  <li>Up to 10 GPS devices & 50 transponders per account and month included.</li>
                  <li>Up to 1,000 map loads & 5,000 API loads per account per month included.</li>
                </ul>
              </div>
              <button className="btn" type="button">Activate your Event</button>
            </div>
          </section>

          {saved && <p className="create-map__saved" role="status">Basic setup saved. This map is now visible in Tracking Maps.</p>}
          <div className="create-map__actions create-map__actions--bottom">
            <button className="btn" type="button">Preview</button>
            {saved && <button className="btn" type="button" onClick={onClose}>Open in Tracking Maps</button>}
            <button className="btn btn--primary" type="submit">Save basic setup</button>
          </div>
        </form>

        <section id="addons" className="create-map__addons" aria-label="Add-Ons">
          <h2>Add-Ons</h2>
          <AddOn icon={<IconRadio />} title="Tracker Rental" copy="Rent trackers for your event" price="€110.00 excl. VAT p. 5 dev." action="Rent" secondary="Info" />
          <AddOn icon={<IconList />} title="Leaderboard" copy="Live rank & results with location data & geofences" price="€50.00 excl. VAT" action="Setup" secondary="Docs" />
          <AddOn icon={<IconSatellite />} title="Sponsor Logo" copy="Advertising space in tracking map & in leaderboard" price="€50.00 excl. VAT" action="Setup" />
          <AddOn icon={<IconMore />} title="Data API" copy="For TV graphics, speed monitoring, live scoring" price="€50.00 excl. VAT" action="Setup" secondary="Docs" />
          <AddOn icon={<IconSearch />} title="Passcode & Keys" copy="Seamless sign-up for live tracking" price="FROM €0 to €1.00 excl. VAT" action="Setup" secondary="Docs" />
        </section>
        </>}
        {activeTab === 'map' && <MapEditorPanel />}
        {activeTab === 'visualisation' && <VisualisationPanel />}
        {activeTab === 'participants' && <ParticipantsSetupPanel />}
        {activeTab === 'documentation' && <DocumentationPanel />}
        {activeTab === 'prediction' && <PredictionPanel />}
        {activeTab === 'dataapi' && <DataApiPanel />}
        {activeTab === 'sponsor' && <SponsorPanel />}
        {activeTab === 'leaderboard' && <LeaderboardSetupPanel />}
        {activeTab === 'advanced' && <AdvancedPanel />}
        {activeTab === 'passcode' && <PasscodePanel />}
        {activeTab === 'analytics' && <AnalyticsPanel />}
        {activeTab === 'integrations' && <IntegrationsPanel />}
      </div>
    </div>
  </section>;
}

function CreateMapTypeDialog({ onClose, onCreateSingle }: { onClose: () => void; onCreateSingle: () => void }) {
  return <div className="create-type" role="presentation">
    <section className="create-type__dialog" role="dialog" aria-modal="true" aria-labelledby="create-type-title" aria-describedby="create-type-copy">
      <button className="create-type__close" type="button" onClick={onClose} aria-label="Close create map dialog">×</button>
      <h1 id="create-type-title">Create New Tracking Map</h1>
      <p id="create-type-copy">Select the map type that fits your event&apos;s needs. You can create and test multiple maps. <strong>This step is completely free — no charges apply.</strong> Costs only occur when you later choose to activate your event.</p>
      <div className="create-type__grid">
        <MapTypeCard
          active
          icon={<IconMap />}
          title="Single Map"
          price="€25.00 excl. VAT"
          copy="Create and edit courses, add points of interest, manage participants. We recommend creating one map per race course—you can group them later if needed. Enhance your maps with add-ons like the leaderboard or API for additional features."
          action="Create Free Trial"
          onAction={onCreateSingle}
        />
        <MapTypeCard
          icon={<IconWarning />}
          title="Safemap"
          price="€250.00 excl. VAT"
          copy="All critical safety information in one dashboard at a glance and in real-time. Receive alerts for SOS, crashes, off-track, or inactivity. Accessible only for responsible safety management staff and not for public display."
          action="Create Free Trial"
          disabled
        />
        <MapTypeCard
          icon={<IconList />}
          title="Group Map"
          price="Free"
          copy="Combine multiple Single Maps under one URL with filters to quickly navigate each course. There is no activation fee for a Group Map."
          action="Create Free"
          disabled
        />
        <MapTypeCard
          icon={<IconRoute />}
          title="Stages"
          price="Free"
          copy="Unlike a Group Map, participants are tracked through all stages of an event sequentially. Use this for stage races once the individual maps are ready."
          action="Create Free"
          disabled
        />
      </div>
    </section>
  </div>;
}

function MapTypeCard({ icon, title, price, copy, action, active = false, disabled = false, onAction }: {
  icon: React.ReactNode; title: string; price: string; copy: string; action: string; active?: boolean; disabled?: boolean; onAction?: () => void;
}) {
  return <article className={`create-type__card${active ? ' is-active' : ''}${disabled ? ' is-disabled' : ''}`} aria-label={`${title} map type`}>
    <header><span>{icon}<strong>{title}</strong></span><b>{price}</b></header>
    <p>{copy} <a href="#documentation-preview"><IconList /> Documentation</a>.</p>
    <button className="btn" type="button" disabled={disabled} onClick={onAction} autoFocus={active}>{action}</button>
  </article>;
}

function AddOn({ icon, title, copy, price, action, secondary }: {
  icon: React.ReactNode; title: string; copy: string; price: string; action: string; secondary?: string;
}) {
  return <article className="create-map__addon">
    <span className="create-map__addonicon">{icon}</span>
    <div><h3>{title}</h3><p>{copy}</p></div>
    <strong>{price}</strong>
    <button className="btn" type="button">{action}</button>
    {secondary && <button className="btn" type="button">{secondary}</button>}
  </article>;
}

function MapEditorPanel() {
  return <section className="create-map__maptab create-map__maptab--full" aria-label="Map editor">
    <div className="create-map__mapworkbench">
      <div className="create-map__mapframe" aria-label="Map editor preview">
        <div className="create-map__maptools create-map__maptools--overlay" aria-label="Base map style">
          {['Terrain', 'Satellite', 'Hybrid', 'Roads', 'Dark'].map((style, index) => <button key={style} className={index === 0 ? 'is-active' : ''} type="button">{style}</button>)}
          <button type="button">Select Elements</button>
        </div>
        <div className="create-map__citylabels" aria-hidden="true">
          <span style={{ left: '18%', top: '23%' }}>Tangerang</span>
          <span style={{ left: '45%', top: '23%' }}>Jakarta</span>
          <span style={{ left: '68%', top: '38%' }}>Bekasi</span>
          <span style={{ left: '29%', top: '58%' }}>South Tangerang</span>
          <span style={{ left: '78%', top: '58%' }}>Setu</span>
          <span style={{ left: '59%', top: '72%' }}>Depok</span>
        </div>
        <svg className="create-map__routeoverlay" viewBox="0 0 1000 560" aria-hidden="true">
          <path d="M448 20 L470 54 L440 92 L482 124 L468 168 L545 190 L520 230 L615 246 L598 290 L520 304 L516 350 L438 342 L416 388 L454 430 L405 496 L330 476 L358 420 L322 360 L374 320 L350 268 L390 214 L356 170 L402 118 Z" />
          <circle cx="448" cy="20" r="8" />
          <circle cx="405" cy="496" r="8" />
        </svg>
        <div className="create-map__leafletcontrols" aria-label="Map zoom controls">
          <button type="button" aria-label="Zoom in">+</button>
          <button type="button" aria-label="Zoom out">-</button>
          <button type="button" aria-label="Tilt map">↕</button>
          <button type="button" aria-label="Fullscreen">⛶</button>
          <button type="button" aria-label="Help">?</button>
        </div>
        <span className="create-map__scale">5 km</span>
        <div className="create-map__elevation" aria-label="Elevation chart">
          <span className="create-map__charttag create-map__charttag--start">Start</span>
          <span className="create-map__charttag create-map__charttag--finish">Finish</span>
          <svg viewBox="0 0 1000 170" aria-hidden="true">
            <path className="create-map__elevationgrid" d="M0 28H1000M0 56H1000M0 84H1000M0 112H1000M0 140H1000M190 0V170M380 0V170M570 0V170M760 0V170M950 0V170" />
            <path className="create-map__elevationarea" d="M0 120 L60 104 L95 96 L132 88 L160 116 L226 126 L288 132 L364 130 L440 122 L514 112 L586 98 L652 70 L714 50 L760 44 L820 62 L876 82 L930 106 L1000 118 L1000 170 L0 170 Z" />
            <path className="create-map__elevationline" d="M0 120 L60 104 L95 96 L132 88 L160 116 L226 126 L288 132 L364 130 L440 122 L514 112 L586 98 L652 70 L714 50 L760 44 L820 62 L876 82 L930 106 L1000 118" />
          </svg>
          <div className="create-map__axis create-map__axis--y"><span>90</span><span>60</span><span>30</span><span>0</span><span>-30</span></div>
          <div className="create-map__axis create-map__axis--x"><span>0.0</span><span>30.0</span><span>60.0</span><span>90.0</span><span>120.0</span><span>150.0</span></div>
          <strong>Elevation in meter</strong>
          <em>Distance in kilometers</em>
        </div>
      </div>
      <MapLayerPanel />
    </div>
  </section>;
}

function MapLayerPanel() {
  const [waypoints, setWaypoints] = useState(demoRoute.points.length);
  const [version, setVersion] = useState(1);
  const groups = ['Points of Interest', 'Splits', 'Viewport', 'External Layers', 'Import/Export'];
  return <aside className="create-map__mapright" aria-label="Map layer settings">
    <details className="create-map__mapaccordion" open>
      <summary><IconChevronDown /> <span>Tracks and Lines</span><button type="button" aria-label="Tracks and Lines help">?</button></summary>
      <div className="create-map__mapaccordionbody">
        <button className="create-map__trackitem" type="button"><IconChevronDown /> JUARCC25_150</button>
        <div className="create-map__routestate" aria-label="Route edit state">
          <span>{waypoints} waypoints</span>
          <span>150.42 km</span>
          <span>source: gpx</span>
          <strong>v{version}</strong>
        </div>
        <div className="create-map__routeactions">
          <button type="button" onClick={() => setWaypoints((current) => Math.max(2, current - 1))} aria-label="Delete waypoint 1">Delete waypoint 1</button>
          <button type="button" onClick={() => setVersion((current) => current + 1)}>Publish version</button>
        </div>
        <button type="button"><IconRoute /> Add Track</button>
        <button type="button"><IconWarning /> Remove all tracks</button>
      </div>
    </details>
    {groups.map((group) => <details key={group} className="create-map__mapaccordion">
      <summary><IconChevronDown /> <span>{group}</span><button type="button" aria-label={`${group} help`}>?</button></summary>
      <div className="create-map__mapaccordionbody">
        <label className="create-map__upload">
          <IconPlus />
          <strong>Place your file here</strong>
          <small>*.gpx, *.kml, *.geojson</small>
          <input type="file" accept=".gpx,.kml,.geojson,application/gpx+xml,application/geo+json" />
        </label>
      </div>
    </details>)}
  </aside>;
}

function VisualisationPanel() {
  return <section id="visualisation-preview" className="create-map__panel create-map__settings" aria-label="Visualisation settings">
    <h2>Visualisation</h2>
    <p>Customize map behavior and default settings for the public tracking experience.</p>
    <div className="create-map__settinggrid">
      <label><span>Unit System</span><select defaultValue="Metric"><option>Metric</option><option>Imperial</option></select></label>
      <label><span>Base Color</span><input defaultValue="#B42318" /></label>
      <SettingToggle title="Auto Reloading" enabled />
      <SettingToggle title="Auto Presenter Mode" />
      <SettingToggle title="Show sidebar by default" enabled />
      <label><span>Default Info Tab</span><select defaultValue="Elevation Chart"><option>Elevation Chart</option><option>Progress Line</option><option>Disabled</option></select></label>
    </div>
    <div className="create-map__settinggrid create-map__settinggrid--wide">
      <label><span>Website</span><input placeholder="https://event.example.com" /></label>
      <label><span>Contact Email Address</span><input placeholder="info@event.com" /></label>
      <label><span>Contact Phone</span><input placeholder="+62 ..." /></label>
      <label><span>External Registration Url</span><input placeholder="https://registration.example.com" /></label>
    </div>
  </section>;
}

function ParticipantsSetupPanel() {
  return <section id="participants-preview" className="create-map__panel create-map__settings" aria-label="Participants setup">
    <h2>Participants</h2>
    <p>Organize participants and devices for live tracking. Import/export, rental, and actions are kept as demo controls for now.</p>
    <div className="create-map__toolbar"><button className="btn" type="button">Import/Export</button><button className="btn" type="button">Add</button><button className="btn" type="button">Rent</button><button className="btn" type="button">Actions</button></div>
    <div className="organizer__tablewrap">
      <table className="organizer__table">
        <thead><tr><th>#</th><th>BIB</th><th>Name</th><th>App ID/IMEI</th><th>Device</th><th>Tags</th><th>Period</th><th>Key</th><th>Updated at</th></tr></thead>
        <tbody><tr><td colSpan={9}>No data</td></tr></tbody>
      </table>
    </div>
  </section>;
}

function DocumentationPanel() {
  return <section id="documentation-preview" className="create-map__panel create-map__settings" aria-label="Documentation">
    <h2>Documentation</h2>
    <p>Operational notes for this map will connect setup steps, activation keys, participant instructions, and support handover.</p>
    <div className="create-map__docgrid">
      <article><IconMap /><h3>Map setup</h3><p>Tracks, POIs, splits, and public map preview checklist.</p></article>
      <article><IconRadio /><h3>Tracker activation</h3><p>App passcode, one-time keys, device assignment, and field test steps.</p></article>
      <article><IconWarning /><h3>Support runbook</h3><p>Emergency contacts, escalation notes, and race-control readiness.</p></article>
    </div>
  </section>;
}

function PredictionPanel() {
  return <section id="prediction-preview" className="create-map__panel create-map__settings" aria-label="Prediction">
    <h2>Prediction</h2>
    <p>No impact on GPS live tracking. Prediction processes sporadic timing reads into smooth participant movement.</p>
    <StatusNotice label="Prediction is not activated" copy="Reads from the timing system are not considered for race visualisation yet." />
    <div className="create-map__settinggrid">
      <label><span>Timing System</span><input placeholder="RACE RESULT, custom feed..." /></label>
      <label><span>Segments</span><input defaultValue="0 configured" /></label>
      <label><span>Transponder Start Times</span><input defaultValue="Not available before event start" /></label>
    </div>
  </section>;
}

function DataApiPanel() {
  return <section id="dataapi-preview" className="create-map__panel create-map__settings" aria-label="Data API">
    <h2>Data API</h2>
    <p>Feed live applications with real-time geodata for TV graphics, speed monitoring, newsletters, and custom visualizations.</p>
    <div className="create-map__apigrid">
      {['*/times', '*/current', '*/ranks', '*/distance', '*/unified'].map((endpoint) => <article key={endpoint}><strong>{endpoint}</strong><span>Demo endpoint disabled until the add-on is activated.</span></article>)}
    </div>
    <div className="create-map__settinggrid">
      <label><span>Max mapping distance</span><input defaultValue="100" /></label>
      <label><span>Max speed for speedfilter</span><input defaultValue="80" /></label>
      <label><span>Min speed for speedfilter</span><input defaultValue="0" /></label>
    </div>
  </section>;
}

function SponsorPanel() {
  return <section id="sponsor-preview" className="create-map__panel create-map__settings" aria-label="Sponsor Logo">
    <h2>Sponsor Logo</h2>
    <p>Highlight sponsor logos in the tracking map and leaderboard.</p>
    <div className="create-map__settinggrid">
      <label><span>Logo Alignment</span><select defaultValue="Left"><option>Left</option><option>Center</option><option>Right</option></select></label>
      <label><span>Sponsor Link</span><input placeholder="https://sponsor.example.com" /></label>
      <label className="create-map__upload"><IconPlus /><strong>Upload JPG or PNG</strong><small>Recommended 300x100px, aspect ratio 3:1</small><input type="file" accept=".jpg,.jpeg,.png" /></label>
    </div>
  </section>;
}

function LeaderboardSetupPanel() {
  return <section id="leaderboard-preview" className="create-map__panel create-map__settings" aria-label="Leaderboard setup">
    <h2>Leaderboard</h2>
    <p>Flexible real-time scoring for GPS challenges, races, and activity games with geofences.</p>
    <div className="create-map__checkgrid">
      {['Show times', 'Live status', 'Rank', 'Show Progress', 'Finish Difference', 'Map link', 'Splits', 'Instant ranking'].map((item) => <label key={item}><input type="checkbox" defaultChecked /> {item}</label>)}
    </div>
    <div className="create-map__toolbar"><button className="btn" type="button">Preview docs</button><button className="btn" type="button">Download CSV</button></div>
  </section>;
}

function AdvancedPanel() {
  return <section id="advanced-preview" className="create-map__panel create-map__settings" aria-label="Advanced settings">
    <h2>Advanced</h2>
    <div className="create-map__settinggrid">
      <label><span>Interpolation interval</span><input defaultValue="5" /></label>
      <label><span>Live Delay Time</span><input defaultValue="0" /></label>
      <label><span>Pin flags to track</span><select defaultValue="Magnetic"><option>Forced</option><option>Magnetic</option><option>None</option></select></label>
      <label><span>Target Distance</span><input placeholder="km" /></label>
    </div>
    <StatusNotice label="Danger Zone" copy="Archive and duplicate actions are intentionally disabled in this demo workspace." tone="danger" />
  </section>;
}

function PasscodePanel() {
  return <section id="passcode-preview" className="create-map__panel create-map__settings" aria-label="Passcode and Keys">
    <h2>Passcode/Keys</h2>
    <div className="create-map__keygrid">
      <article><span>Passcode</span><strong>83PU8V</strong><button className="btn" type="button">Download QR-Code</button></article>
      <article><span>Keys</span><strong>Total: 0</strong><button className="btn" type="button">Generate keys</button></article>
    </div>
    <p>Keys are one-time activation links for participants. Activated keys will later be highlighted in the Participant List.</p>
  </section>;
}

function AnalyticsPanel() {
  return <section id="analytics-preview" className="create-map__panel create-map__settings" aria-label="Analytics">
    <h2>Analytics</h2>
    <div className="create-map__metricgrid">
      <Tile label="Already charged" value="--" sub="demo event cycle" />
      <Tile label="Loads" value="0" sub="maps, leaderboards, data API" />
      <Tile label="Action log" value="1" sub="event created" />
    </div>
    <div className="create-map__toolbar"><button className="btn" type="button">Loads CSV</button><button className="btn" type="button">Download</button></div>
  </section>;
}

function IntegrationsPanel() {
  return <section id="integrations-preview" className="create-map__panel create-map__settings" aria-label="Integrations">
    <h2>Integrations</h2>
    <p>Activate and configure external integrations here. RACE RESULT is represented as a frontend-only draft.</p>
    <div className="create-map__settinggrid">
      <label><span>RACE RESULT Event ID</span><input placeholder="Enter event id" /></label>
      <SettingToggle title="Sync participants" />
      <SettingToggle title="Use external leaderboard" />
      <SettingToggle title="Use external registration" />
    </div>
  </section>;
}

function SettingToggle({ title, enabled = false }: { title: string; enabled?: boolean }) {
  return <label className="create-map__toggle"><span>{title}</span><input type="checkbox" defaultChecked={enabled} /></label>;
}

function StatusNotice({ label, copy, tone = 'info' }: { label: string; copy: string; tone?: 'info' | 'danger' }) {
  return <div className={`create-map__notice create-map__notice--${tone}`}><strong>{label}</strong><span>{copy}</span></div>;
}

function ParticipantsView({ roster, setRoster, devices }: {
  roster: RosterEntry[]; setRoster: (r: RosterEntry[]) => void; devices: Device[];
}) {
  const [query, setQuery] = useState('');
  const [form, setForm] = useState({ startNo: '', name: '', category: 'Solo' });
  const [error, setError] = useState('');
  const deviceOf = useMemo(() => new Map(devices.filter((d) => d.assignedTo != null).map((d) => [d.assignedTo!, d])), [devices]);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...roster].sort((a, b) => a.startNo - b.startNo)
      .filter((r) => !q || r.name.toLowerCase().includes(q) || String(r.startNo).includes(q));
  }, [roster, query]);

  const submit = () => {
    const { roster: next, error: err } = addParticipant(roster, { startNo: Number(form.startNo), name: form.name.trim(), category: form.category });
    if (err) { setError(err); return; }
    setRoster(next); setForm({ startNo: '', name: '', category: 'Solo' }); setError('');
  };
  const importCsv = async (file: File) => {
    const { rows: parsed, errors } = parseParticipantsCsv(await file.text());
    const { roster: next, added, rejected } = importParticipants(roster, parsed);
    setRoster(next);
    const skipped = errors.length + rejected; // malformed rows + start-number clashes with the roster
    setError(`Imported ${added}${skipped ? ` · skipped ${skipped} (invalid or duplicate)` : ''}.`);
  };

  return <section aria-label="Participants">
    <div className="organizer__head"><h1>Participants <span className="organizer__count">{roster.length}</span></h1>
      <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search start #, name…" aria-label="Search participants" /></div>

    <div className="organizer__form" role="group" aria-label="Add participant">
      <input className="input" style={{ maxWidth: 90 }} value={form.startNo} onChange={(e) => setForm((f) => ({ ...f, startNo: e.target.value }))} placeholder="Start #" aria-label="Start number" />
      <input className="input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Name / team" aria-label="Name" />
      <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} aria-label="Category"><option>Solo</option><option>Pairs</option><option>Crew</option></select>
      <button className="btn btn--primary" onClick={submit}>Add</button>
      <label className="btn">Import CSV<input type="file" accept=".csv,text/csv" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; if (f) void importCsv(f); e.target.value = ''; }} /></label>
    </div>
    {error && <p className="organizer__note" role="status">{error}</p>}

    <div className="organizer__tablewrap">
      <table className="organizer__table">
        <thead><tr><th>Start #</th><th>Name</th><th>Category</th><th>Device</th><th>Status</th></tr></thead>
        <tbody>
          {rows.map((r) => { const dev = deviceOf.get(r.startNo); return <tr key={r.startNo}>
            <td className="num">{r.startNo}</td><td>{r.name}</td><td>{r.category}</td>
            <td>{dev ? dev.model : '—'}</td><td>{dev ? 'Ready' : 'No device'}</td>
          </tr>; })}
        </tbody>
      </table>
    </div>
  </section>;
}

function DeviceFleetView({ devices, setDevices, roster }: {
  devices: Device[]; setDevices: (d: Device[]) => void; roster: RosterEntry[];
}) {
  const [form, setForm] = useState({ imei: '', model: '' });
  const [assign, setAssign] = useState({ imei: '', startNo: '' });
  const [error, setError] = useState('');
  const nameOf = useMemo(() => new Map(roster.map((r) => [r.startNo, r.name])), [roster]);
  const unassignedDevices = devices.filter((d) => d.assignedTo == null);
  const participantsWithoutDevice = roster.filter((r) => !devices.some((d) => d.assignedTo === r.startNo));

  const registerDevice = () => {
    const { devices: next, error: err } = addDevice(devices, form);
    if (err) { setError(err); return; }
    setDevices(next); setForm({ imei: '', model: '' }); setError('');
  };
  const doAssign = () => {
    const { devices: next, error: err } = assignDevice(devices, assign.imei, Number(assign.startNo));
    if (err) { setError(err); return; }
    setDevices(next); setAssign({ imei: '', startNo: '' }); setError('');
  };

  return <section aria-label="Device Fleet">
    <h1>Device Fleet <span className="organizer__count">{devices.length}</span></h1>

    <div className="organizer__form" role="group" aria-label="Register device">
      <input className="input" value={form.imei} onChange={(e) => setForm((f) => ({ ...f, imei: e.target.value }))} placeholder="IMEI (14–16 digits)" aria-label="IMEI" />
      <input className="input" value={form.model} onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))} placeholder="Model" aria-label="Model" />
      <button className="btn btn--primary" onClick={registerDevice}>Register device</button>
    </div>
    <div className="organizer__form" role="group" aria-label="Assign device">
      <select value={assign.imei} onChange={(e) => setAssign((a) => ({ ...a, imei: e.target.value }))} aria-label="Device to assign">
        <option value="">Unassigned device…</option>{unassignedDevices.map((d) => <option key={d.imei} value={d.imei}>{d.imei} · {d.model}</option>)}
      </select>
      <select value={assign.startNo} onChange={(e) => setAssign((a) => ({ ...a, startNo: e.target.value }))} aria-label="Participant">
        <option value="">Participant…</option>{participantsWithoutDevice.map((r) => <option key={r.startNo} value={r.startNo}>#{r.startNo} {r.name}</option>)}
      </select>
      <button className="btn" onClick={doAssign} disabled={!assign.imei || !assign.startNo}>Assign</button>
    </div>
    {error && <p className="organizer__note" role="alert">{error}</p>}

    <div className="organizer__tablewrap">
      <table className="organizer__table">
        <thead><tr><th>IMEI</th><th>Model</th><th>Assigned to</th><th></th></tr></thead>
        <tbody>
          {devices.map((d) => <tr key={d.imei}>
            <td className="num">{d.imei}</td><td>{d.model}</td>
            <td>{d.assignedTo != null ? `#${d.assignedTo} ${nameOf.get(d.assignedTo) ?? ''}` : <span className="organizer__unassigned">Unassigned</span>}</td>
            <td>{d.assignedTo != null && <button className="btn btn--icon" aria-label={`Unassign device ${d.imei}`} onClick={() => { setDevices(unassignDevice(devices, d.imei)); setError(''); }}>Unassign</button>}</td>
          </tr>)}
        </tbody>
      </table>
    </div>
  </section>;
}

function Tile({ label, value, sub }: { label: string; value: string; sub: string }) {
  return <div className="organizer__tile"><span className="organizer__tilelabel">{label}</span><strong>{value}</strong><span className="organizer__tilesub">{sub}</span></div>;
}

function Usage({ label, value, max, percent }: { label: string; value: string; max: string; percent: number }) {
  return <div className="organizer__usageitem">
    <div><span>{label}</span><strong>{value} / {max}</strong></div>
    <i style={{ '--usage': `${percent}%` } as React.CSSProperties} />
  </div>;
}

function IconSearchButton() {
  return <span className="organizer__searchicon" aria-hidden="true">
    <IconSearch />
  </span>;
}
