---
type: prd
status: revised-draft
version: 2.0
project: GPS Tracking Event Platform
created: 2026-07-03
revised: 2026-07-22
target_event: Jakarta UCC 2026
tags:
  - gps-tracking
  - endurance-event
  - event-operations
  - safety
  - prd
---

# PRD v2.0: GPS Tracking Platform untuk Event

## 1. Ringkasan Produk

GPS Tracking Event Platform adalah sistem pemantauan posisi untuk event bersepeda jarak jauh. Sistem membantu penyelenggara memantau peserta dan unit operasional, mendeteksi kondisi yang membutuhkan perhatian, mengelola tracker fisik, memvalidasi progres peserta, serta menyediakan peta publik untuk pendukung event.

Produk awal digunakan secara internal oleh penyelenggara dan belum diposisikan sebagai SaaS atau layanan penyewaan mandiri untuk pihak ketiga.

Sumber lokasi utama peserta adalah GPS tracker fisik yang disediakan panitia. Mobile app digunakan sebagai pendamping untuk informasi event, peta peserta, peringatan, komunikasi bantuan, dan fungsi lapangan.

## 2. Informasi Dokumen

| Atribut | Nilai |
|---|---|
| Status | Revised draft untuk validasi produk dan teknis |
| Versi | 2.0 |
| Pemilik produk | Belum ditentukan |
| Event pertama | Jakarta UCC 2026 |
| Platform | Web dashboard, public tracking web, Android, iOS |
| Target kapasitas MVP | 50–150 peserta dan ±10 unit operasional |
| Sumber lokasi utama | GPS tracker fisik |
| Model penggunaan awal | Internal organizer |
| Keputusan teknis | Kandidat stack tersedia, masih membutuhkan ADR dan load test |

### Konflik data yang harus diselesaikan

Tanggal event tercatat 25–30 Oktober 2026, yang mencakup enam tanggal kalender, sedangkan durasi disebut empat hari. Jadwal resmi, waktu pembukaan tracking, waktu start setiap kategori, serta waktu penutupan tracking harus dikunci sebelum implementasi aturan event.

## 3. Visi Produk

Menjadi pusat informasi operasional event endurance yang dapat menjawab dengan cepat:

1. Di mana peserta dan unit operasional berada?
2. Seberapa segar dan dapat dipercaya data lokasinya?
3. Siapa yang membutuhkan perhatian atau bantuan?
4. Sejauh mana progres peserta terhadap rute, checkpoint, COT, dan finish?
5. Tindakan apa yang sudah dilakukan oleh panitia?
6. Informasi apa yang aman ditampilkan kepada peserta dan publik?

## 4. Masalah yang Diselesaikan

- Posisi peserta dan petugas tersebar di banyak kanal komunikasi.
- Panitia sulit membedakan peserta yang benar-benar bermasalah dari tracker yang sekadar terlambat mengirim data.
- Koordinasi bantuan bergantung pada pesan manual tanpa konteks lokasi yang konsisten.
- Pergantian tracker di lapangan berisiko memutus histori peserta.
- Validasi start, checkpoint, COT, finish, DNF, DNS, dan DQ membutuhkan audit trail.
- Keluarga dan pendukung tidak memiliki sumber tracking resmi.
- Data lokasi sensitif mudah terlihat terlalu luas bila aturan visibilitas tidak dirancang sejak awal.
- Operasional tracker sebelum start sering tidak terdokumentasi: pengisian baterai, assignment, tes sinyal, dan serah-terima.

## 5. Tujuan Produk

### 5.1 Tujuan utama

- Menyediakan pemantauan posisi hampir real-time untuk peserta dan unit operasional.
- Memberikan daftar prioritas kondisi yang membutuhkan tindakan.
- Mempertahankan integritas histori ketika sinyal hilang atau tracker diganti.
- Mendukung validasi hasil per kategori secara transparan.
- Menyediakan public tracking map yang aman dan mudah digunakan.
- Mengurangi ketergantungan pada chat manual untuk koordinasi keselamatan.

### 5.2 Sasaran terukur MVP

- Minimal 99% update lokasi valid yang diterima dapat diproses tanpa kehilangan data.
- Posisi terkini tampil di dashboard maksimal 10 detik setelah diterima server pada kondisi normal.
- Dashboard tetap responsif pada 160 tracker aktif.
- Operator dapat menemukan peserta tertentu dalam maksimal 10 detik.
- Semua alert kritis memiliki owner dan status tindak lanjut.
- Pergantian perangkat dapat dilakukan tanpa memutus identitas dan histori peserta.
- Public map tidak mengekspos nomor telepon, kontak darurat, catatan insiden, atau data internal.
- Semua perubahan hasil dan assignment perangkat dapat diaudit.

### 5.3 Non-goals MVP

- Menjadi alat timing presisi setingkat RFID atau photo finish.
- Menjamin keselamatan peserta secara otomatis.
- Menyediakan navigasi turn-by-turn penuh.
- Menjadi platform pendaftaran dan pembayaran event.
- Menjadi SaaS multi-tenant untuk organizer eksternal.
- Mendukung seluruh merek dan protokol tracker sejak hari pertama.
- Menyediakan analitik olahraga lengkap seperti platform latihan.

