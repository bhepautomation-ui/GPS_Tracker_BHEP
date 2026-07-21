---
title: Mobile App
type: component
tags: [component, frontend, mobile]
updated: 2026-07-04
---

# 🧩 Mobile App — Peserta & Panitia Lapangan

> [!note] Status: **Spesifikasi Teknis MVP**
> Aplikasi mobile berbasis Android dan iOS, dibangun menggunakan React Native / Expo, digunakan oleh Peserta untuk monitoring & keselamatan, serta oleh Panitia Lapangan untuk operasional event.

## Mode Akses (Akses Kontrol)

Aplikasi memiliki dua alur login utama untuk memisahkan hak akses:

```mermaid
graph TD
    Start([Buka Aplikasi]) --> CheckAuth{Apakah Terotentikasi?}
    CheckAuth -->|Belum| Activation[Aktivasi Pertama via Link/QR]
    Activation --> SetPIN[Set PIN Baru]
    SetPIN --> LoginScreen[Screen Login BIB + PIN]
    CheckAuth -->|Sudah| SelectRole{Peran User?}
    LoginScreen -->|Gunakan PIN/BIB| SelectRole
    SelectRole -->|Peserta| ParticipantMode[Mode Peserta]
    SelectRole -->|Panitia Lapangan| StaffMode[Mode Panitia Lapangan / Checkpoint Crew]
```

---

## Fitur Mode Peserta (Participant Mode)

### 1. Otentikasi & Aktivasi
- **Aktivasi Pertama:** Peserta melakukan aktivasi dengan memindai kode QR atau membuka tautan undangan dari panitia yang dikirim melalui email/WhatsApp. Tautan ini mengikat ID perangkat dengan nomor BIB.
- **Login Ulang:** Peserta yang terputus atau log out dapat login kembali menggunakan nomor **BIB** dan **PIN** yang dibuat saat aktivasi pertama. PIN disimpan secara terenkripsi (hash) di backend.

### 2. Peta Real-time & Geofencing
- **Posisi Diri:** Menampilkan posisi peserta di peta berdasarkan data internal GPS handphone (hanya sebagai tracker pendukung, lokasi utama wajib dari tracker fisik).
- **Visualisasi Rute:**
  - Menampilkan default rute kategori peserta dengan visualisasi tebal/kontras.
  - Menyediakan toggle/filter untuk menampilkan rute kategori lain dalam event Jakarta UCC.
- **Peta Peserta Lain:** Default menampilkan marker peserta lain dari kategori yang sama (menampilkan BIB + Display Name). Peserta lain dari kategori berbeda dapat diaktifkan melalui toggle/filter.
- **Tampilan Bagian Sudah Finish:** Peserta yang telah finish dan mematikan tracker-nya dipindahkan ke daftar khusus "Sudah Finish" di peta peserta lain, memuat BIB, kategori, elapsed time, dan provisional ranking.

### 3. Peringatan Keluar Jalur (Off-Route Warning)
- Jika perangkat terdeteksi melenceng **>100 meter** dari rute resmi, aplikasi memicu warning.
- **Preferensi Peringatan:** Peserta dapat mengonfigurasi bentuk peringatan di pengaturan aplikasi (kombinasi alarm suara, getaran terus-menerus, atau notifikasi visual mencolok). Desain visual warning dibuat tidak mengganggu konsentrasi saat bersepeda.

### 4. Leaderboard Live / Provisional Ranking
- Menampilkan daftar peringkat sementara per kategori.
- **Data Terbatas:** Hanya menampilkan nomor BIB, nama tampilan, kategori, posisi peringkat, dan *elapsed time* (waktu berjalan sejak start).
- **Perlakuan DNS/DNF/DQ:**
  - Peserta yang belum start ditandai status `DNS` (belum start) tanpa menyembunyikannya dari leaderboard.
  - Peserta yang berstatus `DNF` atau `DQ` dipisahkan ke bagian terbawah leaderboard.
  - Alasan DNF/DQ atau catatan override panitia **tidak ditampilkan** ke peserta lain untuk menjaga privasi.

### 5. Chat Satu-ke-Satu & Bantuan Cepat
- **Kontak Operasional:** Menampilkan daftar petugas medis, sweeper, dan panitia aktif yang relevan dengan rute peserta.
- **Pesan Bantuan Cepat (Quick Help):** Tombol pintas dalam chat satu-ke-satu:
  - **Medis Darurat (Critical):** Sekali tap, langsung dikirim ke seluruh tim medis aktif dan sweeper rute tersebut, memicu alert Critical di dashboard panitia. Mengirim data posisi GPS terakhir (walaupun stale/offline) beserta status telemetri.
  - **Butuh Medis / Sepeda Rusak / Tersesat / Butuh Sweeper (Warning):** Mengirim pesan bantuan terstruktur setelah peserta mengisi catatan singkat tambahan di pop-up kecil.
  - **WhatsApp Call Redirect:** Tombol khusus untuk langsung mengalihkan panggilan telepon ke WhatsApp Call kontak operasional bersangkutan.

---

## Fitur Mode Panitia Lapangan (Field Staff Mode)

Panitia lapangan masuk menggunakan kredensial khusus yang diberikan oleh Admin Event.

### 1. Monitoring Penugasan
- Menampilkan daftar peserta, medis, dan sweeper yang ditugaskan di rute/kategori atau area pengawasannya.
- Tidak memiliki hak untuk mengubah status peringatan atau melakukan override hasil (hanya melihat status).

### 2. Checkpoint Crew Mode (Verifikasi Checkpoint)
- **Scan QR/BIB:** Petugas di pos checkpoint memindai kode QR pada sepeda peserta atau nomor BIB untuk verifikasi kedatangan.
- **Daftar Fallback:** Jika kamera rusak atau QR kotor, petugas dapat mencari BIB peserta dari daftar pos checkpoint secara manual untuk merekam waktu singgah.
- Setiap verifikasi checkpoint mencatat stempel waktu (`manually_verified_at`) dan nama petugas yang bertugas sebagai *audit trail*.

---

## Panduan Consent & Baterai
- **Pemberitahuan Consent:** Tampilan *splash/first-time screen* wajib menjelaskan secara transparan tujuan pelacakan lokasi latar belakang (*background location*), kapan tracking dimulai, kapan berakhir, dan kebijakan retensi data (dihapus 30 hari pasca event).
- **Background Mode:** Implementasi background service untuk Android & iOS yang mematuhi izin lokasi OS agar aplikasi tidak dimatikan paksa oleh sistem manajemen baterai internal OS (terutama pada iOS).

## Terkait
- [[Project-Overview]] · [[Architecture]] · [[Dashboard-UI]] · [[Supabase-Backend]]
