import { useEffect, useMemo, useState } from 'react';
import type { TrackerSnapshot } from '../domain/types';
import { useSharedSource } from '../state/sourceContext';
import { demoRoute } from '../simulation/defaultScenario';
import { organizerSummary } from '../domain/organizer';
import {
  seedRoster, addParticipant, parseParticipantsCsv, importParticipants, addDevice, assignDevice, unassignDevice,
  type RosterEntry, type Device,
} from '../domain/roster';
import { RouteStudio } from './RouteStudio';
import { validateAccess, type AccessErrors } from './AccessPage';
import { IconSatellite } from './icons';

const STAFF_KEY = 'org-staff';

type View = 'overview' | 'route' | 'participants' | 'devices' | 'readiness';
const NAV: { id: View; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'route', label: 'Route Studio' },
  { id: 'participants', label: 'Participants' },
  { id: 'devices', label: 'Device Fleet' },
  { id: 'readiness', label: 'Readiness' },
];

export function OrganizerWorkspace() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(STAFF_KEY) === '1');
  if (!authed) return <OrganizerSignIn onSignIn={() => { sessionStorage.setItem(STAFF_KEY, '1'); setAuthed(true); }} />;
  return <OrganizerApp />;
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

function OrganizerApp() {
  const source = useSharedSource();
  const [trackers, setTrackers] = useState<TrackerSnapshot[]>([]);
  const [view, setView] = useState<View>('overview');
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

  return <div className="organizer">
    <aside className="organizer__nav" aria-label="Organizer navigation">
      <a className="organizer__brand" href="/"><IconSatellite /> GPS Tracker <span>BHEP</span></a>
      <p className="organizer__event">Meridian Divide · Demo Event</p>
      <span className="organizer__staff"><i className="sdot sdot--fresh" /> Staff session (demo)</span>
      <nav role="tablist" aria-label="Organizer sections">
        {NAV.map((n) => (
          <button key={n.id} role="tab" aria-selected={view === n.id} className="organizer__navitem" onClick={() => setView(n.id)}>{n.label}</button>
        ))}
      </nav>
      <a className="organizer__back" href="/dashboard">← Race Control</a>
    </aside>
    <main className="organizer__main">
      {view === 'overview' && <OverviewView trackers={trackers} devices={devices} />}
      {view === 'route' && <RouteStudio />}
      {view === 'participants' && <ParticipantsView roster={roster} setRoster={setRoster} devices={devices} />}
      {view === 'devices' && <DeviceFleetView devices={devices} setDevices={setDevices} roster={roster} />}
      {view === 'readiness' && <ReadinessView roster={roster} devices={devices} />}
    </main>
  </div>;
}

function OverviewView({ trackers, devices }: { trackers: TrackerSnapshot[]; devices: Device[] }) {
  const s = useMemo(() => organizerSummary(trackers, demoRoute), [trackers]);
  const assigned = devices.filter((d) => d.assignedTo != null).length;
  return <section aria-label="Event overview">
    <h1>Event overview</h1>
    <div className="organizer__tiles">
      <Tile label="Participants" value={String(s.participants)} sub={s.byCategory.map((c) => `${c.name} ${c.count}`).join(' · ')} />
      <Tile label="Route" value={`${s.checkpoints} CP`} sub={`${s.routes} published route`} />
      <Tile label="Devices assigned" value={`${assigned}/${devices.length}`} sub="tracker inventory" />
    </div>
    <h2 className="organizer__h2">Readiness</h2>
    <ul className="organizer__readiness">
      {s.readiness.map((r) => (
        <li key={r.label} className={r.ok ? 'is-ok' : 'is-warn'}>
          <span className={`sdot sdot--${r.ok ? 'fresh' : 'delayed'}`} /> <strong>{r.label}</strong><span>{r.detail}</span>
        </li>
      ))}
    </ul>
  </section>;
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

function ReadinessView({ roster, devices }: { roster: RosterEntry[]; devices: Device[] }) {
  const withoutDevice = roster.filter((r) => !devices.some((d) => d.assignedTo === r.startNo));
  const unassignedDevices = devices.filter((d) => d.assignedTo == null);
  const routePublished = demoRoute.points.length >= 2;
  const checks = [
    { label: 'Active route published', ok: routePublished, detail: `${demoRoute.checkpoints.length} checkpoints` },
    { label: 'All participants have a device', ok: withoutDevice.length === 0, detail: `${withoutDevice.length} without a device` },
    { label: 'No orphan devices', ok: unassignedDevices.length === 0, detail: `${unassignedDevices.length} unassigned` },
  ];
  const ready = checks.every((c) => c.ok);
  return <section aria-label="Readiness">
    <h1>Readiness <span className="organizer__count">{ready ? 'Ready' : 'Action needed'}</span></h1>
    <ul className="organizer__readiness">
      {checks.map((c) => <li key={c.label} className={c.ok ? 'is-ok' : 'is-warn'}>
        <span className={`sdot sdot--${c.ok ? 'fresh' : 'delayed'}`} /> <strong>{c.label}</strong><span>{c.detail}</span>
      </li>)}
    </ul>
    {withoutDevice.length > 0 && <>
      <h2 className="organizer__h2">Participants without a device</h2>
      <div className="organizer__tablewrap"><table className="organizer__table">
        <thead><tr><th>Start #</th><th>Name</th><th>Category</th></tr></thead>
        <tbody>{withoutDevice.map((r) => <tr key={r.startNo}><td className="num">{r.startNo}</td><td>{r.name}</td><td>{r.category}</td></tr>)}</tbody>
      </table></div>
    </>}
  </section>;
}

function Tile({ label, value, sub }: { label: string; value: string; sub: string }) {
  return <div className="organizer__tile"><span className="organizer__tilelabel">{label}</span><strong>{value}</strong><span className="organizer__tilesub">{sub}</span></div>;
}
