// Ingestion Gateway — menerima telemetri GPS fisik (TCP) → normalisasi → Supabase.
// Spec: knowledge/Components/Device-Ingestion-Adapter.md
import 'dotenv/config';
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

async function persist(t: NormalizedTelemetry): Promise<void> {
  const now = new Date();
  const delayS = Math.max(0, Math.round((now.getTime() - t.recordedAt.getTime()) / 1000));
  const isBackfill = delayS > BACKFILL_DELAY_THRESHOLD_S;

  if (!supabase) {
    console.log(
      `[dry-run] ${t.deviceIdentifier} ${t.latitude},${t.longitude} ` +
      `delay=${delayS}s backfill=${isBackfill}`,
    );
    return;
  }

  // Resolusi device→tracker sebaiknya lewat RPC; MVP: cari device by imei.
  const { data: device } = await supabase
    .from('tracking_device').select('id').eq('imei', t.deviceIdentifier).maybeSingle();
  const { data: assign } = device
    ? await supabase.from('operational_assignment')
        .select('tracker_id').eq('device_id', device.id).eq('state', 'active').maybeSingle()
    : { data: null };

  if (!assign?.tracker_id) {
    console.warn(`device ${t.deviceIdentifier} belum ter-assign ke tracker aktif`);
    return;
  }

  const { error } = await supabase.from('location_update').insert({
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
  });
  if (error) console.error('insert location_update gagal:', error.message);
}

const server = net.createServer((socket) => {
  socket.on('data', async (buf) => {
    for (const t of adapter.parse(buf)) {
      try { await persist(t); } catch (e) { console.error('persist error', e); }
    }
  });
  socket.on('error', (e) => console.error('socket error', e.message));
});

server.listen(PORT, () => {
  console.log(`Ingestion gateway (adapter=${adapter.name}) listening TCP :${PORT}`);
  console.log(supabase ? 'Supabase: terhubung' : 'Supabase: DRY-RUN (isi .env untuk aktif)');
});
