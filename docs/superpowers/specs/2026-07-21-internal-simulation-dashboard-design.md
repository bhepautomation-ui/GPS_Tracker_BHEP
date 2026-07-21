# Desain Demo Internal Dashboard Simulasi GPS

Tanggal: 2026-07-21  
Status: Disetujui pengguna; implementation plan tersedia

## 1. Tujuan

Membangun demo internal dashboard monitoring GPS berbasis data simulasi yang dapat menunjukkan
alur monitoring lengkap tanpa bergantung pada Supabase atau perangkat GPS fisik. Demo harus
dapat diulang, mudah dikontrol saat presentasi, dan menjadi acuan visual bagi aplikasi React
Native yang akan dibangun terpisah.

## 2. Batasan Tahap Demo

Termasuk:

- Dashboard monitoring desktop dengan pendekatan hybrid map-first.
- Simulasi 20–30 tracker di sepanjang satu rute event.
- Status tracker, live marker, trail, KPI, dan alert operasional.
- Kontrol Play/Pause, kecepatan 1x/2x/5x/10x, trigger off-route, trigger emergency, dan reset.
- Workflow alert: New, Acknowledged, In Progress, Resolved.
- Design token dan pola interaksi yang terdokumentasi sebagai acuan React Native.
- Pengujian simulator, komponen utama, dan alur demo lengkap.

Tidak termasuk pada tahap ini:

- Integrasi Supabase Realtime.
- Login dan autentikasi pengguna.
- Adapter protokol GPS fisik.
- Implementasi aplikasi React Native.
- Leaderboard resmi, ekspor PDF, chat, dan finalisasi hasil.

## 3. Pendekatan Teknis

Gunakan simulator lokal dengan data-source adapter. Dashboard hanya berinteraksi dengan kontrak
data umum, bukan langsung dengan simulator. Pada tahap berikutnya, implementasi adapter dapat
diganti dengan Supabase Realtime tanpa merombak komponen UI.

```text
Simulation Scenario
        ↓
Simulation Engine
        ↓ virtual tick
Simulation Data Source Adapter
        ↓
Dashboard Store
        ├── Map
        ├── Tracker Panel
        ├── Alert Panel
        └── KPI Summary
```

Waktu simulasi harus terpisah dari waktu sistem. Skenario memakai seed tetap agar urutan dan
hasil demo dapat diulang setelah reset.

## 4. Struktur UI Desktop

```text
┌ Event / Status / Waktu Simulasi ───── Play  Speed  Trigger  Reset ┐
├──────────────┬────────────────────────────────┬───────────────────┤
│ Tracker      │                                │ Alert Operasional │
│ Search       │          LIVE MAP              │ Critical          │
│ Filters      │     marker + route + trail     │ Warning           │
│ Status list  │                                │ workflow tindakan │
├──────────────┴────────────────────────────────┴───────────────────┤
│ KPI: Online | Off-route | Emergency | Finished | Avg freshness   │
└───────────────────────────────────────────────────────────────────┘
```

### Header

- Nama event dan status demo.
- Waktu virtual simulasi.
- Indikator Play, Paused, Finished, atau Error.
- Kontrol simulator yang selalu mudah ditemukan.

### Panel Tracker

- Pencarian berdasarkan BIB atau nama.
- Filter kategori dan status telemetri.
- BIB, nama, freshness, baterai, kecepatan, dan posisi terakhir.
- Memilih tracker memfokuskan peta dan menampilkan trail-nya.

### Live Map

- Rute event, checkpoint, dan marker tracker.
- Warna marker mengikuti status telemetri.
- Tracker terpilih memiliki penekanan visual dan trail.
- Marker bergerak tanpa menggeser viewport pengguna secara paksa.

### Panel Alert

- Diurutkan berdasarkan severity lalu waktu terbaru.
- Menampilkan tracker, jenis kejadian, waktu, dan posisi.
- Workflow New → Acknowledged → In Progress → Resolved.
- Emergency selalu mendapat prioritas visual tertinggi.

### KPI Bar

- Tracker online.
- Tracker delayed/offline.
- Tracker off-route.
- Emergency aktif.
- Peserta selesai.

## 5. Acuan React Native

Mobile bukan salinan layout desktop. Design token dan hirarki informasi digunakan bersama,
sedangkan pola navigasi disesuaikan:

- Peta menjadi layar utama.
- Tracker dan alert menjadi tab atau bottom sheet.
- Header dipadatkan menjadi konteks event dan status.
- Hover desktop selalu memiliki padanan tap atau long-press.
- Kontrol simulasi masuk developer/demo panel dan tidak muncul pada UI produksi peserta.
- Warna status, ikon, tipografi, istilah, radius, dan spacing didokumentasikan sebagai token.

## 6. State dan Penanganan Error

Setiap komponen utama harus memiliki state loading, empty, normal, warning/error, stale/offline,
paused, serta finished/reset.

- Payload simulator divalidasi sebelum masuk store.
- Kesalahan satu tracker tidak menghentikan seluruh simulasi.
- Jika tile map gagal dimuat, panel tracker, alert, dan kontrol tetap berfungsi.
- Reset membatalkan semua timer aktif dan mengembalikan seed awal tanpa duplikasi event.
- Simulator lokal tidak membaca atau memerlukan kredensial Supabase.

## 7. Backlog Prioritas

### Tahap 0 — Baseline dan Guardrail

1. Tetapkan versi Node dan perintah install, build, test, lint, serta dev untuk dashboard.
2. Tambahkan struktur test dan pemeriksaan typecheck pada workflow lokal.
3. Pastikan dashboard berjalan tanpa `.env` dan tanpa koneksi Supabase.
4. Dokumentasikan cara menjalankan demo dari kondisi repository bersih.

