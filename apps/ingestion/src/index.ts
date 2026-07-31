// Ingestion Gateway — menerima telemetri GPS fisik (TCP) → normalisasi → Supabase.
// Spec: knowledge/Components/Device-Ingestion-Adapter.md
import 'dotenv/config';
import { createHash, timingSafeEqual } from 'node:crypto';
import net from 'node:net';
import { createClient } from '@supabase/supabase-js';
import { jsonTestAdapter, type NormalizedTelemetry, type ProtocolAdapter } from './adapters.js';

const PORT = Number(process.env.INGESTION_TCP_PORT ?? 5055);
const BACKFILL_DELAY_THRESHOLD_S = 15; // delay >15s = data backlog (is_backfill)

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase =
  SUPABASE_URL && SUPABASE_SERVICE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, { auth: { persistSession: false } })
    : null;

// Adapter aktif (ganti setelah ADR-002 memilih protokol perangkat pertama).
const adapter: ProtocolAdapter = jsonTestAdapter;

/**
 * Structured operational log. Keep this deliberately metadata-only: device identifiers,
 * credentials, raw payload, and database error messages must never reach ordinary logs.
 */
function logOperational(event: string, fields: Record<string, string | number | boolean> = {}): void {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    service: 'gps-ingestion',
    event,
    ...fields,
  }));
}

function credentialMatches(expectedHash: string, credential?: string): boolean {
  if (!credential || !/^[0-9a-f]{64}$/i.test(expectedHash)) return false;
  const actualHash = createHash('sha256').update(credential, 'utf8').digest();
  const expected = Buffer.from(expectedHash, 'hex');
  return expected.length === actualHash.length && timingSafeEqual(expected, actualHash);
}

async function recordRejection(
  reasonCode: string,
  input: { deviceIdentifier?: string; payloadExcerpt?: string },
): Promise<void> {
  if (!supabase) {
    logOperational('telemetry_rejected', { reasonCode, mode: 'dry_run' });
    return;
  }
  const { error } = await supabase.from('ingestion_rejection').insert({
    device_identifier: input.deviceIdentifier ?? null,
    reason_code: reasonCode,
    payload_excerpt: input.payloadExcerpt?.slice(0, 1000) ?? null,
  });
  if (error) logOperational('rejection_audit_failed', { reasonCode, databaseCode: error.code ?? 'UNKNOWN' });
  else logOperational('telemetry_rejected', { reasonCode, mode: 'connected' });
}

async function persist(t: NormalizedTelemetry): Promise<void> {
  const startedAt = Date.now();
  const now = new Date();
  const delayS = Math.max(0, Math.round((now.getTime() - t.recordedAt.getTime()) / 1000));
  const isBackfill = delayS > BACKFILL_DELAY_THRESHOLD_S;

  if (!supabase) {
    logOperational('telemetry_accepted', { mode: 'dry_run', delaySeconds: delayS, isBackfill });
    return;
  }

  // Resolusi device→tracker sebaiknya lewat RPC; MVP: cari device by imei.
  const { data: device } = await supabase
    .from('tracking_device').select('id').eq('imei', t.deviceIdentifier).maybeSingle();
  const { data: credential } = device
    ? await supabase.from('device_ingestion_credential')
      .select('secret_hash').eq('device_id', device.id).maybeSingle()
    : { data: null };

  if (!device) {
    await recordRejection('DEVICE_UNKNOWN', {
      deviceIdentifier: t.deviceIdentifier,
      payloadExcerpt: JSON.stringify({ id: t.sourceMessageId, latitude: t.latitude, longitude: t.longitude, recordedAt: t.recordedAt }),
    });
    return;
  }
  if (!credential?.secret_hash) {
    await recordRejection('DEVICE_CREDENTIAL_UNCONFIGURED', {
      deviceIdentifier: t.deviceIdentifier,
      payloadExcerpt: JSON.stringify({ id: t.sourceMessageId }),
    });
    return;
  }
  if (!credentialMatches(credential.secret_hash, t.deviceCredential)) {
    await recordRejection('DEVICE_AUTH_FAILED', {
      deviceIdentifier: t.deviceIdentifier,
      payloadExcerpt: JSON.stringify({ id: t.sourceMessageId }),
    });
    return;
  }
  const { data: assign } = device
    ? await supabase.from('operational_assignment')
        .select('tracker_id').eq('device_id', device.id).eq('state', 'active').maybeSingle()
    : { data: null };

  if (!assign?.tracker_id) {
    await recordRejection('DEVICE_UNASSIGNED', {
      deviceIdentifier: t.deviceIdentifier,
      payloadExcerpt: JSON.stringify({
        id: t.sourceMessageId, latitude: t.latitude, longitude: t.longitude, recordedAt: t.recordedAt,
      }),
    });
    return;
  }

  const payload = {
    tracker_id: assign.tracker_id,
    device_id: device!.id,
    position: `SRID=4326;POINT(${t.longitude} ${t.latitude})`,
    latitude: t.latitude,
    longitude: t.longitude,
    accuracy_m: t.accuracyM ?? null,
    speed_kmh: t.speedKmh ?? null,
    heading: t.heading ?? null,
    battery_level: t.batteryLevel ?? null,
    recorded_at: t.recordedAt.toISOString(),
    ingestion_delay_seconds: delayS,
    is_backfill: isBackfill,
    backfill_received_at: isBackfill ? now.toISOString() : null,
    source_message_id: t.sourceMessageId ?? null,
  };
  // A vendor retry with the same message id is deliberately a no-op. Protocol adapters
  // must populate sourceMessageId whenever the device protocol exposes a sequence/id.
  const request = t.sourceMessageId
    ? supabase.from('location_update').upsert(payload, {
      onConflict: 'device_id,source_message_id', ignoreDuplicates: true,
    })
    : supabase.from('location_update').insert(payload);
  const { error } = await request;
  if (error) {
    logOperational('telemetry_persist_failed', { databaseCode: error.code ?? 'UNKNOWN' });
    await recordRejection('LOCATION_PERSIST_FAILED', {
      deviceIdentifier: t.deviceIdentifier,
      payloadExcerpt: JSON.stringify({ id: t.sourceMessageId, error: error.message }),
    });
    return;
  }
  logOperational('telemetry_accepted', {
    mode: 'connected', delaySeconds: delayS, isBackfill, persistLatencyMs: Date.now() - startedAt,
  });
}

const server = net.createServer((socket) => {
  let pending = '';
  socket.on('data', async (buf) => {
    // TCP is a byte stream: a JSON line can arrive fragmented or many lines at once.
    pending += buf.toString('utf8');
    const lines = pending.split(/\r?\n/);
    pending = lines.pop() ?? '';
    for (const line of lines) {
      for (const t of adapter.parse(Buffer.from(`${line}\n`, 'utf8'))) {
      try { await persist(t); } catch { logOperational('telemetry_persist_failed', { databaseCode: 'UNHANDLED' }); }
      }
    }
  });
  socket.on('end', async () => {
    if (!pending.trim()) return;
    for (const t of adapter.parse(Buffer.from(pending, 'utf8'))) {
      try { await persist(t); } catch { logOperational('telemetry_persist_failed', { databaseCode: 'UNHANDLED' }); }
    }
  });
  socket.on('error', () => logOperational('socket_error'));
});

server.listen(PORT, () => {
  logOperational('gateway_started', { adapter: adapter.name, port: PORT, mode: supabase ? 'connected' : 'dry_run' });
});
