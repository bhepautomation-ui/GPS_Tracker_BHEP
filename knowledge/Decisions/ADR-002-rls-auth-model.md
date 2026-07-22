---
title: "ADR-002: Model RLS & Auth (panitia vs peserta)"
type: adr
status: accepted
tags: [adr, decision, security, rls, auth]
date: 2026-07-22
---

# ADR-002: Model RLS & Auth (panitia vs peserta)

## Konteks
Migration [[0003_rls_policies]] mengaktifkan policy RLS. Ada dua kelas pengguna
dengan mekanisme auth berbeda ([[Supabase-Backend]]):
- **Panitia/Admin** → Supabase Auth (email+password), baris di `app_user`
  (`app_user.id = auth.uid()`).
- **Peserta** → custom **BIB+PIN** (`participant_auth`), **bukan** Supabase Auth user
  → belum punya sesi/JWT Supabase, sehingga `auth.uid()` tidak merepresentasikan peserta.

Sekaligus dibutuhkan cara dashboard (task 4 vertical slice) membaca data realtime,
padahal dashboard saat ini pakai **anon key tanpa login**.

## Opsi yang dipertimbangkan
1. **Policy peserta lewat custom JWT claim `tracker_id`** — perlu edge function pembuat
   JWT + keputusan struktur claim. Kontra: peserta/mobile belum dibangun → spekulatif.
2. **Tunda policy peserta; panitia = `is_staff()`; dashboard demo = anon read-only** —
   fokus ke jalur yang benar-benar dipakai sekarang. Kontra: data lokasi simulasi
   readable oleh pemegang anon key.
3. **Dashboard login panitia sungguhan untuk demo** — realistis tapi menambah kerja
   (auth user + UI login) sebelum bukti end-to-end.

## Keputusan
Ambil **Opsi 2**:
- `app_user` RLS aktif + policy self-read & super_admin-all.
- Helper `is_staff()` / `current_app_role()` (SECURITY DEFINER, `search_path` fixed,
  EXECUTE dicabut dari anon; authenticated dipertahankan untuk evaluasi policy).
- Panitia (`is_staff()`) → full access seluruh tabel operasional.
- **Demo anon read-only** (SELECT `to anon using (true)`) pada 4 tabel realtime
  (`tracker`, `location_update`, `participant_metrics`, `operational_alert`).
- **Policy peserta DITUNDA** sampai ADR lanjutan memutuskan cara peserta memperoleh JWT.
- Ingestion menulis via **service_role** (bypass RLS) — tak butuh policy insert.

## Konsekuensi
- Positif: advisor keamanan bersih untuk temuan yang bisa ditindak (app_user RLS,
  search_path, RPC exposure); vertical slice jalan tanpa bangun login dulu.
- Negatif / trade-off: `demo_anon_read` mengekspos data lokasi ke pemegang anon key →
  **wajib diganti** policy authenticated-panitia begitu login dashboard ada
  (ponytail note di 0003). Peserta belum bisa akses DB langsung (OK, mobile belum ada).
- Sisa advisor yang sengaja diterima: `spatial_ref_sys` RLS & `postgis in public`
  (milik extension), `st_estimatedextent` (fungsi internal PostGIS), serta WARN
  authenticated-executable pada helper RLS (memang perlu).

## Terkait
- [[0003_rls_policies]] · [[Supabase-Backend]] · [[Architecture]] · [[Current-State]]
- [[2026-07-22-rls-policies-vertical-slice]]
