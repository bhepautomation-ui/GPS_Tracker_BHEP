---
title: Glossary
type: glossary
tags: [glossary, domain]
updated: 2026-07-04
---

# 📖 Glossary — Istilah Domain GPS Tracking Event App

> [!info]
> Istilah dan definisi yang digunakan dalam pengembangan sistem GPS Tracker Event App. Klik wikilink dari note lain untuk melompat ke definisi, mis. `[[Glossary#Cut-Off Time (COT)]]`.

## BIB / Nomor Peserta
Nomor identitas unik yang dikenakan secara fisik oleh peserta bersepeda. Di dalam sistem, nomor BIB digunakan sebagai identifikasi visual marker di peta, baris leaderboard, serta kredensial login aplikasi mobile (dikombinasikan dengan PIN).

## Cut-Off Time (COT)
Batas waktu absolut yang ditentukan panitia bagi peserta untuk mencapai titik kontrol (*checkpoint*) tertentu atau garis finish. Peserta yang melewati batas COT akan memicu peringatan di dashboard operator dan dievaluasi untuk status DNF.

## Did Not Start (DNS)
Status hasil bagi peserta yang terdaftar secara resmi tetapi tidak melewati garis start atau tidak mengaktifkan tracker fisiknya hingga batas waktu toleransi start berakhir.

## Did Not Finish (DNF)
Status hasil bagi peserta yang telah memulai event tetapi tidak dapat menyelesaikan rute dengan sah hingga batas akhir waktu event (misalnya karena mengundurkan diri, dievakuasi medis, sepeda rusak, atau melewati COT tanpa override positif dari panitia).

## Disqualified (DQ)
Status hasil bagi peserta yang dikeluarkan dari event oleh panitia akibat pelanggaran regulasi teknis, pemotongan rute yang disengaja, atau tindakan tidak sportif.

## Provisional vs Official
Mekanisme badge status publikasi hasil event:
- **Provisional (Sementara):** Status default hasil peserta selama event berlangsung dan sesaat setelah finish otomatis terdeteksi sebelum divalidasi manual oleh panitia.
- **Official (Resmi):** Status hasil final setelah data checkpoint, catatan COT, penalti waktu, dan laporan marshal diverifikasi serta difinalisasi secara resmi per kategori oleh Super Admin.

## Backlog / Buffer Location
Kemampuan memori internal pada perangkat GPS tracker fisik untuk menyimpan data koordinat lokasi ketika perangkat kehilangan sinyal GSM/seluler di blank spot rute. Data historis ini akan dikirimkan secara massal (*backfill*) ke server ketika perangkat kembali mendapatkan sinyal seluler.

## Offline Priority Score
Algoritma pembobotan di dashboard operator untuk mengurutkan tingkat urgensi peserta yang mengalami kehilangan kontak (*offline*). Skor dihitung berdasarkan kombinasi durasi offline, posisi koordinat terakhir (apakah dekat area rawan), sisa daya baterai perangkat, serta jarak ke checkpoint berikutnya atau garis finish.

## Geofencing & Out-of-Route
Geofencing dalam proyek ini diimplementasikan sebagai koridor toleransi di sekitar rute GPX. Jika posisi telemetri tracker terdeteksi berada di luar koridor toleransi rute (default **>100 meter**), tracker akan ditandai sebagai *Off-Route* dan memicu peringatan keluar jalur.

## Telemetry
Data berkala yang dikirim oleh perangkat tracker ke server, mencakup koordinat (latitude, longitude), waktu perekaman data (`recorded_at`), akurasi GPS, kecepatan, arah gerak (*heading*), dan tingkat daya baterai perangkat.

---

## Terkait
- [[Project-Overview]] · [[Architecture]] · [[00-INDEX]]
