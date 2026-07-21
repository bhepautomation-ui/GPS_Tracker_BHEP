// Shared types & constants — GPS Tracker Event App
// Sumber kebenaran tipe domain lintas app. Lihat knowledge/Components/Supabase-Backend.md

export type TrackerRole = 'participant' | 'medical' | 'sweeper' | 'marshal' | 'committee';
export type TelemetryStatus = 'fresh' | 'delayed' | 'stale' | 'offline' | 'critical';
export type ResultStatus = 'registered' | 'started' | 'finished' | 'dnf' | 'dns' | 'dq';
export type AlertSeverity = 'info' | 'warning' | 'critical';
export type AlertState = 'new' | 'acknowledged' | 'in_progress' | 'resolved';
export type QuickHelpKind =
  | 'emergency_medical' | 'need_medical' | 'bike_broken' | 'lost' | 'need_sweeper' | 'other';

// Konstanta domain (spec MVP)
export const OFFROUTE_TOLERANCE_M = 100;   // >100m dari rute = off-route
export const CHECKPOINT_RADIUS_M = 30;     // radius deteksi checkpoint otomatis
export const BACKFILL_DELAY_THRESHOLD_S = 15; // delay >15s = data backlog
export const LOCATION_UPDATE_INTERVAL_S = 5;  // target update per tracker

// Telemetri ternormalisasi dari ingestion adapter
export interface NormalizedTelemetry {
  deviceIdentifier: string;
  latitude: number;
  longitude: number;
  accuracyM?: number;
  speedKmh?: number;
  heading?: number;
  batteryLevel?: number;
  recordedAt: string; // ISO
}