Kriteria selesai: dashboard dapat dibangun dan dijalankan secara konsisten; kegagalan dasar
terdeteksi sebelum pekerjaan UI berikutnya.

### Tahap 1 — Fondasi Desain dan Shell Responsif

1. Definisikan design token: warna, tipografi, spacing, radius, shadow, status, dan severity.
2. Pecah shell menjadi Header, TrackerPanel, MapWorkspace, AlertPanel, KPIBar, dan
   SimulationControls.
3. Buat layout desktop lebar, laptop, dan tablet tanpa data nyata.
4. Buat state loading, empty, paused, dan error untuk setiap area.
5. Catat pemetaan token dan pola interaksi untuk React Native.

Kriteria selesai: seluruh layout dan state dapat ditinjau menggunakan data statis; tidak ada
komponen yang bergantung pada simulator atau Supabase.

### Tahap 2 — Kontrak Data dan Simulation Engine

1. Definisikan tipe Scenario, SimulatedTracker, PositionUpdate, TrackerMetrics, Alert, dan KPI.
2. Buat data-source interface yang dapat diimplementasikan simulator maupun Supabase.
3. Buat virtual clock dengan Play/Pause dan kecepatan 1x/2x/5x/10x.
4. Buat seeded route serta 20–30 tracker dengan gerakan deterministik.
5. Implementasikan reset yang benar-benar idempoten.
6. Tambahkan validasi payload dan isolasi error per tracker.
7. Buat unit test clock, movement, speed change, pause, dan reset.

Kriteria selesai: simulator menghasilkan stream data yang sama setelah reset dengan seed yang
sama dan dapat digunakan tanpa UI.

### Tahap 3 — Live Map dan Monitoring Tracker

1. Hubungkan simulator ke dashboard store.
2. Render rute, checkpoint, marker, dan trail tracker terpilih.
3. Implementasikan status freshness dan warna marker.
4. Tambahkan pencarian BIB/nama serta filter kategori/status.
5. Implementasikan pemilihan tracker dan focus-on-map tanpa mengambil alih viewport terus-menerus.
6. Hubungkan KPI online, delayed/offline, dan finished.
7. Uji 30 tracker bergerak dengan performa yang stabil.

Kriteria selesai: ketika Play ditekan, seluruh marker bergerak dan panel/KPI berubah konsisten;
filter dan pemilihan tracker berfungsi.

### Tahap 4 — Alert dan Kontrol Insiden

1. Implementasikan deteksi off-route dari jarak tracker terhadap rute simulasi.
2. Tambahkan trigger manual off-route dengan pemilihan tracker.
3. Tambahkan trigger manual emergency.
4. Buat daftar alert terurut berdasarkan severity dan waktu.
5. Implementasikan workflow New, Acknowledged, In Progress, dan Resolved.
6. Pastikan tracker, marker, KPI, dan alert menggunakan state kejadian yang sama.
7. Tambahkan component test filter alert dan perubahan workflow.

Kriteria selesai: trigger menghasilkan perubahan marker, KPI, dan alert secara serentak; workflow
alert dapat diselesaikan tanpa kehilangan histori sesi.

### Tahap 5 — Polishing Demo dan Adaptasi Mobile

1. Tambahkan transisi marker, feedback kontrol, tooltip, dan empty/error copy yang konsisten.
2. Periksa kontras, navigasi keyboard, focus state, dan target sentuh minimum.
3. Uji layout desktop lebar, laptop, dan tablet.
4. Buat spesifikasi layar React Native: peta utama, tracker bottom sheet, alert tab, dan detail tracker.
5. Buat matriks pemetaan komponen desktop ke komponen mobile.
6. Tambahkan tombol pemuatan skenario demo dan petunjuk presentasi singkat.

Kriteria selesai: dashboard layak dipresentasikan dan dokumen mobile cukup jelas untuk memulai
desain/implementasi React Native tanpa menebak ulang design language.

### Tahap 6 — Verifikasi dan Paket Demo

1. Jalankan smoke test Play → marker bergerak → off-route → emergency → acknowledge → resolve → reset.
2. Uji kondisi tile map gagal, payload tracker rusak, dan reset berulang.
3. Rekam hasil build/typecheck/test dan perbaiki seluruh error blocker.
4. Siapkan README demo, skenario presentasi 5–10 menit, dan daftar keterbatasan.
5. Bekukan scope demo; integrasi cloud dan fitur produksi masuk backlog tahap berikutnya.

Kriteria selesai: orang lain dapat menjalankan dan mendemokan dashboard hanya dengan petunjuk
repository, tanpa Supabase, secret, atau perangkat GPS.

## 8. Urutan Setelah Demo Internal Disetujui

1. Pulihkan dan audit akses Supabase project GPS.
2. Perbaiki runtime ingestion agar kompatibel dengan versi Node project.
3. Buat migration RLS/policy/trigger yang belum tersedia.
4. Implementasikan SupabaseDataSource pada kontrak data yang sama.
5. Buat simulator mengirim data melalui jalur integrasi untuk staging.
6. Pilih dan implementasikan protokol GPS fisik pertama.
7. Mulai desain dan implementasi React Native berdasarkan design language yang sudah divalidasi.

## 9. Definisi Selesai Demo Internal

Demo dinyatakan selesai bila dapat dijalankan tanpa backend eksternal, menampilkan 20–30 tracker
bergerak, memiliki seluruh kontrol simulator, memperagakan off-route dan emergency beserta
workflow alert, dapat di-reset secara deterministik, lolos build/test, dan memiliki spesifikasi
adaptasi React Native.
