---
title: Dashboard UI
type: component
tags: [component, frontend, web]
updated: 2026-07-04
---

# 🧩 Dashboard UI — Web Monitoring

> [!note] Status: **Spesifikasi Teknis MVP**
> Antarmuka web untuk browser desktop dan tablet, digunakan oleh Admin Event dan Operator Dashboard untuk mengawasi berjalannya event secara terpusat.

## Spesifikasi Layar & Fitur

### 1. Header Event & Koneksi
- **Konteks Event:** Menampilkan nama event aktif (Jakarta UCC), rentang tanggal, dan status event.
- **Indikator Realtime:** Menunjukkan status koneksi dashboard ke Supabase Realtime (koneksi aktif/putus dengan indikator visual hijau/merah).
- **Tracker Count:** Statistik ringkas jumlah tracker aktif (mis. "120/130 Peserta Online, 10 Medis/Sweeper").

### 2. Peta Utama (Leaflet.js)
- **Engine Peta:** Leaflet.js dengan tile gratis OpenStreetMap (OSM) atau CartoDB Voyage (sleek dark mode).
- **Visualisasi Rute:** Menampilkan seluruh rute kategori yang aktif dari GPX. Rute utama yang dipilih oleh admin akan ditonjolkan, sedangkan rute kategori lain digambar dengan opasitas lebih tipis.
- **Visualisasi Marker:**
  - Marker peserta menampilkan nomor **BIB** dan **Display Name**.
  - Warna/ikon marker dibedakan berdasarkan status (`Fresh`, `Delayed`, `Stale`, `Offline`, `Critical`) dan peran (`Peserta`, `Medis` dengan ikon palang merah, `Sweeper` dengan ikon motor/mobil sapu jagat, `Panitia` dengan ikon khusus).
  - Mengklik marker membuka panel detail di sidebar atau pop-up peta.

### 3. Sidebar Kontrol & Detail Tracker
- **Daftar Tracker:** Pencarian cepat berbasis BIB atau nama peserta, filter berdasarkan kategori rute, dan filter berdasarkan status telemetri (mis. memfilter siapa saja yang `Offline` atau `Critical`).
- **Detail Tracker Panel:** Menampilkan posisi terakhir, koordinat lat/long, kecepatan rata-rata, total jarak tempuh, sisa baterai perangkat GPS, estimasi waktu tiba (ETA), status rute (On-Route/Off-Route), status checkpoint yang telah dilewati, dan detail update terakhir.

### 4. Mode Timeline / Replay Posisi
- Fitur ini eksklusif untuk Admin/Operator Dashboard.
- **Mekanisme Kontrol:** Panel kontrol pemutaran ulang di bagian bawah layar dengan tombol play, pause, scrubber waktu, dan selektor kecepatan pemutaran (1x, 5x, 10x, 60x).
- **Filter Replay:** Memungkinkan pemutaran ulang riwayat pergerakan berdasarkan rentang waktu, satu peserta tertentu, atau satu kategori rute tertentu saja menggunakan data telemetri historis (retensi 30 hari).

---

## Alur Peringatan Operasional (Operational Alert Workflow)

Peringatan dari sistem masuk ke panel notifikasi khusus di dashboard dengan aturan penanganan terstruktur:

### 1. Klasifikasi Severity
- **Critical:** Medis Darurat (pemicuan tombol darurat sekali tap dari peserta), Offline Critical (>15 menit), Warning COT (peserta melewati batas waktu COT checkpoint).
- **Warning:** Off-route >100 meter, Offline standar (5-15 menit), Bantuan non-darurat dari peserta (Butuh Medis, Sepeda Rusak, Tersesat, Butuh Sweeper/Evakuasi).
- **Info:** Delay telemetri kecil (15-60 detik), Backlog data diterima (*delayed updates*), Bantuan non-darurat tipe "Butuh Bantuan Lain".

### 2. Status Penanganan
Peringatan memiliki status transisi wajib:
$$\text{New} \longrightarrow \text{Acknowledged} \longrightarrow \text{In Progress} \longrightarrow \text{Resolved}$$

- **Audit Trail:** Perubahan status ini wajib mencatat identitas operator/admin pengubah, waktu perubahan, dan catatan penanganan opsional.
- **Re-triggering:** Jika peringatan yang sudah berstatus `Resolved` terjadi kembali pada peserta yang sama (mis. keluar rute lagi setelah masuk rute), sistem akan membuat baris alert baru (*alert occurrence*) yang terhubung ke log alert lama agar riwayat lama tetap utuh.

### 3. Pengurutan Default Panel Alert
Panel peringatan di dashboard diurutkan berdasarkan skala prioritas operasional berikut:
1. Alert yang belum `Resolved` tampil paling atas.
2. Diurutkan berdasarkan tingkat keparahan (*severity*): `Critical` $\rightarrow$ `Warning` $\rightarrow$ `Info`.
3. Diurutkan berdasarkan status penanganan: `New` $\rightarrow$ `Acknowledged` $\rightarrow$ `In Progress`.
4. Dalam severity/status yang sama, diurutkan berdasarkan *time-sensitivity* atau kedekatan operasional (mis. alert peserta yang lebih dekat dengan checkpoint berikutnya/finish, atau yang durasi offline-nya paling lama tampil lebih dulu).
5. Jika skor prioritas sama, alert terbaru tampil terlebih dahulu.

---

## Format Ekspor Summary Event
Admin dapat mengekspor summary permanen event ke beberapa format:
- **CSV / Excel:** Untuk keperluan pengolahan data spreadsheet internal panitia (berisi rekap checkpoint, status finish, catatan penalti).
- **PDF Resmi (Official Report):** Format dokumen formal siap cetak/bagikan.
  - **Konten PDF:** Logo dan nama event, kategori rute, peringkat resmi hasil peserta, status checkpoint/COT, waktu ekspor, penanda dokumen resmi, dan blok pengesahan.
  - **Blok Pengesahan:** Berisi nama dan jabatan panitia pengesah (default dari nama Super Admin yang melakukan finalisasi kategori). Nama/jabatan pengesah ini dapat dioverride manual di form ekspor sebelum PDF digenerate. Tidak membutuhkan stempel/tanda tangan gambar pada MVP.

---

## Panduan Desain (Aesthetic UI/UX)
- Menggunakan CSS Vanilla dengan font premium **Inter** atau **Outfit** dari Google Fonts.
- Mengadopsi **sleek dark mode** dengan warna dominan arang gelap (`#0d0e12`), abu-abu gelap, aksen neon (biru/cyan untuk status aktif, merah/kuning untuk alert).
- Transisi hover yang mulus pada tombol dan sidebar item, serta pemutaran pergerakan marker peta yang lancar tanpa merusak responsivitas.

## Terkait
- [[Project-Overview]] · [[Architecture]] · [[Mobile-App]] · [[Supabase-Backend]]
