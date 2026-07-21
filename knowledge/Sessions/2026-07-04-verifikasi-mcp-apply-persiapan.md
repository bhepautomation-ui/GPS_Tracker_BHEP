---
title: Verifikasi MCP Supabase + Persiapan Apply Migration
type: session
date: 2026-07-04
tags: [session, supabase, mcp, graphify]
---

# Sesi — Verifikasi MCP & Persiapan Apply Migration

> [!summary] Ringkasan
> Membersihkan konfigurasi MCP Supabase, memverifikasi kondisi database
> (ternyata **kosong**), me-refresh [[Graphify (Knowledge Graph)]], dan menyiapkan
> `supabase-gps` agar bisa **apply migration** pada sesi berikutnya.

## Yang Dikerjakan

### 1. Bersih-bersih server MCP
- **Dihapus:** server `supabase` (HTTP, `mcp.supabase.com/mcp`, tanpa token → balikin kosong)
  dari `.mcp.json`. Duplikat yang membingungkan; project Supabase-nya **tidak disentuh**.
- Server aktif tunggal kini: `supabase-gps` (stdio, PAT akun `bhepautomation`).

### 2. Verifikasi kondisi database (Step 0 Current-State)
- `get_project_url` → `https://dxjwwyklsektdmhgfvxx.supabase.co` ✔
- `list_tables (public)` → **0 tabel**
- `list_migrations` → **0 migrasi**
- Hanya ada tabel sistem bawaan (`auth.*`, `storage.*`).
- **Kesimpulan:** project benar-benar fresh — bukan error koneksi. Migrasi
  `0001_init.sql` & `0002_data_retention.sql` sudah ada sebagai file tapi **belum di-apply**.

### 3. Refresh knowledge graph (graphify --update)
- 146 file berubah → diekstrak **23 dok sumber nyata** (1 subagent, ~92k token).
- Dikecualikan: `knowledge/graph/` (export graphify sendiri, hindari node sirkular)
  + 6 app-icon generik.
- Hasil: **293 nodes / 360 edges / 25 komunitas** (dari ~83 node run pertama).
- Temuan: duplikasi konsep PRD↔Glossary (Real-time Tracking, Geofencing) → kandidat konsolidasi.

### 4. Persiapan apply migration
- Flag `--read-only` **dilepas** dari `supabase-gps` di `~/.claude.json` (backup dibuat).
- Izin tulis aktif **setelah restart Claude Code**.

## Keputusan
- Pertahankan `supabase-gps` (stdio+PAT) sebagai satu-satunya jalur MCP Supabase.
- Jangan ekstrak output graphify sendiri (`knowledge/graph/`) saat `--update`.

## Next
- **Restart Claude Code**, lalu apply `0001` → `0002` ke DB asli `dxjwwyklsektdmhgfvxx`.
  ⚠️ Aksi tulis ke DB produksi — konfirmasi user dulu.
- Lihat [[Current-State]] · [[2026-07-04-setup-mcp-supabase]] · [[Supabase-Backend]]
