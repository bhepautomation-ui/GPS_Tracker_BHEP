// Data statis untuk preview shell (Task 2). Diganti oleh simulation engine +
// selectors di Task 3–7. Bentuk sengaja dekat dengan domain final.
export type Freshness = 'fresh' | 'delayed' | 'stale' | 'offline' | 'critical';
export type Severity = 'info' | 'warning' | 'critical';
export type AlertState = 'new' | 'acknowledged' | 'in_progress' | 'resolved';

export type SampleTracker = {
  bib: string; name: string; category: string;
  freshness: Freshness; battery: number; speedKmh: number; lastSeen: string;
};
export type SampleAlert = {
  id: string; kind: string; severity: Severity; state: AlertState;
  bib: string; message: string; at: string;
};

export const FRESHNESS_LABEL: Record<Freshness, string> = {
  fresh: 'Fresh', delayed: 'Delayed', stale: 'Stale', offline: 'Offline', critical: 'Critical',
};

export const sampleTrackers: SampleTracker[] = [
  { bib: '101', name: 'Rider 101', category: 'UCC 200K', freshness: 'fresh', battery: 92, speedKmh: 28, lastSeen: '0s' },
  { bib: '102', name: 'Rider 102', category: 'UCC 200K', freshness: 'fresh', battery: 88, speedKmh: 31, lastSeen: '1s' },
  { bib: '103', name: 'Rider 103', category: 'UCC 100K', freshness: 'delayed', battery: 76, speedKmh: 24, lastSeen: '9s' },
  { bib: '118', name: 'Rider 118', category: 'UCC 100K', freshness: 'stale', battery: 41, speedKmh: 0, lastSeen: '48s' },
  { bib: '124', name: 'Rider 124', category: 'UCC 200K', freshness: 'critical', battery: 12, speedKmh: 19, lastSeen: '3s' },
  { bib: '130', name: 'Rider 130', category: 'UCC 100K', freshness: 'offline', battery: 0, speedKmh: 0, lastSeen: '4m' },
];

export const sampleAlerts: SampleAlert[] = [
  { id: 'a1', kind: 'Emergency Medical', severity: 'critical', state: 'new', bib: '124', message: 'Tombol darurat medis ditekan di KM 84.', at: '00:12:40' },
  { id: 'a2', kind: 'Off-route', severity: 'warning', state: 'in_progress', bib: '118', message: 'Keluar jalur >100 m dari rute UCC 100K.', at: '00:11:02' },
  { id: 'a3', kind: 'Telemetry delay', severity: 'info', state: 'acknowledged', bib: '103', message: 'Update lokasi tertunda 9 detik.', at: '00:10:15' },
  { id: 'a4', kind: 'Offline', severity: 'warning', state: 'resolved', bib: '130', message: 'Tracker kembali online.', at: '00:04:51' },
];

export const WF_LABEL: Record<AlertState, string> = {
  new: 'New', acknowledged: 'Ack', in_progress: 'In Progress', resolved: 'Resolved',
};
