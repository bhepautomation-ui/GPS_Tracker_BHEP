---
title: Supabase Backend
type: component
tags: [component, backend, database]
updated: 2026-07-04
---

# 🧩 Supabase Backend — Data & Realtime Services

> [!note] Status: **Spesifikasi Teknis MVP**
> Menjelaskan pemodelan database PostgreSQL, otentikasi pengguna, sinkronisasi realtime, logika ranking hasil, serta kebijakan retensi data otomatis.

## Skema Relasional Database (PostgreSQL)

Berikut adalah tabel-tabel utama yang dipasang pada PostgreSQL Supabase beserta relasi kuncinya:

```mermaid
erDiagram
    EVENT ||--o{ EVENT_CATEGORY : contains
    EVENT_CATEGORY ||--|| ROUTE : uses
    ROUTE ||--o{ CHECKPOINT : has
    EVENT ||--o{ TRACKER : has
    TRACKER ||--o{ LOCATION_UPDATE : sends
    TRACKER ||--o{ CHECKPOINT_PROGRESS : records
    TRACKER ||--o{ PARTICIPANT_METRICS : maintains
    TRACKER ||--o{ OPERATIONAL_ASSIGNMENT : assigned
    TRACKER ||--o{ PARTICIPANT_AUTH : authenticates
    CHAT_THREAD ||--o{ CHAT_MESSAGE : contains
    TRACKER ||--o{ CHAT_THREAD : participates
    EVENT ||--o{ OPERATIONAL_ALERT : logs
```

### 1. Tabel-Tabel Utama (Entity Core)
- **`event`**: Menyimpan identitas event (Jakarta UCC), tanggal start/end, status event, serta parameter global (retensi data, toleransi DNS otomatis).
- **`event_category`**: Kategori lomba dalam satu event (mis. "UCC 200K", "UCC 100K") dengan parameter start/finish terpisah dan stempel finalisasi.
- **`route`**: Informasi rute yang diimpor dari GPX, menyimpan koordinat geometri jalur, total jarak, dan batas toleransi keluar jalur.
- **`checkpoint`**: Pos wajib per rute, menyimpan sequence pos, lokasi koordinat, radius deteksi otomatis (default **30 meter**), serta Cut-Off Time (COT).
- **`tracker`**: Entitas utama yang dilacak (peserta, medis, sweeper, panitia), menyimpan detail BIB, peran, nomor telepon, dan status telemetri perangkat.
- **`tracking_device`**: Hubungan perangkat GPS fisik dengan tracker peserta, menyimpan kode IMEI, SIM, protokol, status, dan riwayat re-assignment.

### 2. Tabel Telemetri & Aktivitas (Transactional)
- **`location_update`**: Rekaman telemetri koordinat (lat/long, kecepatan, baterai, timestamp) yang mendukung bendera data backlog (`is_backfill`, `backfill_received_at`).
- **`checkpoint_progress`**: Status kelulusan pos checkpoint peserta, mencatat stempel waktu singgah otomatis via GPS (`gps_detected_at`) maupun manual pos marshal (`manually_verified_at`).
- **`participant_metrics`**: Agregasi performa real-time per peserta (jarak tempuh, kecepatan rata-rata, ETA, status on/off-route, status hasil seperti Finished/DNF/DNS/DQ).
- **`operational_alert`**: Log logistik peringatan (off-route, offline, COT, tombol darurat). Menyimpan severity (`Info`, `Warning`, `Critical`) dan status workflow tindak lanjut (`New`, `Acknowledged`, `In Progress`, `Resolved`).

---

## Logika Ranking & Perhitungan Status Hasil

### 1. Deteksi Start dan Finish Otomatis
- **Start Otomatis:** Deteksi dipicu saat tracker terdeteksi memasuki radius area start **DAN** melewati garis imaginer start rute kategori.
- **Finish Otomatis:** Deteksi dipicu saat tracker terdeteksi memasuki radius area finish **DAN** melewati garis finish. Peta memicu perubahan status menjadi **Finished (Provisional)**.
- **DNS Otomatis:** Sistem secara otomatis menandai status peserta sebagai `DNS` jika data telemetri start tidak terdeteksi hingga batas toleransi menit yang dikonfigurasi per kategori.

### 2. Aturan Perangkingan Kategori
Peringkat dihitung per kategori (bukan keseluruhan event) berdasarkan urutan waktu finish tercepat dengan validasi:
$$\text{Finish Time Akhir} = \text{Finish Time Riil} + \text{Penalti Waktu}$$

- **Checkpoint & COT:** Peserta wajib melintasi seluruh checkpoint rute sebelum COT berakhir. Jika melanggar COT, status hasil tidak otomatis berubah menjadi DNF melainkan memberikan warning ke panitia agar diputuskan via *override manual*.
- **Penalti Waktu (Time Penalty):** Ditambahkan secara manual oleh panitia (misal penalti 10 menit karena pelanggaran teknis rute), secara langsung menurunkan peringkat peserta di leaderboard.
- **Override Manual:** Super Admin dan Admin Event dapat melakukan override status hasil (Finished, DNF, DNS, DQ). Setiap override wajib menyimpan alasan, nama admin, dan timestamp untuk audit trail.

### 3. Alur Finalisasi Hasil Resmi (Official Status)
- Hasil leaderboard bersifat **Provisional (Sementara)** selama event berjalan.
- **Finalisasi Resmi:** Hanya dapat dilakukan oleh **Super Admin** per kategori rute. Setelah finalisasi, status leaderboard berubah menjadi **Official (Resmi)** dan badge hasil di mobile app berubah menjadi *Official*.
- **Revisi Hasil:** Super Admin dapat membuka kembali kategori yang sudah *Official* untuk merevisi hasil jika ada sengketa. Selama revisi, badge hasil kategori tersebut diturunkan kembali menjadi *Provisional* hingga Super Admin memfinalisasi ulang. Proses revisi mencatat nomor versi revisi dan alasan pembukaan ulang.

---

## Otentikasi Pengguna (Auth API)
- **Panitia / Admin:** Menggunakan sistem otentikasi standar email & password Supabase Auth.
- **Peserta:**
  - **Aktivasi Pertama:** Membuka link/QR unik sekali pakai untuk memverifikasi kecocokan perangkat dengan nomor BIB, lalu membuat PIN.
  - **Login Selanjutnya:** Memakai nomor **BIB** dan **PIN**. Sistem memverifikasi kecocokan data login dengan hash PIN yang tersimpan aman di database PostgreSQL.

---

## Kebijakan Siklus Hidup & Retensi Data (Data Lifecycle)

Untuk mematuhi privasi data lokasi sensitif dan performa database, sistem backend menjalankan script penghapusan berkala (Cron Job/Database Trigger):

1. **Retensi 30 Hari:**
   - Seluruh data detail koordinat mentah (`location_update`) dihapus otomatis **30 hari** setelah status event diubah menjadi `Finished`.
   - Seluruh riwayat pesan obrolan chat (`chat_message` & `chat_thread`) dihapus otomatis **30 hari** setelah event selesai.
2. **Data Permanen (Arsip Summary):**
   - Hasil akhir peserta, status checkpoint/COT, catatan penalti waktu, log audit override manual, nama/jabatan penanda tangan PDF resmi, serta data agregat metrik kategori disimpan secara permanen di database sebagai arsip summary event.

## Terkait
- [[Project-Overview]] · [[Architecture]] · [[Dashboard-UI]] · [[Mobile-App]]
