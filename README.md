# GPS Tracker Event App

Sistem pelacakan GPS real-time untuk event bersepeda jarak jauh (internal penyelenggara).
Event pertama: **Jakarta UCC**, 25–30 Okt 2026 @ Antasari Place.

> 📚 **Dokumentasi & konteks lengkap ada di Obsidian vault [`knowledge/`](knowledge/00-INDEX.md).**
> Baca [`knowledge/Context/Current-State.md`](knowledge/Context/Current-State.md) untuk kondisi terkini.
> Aturan kerja & protokol sesi: [`CLAUDE.md`](CLAUDE.md).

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
Fondasi + schema DB siap. Scaffold app (Vite/Expo) & RLS policy = langkah berikutnya
(lihat `knowledge/Context/Current-State.md`).
