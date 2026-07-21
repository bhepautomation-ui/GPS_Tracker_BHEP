---
title: Sesi 2026-07-04 — Scaffolding & Schema DB
type: session
tags: [session, scaffolding, database]
date: 2026-07-04
---

# 🕒 Sesi 2026-07-04 — Scaffolding Monorepo & Schema DB

## Tujuan
Mulai fondasi kode sesuai Next Step di [[Current-State]] & keputusan [[ADR-001-tech-stack-mvp]].

## Yang dikerjakan
- Kerangka monorepo: `apps/{dashboard,mobile,ingestion}`, `supabase/migrations`,
  `packages/shared` + README self-documenting tiap folder, `README.md` root, `.gitignore`.
- **Schema DB** `supabase/migrations/0001_init.sql` dari [[Supabase-Backend]]:
  - Extension: `postgis`, `pgcrypto`, `uuid-ossp`.
  - ENUM: role/telemetry/result/severity/alert/protocol dll.
  - Tabel: event, event_category, route (geography LineString), checkpoint (Point+radius),
    app_user, tracker, tracking_device, operational_assignment, participant_auth,
    location_update (+is_backfill/delay), checkpoint_progress, participant_metrics,
    result_override, operational_alert (severity+state+re-trigger), chat_thread, chat_message.
  - Index performa, publikasi `supabase_realtime`, enable RLS semua tabel.
- **Retensi** `0002_data_retention.sql`: `pg_cron` harian purge `location_update` + chat
  30 hari pasca event `finished`; summary permanen.

## Keputusan / catatan
- Pakai **PostGIS** (`geography`) untuk rute/checkpoint/posisi → deteksi radius & off-route akurat.
- RLS di-enable tapi policy ditunda ke `0003` (menunggu final alur Auth peserta BIB+PIN).
- Scaffold app (Vite/Expo/Node) ditunda: butuh network/interaktif + konfirmasi layout.

## Next step
Lihat [[Current-State]] → scaffold app, RLS+trigger (0003), ADR-002 ingestion, seed Jakarta UCC.
