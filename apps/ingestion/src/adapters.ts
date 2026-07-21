// Adapter Pattern — parser per-protokol perangkat GPS fisik.
// Spec: knowledge/Components/Device-Ingestion-Adapter.md
// Protokol pertama dipilih via ADR-002 (spike). Tambah adapter tanpa ubah core.

export interface NormalizedTelemetry {
  deviceIdentifier: string; // IMEI / ID unik
  latitude: number;
  longitude: number;
  accuracyM?: number;
  speedKmh?: number;
  heading?: number;
  batteryLevel?: number;
  recordedAt: Date; // waktu di perangkat
}

export interface ProtocolAdapter {
  name: string;
  /** Parse buffer mentah dari socket → 0..n telemetri ternormalisasi. */
  parse(raw: Buffer): NormalizedTelemetry[];
}

// --- Placeholder adapter (echo/JSON) untuk uji lokal sebelum ADR-002 ---
// Format uji: {"imei":"...","lat":-6.26,"lon":106.81,"speed":12,"battery":80,"ts":"2026-..."}
export const jsonTestAdapter: ProtocolAdapter = {
  name: 'json_test',
  parse(raw) {
    const out: NormalizedTelemetry[] = [];
    for (const line of raw.toString('utf8').split('\n')) {
      const s = line.trim();
      if (!s) continue;
      try {
        const j = JSON.parse(s);
        out.push({
          deviceIdentifier: String(j.imei),
          latitude: Number(j.lat),
          longitude: Number(j.lon),
          speedKmh: j.speed != null ? Number(j.speed) : undefined,
          heading: j.heading != null ? Number(j.heading) : undefined,
          batteryLevel: j.battery != null ? Number(j.battery) : undefined,
          recordedAt: j.ts ? new Date(j.ts) : new Date(),
        });
      } catch {
        /* skip baris tak valid */
      }
    }
    return out;
  },
};

// TODO ADR-002: implement traccarAdapter / cobanAdapter / jt808Adapter.
