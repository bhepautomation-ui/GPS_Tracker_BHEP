---
title: RLS 0003 + Vertical Slice Realtime
type: session
date: 2026-07-22
tags: [session, rls, security, triggers, realtime, vertical-slice]
---

# 2026-07-22 — Migration 0003 (RLS + triggers) + Vertical Slice Realtime

Lanjutan setelah [[2026-07-22-fix-ingestion-runtime-env]]. Menutup next-step #3 & #4
dari [[Current-State]].

## 3. Migration [[0003_rls_policies]] — RLS + advisor + result logic
- **Advisor remediation:** enable RLS `app_user` (kelewat di 0001); `purge_expired_event_data`
  → revoke execute dari public + `search_path` fixed.
- **Helper** `is_staff()` / `current_app_role()` (SECURITY DEFINER, search_path fixed).
- **Policy panitia:** `is_staff()` full access ke 15 tabel operasional.
- **Demo anon read-only** pada `tracker`, `location_update`, `participant_metrics`,
  `operational_alert` (keputusan [[ADR-002-rls-auth-model]]; ganti saat login dashboard ada).
- **Policy peserta DITUNDA** (butuh keputusan JWT peserta).
- **Trigger** `apply_participant_progress()` AFTER INSERT ON `location_update`:
  auto-start (dekat titik start rute + lewat waktu start), auto-finish (dekat titik finish)
  → set `final_time_seconds` = (finish−start) + penalti, recompute `rank_in_category`.
  ponytail: MVP proximity-ke-titik (bukan line-crossing), radius knob 50m.
- **Auto-DNS** `mark_dns_participants()` + cron `*/5 * * * *`.
- **Advisor 0028/0029 (RPC exposure):** default-privileges Supabase auto-grant anon/authenticated
  ke fungsi baru → revoke eksplisit (`revoke from public` saja TIDAK cukup). Ground-truth ACL
  diverifikasi via pg_proc.proacl. Sisa advisor semua milik PostGIS / intentional.

## 4. Vertical slice realtime (bukti end-to-end pertama)
- **Seed** `supabase/seed.sql`: event "Jakarta Urban Cycling Challenge" (active) →
  kategori "UCC Demo 5K" → route LineString dekat Antasari → 3 tracker peserta (BIB 101-103)
  + device `DEMO-101..103` + assignment aktif + participant_metrics.
- **Dashboard** `apps/dashboard/src/App.tsx`: subscribe `postgres_changes` INSERT pada
  `location_update` → marker Leaflet per tracker (`setLatLng`), load posisi awal, count live.
  `npm run build` ✓.
- **Simulator** `apps/ingestion/scripts/simulate.mjs`: kirim titik bergerak start→finish
  ke gateway TCP untuk 3 device.
- **Terbukti di DB:** 22 titik / 3 tracker; BIB 102 finished rank 1 (2s), BIB 101 finished
  rank 2 (149s) — ranking benar. Path ingestion→service_role→trigger→realtime lengkap.

## Cara jalankan demo
1. `cd apps/dashboard && npm run dev` (buka http://localhost:5173).
2. `cd apps/ingestion && npm start` (gateway :5055).
3. `cd apps/ingestion && node scripts/simulate.mjs 30 1000` → marker bergerak di peta.
   Reset state: re-run `supabase/seed.sql` + clear `location_update`/`participant_metrics`.

## Next step
- Ganti `demo_anon_read` dgn policy authenticated-panitia + login dashboard.
- ADR lanjutan: mekanisme JWT peserta → policy peserta.
- Lanjut backlog demo dashboard (12 task) / integrasi alert & metrics.