## 6. Prinsip Produk

1. **Safety-first, bukan false certainty.** Posisi terakhir harus selalu disertai waktu update dan status kualitas data.
2. **Current state dan history dipisahkan.** Backlog tidak boleh tampil sebagai posisi live terbaru.
3. **Tracker bukan peserta.** Identitas peserta harus tetap konsisten ketika perangkat diganti.
4. **Human-in-the-loop.** Sistem memberi rekomendasi; keputusan hasil dan tindakan lapangan tetap milik panitia.
5. **Privacy by default.** Data publik harus lebih terbatas daripada data peserta, dan data peserta lebih terbatas daripada data operator.
6. **Graceful degradation.** Ketika sinyal hilang, sistem tetap berguna melalui last known position, histori, dan prosedur eskalasi.
7. **Operational simplicity.** Fitur yang tidak membantu race control selama event tidak boleh membebani MVP.

## 7. Persona dan Hak Akses

### 7.1 Super Admin

Mengelola seluruh event, konfigurasi global, admin event, arsip, dan finalisasi resmi.

Hak utama:

- Membuat, mengubah, mengarsipkan event.
- Mengelola Admin Event.
- Membuka dan menutup event.
- Melihat seluruh data internal.
- Memfinalisasi atau membuka ulang hasil per kategori.
- Mengelola retensi dan purge.
- Melihat audit log lintas event.

### 7.2 Admin Event / Race Control

Mengoperasikan event dari dashboard.

Hak utama:

- Mengelola peserta, kategori, rute, checkpoint, COT, dan perangkat.
- Melihat live map dan device health.
- Menangani alert.
- Melakukan assignment tindakan.
- Melakukan validasi checkpoint dan hasil.
- Menyiapkan hasil provisional.
- Mengelola public map.
- Tidak dapat menerbitkan hasil Official tanpa Super Admin.

### 7.3 Panitia Lapangan

Menggunakan mobile app atau tampilan mobile web sesuai penugasan.

Hak utama:

- Melihat peserta dan unit yang relevan.
- Melihat tugas atau alert yang diberikan.
- Menghubungi race control.
- Mengonfirmasi checkpoint.
- Mengganti tracker secara fisik dan mengirim permintaan reassignment.
- Tidak memiliki akses penuh ke hasil, konfigurasi, atau seluruh data pribadi.

### 7.4 Medis, Sweeper, Marshal, dan Unit Operasional

Merupakan tracker operasional dengan jenis dan cakupan penugasan tertentu.

Hak dan visibilitas ditentukan berdasarkan:

- kategori;
- rute;
- area;
- checkpoint;
- seluruh event.

### 7.5 Peserta

Mengakses event tempat dirinya terdaftar.

Hak utama:

- Melihat posisi dan status dirinya.
- Melihat rute, checkpoint, dan COT yang relevan.
- Melihat peserta lain sesuai kebijakan event.
- Melihat leaderboard provisional.
- Menghubungi kontak operasional.
- Mengirim permintaan bantuan.
- Tidak dapat melihat data pribadi, catatan insiden, atau histori peserta lain.

### 7.6 Penonton Publik

Tidak membutuhkan akun, kecuali event dibuat privat.

Hak utama:

- Melihat peta publik event.
- Mencari BIB atau nama display.
- Melihat progres dan status publik yang diizinkan.
- Tidak dapat melihat kontak, baterai, alert, chat, atau koordinat yang dibatasi.

## 8. Model Visibilitas

Sistem memiliki tiga lapis visibilitas.

### 8.1 Internal

Hanya Super Admin, Admin Event, dan role operasional berwenang.

Contoh data:

- nomor telepon;
- kontak darurat;
- alert dan insiden;
- baterai dan kesehatan device;
- histori assignment;
- catatan override;
- data lokasi presisi;
- chat bantuan.

### 8.2 Event Participant

Hanya peserta dan panitia dalam event yang sama.

Contoh data:

- BIB;
- nama display;
- kategori;
- marker peserta yang diizinkan;
- status provisional;
- progres umum.

Baterai peserta lain tidak ditampilkan secara default karena tidak memberi nilai berarti bagi peserta dan dapat menimbulkan interpretasi keliru.

### 8.3 Public

Data minimum untuk dotwatching.

Contoh data:

- BIB;
- nama display;
- kategori;
- status publik;
- posisi yang telah melalui aturan privasi;
- progres pada rute;
- last update dalam bentuk yang disederhanakan.

### 8.4 Privacy zone dan delayed public tracking

Event dapat mengaktifkan:

- penundaan posisi publik, misalnya 2–15 menit;
- pembulatan posisi;
- penyembunyian area start, finish, penginapan, atau lokasi sensitif;
- privacy zone peserta pada periode tertentu;
- penyembunyian peserta dari public map berdasarkan kebijakan event.

Data internal tetap tersedia bagi race control.

## 9. Ruang Lingkup

## 9.1 MVP P0: Wajib untuk event pertama

### Event setup

- Membuat satu atau lebih event internal.
- Membuat kategori dan mengaitkan rute.
- Import dan validasi GPX.
- Membuat start, finish, checkpoint, COT, dan area sensitif.
- Import peserta melalui CSV.
- Menetapkan BIB, kategori, nama display, dan kontak darurat.
- Membuat akun admin dan panitia lapangan.
- Menentukan kebijakan visibilitas event.

