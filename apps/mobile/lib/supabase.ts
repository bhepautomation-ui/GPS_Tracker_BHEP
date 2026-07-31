import { AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import 'react-native-url-polyfill/auto';
import { createClient, processLock, type SupportedStorage } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

const nativeSecureStorage: SupportedStorage = {
  getItem: (key) => SecureStore.getItemAsync(key),
  setItem: (key, value) => SecureStore.setItemAsync(key, value),
  removeItem: (key) => SecureStore.deleteItemAsync(key),
};

// Public/project keys are permitted in the client; the service role remains Edge Function-only.
export const supabase = url && publishableKey ? createClient(url, publishableKey, {
  auth: {
    storage: Platform.OS === 'web' ? AsyncStorage : nativeSecureStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    lock: processLock,
  },
}) : null;

if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

type ParticipantLoginResponse = {
  access_token: string;
  refresh_token: string;
};

export async function signInParticipant(bib: string, pin: string) {
  if (!supabase || !url || !publishableKey) return { error: 'Konfigurasi koneksi belum tersedia.' };
  const response = await fetch(`${url}/functions/v1/participant-login`, {
    method: 'POST',
    headers: { apikey: publishableKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ bib, pin }),
  });
  const payload = await response.json().catch(() => ({})) as Partial<ParticipantLoginResponse & { error: string }>;
  if (!response.ok || !payload.access_token || !payload.refresh_token) {
    return { error: response.status === 429 ? 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' : 'BIB atau PIN tidak valid.' };
  }
  const { error } = await supabase.auth.setSession({ access_token: payload.access_token, refresh_token: payload.refresh_token });
  return error ? { error: 'Sesi peserta tidak dapat disimpan.' } : { error: null };
}

export async function activateParticipant(token: string, pin: string) {
  if (!url || !publishableKey) return { error: 'Konfigurasi koneksi belum tersedia.' };
  const response = await fetch(`${url}/functions/v1/participant-activate`, { method: 'POST', headers: { apikey: publishableKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ activation_token: token, pin }) });
  return { error: response.ok ? null : 'QR atau PIN aktivasi tidak valid.' };
}

export async function requestParticipantEmergency() {
  if (!supabase) return { error: 'Konfigurasi koneksi belum tersedia.' };
  const { error } = await supabase.rpc('request_participant_help', {
    p_kind: 'emergency_medical',
    p_message: null,
  });
  return { error: error ? 'Bantuan belum dapat dikirim. Hubungi panitia melalui kanal darurat.' : null };
}

export async function setParticipantLocationConsent(consented: boolean) {
  if (!supabase) return { error: 'Konfigurasi koneksi belum tersedia.' };
  const { error } = await supabase.rpc('set_participant_location_consent', { p_consented: consented, p_policy_version: '2026-07-28' });
  return { error: error ? 'Consent lokasi tidak dapat disimpan.' : null };
}

export async function getParticipantLocationConsent() {
  if (!supabase) return null;
  const { data } = await supabase.from('participant_location_consent').select('consented_at,revoked_at').maybeSingle();
  return Boolean(data?.consented_at && !data.revoked_at);
}

export async function submitParticipantLocation(sample: { latitude: number; longitude: number; accuracy: number | null; speed: number | null; timestamp: number }) {
  if (!supabase) return { error: 'Konfigurasi koneksi belum tersedia.' };
  const { error } = await supabase.rpc('submit_participant_location', {
    p_latitude: sample.latitude,
    p_longitude: sample.longitude,
    p_accuracy_m: sample.accuracy,
    p_speed_kmh: sample.speed == null ? null : Math.max(0, sample.speed * 3.6),
    p_recorded_at: new Date(sample.timestamp).toISOString(),
  });
  return { error: error ? 'Lokasi belum dapat dikirim.' : null };
}

export type StaffEventAssignment = { eventId: string; role: string };

export async function loadMyStaffAssignments(): Promise<StaffEventAssignment[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('event_staff_assignment').select('event_id,assignment_role').order('created_at', { ascending: false });
  if (error) return [];
  return (data ?? []).map((item) => ({ eventId: item.event_id, role: item.assignment_role }));
}

export type FieldWorkspace = { trackers: Array<{ id: string; bib: string; name: string }>; checkpoints: Array<{ id: string; name: string; sequence: number }> };
export async function loadFieldCheckpointWorkspace(eventId: string): Promise<FieldWorkspace | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('get_field_checkpoint_workspace', { p_event_id: eventId });
  return error || !data ? null : data as FieldWorkspace;
}
export async function verifyFieldCheckpoint(trackerId: string, checkpointId: string) {
  if (!supabase) return { error: 'Konfigurasi koneksi belum tersedia.' };
  const { error } = await supabase.rpc('verify_checkpoint_manually', { p_tracker_id: trackerId, p_checkpoint_id: checkpointId });
  return { error: error ? 'Verifikasi checkpoint ditolak. Periksa penugasan dan data peserta.' : null };
}

export type ParticipantSnapshot = {
  bib: string;
  name: string;
  lastSeenAt: string | null;
  distanceM: number;
  progress: number | null;
  nextCheckpoint: string | null;
  lastPosition: { latitude: number; longitude: number } | null;
  routePoints: Array<{ latitude: number; longitude: number }>;
};

/** Reads only the participant-scoped rows enforced by the existing RLS policies. */
export async function loadParticipantSnapshot(): Promise<ParticipantSnapshot | null> {
  if (!supabase) return null;
  const { data: tracker, error: trackerError } = await supabase
    .from('tracker')
    .select('id,bib,display_name,last_seen_at,event_category_id')
    .limit(1)
    .maybeSingle();
  if (trackerError || !tracker) return null;
  const [{ data: metrics }, { data: route }, { data: location }] = await Promise.all([
    supabase.from('participant_metrics').select('distance_m').eq('tracker_id', tracker.id).maybeSingle(),
    supabase.rpc('get_participant_route'),
    supabase.from('location_update').select('latitude,longitude').eq('tracker_id', tracker.id).order('recorded_at', { ascending: false }).limit(1).maybeSingle(),
  ]);
  const distanceM = Number(metrics?.distance_m ?? 0);
  const routeProjection = route as { totalDistanceM?: number; checkpoints?: Array<{ name: string | null; sequence: number }>; geometry?: { coordinates?: unknown } } | null;
  const total = Number(routeProjection?.totalDistanceM ?? 0);
  const checkpoints = routeProjection?.checkpoints ?? [];
  const routePoints = Array.isArray(routeProjection?.geometry?.coordinates) ? routeProjection.geometry.coordinates.flatMap((point): Array<{ latitude: number; longitude: number }> => Array.isArray(point) && typeof point[0] === 'number' && typeof point[1] === 'number' ? [{ latitude: point[1], longitude: point[0] }] : []) : [];
  return {
    bib: tracker.bib ?? '—', name: tracker.display_name, lastSeenAt: tracker.last_seen_at,
    distanceM, progress: total > 0 ? Math.min(1, distanceM / total) : null,
    nextCheckpoint: checkpoints.sort((a, b) => a.sequence - b.sequence).find((checkpoint) => checkpoint.name)?.name ?? null,
    lastPosition: Number.isFinite(location?.latitude) && Number.isFinite(location?.longitude) ? { latitude: Number(location?.latitude), longitude: Number(location?.longitude) } : null,
    routePoints,
  };
}
