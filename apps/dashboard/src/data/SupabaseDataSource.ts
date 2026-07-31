import type { RealtimeChannel } from '@supabase/supabase-js';
import type { Alert, AlertState, Freshness, Route, SimulationFrame, TrackerSnapshot } from '../domain/types';
import { supabase } from '../lib/supabase';
import type { TrackerDataSource } from './TrackerDataSource';

type RawTracker = {
  id: string; bib: string | null; name: string; deviceIdentifier?: string | null; categoryName: string; latitude: number | null; longitude: number | null;
  speedKmh: number; battery: number; lastSeenAt: string | null; telemetryStatus: Freshness; offRoute: boolean;
  resultStatus: TrackerSnapshot['resultStatus']; progress: number;
};
type RawRoute = {
  id: string; name: string; categoryName: string;
  geometry: { type: 'LineString'; coordinates: unknown };
  checkpoints: Array<{ id: string; name: string; sequence: number; latitude: number; longitude: number }>;
};
type Snapshot = { trackers: RawTracker[]; alerts: Alert[]; routes?: RawRoute[] };

/** Live staff source. Realtime events only invalidate the bounded RPC snapshot. */
export class SupabaseDataSource implements TrackerDataSource {
  readonly mode = 'live' as const;
  private subscribers = new Set<(frame: SimulationFrame) => void>();
  private channel: RealtimeChannel | null = null;
  private errorHandler: ((message: string | null) => void) | null = null;
  private refreshTimer: ReturnType<typeof setTimeout> | null = null;
  private frame: SimulationFrame = { status: 'paused', speed: 1, virtualTimeMs: Date.now(), trackers: [], alerts: [] };

  constructor(private readonly eventId: string) {}
  start() {} pause() {} setSpeed() {} reset() { void this.refresh(); } triggerIncident() {}
  async transitionAlert(alertId: string, nextState: AlertState) {
    if (!supabase) return;
    const { error } = await supabase.rpc('transition_operational_alert', {
      p_alert_id: alertId,
      p_next_state: nextState,
      p_note: null,
    });
    if (error) {
      this.errorHandler?.('Status peringatan tidak dapat diperbarui. Periksa akses event lalu coba lagi.');
      return;
    }
    await this.refresh();
  }
  async assignAlertToSelf(alertId: string) {
    if (!supabase) return;
    const { error } = await supabase.rpc('assign_operational_alert_to_self', { p_alert_id: alertId, p_note: null });
    if (error) {
      this.errorHandler?.('Ownership peringatan tidak dapat diperbarui. Periksa akses event lalu coba lagi.');
      return;
    }
    await this.refresh();
  }
  async verifyCheckpoint(trackerId: string, checkpointId: string) {
    if (!supabase) return;
    const { error } = await supabase.rpc('verify_checkpoint_manually', {
      p_tracker_id: trackerId,
      p_checkpoint_id: checkpointId,
    });
    if (error) {
      this.errorHandler?.('Checkpoint tidak dapat diverifikasi. Periksa akses event dan rute tracker.');
      return;
    }
    await this.refresh();
  }
  subscribe(fn: (frame: SimulationFrame) => void, onError?: (message: string | null) => void) {
    this.subscribers.add(fn); fn(this.frame);
    this.errorHandler = onError ?? null;
    if (this.subscribers.size === 1) { void this.refresh(); this.subscribeRealtime(); }
    return () => { this.subscribers.delete(fn); if (!this.subscribers.size) this.dispose(); };
  }
  dispose() {
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    this.refreshTimer = null;
    if (this.channel && supabase) void supabase.removeChannel(this.channel);
    this.channel = null;
    this.errorHandler = null;
  }
  private publish() { for (const fn of this.subscribers) fn(this.frame); }
  private scheduleRefresh = () => {
    if (this.refreshTimer) return;
    this.refreshTimer = setTimeout(() => { this.refreshTimer = null; void this.refresh(); }, 350);
  };
  private subscribeRealtime() {
    if (!supabase || this.channel) return;
    this.channel = supabase.channel(`race-control:${this.eventId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tracker', filter: `event_id=eq.${this.eventId}` }, this.scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'operational_alert', filter: `event_id=eq.${this.eventId}` }, this.scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'location_update' }, this.scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'participant_metrics' }, this.scheduleRefresh)
      .subscribe();
  }
  private async refresh() {
    if (!supabase) return;
    const { data, error } = await supabase.rpc('get_race_control_snapshot', { p_event_id: this.eventId });
    if (error) {
      this.errorHandler?.('Snapshot event tidak dapat dimuat. Periksa koneksi dan akses event, lalu coba lagi.');
      return;
    }
    const snapshot = data as Snapshot;
    this.frame = {
      status: 'paused', speed: 1, virtualTimeMs: Date.now(),
      trackers: (snapshot.trackers ?? []).filter((tracker) => tracker.latitude != null && tracker.longitude != null).map(toTracker),
      alerts: snapshot.alerts ?? [],
      routes: (snapshot.routes ?? []).map(toRoute).filter((route): route is Route => route !== null),
    };
    this.errorHandler?.(null);
    this.publish();
  }
}

function toRoute(raw: RawRoute): Route | null {
  if (raw.geometry?.type !== 'LineString' || !Array.isArray(raw.geometry.coordinates)) return null;
  const points = raw.geometry.coordinates.flatMap((coordinate): Route['points'] => {
    if (!Array.isArray(coordinate) || coordinate.length < 2) return [];
    const [lng, lat] = coordinate;
    return typeof lat === 'number' && typeof lng === 'number' ? [{ lat, lng }] : [];
  });
  if (points.length < 2) return null;
  return {
    id: raw.id,
    name: raw.name,
    categoryName: raw.categoryName,
    points,
    checkpoints: (raw.checkpoints ?? []).flatMap((checkpoint) =>
      Number.isFinite(checkpoint.latitude) && Number.isFinite(checkpoint.longitude)
        ? [{ id: checkpoint.id, name: checkpoint.name, sequence: checkpoint.sequence, position: { lat: checkpoint.latitude, lng: checkpoint.longitude } }]
        : []),
  };
}

function toTracker(raw: RawTracker): TrackerSnapshot {
  return {
    id: raw.id, bib: raw.bib ?? '—', name: raw.name, deviceIdentifier: raw.deviceIdentifier ?? undefined, categoryName: raw.categoryName,
    position: { lat: raw.latitude!, lng: raw.longitude! }, progress: Number(raw.progress ?? 0),
    freshness: raw.telemetryStatus, battery: Number(raw.battery ?? 0), speedKmh: Number(raw.speedKmh ?? 0),
    offRoute: Boolean(raw.offRoute), resultStatus: raw.resultStatus, lastUpdateS: raw.lastSeenAt ? Math.max(0, (Date.now() - Date.parse(raw.lastSeenAt)) / 1000) : Number.POSITIVE_INFINITY,
  };
}
