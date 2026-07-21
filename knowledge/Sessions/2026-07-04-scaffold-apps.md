---
title: Sesi 2026-07-04 — Scaffold 3 App
type: session
tags: [session, scaffolding, frontend, mobile, ingestion]
date: 2026-07-04
---

# 🕒 Sesi 2026-07-04 — Scaffold Dashboard, Mobile, Ingestion

## Keputusan user
- Layout: **monorepo self-contained** (tiap app node_modules sendiri, npm) — hindari
  hoisting yang menyulitkan Expo/Metro.
- Aksi: scaffold **ketiga** app sekaligus.

## Yang dikerjakan (semua terverifikasi lolos)
- **`apps/dashboard`** (Vite + React + TS): shell dark-mode (tokens spec [[Dashboard-UI]]:
  `#0d0e12`, Inter/Outfit, aksen cyan), peta **Leaflet** dark tiles (CartoDB) @ Antasari Place,
  header event + indikator realtime, sidebar tracker & panel alert (placeholder),
  `lib/supabase.ts` null-safe. `npm run build` ✓ (77 modul, 90KB gzip).
- **`apps/ingestion`** (Node + TS): TCP gateway `:5055`, **adapter pattern**
  (`adapters.ts` + `jsonTestAdapter`), logika **backfill** (`is_backfill` bila delay>15s),
  resolusi device→tracker via `operational_assignment`, mode dry-run bila `.env` kosong.
  `tsc --noEmit` ✓.
- **`apps/mobile`** (Expo SDK 57 / RN 0.86 / React 19, blank-typescript): landing 2-mode
  (Peserta BIB+PIN / Panitia Lapangan) + consent retensi 30 hari. `tsc --noEmit` ✓.
  Artefak template (nested `.git`, CLAUDE.md, AGENTS.md) dibersihkan.
- **`packages/shared`**: tipe domain + konstanta (`OFFROUTE_TOLERANCE_M=100`,
  `CHECKPOINT_RADIUS_M=30`, `BACKFILL_DELAY_THRESHOLD_S=15`).

## Next step
Lihat [[Current-State]] → setup Supabase (kredensial user) + apply migration, RLS/trigger
`0003`, isi fitur dashboard (Realtime), ADR-002 protokol ingestion.