### Device fleet management

- Registrasi device identifier, IMEI, SIM, vendor, model, dan protokol.
- Status perangkat: Available, Assigned, Ready, Active, Offline, Faulty, Lost, Returned, Retired.
- Assignment dan reassignment perangkat.
- Riwayat assignment.
- Pemeriksaan baterai dan ping terakhir.
- Checklist persiapan perangkat.
- Tracker cadangan.
- Serah-terima dan pengembalian perangkat.
- Remote command bila didukung vendor: interval, restart, ping, dan mode tracking.

### Location ingestion

- Mendukung satu adapter protokol tracker pada MVP.
- Memvalidasi identitas dan autentikasi perangkat.
- Menerima lokasi, timestamp perangkat, waktu server, kecepatan, heading, baterai, akurasi, dan sequence number jika tersedia.
- Menangani duplikat, out-of-order, backlog, payload rusak, dan timestamp tidak masuk akal.
- Memisahkan current position dan historical positions.
- Menormalisasi seluruh update ke format internal.
- Menyimpan raw payload secara terbatas untuk debugging.

### Race-control dashboard

- Live map seluruh tracker.
- Daftar tracker dengan pencarian dan filter.
- Status freshness.
- Panel device health.
- Detail peserta dan perangkat.
- Route progress.
- Checkpoint dan COT.
- Alert workflow.
- Reassignment perangkat.
- Timeline/replay internal.
- Audit log operasional.

### Alert dan incident workflow

- Off-route.
- Delayed, stale, offline, dan critical offline.
- Emergency help.
- Medical help.
- Mechanical issue.
- Lost/off-route request.
- Sweeper/evacuation request.
- COT approaching dan COT passed.
- Device low battery.
- Device assignment mismatch.
- Impossible movement atau data anomali.
- Checkpoint missing.

### Mobile app peserta

- Aktivasi melalui QR/link.
- Login ulang dengan BIB + PIN.
- Informasi event.
- Peta diri dan rute.
- Status on-route/off-route.
- Checkpoint dan COT.
- Kontak operasional.
- Bantuan cepat.
- Chat satu-ke-satu.
- WhatsApp Call redirect.
- Leaderboard provisional.
- Consent dan privacy notice.

### Mode panitia lapangan

- Login khusus.
- Peta area atau tugas yang relevan.
- Konfirmasi checkpoint.
- Scan QR/BIB atau pilih dari daftar.
- Melihat detail tugas.
- Menghubungi race control.
- Melaporkan pergantian tracker.
- Menerima assignment alert.

### Public tracking map

- Halaman web responsif.
- Peta rute dan peserta.
- Cari BIB atau nama display.
- Filter kategori.
- Informasi progres dasar.
- Status peserta publik.
- Last updated yang disederhanakan.
- Kebijakan delay dan privacy zone.
- Halaman dapat dibagikan.
- Embed iframe dipertimbangkan bila aman dan stabil.

### Results

- Finished, DNF, DNS, dan DQ.
- Provisional dan Official.
- Ranking per kategori.
- Penalti waktu manual.
- Override dengan alasan.
- Finalisasi per kategori.
- Reopen dan revision history.
- Export CSV, XLSX, dan PDF resmi.

## 9.2 P1: Setelah MVP stabil

- Event replay untuk publik.
- Race flow visualization.
- Heatmap dan stopped-time analytics.
- Surface type pada rute.
- Weather layer.
- Sponsor placement.
- Social media feed.
- Participant favorites.
- Notifikasi push.
- Multi-language.
- Offline cache peta mobile.
- Automated ETA yang lebih akurat.
- Integrasi tracker satelit.
- API dan webhook eksternal.
- White-label public map.

## 9.3 Out of scope

- Navigasi turn-by-turn penuh.
- Payment dan ticketing.
- Timing resmi presisi tinggi.
- Marketplace tracker.
- Self-service organizer.
- Multi-tenant billing.
- Chat sosial antar peserta.
- Live video.
- Integrasi seluruh tracker tanpa adapter yang disetujui.
- AI untuk keputusan medis atau diskualifikasi.

## 10. Lifecycle Event

### 10.1 Draft

- Event dibuat.
- Kategori dan rute disiapkan.
- Data peserta dapat diimpor.
- Belum ada tracking publik.

### 10.2 Device Preparation

- Device diregistrasi.
- SIM dan jaringan diuji.
- Interval tracking ditetapkan.
- Baterai diisi.
- Firmware dan clock diperiksa.
- Device dipasangkan dengan peserta.
- Label fisik ditempel.
- Spare tracker disiapkan.

### 10.3 Simulation / Rehearsal

- Panitia menjalankan simulasi dengan tracker uji.
- Dashboard, alert, checkpoint, COT, public map, chat, dan pergantian device diuji.
- Data simulasi diberi label dan dapat dibersihkan tanpa memengaruhi data event.

### 10.4 Ready to Start

Sebuah tracker dianggap Ready bila:

