import type {
  Alert, AlertKind, AlertState, Freshness, IncidentType, SimulationFrame, SimulationSpeed,
  SimulationStatus, TrackerSnapshot,
} from '../domain/types';
import { distancePointToPolylineMeters, interpolateAlongPolyline } from '../domain/geometry';
import { buildScenario, DEFAULT_SEED, type Scenario, type ScenarioTracker } from './defaultScenario';

const REAL_TICK_MS = 250;             // frekuensi tick real saat running
const OFFROUTE_M = 100;               // >100m = off-route
const OFFROUTE_SHIFT = 0.0025;        // pergeseran lateral saat incident off-route (~275m)
// ponytail: gerak = interpolasi linear pace tetap; ganti profil kecepatan bila perlu realistis.

function freshnessOf(lastUpdateS: number, battery: number, started: boolean): Freshness {
  if (!started) return 'fresh';
  let f: Freshness = lastUpdateS < 8 ? 'fresh' : lastUpdateS < 20 ? 'delayed' : lastUpdateS < 60 ? 'stale' : 'offline';
  if (battery <= 12 && (f === 'fresh' || f === 'delayed')) f = 'critical';
  return f;
}

export class SimulationEngine {
  private scenario: Scenario;
  private status: SimulationStatus = 'stopped';
  private speed: SimulationSpeed = 1;
  private virtualTimeMs = 0;
  private offRoute = new Map<string, boolean>();   // trackerId → incident off-route aktif
  private emergency = new Set<string>();
  private alerts: Alert[] = [];
  private activeAlertKey = new Set<string>();       // `${kind}:${trackerId}` yg masih aktif
  private subs = new Set<(f: SimulationFrame) => void>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private alertSeq = 0;

  constructor(scenario: Scenario = buildScenario(DEFAULT_SEED)) {
    this.scenario = scenario;
  }

  // ---- Subscription ----
  subscribe(fn: (f: SimulationFrame) => void): () => void {
    this.subs.add(fn);
    fn(this.getFrame());
    return () => { this.subs.delete(fn); };
  }
  private emit() { const f = this.getFrame(); this.subs.forEach((s) => s(f)); }

  // ---- Controls ----
  play() {
    if (this.status === 'running' || this.status === 'finished') return;
    this.status = 'running';
    this.timer = setInterval(() => this.advanceVirtual(REAL_TICK_MS * this.speed), REAL_TICK_MS);
    this.emit();
  }
  pause() {
    if (this.status !== 'running') return;
    this.clearTimer();
    this.status = 'paused';
    this.emit();
  }
  setSpeed(s: SimulationSpeed) { this.speed = s; this.emit(); }
  reset() {
    this.clearTimer();
    this.status = 'stopped';
    this.speed = 1;
    this.virtualTimeMs = 0;
    this.offRoute.clear();
    this.emergency.clear();
    this.alerts = [];
    this.activeAlertKey.clear();
    this.alertSeq = 0;
    this.emit();
  }
  dispose() { this.clearTimer(); this.subs.clear(); }
  private clearTimer() { if (this.timer) { clearInterval(this.timer); this.timer = null; } }

  /** Maju virtual time (dipakai internal tick & test). ms sudah terskala speed. */
  advanceVirtual(ms: number) {
    if (this.status === 'finished') return;
    this.virtualTimeMs += ms;
    const frame = this.getFrame();
    this.detectAlerts(frame.trackers);
    if (frame.trackers.length > 0 && frame.trackers.every((t) => t.resultStatus === 'finished')) {
      this.status = 'finished';
      this.clearTimer();
    }
    this.emit();
  }

  triggerIncident(type: IncidentType, bib: string) {
    const trk = this.scenario.trackers.find((t) => t.bib === bib);
    if (!trk) return;
    if (type === 'off_route') this.offRoute.set(trk.id, true);
    if (type === 'emergency') {
      this.emergency.add(trk.id);
      this.pushAlert('emergency', 'critical', trk.id, bib, `Tombol darurat medis ditekan (BIB ${bib}).`);
    }
    this.emit();
  }

  transitionAlert(alertId: string, nextState: AlertState) {
    const alert = this.alerts.find((item) => item.id === alertId);
    if (!alert) return;
    const allowed: Record<AlertState, AlertState[]> = {
      new: ['acknowledged', 'in_progress', 'resolved'],
      acknowledged: ['in_progress', 'resolved'],
      in_progress: ['resolved'],
      resolved: [],
    };
    if (!allowed[alert.state].includes(nextState)) return;
    alert.state = nextState;
    alert.updatedAtMs = this.virtualTimeMs;
    this.emit();
  }

