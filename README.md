# GPS Tracker Event App

Sistem pelacakan GPS real-time untuk event bersepeda jarak jauh (internal penyelenggara).
Event pertama: **Jakarta UCC**, 25–30 Okt 2026 @ Antasari Place.

> 📚 **Dokumentasi & konteks lengkap ada di Obsidian vault [`knowledge/`](knowledge/00-INDEX.md).**
> Baca [`knowledge/Context/Current-State.md`](knowledge/Context/Current-State.md) untuk kondisi terkini.
> Aturan kerja & protokol sesi: [`CLAUDE.md`](CLAUDE.md).
>
> Governance Product Builder berada di [`obsidian-vault/`](obsidian-vault/00%20Project%20Hub.md)
> dengan state kanonik [`product-builder-state.json`](product-builder-state.json).

## Stack (ADR-001)
React + Vite (dashboard) · React Native/Expo (mobile) · Supabase (Postgres/Auth/Realtime/Storage) ·
Leaflet + OpenStreetMap · adapter ingestion terpisah (Node.js).

## Struktur
```
apps/
  dashboard/    # Web dashboard panitia (React + Vite + Leaflet) — [[Dashboard-UI]]
  mobile/       # App peserta & panitia lapangan (Expo) — [[Mobile-App]]
  ingestion/    # Gateway telemetri GPS fisik → Supabase — [[Device-Ingestion-Adapter]]
supabase/
  migrations/   # Skema DB PostgreSQL + retensi data — [[Supabase-Backend]]
packages/
  shared/       # Tipe & util bersama (mis. tipe telemetri, enum status)
knowledge/      # Obsidian vault (dokumentasi, keputusan, konteks)
graphify-out/   # Knowledge graph otomatis (Graphify)
```

## Status
Fondasi monorepo, schema Supabase, dan RLS migration sudah tersedia. Dashboard memiliki tooling,
design shell, serta fondasi simulator lokal (domain/geometri/selectors, engine 25 tracker, dan
data-source/provider) yang terverifikasi secara lokal. Mobile masih scaffold, dan adapter perangkat
GPS nyata belum diimplementasikan.

Status governance produk tetap: **Phase 6 — PRD: PASS; berikutnya Phase 7 — Information
Architecture**. Jangan memperluas implementasi sebelum artefak Phase 7 divalidasi.

Lihat sumber kondisi terkini dan bukti verifikasi di:
- [`knowledge/Context/Current-State.md`](knowledge/Context/Current-State.md)
- [`obsidian-vault/Reports/Build Progress 2026-07-28.md`](obsidian-vault/Reports/Build%20Progress%202026-07-28.md)
