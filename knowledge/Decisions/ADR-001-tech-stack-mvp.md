---
title: "ADR-001: Pemilihan Tech Stack Utama MVP"
type: adr
status: accepted
tags: [adr, decision, tech-stack]
date: 2026-07-04
---

# ADR-001: Pemilihan Tech Stack Utama MVP

## Konteks
Sistem GPS Tracker Event App memerlukan pengembangan cepat untuk target event pertama (Jakarta UCC, Oktober 2026). Sistem ini harus mendukung:
1. Ingestion koordinat telemetri GPS dari 60-160 perangkat aktif secara real-time (setiap 5 detik).
2. Dashboard visualisasi peta live untuk browser desktop & tablet panitia.
3. Aplikasi mobile Android & iOS untuk monitoring posisi peserta, verifikasi rute, chat bantuan satu-ke-satu, dan tombol darurat.
4. Database yang andal dengan mekanisme realtime (WebSockets) untuk menyebarkan perubahan status, lokasi, dan peringatan secara instan.
5. Biaya awal yang rendah (*free-first*) dengan performa optimal untuk volume event skala menengah (maks. 160 tracker).

## Opsi yang Dipertimbangkan

### 1. Custom Stack (Node.js/Go backend + PostgreSQL + custom WebSocket + React + React Native)
- **Pro:** Kontrol penuh atas seluruh lapisan sistem, performa maksimal untuk WebSocket.
- **Kontra:** Waktu pengembangan jauh lebih lama karena harus menulis logika sinkronisasi realtime, auth, database pooling, dan manajemen file dari nol.

### 2. Supabase-centric Stack (React + Vite + React Native/Expo + Supabase Cloud + Leaflet/OSM)
- **Pro:** 
  - **Supabase Cloud** menyediakan database PostgreSQL siap pakai, Supabase Auth (untuk mengamankan login panitia/peserta), Supabase Realtime (WebSocket instan untuk sinkronisasi marker peta dan chat), serta Supabase Storage (untuk file GPX rute dan PDF summary).
  - **React Native + Expo** mempercepat pengembangan mobile app Android/iOS dengan codebase tunggal dan kemudahan build via Expo Application Services (EAS).
  - **Leaflet + OpenStreetMap (OSM)** menawarkan pustaka peta gratis yang sangat ringan untuk dashboard web desktop/tablet tanpa batasan lisensi berbayar di fase awal.
- **Kontra:** Ketergantungan pada infrastruktur pihak ketiga (Supabase Cloud), batasan fungsionalitas serverless Supabase Edge Functions jika ada protokol GPS biner/TCP mentah (perlu adapter ingestion terpisah).

## Keputusan
Memilih **Opsi 2: Supabase-centric Stack** sebagai fondasi utama pengembangan MVP.

Rincian implementasi stack terpilih:
- **Frontend Dashboard:** React + Vite + Vanilla CSS (Aesthetic UI/UX).
- **Mobile App:** React Native / Expo (mendukung Android & iOS).
- **Backend Core:** Supabase Cloud (PostgreSQL, Auth, Realtime, Storage).
- **Map Dashboard:** Leaflet.js dengan OpenStreetMap-compatible tiles.
- **Map Mobile:** OSM-compatible / MapLibre-compatible tiles.
- **Ingestion Gateway:** Adapter terpisah (custom backend server kecil berbasis Node.js/Go atau edge server) khusus untuk menerima koneksi raw socket (TCP/UDP) dari hardware GPS GSM, menormalkannya, lalu menulis langsung ke database PostgreSQL Supabase.

## Konsekuensi
- **Positif:**
  - Waktu pengembangan MVP dipangkas secara signifikan karena sinkronisasi telemetri peta dan chat satu-ke-satu langsung ditangani oleh Supabase Realtime.
  - Kemudahan manajemen deployment (Supabase Cloud + Vercel/Netlify + EAS).
- **Negatif / Trade-off:**
  - Protokol ingestion hardware GPS GSM (biasanya biner atau teks berbasis TCP/UDP raw) tidak bisa langsung di-consume oleh Supabase Serverless Edge Functions yang berbasis HTTPS. Oleh karena itu, kita **wajib membangun service adapter ingestion kecil terpisah** yang bertindak sebagai jembatan dari hardware ke Supabase PostgreSQL.

## Terkait
- [[Project-Overview]] · [[Architecture]] · [[Current-State]]
