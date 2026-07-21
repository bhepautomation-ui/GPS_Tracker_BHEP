---
title: Current State — Snapshot Kondisi Terkini
type: context
tags: [context, snapshot, source-of-truth]
updated: 2026-07-21
---

# 📍 Current State

> [!important] Sumber kebenaran kondisi project.
> Baca ini **tiap mulai sesi**. Update ini **tiap akhir sesi**.

## Ringkasan
Knowledge base lengkap + **fondasi kode jalan** + **schema DB sudah LIVE di Supabase**.
Ketiga app ter-scaffold & terverifikasi — `dashboard` (Vite+React+Leaflet, `npm run build` ✓),
`ingestion` (Node TCP adapter, typecheck ✓), `mobile` (Expo SDK 57, typecheck ✓).
**Sesi ini (apply migration):** `0001_init` & `0002_data_retention` **ter-apply ke project asli
`dxjwwyklsektdmhgfvxx`** via `mcp__supabase-gps__apply_migration`. 16 tabel GPS + postgis/pg_cron
+ cron purge (03:00 UTC) aktif. ⚠️ Sempat ada **guard salah-project**: MCP awalnya cuma expose
akun lain (`lwconvafpleolowntqet` = R_event_Management RFID **produksi**) — TIDAK di-apply ke situ;
user reconnect `supabase-gps` dulu. Lihat [[2026-07-04-apply-migration]].
**Advisor keamanan** menyisakan PR untuk 0003 (lihat bagian ⚠️ di bawah).

**Audit lokal 2026-07-21:** source code belum bertambah sejak scaffold 4 Juli. Build dashboard
dan typecheck ingestion/mobile masih lolos, tetapi aplikasi belum terhubung karena semua `.env`
belum ada. `npm run start` ingestion gagal pada Node 22 karena masih memakai `tsx` lewat flag
`--loader`; script perlu diganti ke mekanisme `tsx`/`--import`. Verifikasi ulang Supabase cloud
belum berhasil karena konektor sesi audit tidak memiliki izin ke project. Lihat
[[2026-07-21-audit-status-implementasi]].

**Desain 2026-07-21:** scope tahap pertama disepakati sebagai demo internal dashboard desktop
dengan 20–30 tracker simulasi, kontrol waktu/insiden/reset, monitoring live, workflow alert, KPI,
dan design language sebagai acuan React Native. Pendekatan menggunakan simulator lokal di balik
data-source adapter. Spesifikasi sudah disetujui dan implementation plan 12 task sudah tersedia;
lihat [[2026-07-21-desain-demo-dashboard-simulasi]] dan
[[2026-07-21-rencana-implementasi-demo-dashboard]].

## ✅ Sudah Selesai
- Repository Git aktif dan baseline project sudah dipublikasikan ke
  `https://github.com/bhepautomation-ui/GPS_Tracker_BHEP` pada branch `main` (2026-07-21).
- Aturan project ditetapkan $\rightarrow$ `CLAUDE.md`
- Sistem konteks Obsidian (vault `knowledge/`) & visualisasi graph diaktifkan.
- Sinkronisasi spesifikasi PRD ke Obsidian vault:
  - Pemutakhiran [[Project-Overview]] dengan detail event Jakarta UCC dan target MVP.
  - Sketsa rancangan diagram dan deskripsi [[Architecture]].
  - Penambahan istilah domain spesifik bersepeda pada [[Glossary]].
  - Pembuatan keputusan stack teknis utama di [[ADR-001-tech-stack-mvp]].
  - Penyusunan catatan spesifikasi komponen: [[Dashboard-UI]], [[Mobile-App]], [[Device-Ingestion-Adapter]], dan [[Supabase-Backend]].
- Log sesi pemrosesan PRD: [[2026-07-04-proses-prd]]
- **Kerangka monorepo** (`apps/dashboard`, `apps/mobile`, `apps/ingestion`,
  `supabase/`, `packages/shared`) + README + `.gitignore`.
- **Schema DB Supabase**: `supabase/migrations/0001_init.sql` (postgis, ENUM, 15 tabel
  core/telemetri/alert/chat, index, publikasi Realtime, enable RLS) &
  `0002_data_retention.sql` (pg_cron purge 30 hari). Log: [[2026-07-04-scaffolding-db]].
- **✅ Migration ter-APPLY ke project asli `dxjwwyklsektdmhgfvxx`** (16 tabel + postgis/pg_cron
  + cron purge 03:00 UTC). Migrasi remote: `0001_init`, `0002_data_retention`.
  Log: [[2026-07-04-apply-migration]].
