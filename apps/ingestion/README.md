# Ingestion Adapter

Gateway telemetri GPS fisik (TCP) → Supabase. Spec: `../../knowledge/Components/Device-Ingestion-Adapter.md`.
Adapter pattern (`src/adapters.ts`); protokol pertama via ADR-002. Backfill: delay>15s → `is_backfill`.

```bash
cp .env.example .env   # SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, INGESTION_TCP_PORT
npm install
npm run dev            # TCP :5055 (dry-run bila .env kosong)
# uji: echo '{"imei":"TEST1","lat":-6.26,"lon":106.81,"speed":12,"battery":80}' | nc localhost 5055
```
Status: gateway + jsonTestAdapter jalan. TODO: adapter protokol nyata (ADR-002).