- assignment valid;
- ping terakhir masih dalam ambang;
- baterai memenuhi minimum;
- identitas device sesuai;
- rute dan kategori tersedia;
- tidak ada konflik assignment.

### 10.5 Live

- Tracking resmi dimulai.
- Dashboard dan public map aktif.
- Alert dan checkpoint berjalan.
- Perubahan konfigurasi kritis dibatasi dan diaudit.

### 10.6 Paused / Neutralized

Digunakan ketika event dihentikan sementara.

- Lokasi tetap dapat diterima.
- Ranking dan elapsed time mengikuti aturan event.
- Public map menampilkan status event.
- Pengaruh terhadap COT harus ditentukan panitia.

### 10.7 Finished

- Penerimaan lokasi dapat tetap berjalan selama masa pengumpulan device.
- Hasil masih Provisional.
- Data menunggu validasi.

### 10.8 Official

- Hasil kategori telah difinalisasi.
- PDF resmi dapat diterbitkan.
- Perubahan membutuhkan reopen dan revision log.

### 10.9 Archived

- Raw data dan chat mengikuti retensi.
- Summary dan hasil resmi disimpan.
- Public map dapat tetap tersedia dalam mode arsip sesuai kebijakan.

## 11. Functional Requirements

## 11.1 Event Management

- Event memiliki nama, deskripsi, lokasi, timezone, periode tracking, status, dan kebijakan privasi.
- Event dapat berupa race atau non-race.
- Event memiliki satu atau beberapa kategori.
- Setiap kategori dapat memiliki waktu start, rute, checkpoint, COT, dan aturan hasil berbeda.
- Start dan finish dapat bersama atau berbeda per kategori.
- Sistem harus menggunakan timezone event secara konsisten.
- Semua perubahan konfigurasi saat event Live harus diaudit.

## 11.2 Route Management

- Sistem menerima GPX.
- GPX divalidasi terhadap format, jumlah titik, geometry, dan kemungkinan self-intersection.
- Rute memiliki versi.
- Perubahan rute setelah assignment peserta menghasilkan versi baru.
- Peserta dan histori harus tetap terkait dengan versi rute yang berlaku.
- Sistem menghitung jarak kumulatif sepanjang polyline.
- Sistem dapat memproyeksikan lokasi peserta ke titik terdekat pada rute.
- Progress tidak hanya menggunakan jarak garis lurus ke finish.
- Off-route tolerance dapat berbeda per segmen.
- Sistem mendukung exclusion zone agar persimpangan atau jalan paralel tidak memicu alert palsu.

## 11.3 Start dan Finish Detection

Deteksi start/finish menggunakan kombinasi:

- masuk radius;
- crossing line;
- arah pergerakan;
- timestamp;
- minimum speed opsional;
- validasi manual.

Sistem harus mencegah:

- start terdeteksi saat peserta berada dekat lokasi sebelum waktu start;
- finish ganda;
- finish terdeteksi dari sisi yang salah;
- backlog lama mengubah status tanpa review.

Deteksi otomatis menghasilkan rekomendasi Provisional.

## 11.4 Checkpoint dan COT

- Checkpoint memiliki urutan, radius, waktu buka, COT, dan metode verifikasi.
- Metode: GPS, manual, QR/BIB, atau gabungan.
- Sistem menyimpan sumber verifikasi.
- GPS checkpoint harus mempertimbangkan dwell time opsional agar peserta benar-benar singgah.
- Backlog dapat memperbaiki checkpoint secara historis.
- COT menghasilkan status approaching, passed, reviewed, dan waived.
- COT tidak otomatis mengubah status peserta menjadi DNF atau DQ.

## 11.5 Participant and Tracker Identity

- Participant adalah entitas orang.
- Tracking Device adalah perangkat fisik.
- Device Assignment menghubungkan keduanya dalam periode tertentu.
- Pergantian device tidak membuat peserta baru.
- Satu device hanya boleh aktif untuk satu tracker identity pada waktu yang sama.
- Konflik assignment harus diblokir atau membutuhkan override terotorisasi.

## 11.6 Location Ingestion

Setiap update normalisasi minimal berisi:

- event_id;
- participant_or_unit_id;
- device_id;
- latitude;
- longitude;
- recorded_at;
- received_at;
- speed;
- heading;
- battery;
- accuracy;
- source;
- sequence;
- is_backfill;
- validation_status.

Validasi meliputi:

- rentang koordinat;
- timestamp masa depan;
- timestamp terlalu lama;
- duplikasi;
- sequence;
- kecepatan tidak masuk akal;
- lonjakan lokasi;
- device tidak dikenal;
- assignment tidak aktif.

Update invalid disimpan terbatas untuk debugging tetapi tidak mengubah current position.

## 11.7 Current Position

Current position hanya diperbarui bila update:

- valid;
- lebih baru daripada current state menurut recorded_at dan aturan sequence;
- berasal dari assignment aktif;
- tidak diklasifikasikan sebagai backlog yang lebih lama.

Dashboard menampilkan:

- recorded time;
- received time;
- age;
- freshness;
- source;
- accuracy bila tersedia.

## 11.8 Freshness

Default awal:

| Status | Umur data |
|---|---:|
| Fresh | ≤15 detik |
| Delayed | >15–60 detik |
| Stale | >1–5 menit |
| Offline | >5–15 menit |
| Critical | >15 menit |

