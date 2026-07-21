---
title: Apply Migration 0001 & 0002 ke DB Supabase
type: session
date: 2026-07-04
tags: [session, database, migration, supabase]
---

# 2026-07-04 — Apply Migration ke [[Supabase-Backend]]

## Tujuan
Menjalankan `Next Step #1` dari [[Current-State]]: apply `0001_init.sql` & `0002_data_retention.sql`
ke project Supabase asli.

## Yang terjadi
1. **Guard salah-project.** Saat mulai, MCP `supabase-gps` belum menyediakan tool; hanya
   server `claude.ai Supabase` yang aktif — dan akun itu **hanya** punya project
   `lwconvafpleolowntqet` (**R_event_Management**, sistem RFID race-timing **produksi**:
   1377 participants, 1766 timing_logs, dst). **BUKAN** project GPS. Aku **berhenti**,
   tidak meng-apply ke situ, dan minta user reconnect `supabase-gps`.
2. **Reconnect.** User jalankan `/mcp` → `supabase-gps` reconnected.
3. **Verifikasi target.** `get_project_url` → `dxjwwyklsektdmhgfvxx.supabase.co` ✓,
   `list_tables` = 0 tabel, `list_migrations` = 0 → project benar & kosong.
4. **Apply.** `mcp__supabase-gps__apply_migration`:
   - `0001_init` → `{"success":true}` (versi `20260704094820`)
   - `0002_data_retention` → `{"success":true}` (versi `20260704094832`)
5. **Verifikasi hasil.** 16 tabel GPS terbentuk (event, event_category, route, checkpoint,
   app_user, tracker, tracking_device, operational_assignment, participant_auth,
   location_update, checkpoint_progress, participant_metrics, result_override,
   operational_alert, chat_thread, chat_message) + `spatial_ref_sys` (postgis).
   Extension postgis/pg_cron aktif, cron `purge-expired-event-data` (03:00 UTC) terjadwal.

## Temuan advisor keamanan (perlu ditangani di [[0003_rls_policies]])
- **ERROR — `public.app_user` RLS disabled.** Gap di `0001_init`: tabel `app_user` **tidak**
  masuk daftar `enable row level security`. Harus di-enable + policy di 0003.
- **ERROR — `public.spatial_ref_sys` RLS disabled.** Tabel sistem PostGIS; umum diterima,
  low-priority (tidak bisa di-RLS tanpa efek samping).
- **INFO ×15 — `rls_enabled_no_policy`.** Diharapkan: RLS on tapi policy menyusul di 0003.
- **WARN — `purge_expired_event_data` SECURITY DEFINER bisa dieksekusi `anon`/`authenticated`**
  via `/rest/v1/rpc/`. Rencana 0003: `revoke execute ... from anon, authenticated`.
- **WARN — `purge_expired_event_data` search_path mutable.** Set `search_path` eksplisit di 0003.
- **WARN — extension postgis di schema `public`.** Known, low-priority.

## Next
Buat `0003_rls_policies.sql` (lihat [[Current-State]] Next Step #2) yang sekaligus menutup
temuan advisor di atas.
