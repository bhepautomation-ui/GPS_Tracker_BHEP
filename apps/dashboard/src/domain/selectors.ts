import type { Alert, DashboardKpi, Severity, TrackerFilter, TrackerSnapshot } from './types';

const ISSUE_FRESHNESS = new Set(['stale', 'offline', 'critical']);

export function isIssue(t: TrackerSnapshot): boolean {
  return t.offRoute || ISSUE_FRESHNESS.has(t.freshness);
}

/** Filter + sort tracker (case-insensitive search BIB/nama/device, urut BIB numerik). */
export function filterTrackers(trackers: TrackerSnapshot[], f: TrackerFilter): TrackerSnapshot[] {
  const q = f.query.trim().toLowerCase();
  return trackers
    .filter((t) => {
      if (f.categoryId !== 'all' && t.categoryName !== f.categoryId) return false;
      if (f.status === 'issues' && !isIssue(t)) return false;
      if (q && !t.bib.toLowerCase().includes(q) && !t.name.toLowerCase().includes(q)
        && !t.deviceIdentifier?.toLowerCase().includes(q)) return false;
      return true;
    })
    .sort((a, b) => (Number(a.bib) || 0) - (Number(b.bib) || 0) || a.bib.localeCompare(b.bib));
}

const SEV_RANK: Record<Severity, number> = { critical: 0, warning: 1, info: 2 };

/** Urut alert: belum-selesai dulu, lalu severity, lalu terbaru. */
export function sortAlerts(alerts: Alert[]): Alert[] {
  return [...alerts].sort((a, b) => {
    const ra = a.state === 'resolved' ? 1 : 0;
    const rb = b.state === 'resolved' ? 1 : 0;
    if (ra !== rb) return ra - rb;
    if (SEV_RANK[a.severity] !== SEV_RANK[b.severity]) return SEV_RANK[a.severity] - SEV_RANK[b.severity];
    return b.createdAtMs - a.createdAtMs;
  });
}

const OFFLINEISH = new Set(['delayed', 'stale', 'offline', 'critical']);

export function computeKpis(trackers: TrackerSnapshot[], alerts: Alert[]): DashboardKpi {
  const total = trackers.length;
  let online = 0, delayedOffline = 0, offRoute = 0, finished = 0;
  for (const t of trackers) {
    if (t.freshness === 'fresh') online++;
    if (OFFLINEISH.has(t.freshness)) delayedOffline++;
    if (t.offRoute) offRoute++;
    if (t.resultStatus === 'finished') finished++;
  }
  const emergency = alerts.filter((a) => a.kind === 'emergency' && a.state !== 'resolved').length;
  return { online, total, delayedOffline, offRoute, emergency, finished };
}
