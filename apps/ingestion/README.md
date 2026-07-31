# Ingestion Adapter

Gateway telemetri GPS fisik (TCP) → Supabase. Spec: `../../knowledge/Components/Device-Ingestion-Adapter.md`.
Adapter pattern (`src/adapters.ts`); protokol pertama via ADR-002. Backfill: delay>15s → `is_backfill`.

```bash
cp .env.example .env   # SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, INGESTION_TCP_PORT, SIM_DEVICE_TOKEN
npm install
npm run dev            # TCP :5055 (dry-run bila .env kosong)
# uji dry-run: echo '{"imei":"TEST1","token":"device-secret","lat":-6.26,"lon":106.81,"speed":12,"battery":80}' | nc localhost 5055
```
Status: gateway + jsonTestAdapter jalan. Retransmisi dengan `id`/`sequence` yang sama per device
diabaikan lewat idempotency constraint. Payload device yang belum ter-assign dan kegagalan persist
direkam ke `ingestion_rejection` (migration `0005`). Dalam mode terhubung, setiap device harus
memiliki secret 32–256 karakter yang diprovision lewat RPC `provision_device_ingestion_secret`;
gateway hanya membandingkan hash SHA-256 secara constant-time dan tidak pernah menyimpan/log
token. TODO: adapter protokol nyata (ADR-002) dengan metode autentikasi vendor yang setara.

Gateway menulis JSON log metadata-only: `gateway_started`, `telemetry_accepted`,
`telemetry_rejected`, `telemetry_persist_failed`, dan `socket_error`. Log tidak boleh berisi IMEI,
credential, koordinat, payload mentah, atau pesan error database. Detail metrik dan ambang alert ada
di `../../obsidian-vault/Operations/Observability-Runbook.md`.