- **Scaffold 3 app** (monorepo self-contained, npm) — semua build/typecheck lolos:
  - `apps/dashboard`: Vite+React+TS, dark-mode shell, Leaflet dark tiles @ Antasari Place,
    `lib/supabase.ts` (null-safe). `npm run dev` (port 5173).
  - `apps/ingestion`: Node TS TCP gateway :5055 + adapter pattern (`jsonTestAdapter`) +
    logika backfill (delay>15s), dry-run bila `.env` kosong.
  - `apps/mobile`: Expo SDK 57 / RN 0.86 / React 19, landing 2-mode + consent.
  - `packages/shared`: tipe & konstanta domain. Log: [[2026-07-04-scaffold-apps]].

## 🔄 Sedang Berjalan
- Struktur & scaffold siap; `.env` tiap app masih contoh (belum diisi kredensial nyata).
- Dashboard masih UI shell statis; subscription Realtime, marker tracker, dan workflow alert belum dibuat.
- Mobile masih landing page; tombol login, tracking lokasi, peta, warning, chat, dan checkpoint belum aktif.
- Ingestion baru memakai `jsonTestAdapter`; adapter protokol perangkat nyata belum dipilih/dibuat.
- `npm run start` ingestion saat ini gagal di Node 22 (`tsx` tidak lagi didukung melalui `--loader`).
- MCP `supabase-gps` pernah terhubung dan berhasil dipakai untuk migration pada 4 Juli; konektor
  yang tersedia saat audit 21 Juli tidak memiliki izin ke project GPS dan perlu dipulihkan setelah demo.
- Project target: **`dxjwwyklsektdmhgfvxx`** (ap-southeast-2) → **schema LIVE** (16 tabel, 2 migrasi).
- ⚠️ **Catatan MCP:** ada 2 server Supabase. `supabase-gps` = project GPS (BENAR).
  `claude.ai Supabase` (bila muncul) = akun lain, hanya punya `lwconvafpleolowntqet`
  (**R_event_Management RFID produksi** — JANGAN apply schema GPS ke sini). Selalu pakai `supabase-gps`.
- Graph knowledge (graphify) **di-refresh**: 293 nodes / 360 edges / 25 komunitas.

## ⏭️ Next Step (untuk sesi berikutnya)
0. ✅ **SELESAI** — spesifikasi demo disetujui dan implementation plan dibuat.
1. **Mulai Task 1 implementation plan**: baseline tooling, test, lint, dan reproducibility dashboard.
2. **Setelah demo selesai**, pulihkan akses konektor Supabase dan verifikasi state cloud.
3. **Setelah demo selesai**, perbaiki runtime ingestion dan konfigurasi `.env`.
4. **Setelah demo selesai**, buat RLS & trigger DB (`0003_rls_policies.sql`): policy peserta/panitia + fungsi
   auto-start/finish, auto-DNS, hitung `final_time_seconds`/`rank_in_category`, set `is_backfill`.
   **Sekalian tutup temuan advisor** (lihat ⚠️ di bawah).
5. **Setelah demo selesai**, integrasikan dashboard ke Realtime `tracker`/`participant_metrics`/`operational_alert`,
   render marker + panel alert (pakai skill `ui-ux-pro-max`).
6. Seed event Jakarta UCC + kategori.

## ⚠️ Temuan Advisor Keamanan (tutup di [[0003_rls_policies]])
- **ERROR — `app_user` RLS disabled.** Gap di `0001_init` (tabel ini kelewat dari daftar
  `enable row level security`). Enable RLS + policy super_admin/admin.
- **ERROR — `spatial_ref_sys` RLS disabled.** Tabel sistem PostGIS; low-priority (umum diterima).
- **WARN — `purge_expired_event_data`**: (a) SECURITY DEFINER bisa dipanggil `anon`/`authenticated`
  via RPC → `revoke execute from anon, authenticated`; (b) `search_path` mutable → set eksplisit.
- **INFO ×15 — `rls_enabled_no_policy`**: diharapkan, policy menyusul di 0003.
- **WARN — postgis di schema `public`**: known, low-priority.

## ⚠️ Blocker / Keputusan Menunggu User
- **Kredensial anon/service key** project `dxjwwyklsektdmhgfvxx` untuk isi `.env` tiap app.
- **Akses konektor Supabase**: audit 2026-07-21 mendapat `You do not have permission` untuk
  project `dxjwwyklsektdmhgfvxx`; status cloud terbaru belum terverifikasi.
- Layout monorepo sudah diputuskan: **self-contained per app, npm** (ACC user).