Ambang dapat dikonfigurasi per event atau per jenis unit.

Status tidak boleh hanya disampaikan dengan warna.

## 11.9 Tracking Interval

Interval target tidak dibuat tetap 5 detik untuk seluruh kondisi.

Event dapat menentukan:

- active interval;
- stopped interval;
- pre-start interval;
- post-finish interval;
- low-battery interval;
- emergency interval.

Rekomendasi awal:

- peserta bergerak: 5–15 detik;
- peserta berhenti: 30–60 detik;
- unit medis/sweeper aktif: 5–10 detik;
- setelah finish: 30–120 detik.

Nilai final bergantung pada tracker, jaringan, baterai, dan biaya data.

## 11.10 Route Progress dan ETA

- Progress dihitung dari proyeksi posisi terhadap rute.
- Sistem harus menangani rute loop dan out-and-back.
- Progress dapat memakai checkpoint terakhir untuk menghindari lompatan ke segmen yang salah.
- ETA harus diberi label estimasi.
- ETA tidak ditampilkan bila data terlalu stale atau progres ambigu.
- Average speed dibedakan antara moving average dan overall average.

## 11.11 Movement Status

Status awal:

- Moving;
- Stopped;
- Unknown.

Stopped ditentukan berdasarkan kecepatan, perpindahan, dan durasi minimum, bukan satu titik GPS.

Durasi stopped tidak otomatis berarti insiden.

## 11.12 Alert Rules

### Alert types

- Emergency Medical.
- Medical Help.
- Mechanical.
- Lost/Off-route.
- Sweeper/Evacuation.
- Other Help.
- Off-route detection.
- Checkpoint missing.
- COT approaching.
- COT passed.
- Delayed/Stale/Offline/Critical.
- Low battery.
- Device fault.
- Assignment conflict.
- Impossible movement.
- Data ingestion failure.

### Severity

- Info.
- Warning.
- Critical.

### Workflow

- New.
- Acknowledged.
- Assigned.
- In Progress.
- Resolved.
- Dismissed.

Setiap perubahan menyimpan actor, waktu, catatan, dan alasan.

Alert yang terulang membuat occurrence baru atau memperbarui occurrence aktif sesuai aturan deduplikasi.

## 11.13 Emergency Help

Tombol Medis Darurat:

- satu tap;
- tidak membutuhkan pengetikan;
- menyertakan posisi terakhir, freshness, BIB, kategori, waktu, dan baterai jika tersedia;
- membuat alert Critical;
- masuk ke race control;
- diteruskan kepada medis aktif dan unit relevan sesuai routing;
- menampilkan konfirmasi bahwa permintaan telah dikirim;
- tidak menjanjikan bantuan telah tiba.

Jika perangkat peserta tidak memiliki data, sistem menggunakan last known tracker position dengan label jelas.

## 11.14 Chat

- Chat satu-ke-satu antara peserta dan kontak operasional.
- Sistem message digunakan untuk status alert dan assignment.
- Peserta dapat membagikan lokasi.
- Delivery, sent, dan read state dibedakan.
- Chat harus tetap dapat dibuka ketika realtime terputus, dengan status koneksi.
- Attachment media tidak termasuk MVP.
- Chat mengikuti retensi event.

## 11.15 Device Fleet Management

Device detail:

- identifier;
- IMEI;
- SIM;
- vendor/model;
- firmware;
- protocol;
- battery;
- last ping;
- network status;
- assignment;
- physical label;
- condition;
- return status.

Checklist:

- charged;
- configured;
- network tested;
- clock valid;
- assigned;
- labelled;
- handed over;
- returned.

Dashboard menyediakan:

- Ready to Start;
- Not Ready;
- Low Battery;
- No Recent Ping;
- Assignment Conflict;
- Spare;
- Faulty;
- Missing Return.

## 11.16 Public Tracking Map

Public map harus:

- mobile-friendly;
- tidak membutuhkan aplikasi;
- memiliki pencarian peserta;
- memfilter kategori;
- membedakan status peserta;
- menampilkan rute;
- menampilkan legenda;
- menampilkan status event;
- menggunakan aturan delay/privacy;
- tetap usable pada koneksi lambat;
- memiliki lightweight mode.

Public map tidak menampilkan:

- nomor telepon;
- kontak darurat;
- baterai;
- alert internal;
- chat;
- alasan DNF/DQ;
- catatan override;
- posisi medis yang dinyatakan rahasia;
- lokasi presisi pada privacy zone.

## 11.17 Mobile Map Peserta

Default:

- fokus pada peserta sendiri;
- rute kategori sendiri;
- checkpoint dan COT sendiri;
- peserta kategori sendiri bila visibility diaktifkan;
- unit operasional relevan.

Peserta dapat memilih kategori lain bila kebijakan event mengizinkan.

Informasi peserta lain dibatasi pada:

- BIB;
- nama display;
- kategori;
- status publik;
- progres;
- last updated yang disederhanakan.

## 11.18 Results and Ranking

Status:

- Not Started;
- Started;
- Finished;
- DNS;
- DNF;
- DQ.

Publication:

- Provisional;
- Official.

