// Adapter Pattern — parser per-protokol perangkat GPS fisik.
// Spec: knowledge/Components/Device-Ingestion-Adapter.md
// Protokol pertama dipilih via ADR-002 (spike). Tambah adapter tanpa ubah core.

export interface NormalizedTelemetry {
  deviceIdentifier: string; // IMEI / ID unik
  /** Per-device bearer credential; transient only and never persisted/logged. */
  deviceCredential?: string;
  latitude: number;
  longitude: number;
  accuracyM?: number;
  speedKmh?: number;
  heading?: number;
  batteryLevel?: number;
  /** Vendor sequence/message identifier; used to deduplicate retransmissions. */
  sourceMessageId?: string;
  recordedAt: Date; // waktu di perangkat
}

export interface ProtocolAdapter {
  name: string;
  /** Parse buffer mentah dari socket → 0..n telemetri ternormalisasi. */
  parse(raw: Buffer): NormalizedTelemetry[];
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/** Validate the deliberately small JSON protocol used by simulator/local tests. */
export function parseJsonTestLine(line: string): NormalizedTelemetry | null {
  try {
    const payload: unknown = JSON.parse(line);
    if (!payload || typeof payload !== 'object') return null;

    const j = payload as Record<string, unknown>;
    const deviceIdentifier = typeof j.imei === 'string' ? j.imei.trim() : '';
    const deviceCredential = typeof j.token === 'string' ? j.token.trim() : '';
    const latitude = Number(j.lat);
    const longitude = Number(j.lon);
    const recordedAt = j.ts ? new Date(String(j.ts)) : new Date();

    if (!deviceIdentifier || !Number.isFinite(latitude) || !Number.isFinite(longitude)
      || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180
      || Number.isNaN(recordedAt.getTime())) return null;

    const optionalNumber = (value: unknown): number | undefined => {
      if (value == null) return undefined;
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : undefined;
    };
    const batteryLevel = optionalNumber(j.battery);
    if (batteryLevel != null && (batteryLevel < 0 || batteryLevel > 100)) return null;

    return {
      deviceIdentifier,
      deviceCredential: deviceCredential || undefined,
      latitude,
      longitude,
      speedKmh: optionalNumber(j.speed),
      heading: optionalNumber(j.heading),
      batteryLevel,
      sourceMessageId: j.id != null ? String(j.id).trim() || undefined
        : j.sequence != null ? String(j.sequence).trim() || undefined : undefined,
      recordedAt,
    };
  } catch {
    return null;
  }
}

// --- Placeholder adapter (echo/JSON) untuk uji lokal sebelum ADR-002 ---
// Format uji: {"imei":"...","token":"device-secret","lat":-6.26,"lon":106.81,"speed":12,"battery":80,"ts":"2026-..."}
export const jsonTestAdapter: ProtocolAdapter = {
  name: 'json_test',
  parse(raw) {
    const out: NormalizedTelemetry[] = [];
    for (const line of raw.toString('utf8').split('\n')) {
      const s = line.trim();
      if (!s) continue;
      const telemetry = parseJsonTestLine(s);
      if (telemetry) out.push(telemetry);
    }
    return out;
  },
};

// TODO ADR-002: implement traccarAdapter / cobanAdapter / jt808Adapter.
