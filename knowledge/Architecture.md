---
title: Architecture
type: architecture
tags: [architecture, system-design]
updated: 2026-07-04
---

# 🏛️ Architecture — GPS Tracker Event App

> [!note] Status: **Aktif (Desain MVP)**
> Dokumen ini menjelaskan rancangan arsitektur sistem GPS Tracker Event App, memetakan bagaimana data mengalir dari perangkat keras fisik hingga ke antarmuka pengguna secara real-time.

## Gambaran Umum Arsitektur

Sistem menggunakan pendekatan hibrida untuk penanganan data: ingestion lokasi berkecepatan tinggi dari tracker fisik diproses melalui Gateway Adapter, lalu disimpan di database PostgreSQL. Sinkronisasi real-time ke web dashboard dan mobile app ditangani melalui Supabase Realtime (WebSockets).

```mermaid
graph TD
    subgraph Client Layer
        WebDash["Dashboard Web (React + Vite)"]
        MobileApp["Mobile App (React Native + Expo)"]
    end

    subgraph Realtime & Sync
        SupaReal["Supabase Realtime (WebSocket)"]
    end

    subgraph Backend Services
        SupaCloud["Supabase Cloud"]
        DB[(PostgreSQL)]
        Auth["Supabase Auth (BIB + PIN / Email)"]
        Storage["Supabase Storage (GPX & PDF summary)"]
    end

    subgraph Ingestion Layer
        Gateway["Device Ingestion Gateway (Custom Adapter)"]
    end

    subgraph Device Layer
        GPSHardware["Physical GPS Tracker (GSM/Protocol)"]
        MobileGPS["Mobile App Location (Secondary/Staff)"]
    end

    GPSHardware -->|Protocol Payload TCP/HTTP| Gateway
    MobileGPS -->|Supabase Client REST/WS| SupaReal
    Gateway -->|Insert Batch Location| DB
    DB <--> SupaCloud
    SupaCloud --> Auth
    SupaCloud --> Storage
    SupaCloud <--> SupaReal
    SupaReal -.->|Live Update Location & Warning| WebDash
    SupaReal -.->|Live Update Location & Chat| MobileApp
    WebDash -->|Manage Assignment & Events| SupaCloud
    MobileApp -->|Send Checkpoint Manual / Chat Help| SupaCloud
```

## Komponen Utama (Shared Brain Notes)

Sistem dibagi menjadi komponen-komponen terisolasi berikut:
- `[[Dashboard-UI]]` — Antarmuka admin & operator di browser desktop/tablet untuk monitoring live, visualisasi rute, pemutaran ulang (*timeline/replay*), serta penanganan alert dan ekspor PDF resmi.
- `[[Mobile-App]]` — Aplikasi seluler untuk peserta (monitoring rute, warning off-route, tombol bantuan darurat) dan panitia lapangan (scan checkpoint manual).
- `[[Device-Ingestion-Adapter]]` — Gateway/adapter yang menerima koneksi TCP/HTTP raw dari perangkat GPS fisik GSM, melakukan normalisasi payload telemetry, dan melakukan penyimpanan batch lokasi ke database.
- `[[Supabase-Backend]]` — Layanan data terpadu (PostgreSQL, Realtime, Storage, Auth), skema relasi database (Event, Tracker, Location Update, Operational Alert, dll.), serta prosedur otomatisasi (retensi data 30 hari).

## Aliran Data Telemetri & Logika Peringatan
1. **Normal Ingestion:** GPS tracker fisik mengirimkan payload setiap 5 detik. Adapter menerima data, menghitung status on/off-route (jarak >100m dari rute GPX), lalu menyimpannya ke `Location Update`.
2. **Realtime Dispatch:** Pemicu baris database (database trigger) atau endpoint gateway menyiarkan (*broadcast*) update lokasi terbaru ke client yang terhubung via Supabase Realtime.
3. **Alert Triggering:** 
   - Jika peserta melenceng >100 meter, sistem membuat baris baru di `Operational Alert` dengan status `New` & severity `Warning`.
   - Dashboard admin langsung menampilkan alert di panel prioritas teratas.
   - Aplikasi mobile peserta menerima sinyal untuk membunyikan warning (visual/vibrasi/audio).
4. **Emergency Button:** Sekali tap tombol *Medis Darurat* pada mobile app langsung menulis data `Chat Message` berkategori `quick_help_type = Critical` dan membuat `Operational Alert` berkategori `Critical` yang disebarkan ke semua tim medis aktif secara instan.

## Terkait
- [[Project-Overview]] · [[Glossary]] · [[Current-State]] · [[ADR-001-tech-stack-mvp]]
