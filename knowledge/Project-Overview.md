---
title: Project Overview
type: overview
tags: [overview, product]
updated: 2026-07-04
---

# 🎯 Project Overview — GPS Tracker Event App

> [!note] Status: **Aktif (MVP Final Draft)**
> Dokumen ini memetakan tujuan produk, target pengguna, fitur inti, dan batasan operasional untuk proyek sistem pelacakan GPS berbasis event bersepeda jarak jauh.

## Apa
Sistem **GPS Tracker Event App** adalah solusi pemantauan lokasi real-time terintegrasi yang dirancang khusus untuk memantau posisi peserta, panitia pengawas rute, tim medis, sweeper, dan unit operasional lainnya selama event bersepeda jarak jauh (baik berformat *race* maupun *non-race*).

Event pertama yang menjadi target implementasi adalah **Jakarta UCC** yang akan berlangsung pada tanggal **25-30 Oktober 2026** bertempat di **Antasari Place** (start-finish) dengan durasi event **4 hari**.

## Kenapa / Masalah yang Diselesaikan
- **Koordinasi Lapangan Lambat:** Saat ini komunikasi dan pemantauan posisi masih sangat bergantung pada koordinasi manual lewat grup chat (mis. WhatsApp).
- **Keamanan Peserta:** Pada event bersepeda jarak jauh di rute terbuka, panitia kesulitan mengetahui posisi persis peserta ketika terjadi insiden medis, kerusakan sepeda, atau ketika peserta keluar dari jalur rute resmi.
- **Validasi Hasil:** Penyelenggara membutuhkan mekanisme penentuan status finish dan ranking secara akurat dan transparan berdasarkan riwayat melewati checkpoint wajib dan kepatuhan terhadap Cut-Off Time (COT).

## Target User
1. **Super Admin:** Pengelola internal sistem lintas event. Dapat membuat event, mengelola akun admin/operator, meninjau arsip summary, dan melakukan finalisasi hasil resmi (*Official*) per kategori.
2. **Admin Event / Operator Dashboard:** Panitia pusat yang memantau keseluruhan event dari dashboard peta live (di desktop/tablet browser), menangani warning operasional, dan meng-assign GPS tracker fisik ke peserta.
3. **Panitia Lapangan (Field Staff / Checkpoint Crew):** Petugas bergerak yang memantau area tanggung jawab mereka dari mobile app (login khusus) dan memverifikasi checkpoint peserta secara manual (via scan QR atau input BIB).
4. **Peserta (Participant):** Peserta bersepeda aktif yang wajib membawa GPS tracker fisik dari panitia untuk tracking lokasi utama, serta menggunakan mobile app untuk memantau posisi sendiri, melihat rute, melihat leaderboard sementara, chat bantuan satu-ke-satu, dan memicu panggilan darurat.

## Fitur Inti MVP
- **Pelacakan Real-time Presisi Tinggi:** Pembaruan lokasi setiap **5 detik** dari GPS tracker fisik peserta dengan pengelompokan status koneksi (*Fresh*, *Delayed*, *Stale*, *Offline*, *Critical*).
- **Deteksi Keluar Jalur (Off-Route Detection):** Warning visual/suara/getar instan ke peserta dan alert di dashboard panitia jika tracker melenceng lebih dari **100 meter** dari rute GPX kategori.
- **Sistem Checkpoint & COT:** Verifikasi checkpoint berbasis radius GPS otomatis (30 meter) dipadu dengan input manual marshal di lapangan.
- **Leaderboard Live & Provisional Ranking:** Papan peringkat sementara berbasis elapsed time pasca start bersama yang dipisahkan untuk kategori aktif dan status khusus (DNS, DNF, DQ).
- **Direct Help & Emergency Alert:** Tombol *Medis Darurat* sekali tap di aplikasi mobile peserta yang langsung memicu alert Critical di dashboard admin dan dikirim ke seluruh tim medis aktif. Tombol bantuan lain (Sepeda Rusak, Sweeper, dll.) serta call redirect ke WhatsApp.
- **Data Retention & Lifecycle:** Penghapusan otomatis raw location updates dan chat log dalam **30 hari** setelah event selesai untuk menjaga privasi, sementara summary hasil disimpan permanen.

## Pertanyaan Terbuka yang Terjawab ❓
1. **Hardware apa yang dipakai?**
   - Peserta **wajib** memakai GPS tracker fisik berbasis GSM dari panitia sebagai sumber lokasi utama. Mobile app peserta hanya digunakan sebagai pendukung pemantauan rute, warning, dan komunikasi bantuan.
2. **Backend & protokol?**
   - Backend utama menggunakan **Supabase Cloud + PostgreSQL + Realtime**. Ingestion GPS tracker fisik menggunakan gateway/adapter khusus (adapter multi-protokol dengan 1 protokol pertama yang dipilih via ADR/spike).
3. **Platform dashboard & aplikasi?**
   - Dashboard admin/operator berbasis Web (dioptimalkan untuk browser desktop dan tablet). Aplikasi mobile peserta & panitia lapangan berupa aplikasi Android & iOS (dibangun dengan React Native/Expo).
4. **Skala operasional?**
   - Kapasitas awal menargetkan **50-150 peserta** ditambah sekitar **10 tracker operasional** (medis, sweeper, panitia), atau total **60-160 tracker aktif** (beban sekitar 12-32 update lokasi per detik).

## Terkait
- [[Architecture]] · [[Glossary]] · [[Current-State]]
