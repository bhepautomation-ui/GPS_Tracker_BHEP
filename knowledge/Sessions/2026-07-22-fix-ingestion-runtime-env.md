---
title: Fix Runtime Ingestion + Isi .env Tiga App
type: session
date: 2026-07-22
tags: [session, ingestion, env, config, supabase]
---

# 2026-07-22 — Fix Runtime Ingestion + Isi `.env`

Lanjutan dari next step [[2026-07-21-audit-status-implementasi]] poin runtime & konfigurasi.

## Yang dikerjakan

### 1. Fix runtime ingestion (Node 22) ✅
- **Root cause:** `apps/ingestion/package.json` script `start` memakai
  `node --loader tsx src/index.ts`. Node 22 sudah drop flag `--loader` untuk tsx.
- **Fix (1 baris):** `"start": "tsx src/index.ts"`.
- **Smoke-test:** jalankan `npm start` → gateway listen TCP :5055 (mode DRY-RUN karena
  `.env` service key belum ada), kirim payload JSON via `nc 127.0.0.1 5055`:
  `{"imei":"TEST-123","lat":-6.26,"lon":106.81,"speed":12,"battery":80}` →
  log `[dry-run] TEST-123 -6.26,106.81 delay=0s backfill=false`. ✅ Parse + normalisasi jalan.
- Lihat [[Device-Ingestion-Adapter]].

### 2. Isi `.env` tiga app (sebagian) ⚠️
- **URL + anon key diambil langsung dari MCP `supabase-gps`** (`get_project_url` +
  `get_publishable_keys`) — tidak perlu input user. Project `dxjwwyklsektdmhgfvxx`.
- **`apps/dashboard/.env`** ✅ `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` (legacy anon JWT).
- **`apps/mobile/.env`** ✅ `EXPO_PUBLIC_SUPABASE_URL` + `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
- **`apps/ingestion/.env`** ⚠️ `SUPABASE_URL` terisi, `SUPABASE_SERVICE_ROLE_KEY` **masih kosong**.
- Ketiga `.env` sudah ter-`gitignore` (diverifikasi `git check-ignore`).

## Blocker tersisa
- **`SUPABASE_SERVICE_ROLE_KEY`** (secret) tidak diekspos MCP — hanya
  publishable/anon key yang tersedia. Harus diambil user dari Supabase Dashboard →
  Project Settings → API → `service_role`. Sampai diisi, ingestion tetap DRY-RUN
  (tidak menulis ke DB). Dashboard & mobile sudah fully unblocked.

## Next step
- User tempel `service_role` ke `apps/ingestion/.env` → smoke-test insert nyata ke
  `location_update` (butuh device ter-assign ke tracker aktif dulu).