Ranking per kategori menggunakan adjusted elapsed time setelah:

- start tervalidasi;
- finish tervalidasi;
- checkpoint wajib;
- keputusan COT;
- penalti;
- override.

Elapsed time harus didefinisikan jelas:

- gun time;
- chip-like individual start time; atau
- kategori-specific rule.

MVP tidak boleh memakai istilah “waktu tercepat” tanpa mendefinisikan sumber waktu start.

## 11.19 Replay

Replay internal:

- memilih rentang waktu;
- play/pause;
- speed control;
- filter peserta, kategori, role, atau status;
- membedakan update asli dan backfill;
- menunjukkan gap data;
- tidak mengubah hasil live.

## 11.20 Export

CSV/XLSX:

- peserta;
- kategori;
- hasil;
- checkpoint;
- COT;
- penalti;
- publication status.

PDF resmi:

- identitas event;
- kategori;
- versi hasil;
- hasil Official;
- checkpoint/COT ringkas;
- waktu export;
- nama dan jabatan pengesah;
- nomor revisi;
- hash atau identifier dokumen.

## 12. Non-Functional Requirements

## 12.1 Performance

- 160 tracker aktif.
- Baseline 5–15 detik menghasilkan sekitar 11–32 update per detik.
- Dashboard dapat memproses burst backlog tanpa membekukan live map.
- Map update menggunakan batching atau throttling.
- Pencarian tracker merespons dalam <1 detik untuk target MVP.
- Public map harus memiliki mode ringan.

## 12.2 Availability

Target MVP selama event Live:

- dashboard dan ingestion availability: 99.5%;
- current position tetap tersedia bila realtime channel terputus;
- dashboard dapat fallback ke polling;
- status koneksi terlihat jelas.

## 12.3 Reliability

- Ingestion bersifat idempotent.
- Update tidak hilang karena reconnect.
- Backfill diproses terpisah dari current position.
- Assignment history tidak boleh tertimpa.
- Semua keputusan hasil memiliki audit trail.
- Scheduled purge memiliki log dan retry.

## 12.4 Security

- TLS untuk seluruh koneksi.
- Endpoint tracker memakai device credential atau mekanisme autentikasi vendor.
- Rate limiting dan payload size limit.
- Secrets disimpan di secret manager.
- PIN peserta di-hash.
- QR activation sekali pakai atau kedaluwarsa.
- Role-based access control.
- Row-level isolation antar event.
- Admin sensitif memakai MFA bila tersedia.
- Audit log tidak dapat diedit oleh operator biasa.

## 12.5 Privacy

- Consent menyebut siapa yang melihat lokasi.
- Tracking hanya aktif pada periode yang disetujui.
- Public visibility dapat dimatikan.
- Data presisi dibatasi berdasarkan role.
- Download data pribadi dibatasi.
- Data purge otomatis dan dapat diaudit.
- Screenshot dan screen recording tidak dapat sepenuhnya dicegah; kebijakan harus menjelaskan keterbatasan ini.

## 12.6 Accessibility

- Tidak mengandalkan warna saja.
- Kontras memadai.
- Target sentuh mobile cukup besar.
- Peta memiliki daftar alternatif untuk informasi kritis.
- Alert kritis dapat dibaca pembaca layar.
- Bahasa sederhana untuk status keselamatan.

## 12.7 Observability

Metrics minimal:

- update per second;
- accepted/rejected payload;
- ingestion latency;
- realtime latency;
- active/offline trackers;
- backlog size;
- database errors;
- alert creation rate;
- push/chat delivery failures;
- map client connection status.

Log harus memiliki correlation ID dari ingestion hingga update dashboard.

## 13. Data Model Konseptual

Entitas inti:

- Event
- Event Category
- Route
- Route Version
- Route Segment
- Checkpoint
- Participant
- Operational Unit
- Tracking Device
- Device Assignment
- Location Update
- Current Position
- Participant Progress
- Checkpoint Passage
- Result
- Penalty
- Alert
- Alert Occurrence
- Incident
- Chat Thread
- Chat Message
- Event Contact
- User
- Role Assignment
- Consent
- Public Visibility Policy
- Audit Log
- Export Document

### Pemisahan wajib

- Participant tidak boleh digabung dengan Tracking Device.
- Location Update tidak boleh menjadi satu-satunya sumber current state.
- Alert tidak boleh digabung dengan incident.
- Result tidak boleh disimpan hanya sebagai field pada metrics.
- Route harus memiliki version.
- Public profile harus dipisahkan dari private participant data.

## 14. Retensi Data

| Data | Retensi awal |
|---|---|
| Raw location updates | Event + 30 hari |
| Raw device payload debugging | 7–14 hari |
| Chat detail | Event + 30 hari |
| Alert dan incident detail | 90 hari atau sesuai kebijakan |
| Audit log | Minimal 1 tahun |
| Official results | Permanen |
| Event summary | Permanen |
| Device fleet history | Selama perangkat digunakan |
| Consent record | Sesuai kebutuhan audit/legal |

Retensi alert, incident, audit, dan consent tidak boleh otomatis disamakan dengan raw location karena kebutuhan auditnya berbeda.

## 15. Candidate Screens

### 15.1 Race-control dashboard