  assignAlertToSelf(alertId: string) { this.transitionAlert(alertId, 'in_progress'); }

  // ---- Frame computation (murni fungsi dari virtualTime + scenario + incidents) ----
  getFrame(): SimulationFrame {
    const trackers = this.scenario.trackers.map((t) => this.snapshot(t));
    return {
      status: this.status,
      speed: this.speed,
      virtualTimeMs: this.virtualTimeMs,
      trackers,
      alerts: this.alerts,
    };
  }

  private snapshot(t: ScenarioTracker): TrackerSnapshot {
    try {
      const effT = this.virtualTimeMs - t.startDelayMs;
      const started = effT >= 0;
      const progress = Math.min(1, Math.max(0, effT * t.pacePerMs));
      if (!Number.isFinite(progress)) throw new Error('progress tidak valid');

      let position = interpolateAlongPolyline(this.scenario.route.points, progress);
      const incidentOff = this.offRoute.get(t.id) === true;
      if (incidentOff) position = { lat: position.lat + OFFROUTE_SHIFT, lng: position.lng };
      const dist = distancePointToPolylineMeters(position, this.scenario.route.points);
      const offRoute = incidentOff || dist > OFFROUTE_M;

      const battery = Math.max(0, t.batteryStart - (t.batteryDrainPerMin * this.virtualTimeMs) / 60_000);
      const lastUpdateS = this.lastUpdateS(t);
      let freshness = freshnessOf(lastUpdateS, battery, started);
      if (this.emergency.has(t.id) && freshness === 'fresh') freshness = 'critical';

      const resultStatus = !started ? 'registered' : progress >= 1 ? 'finished' : 'started';
      const moving = started && progress < 1 && freshness !== 'offline' && freshness !== 'stale';

      return {
        id: t.id, bib: t.bib, name: t.name, categoryName: t.categoryName,
        position, progress, freshness, battery: Math.round(battery),
        speedKmh: moving ? Math.round(t.avgSpeedKmh) : 0,
        offRoute, resultStatus, lastUpdateS: Math.round(lastUpdateS),
        startNo: t.startNo, deviceModel: t.deviceModel, category: t.category, avgSpeedKmh: t.avgSpeedKmh,
      };
    } catch {
      // Isolasi tracker rusak: tidak menghentikan engine (resilience).
      return {
        id: t.id, bib: t.bib, name: t.name, categoryName: t.categoryName,
        position: this.scenario.route.points[0], progress: 0, freshness: 'offline',
        battery: 0, speedKmh: 0, offRoute: false, resultStatus: 'registered', lastUpdateS: 999,
        startNo: t.startNo, deviceModel: t.deviceModel, category: t.category, avgSpeedKmh: t.avgSpeedKmh,
      };
    }
  }

  private lastUpdateS(t: ScenarioTracker): number {
    for (const g of t.gaps) {
      if (this.virtualTimeMs >= g.startMs && this.virtualTimeMs < g.endMs) {
        return (this.virtualTimeMs - g.startMs) / 1000;
      }
    }
    return 1 + (Number(t.bib) % 3); // jitter kecil deterministik
  }

  private detectAlerts(trackers: TrackerSnapshot[]) {
    for (const t of trackers) {
      if (t.offRoute) this.pushAlert('off_route', 'warning', t.id, t.bib, `Keluar jalur >100 m (BIB ${t.bib}).`);
      if (t.freshness === 'offline') this.pushAlert('offline', 'warning', t.id, t.bib, `Tracker offline (BIB ${t.bib}).`);
    }
  }

  private pushAlert(kind: AlertKind, severity: Alert['severity'], trackerId: string, bib: string, message: string) {
    const key = `${kind}:${trackerId}`;
    if (this.activeAlertKey.has(key)) return; // satu occurrence selama kondisi aktif
    this.activeAlertKey.add(key);
    this.alerts.push({
      id: `al-${++this.alertSeq}`, kind, severity, state: 'new',
      trackerId, bib, message, createdAtMs: this.virtualTimeMs, updatedAtMs: this.virtualTimeMs,
    });
  }
}
