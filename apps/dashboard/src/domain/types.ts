// Kontrak domain dashboard (self-contained). Union type selaras dengan @gps/shared.

export type Coordinate = { lat: number; lng: number };

export type Freshness = 'fresh' | 'delayed' | 'stale' | 'offline' | 'critical';
export type Severity = 'info' | 'warning' | 'critical';
export type AlertState = 'new' | 'acknowledged' | 'in_progress' | 'resolved';
export type ResultStatus = 'registered' | 'started' | 'finished' | 'dnf' | 'dns' | 'dq';

export type SimulationStatus = 'stopped' | 'running' | 'paused' | 'finished';
export type SimulationSpeed = 1 | 2 | 5 | 10;

export type Checkpoint = { id: string; name: string; sequence: number; position: Coordinate; distanceKm?: number };
/** `categoryName` is absent only for the shared internal demo route. */
export type Route = { id: string; name: string; categoryName?: string; points: Coordinate[]; checkpoints: Checkpoint[] };

export type Category = { id: string; name: string };

/** Definisi statis tracker (tidak berubah selama sesi). */
export type Tracker = {
  id: string;
  bib: string;
  name: string;
  categoryId: string;
  categoryName: string;
};

/** State tracker pada satu titik virtual time (dihasilkan engine per tick). */
export type TrackerSnapshot = {
  id: string;
  bib: string;
  name: string;
  deviceIdentifier?: string;
  categoryName: string;
  position: Coordinate;
  progress: number;        // 0..1 sepanjang rute
  freshness: Freshness;
  battery: number;         // %
  speedKmh: number;
  offRoute: boolean;
  resultStatus: ResultStatus;
  lastUpdateS: number;     // detik sejak update terakhir (virtual)
  // Metadata untuk kartu detail kaya (opsional — hanya sumber simulasi mengisinya penuh).
  startNo?: number;
  deviceModel?: string;
  category?: string;       // Solo | Pairs | Crew
  avgSpeedKmh?: number;    // kecepatan bergerak rata-rata (karakteristik peserta)
};

export type AlertKind = 'off_route' | 'emergency' | 'offline' | 'telemetry_delay';

export type Alert = {
  id: string;
  kind: AlertKind;
  severity: Severity;
  state: AlertState;
  trackerId: string;
  bib: string;
  message: string;
  createdAtMs: number;     // virtual time
  updatedAtMs: number;
};

export type IncidentType = 'off_route' | 'emergency';

export type DashboardKpi = {
  online: number;
  total: number;
  delayedOffline: number;
  offRoute: number;
  emergency: number;
  finished: number;
};

export type TrackerFilter = {
  query: string;
  categoryId: string | 'all';
  status: 'all' | 'issues';   // 'issues' = off-route / stale / offline / critical
};

/** Snapshot lengkap yang dipancarkan data source ke UI. */
export type SimulationFrame = {
  status: SimulationStatus;
  speed: SimulationSpeed;
  virtualTimeMs: number;
  trackers: TrackerSnapshot[];
  alerts: Alert[];
  /** Operational route data is present for a live Race Control snapshot. */
  routes?: Route[];
};