- Event status bar.
- Connection health.
- Main map.
- Tracker list.
- Device readiness.
- Alert queue.
- Selected participant panel.
- Checkpoint/COT panel.
- Timeline/replay.
- Incident detail.
- Assignment controls.
- Result validation.

### 15.2 Event setup

- General event.
- Categories.
- Route import and validation.
- Checkpoints/COT.
- Participants import.
- Device inventory.
- Assignments.
- Visibility policy.
- Public map configuration.
- Alert rules.
- Team access.

### 15.3 Device preparation

- Scan device.
- Battery.
- Ping.
- Assignment.
- Label.
- Checklist.
- Handover.
- Spare tracker.
- Return status.

### 15.4 Participant mobile

- Home/status.
- My map.
- Route/checkpoints.
- Leaderboard.
- Contacts.
- Help.
- Chat.
- Settings/consent.

### 15.5 Field staff mobile

- Assignment.
- Map.
- Task list.
- Checkpoint scan.
- Participant lookup.
- Device replacement report.
- Contact race control.

### 15.6 Public map

- Event header.
- Search.
- Category filter.
- Map/list toggle.
- Selected participant.
- Route and checkpoints.
- Event status.
- Privacy and last-update notice.
- Lightweight mode.

## 16. Acceptance Criteria P0

### Event setup

- Admin dapat membuat event, kategori, rute, checkpoint, dan COT.
- GPX invalid ditolak dengan pesan yang dapat ditindaklanjuti.
- Peserta dapat diimpor melalui CSV dengan laporan baris gagal.
- Perubahan rute menghasilkan version baru.

### Device readiness

- Device dapat diregistrasi dan di-assign.
- Konflik assignment terdeteksi.
- Status Ready to Start dapat dihitung.
- Tracker dapat diganti tanpa kehilangan histori peserta.
- Riwayat assignment dapat diaudit.

### Ingestion

- Payload valid memperbarui historical update.
- Payload terbaru memperbarui current position.
- Payload duplikat tidak membuat duplikasi.
- Backfill tidak menimpa current position.
- Device tidak dikenal ditolak dan dicatat.
- Burst backlog tidak menghentikan live update.

### Dashboard

- 160 tracker dapat ditampilkan.
- Pencarian berdasarkan BIB/nama/device berfungsi.
- Freshness terlihat dengan teks dan ikon.
- Operator dapat membuka detail tracker.
- Alert dapat di-acknowledge, assign, in-progress, dan resolve.
- Semua perubahan alert tercatat.

### Route and progress

- Posisi dapat diproyeksikan ke rute.
- Off-route alert tidak dibuat dari satu titik buruk.
- Start/finish ganda dicegah.
- Checkpoint GPS dan manual menyimpan sumber.
- COT warning tidak otomatis mengubah hasil.

### Participant app

- Aktivasi QR/link dan login BIB+PIN berfungsi.
- Peserta dapat melihat dirinya dan rute.
- Help request menyertakan konteks lokasi.
- Medis Darurat membuat alert Critical.
- Peserta tidak dapat melihat data event lain.

### Public map

- Dapat dibuka tanpa login untuk event publik.
- Cari peserta dan filter kategori berfungsi.
- Delay/privacy policy diterapkan.
- Tidak ada data privat pada payload public API.
- Lightweight mode dapat digunakan.

### Results

- Hasil dapat dibuat Provisional.
- Hanya Super Admin dapat mengubah kategori menjadi Official.
- Reopen membuat revision baru.
- Export Official mencantumkan revision dan approver.

### Data lifecycle

- Purge raw location dan chat berjalan sesuai jadwal.
- Official results tidak ikut terhapus.
- Purge menghasilkan audit record.

## 17. Metrics Produk dan Operasional

### Product metrics

- Persentase peserta berhasil diaktivasi.
- Persentase tracker Ready to Start.
- Persentase peserta memiliki data Fresh selama event.
- Jumlah alert per tipe.
- Median waktu acknowledge alert Critical.
- Median waktu resolve alert.
- Jumlah tracker replacement.
- Public map unique visitors.
- Search success rate pada public map.

### System metrics

- Ingestion success rate.
- P95 ingestion latency.
- P95 dashboard update latency.
- Duplicate rate.
- Invalid payload rate.
- Backlog volume.
- Realtime disconnect rate.
- Database CPU/storage growth.
- Public API latency.

## 18. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Sinyal GSM hilang | Posisi tidak live | Last known position, freshness, buffer/backfill, prosedur eskalasi |
| Baterai tracker habis | Tracking berhenti | Readiness check, low-battery alert, interval adaptif, spare tracker |
| GPS drift | Off-route palsu | Multiple-point confirmation, accuracy filter, segment tolerance |
| Tracker tertukar | Histori salah | Scan assignment, label fisik, conflict detection, audit |
| Backlog menimpa live | Peta mundur | Pisahkan current state dan history |
| GPX bermasalah | Progress salah | GPX validation, route versioning, rehearsal |
| Public map membocorkan lokasi | Risiko privasi | Delay, privacy zone, payload khusus publik |
| Supabase realtime kewalahan | Update terlambat | Load test, batching, fallback polling, ingestion service terpisah |
| OSM public tiles diblokir | Peta gagal | Provider produksi, cache, usage monitoring |
| Operator overload | Alert terabaikan | Deduplication, priority scoring, assignment, runbook |
| Hasil otomatis keliru | Sengketa | Provisional, human validation, audit trail |
| Event berhenti sementara | Ranking tidak konsisten | State Paused/Neutralized dan aturan elapsed time |
| App peserta tidak aktif | Komunikasi gagal | Tracker fisik tetap sumber utama, SMS/WhatsApp fallback operasional |
| Vendor tracker berubah | Integrasi gagal | Adapter boundary, contract tests, raw payload fixture |

