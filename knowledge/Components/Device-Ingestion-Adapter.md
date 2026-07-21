---
title: Device Ingestion Adapter
type: component
tags: [component, backend, gateway, hardware]
updated: 2026-07-04
---

# 🧩 Device Ingestion Adapter — GPS Hardware Gateway

> [!note] Status: **Spesifikasi Teknis MVP**
> Modul ingestion terpisah (gateway) yang dirancang khusus untuk menerima telemetri dari GPS tracker fisik panitia, menormalisasinya, dan menyimpannya ke database PostgreSQL.

## Arsitektur Adapter Fleksibel

Karena model perangkat GPS tracker fisik belum ditentukan secara permanen di awal proyek, sistem mengadopsi pola **Adapter Pattern**. Kita dapat menambahkan parser baru untuk protokol perangkat keras yang berbeda tanpa mengubah logika inti backend.

```text
[Hardware GPS Device] ──> TCP/UDP/HTTP Port ──> [Protocol Parser (Adapter)]
                                                       │
                                            (Normalized Telemetry)
                                                       │
                                                       ▼
[Supabase PostgreSQL DB] <─── Batch Save ─── [Ingestion Core]
```

### Flow Ingestion
1. **Device Connection:** Perangkat GPS mengirim data mentah (biasanya dalam string heksadesimal, teks GPRMC NMEA, atau JSON terenkripsi) ke port TCP/UDP atau endpoint HTTP gateway.
2. **Protokol MVP Pertama:** Dipilih 1 protokol terpopuler (misalnya protokol *Traccar*, *Coban*, atau *JT808*) melalui spike teknis (akan dicatat di ADR terpisah).
3. **Parsing & Normalization:** Parser memetakan data mentah menjadi objek data internal sistem.
4. **Database Write:** Data telemetri tersimpan dalam database di tabel `Location Update`.

---

## Normalisasi Data Telemetri

Data mentah dari perangkat keras dinormalisasi menjadi struktur fields sebagai berikut:
- `device_identifier`: Kode IMEI atau ID unik perangkat.
- `latitude` & `longitude`: Koordinat lokasi (WGS84).
- `accuracy`: Akurasi sinyal GPS (meter) jika disediakan perangkat.
- `speed`: Kecepatan dalam km/jam atau knot.
- `heading`: Arah gerak (0-360 derajat).
- `battery_level`: Sisa baterai perangkat GPS (%).
- `recorded_at`: Stempel waktu ketika koordinat GPS ditangkap oleh perangkat satelit.
- `received_at`: Stempel waktu ketika data diterima oleh gateway server.

---

## Penanganan Buffer & Data Backlog (Blank Spot)

Pada event bersepeda jarak jauh, kehilangan sinyal GSM sangat sering terjadi. Adapter wajib menangani skenario ini:

### 1. Deteksi Sinyal Hilang & Buffer Perangkat
- Perangkat GPS fisik yang memiliki memori internal (buffer) akan menyimpan koordinat secara berkala saat berada di area *blank spot* (tanpa sinyal seluler).
- Saat perangkat kembali mendapatkan sinyal GSM, perangkat akan mengirimkan seluruh data antrean lokasi tersebut secara massal (batch upload).

### 2. Logika Pemrosesan Backlog (Backfill)
Untuk mencegah dashboard live menampilkan lokasi usang sebagai lokasi real-time tanpa peringatan, adapter menandai data backlog dengan aturan:
- **Pembedaan Waktu:**
  - `recorded_at`: Waktu asli lokasi ditangkap di perangkat (misal: 10 menit lalu).
  - `received_at`: Waktu data diterima server saat ini.
  - `ingestion_delay_seconds`: Selisih antara `received_at` dan `recorded_at`.
- **Status Backfill:**
  - Jika selisih `ingestion_delay_seconds` **> 15 detik**, data ditandai sebagai data backlog (`is_backfill = true`) dan `backfill_received_at` diisi waktu saat ini.
- **Peta Live vs History:** 
  - Data yang memiliki bendera `is_backfill = true` **tidak boleh** langsung memicu perubahan marker real-time peserta di peta live tanpa label "Usang".
  - Data backlog ini disimpan untuk melengkapi jalur *timeline/replay* sejarah rute, validasi pencapaian checkpoint pos rute, serta kalkulasi status finish akhir.

---

## Prosedur Operasional & Inventarisasi Perangkat
1. **Administrasi Terpusat:** Penyiapan dan pendaftaran unit GPS tracker fisik hanya dapat dilakukan oleh **Super Admin** atau **Admin Event**. Peserta tidak diizinkan menghubungkan perangkat secara mandiri (*no self-service*).
2. **Re-assignment Perangkat Rusak:**
   - Jika suatu unit GPS di lapangan mati, lowbat, atau rusak, petugas lapangan (Field Staff) akan mengganti unit fisik tersebut dengan unit cadangan.
   - Admin di dashboard akan melakukan pemutusan unit lama (`unassigned_at`) dan menautkan unit GPS baru ke peserta bersangkutan.
   - Sistem mencatat log audit penggantian: `replaced_by_device_id`, `replacement_reason`, dan operator pengubah untuk keperluan audit keabsahan data tracking.

## Terkait
- [[Project-Overview]] · [[Architecture]] · [[Dashboard-UI]] · [[Supabase-Backend]]