## 19. Keputusan Teknis yang Memerlukan ADR

1. Tracker dan protokol pertama.
2. Ingestion gateway: Supabase Edge Function, service terpisah, atau message broker.
3. Realtime transport dashboard.
4. Penyimpanan geospatial dan extension PostGIS.
5. Algoritma map matching dan route progress.
6. Map SDK dan production tile provider.
7. Push notification provider.
8. Chat implementation.
9. Public map caching dan traffic strategy.
10. Data purge dan archive process.
11. Device remote command support.
12. Observability stack.

## 20. Candidate Architecture

Kandidat awal:

- Dashboard: React + Vite.
- Mobile: React Native + Expo.
- Database/Auth: PostgreSQL + Supabase.
- Geospatial: PostGIS.
- Ingestion service: service terpisah atau Edge Function sesuai protokol.
- Current state cache: PostgreSQL table teroptimasi atau Redis jika dibutuhkan.
- Realtime: Supabase Realtime atau custom WebSocket.
- Queue: dipertimbangkan untuk backlog, alert evaluation, dan export.
- Map web: Leaflet atau MapLibre.
- Map mobile: MapLibre-compatible SDK.
- Deployment: Vercel untuk dashboard/public map, Supabase untuk data, service ingestion pada runtime yang mendukung koneksi/protokol tracker.
- File storage: Supabase Storage.
- Monitoring: error tracking, structured logs, metrics, uptime checks.

Public OpenStreetMap tile server tidak digunakan sebagai tile provider produksi event bertrafik tinggi.

## 21. Open Questions

### Product

- Apakah public map wajib tersedia pada event pertama?
- Apakah posisi publik harus real-time atau delayed?
- Apakah peserta benar-benar perlu melihat seluruh peserta lintas kategori?
- Apakah baterai peserta lain perlu terlihat oleh peserta?
- Apakah chat in-app wajib untuk P0, atau bantuan terstruktur cukup?
- Apakah start menggunakan gun time atau waktu individual?
- Bagaimana aturan neutralization/pause?
- Siapa pemilik produk dan siapa incident commander?

### Event

- Jadwal final Jakarta UCC.
- Daftar kategori.
- GPX final dan versi cadangan.
- Checkpoint dan COT.
- Start/finish geometry.
- Coverage GSM rute.
- Jumlah tracker dan spare.
- SOP distribusi dan pengembalian.
- Kebijakan peserta yang kehilangan tracker.
- Kebijakan public privacy.

### Technical

- Model tracker dan protokol.
- Apakah tracker mendukung remote interval, battery, buffer, dan sequence?
- Kapasitas data plan SIM.
- Jenis koneksi protokol: HTTP, TCP, UDP, MQTT, atau vendor API.
- Load test target.
- Provider tile.
- Push notification.
- App store review timeline.

## 22. Go/No-Go Checklist Event Pertama

Event tidak boleh masuk status Live sebelum:

- Product Owner ditetapkan.
- Jadwal dan timezone dikunci.
- GPX tervalidasi.
- Start/finish/checkpoint diuji.
- Seluruh device terdaftar.
- Minimal 95% device Ready to Start.
- Spare tracker tersedia.
- Simulasi ingestion dan backlog berhasil.
- Simulasi tracker replacement berhasil.
- Alert Critical berhasil diteruskan.
- Public privacy diuji.
- Dashboard load test lulus.
- SOP incident tersedia.
- On-call dan escalation contact ditetapkan.
- Backup internet race control tersedia.
- Prosedur manual ketika sistem gagal tersedia.
- Retensi dan consent disetujui.

## 23. Definition of Done MVP

MVP dianggap selesai ketika:

1. P0 acceptance criteria lulus.
2. Load test 160 tracker lulus.
3. Rehearsal end-to-end lulus.
4. Security dan privacy review selesai.
5. Runbook operasional tersedia.
6. Data purge diuji.
7. Device replacement diuji.
8. Public map diuji pada koneksi lambat.
9. Hasil Provisional dan Official dapat diterbitkan.
10. Semua open issue kritis telah ditutup atau memiliki mitigasi tertulis.

## 24. Dokumentasi Turunan yang Wajib Dibuat

- Architecture Overview.
- Data Model.
- API Contract.
- Tracker Protocol Adapter Specification.
- Alert Rules Matrix.
- Role and Permission Matrix.
- Public Visibility Matrix.
- Event Operations Runbook.
- Device Preparation SOP.
- Incident Response SOP.
- Result Validation SOP.
- Privacy Notice.
- Test Plan.
- Load Test Plan.
- ADR collection.
- Release checklist.
