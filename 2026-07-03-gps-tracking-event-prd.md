---
type: prd
status: final-draft
project: GPS Tracker Event App
created: 2026-07-03
updated: 2026-07-04
tags:
  - gps-tracking
  - event
  - prd
  - product
---

# PRD: GPS Tracking App untuk Event

## Ringkasan

Aplikasi ini akan digunakan untuk memantau posisi peserta, panitia, atau unit operasional dalam event bersepeda jarak jauh. Event dapat bersifat race maupun non-race, dan penggunaan awal dibatasi untuk kebutuhan internal penyelenggara, bukan produk yang disewakan ke publik. Dokumen ini adalah final draft PRD MVP yang merangkum kebutuhan produk, keputusan awal, batasan teknis, dan kriteria sukses sebelum implementasi dimulai.

## Status Dokumen

- Status: Final draft MVP
- Pemilik produk: Belum ditentukan
- Target event pertama: Jakarta UCC
- Target platform: Web dashboard untuk desktop dan tablet browser, Android mobile app, dan iOS mobile app
- Keputusan teknis MVP: Kandidat utama sudah dipilih; detail implementasi dan provider final masih perlu ADR/spike
- Kesiapan: Siap menjadi dasar arsitektur teknis, backlog MVP, dan rencana implementasi awal

## Ringkasan Keputusan MVP

- Event pertama adalah Jakarta UCC, dengan lokasi utama/start-finish di Antasari Place, tanggal 25-30 Oktober 2026, dan durasi event 4 hari.
- Produk dibuat untuk event bersepeda jarak jauh internal, dapat race atau non-race, dengan beberapa kategori dan rute.
- Semua peserta wajib memakai GPS tracker fisik dari panitia sebagai sumber lokasi utama; mobile app digunakan untuk monitoring, warning, kontak, chat, dan bantuan operasional.
- Kapasitas MVP menargetkan 50-150 peserta plus sekitar 10 tracker operasional untuk medis, panitia, dan sweeper.
- Update lokasi target adalah setiap 5 detik per tracker aktif, dengan status freshness/offline yang menyesuaikan kondisi GSM.
- Role utama adalah Super Admin, Admin Event/Operator Dashboard, Panitia Lapangan, dan Peserta.
- Peserta dapat melihat peserta lain dalam event yang sama lintas kategori/rute, tetapi tampilan default mengikuti kategori/rute peserta sendiri dan dapat diatur melalui toggle/filter.
- Peserta dapat melihat kontak operasional aktif, chat satu-ke-satu di aplikasi, membagikan lokasi saat ini, memakai tombol bantuan cepat, dan melakukan call melalui redirect ke WhatsApp Call.
- Dashboard panitia menangani warning off-route, offline/critical, COT, dan bantuan cepat dengan severity Info, Warning, dan Critical.
- Hasil event memakai status Finished, DNF, DNS, dan DQ, dengan badge Provisional sebelum finalisasi dan Official setelah finalisasi per kategori oleh Super Admin.
- Ranking dibuat per kategori berdasarkan waktu finish tercepat setelah validasi checkpoint, COT, penalti waktu manual, dan override panitia.
- Raw location updates dan riwayat chat detail disimpan 30 hari setelah event selesai, lalu otomatis dihapus; summary/hasil event disimpan permanen.
- Export hasil mendukung CSV, Excel, dan PDF resmi per kategori dengan blok pengesahan nama serta jabatan panitia.
- Stack MVP menggunakan React + Vite untuk dashboard, React Native/Expo untuk mobile app, Supabase Cloud/PostgreSQL/Auth/Realtime untuk backend, Vercel atau Netlify untuk dashboard, Expo/EAS Build untuk mobile build, dan map free-first berbasis Leaflet/OpenStreetMap-compatible tiles.

## Asumsi Awal

1. Aplikasi akan digunakan untuk kebutuhan event bersepeda jarak jauh dengan durasi terbatas, bukan tracking permanen harian.
2. Pengguna utama terdiri dari admin/panitia dan peserta atau petugas lapangan.
3. Fitur inti pertama adalah melihat posisi live di peta.
4. Data lokasi bersifat sensitif, sehingga izin, privasi, dan retensi data harus dibahas sejak awal.
5. Project akan memakai Obsidian untuk dokumentasi dan Graphify untuk memetakan relasi antar dokumen, fitur, keputusan, dan kode.
6. Penggunaan awal bersifat internal untuk penyelenggara, belum ditujukan sebagai produk sewa publik.
7. Event yang didukung perlu fleksibel untuk format race dan non-race.

## Tujuan Produk

### Tujuan Utama

Membuat aplikasi GPS tracking untuk event bersepeda jarak jauh yang membantu panitia melihat posisi peserta, petugas, atau unit pendukung secara real-time atau hampir real-time, sehingga koordinasi lapangan lebih cepat, aman, dan terukur.

### Masalah yang Ingin Diselesaikan

- Panitia sulit mengetahui posisi peserta atau petugas secara cepat.
- Koordinasi lapangan sering bergantung pada chat/manual update.
- Ketika terjadi insiden, panitia membutuhkan posisi terakhir yang bisa dipercaya.
- Event dengan rute, checkpoint, atau area luas membutuhkan monitoring terpusat.

### Hasil yang Diharapkan

- Admin dapat melihat daftar tracker aktif.
- Admin dapat melihat posisi tracker di peta.
- Peserta dapat melihat posisi dirinya sendiri di peta.
- Peserta dapat mengetahui apakah posisinya masih berada di jalur/rute yang sesuai.
- Peserta dapat melihat posisi semua peserta lain dalam event yang sama, termasuk kategori/rute berbeda, panitia pengawas, dan tim medis.
- Peserta dapat melihat data pergerakan peserta lain selama event, seperti BIB, nama display, identitas event, posisi, jarak tempuh, ETA, status berhenti/bergerak, average speed, average time, dan baterai device.
- Peserta dapat melihat live/provisional ranking semua kategori dalam event yang sama selama event.
- Live/provisional leaderboard peserta hanya menampilkan BIB, nama display, kategori, posisi ranking, dan elapsed time sejak start.
- Peserta yang belum start atau belum punya data tracker tetap muncul di live leaderboard dengan status DNS/belum start.
- Peserta DNS/belum start tidak disembunyikan dari leaderboard.
- Peserta lain cukup melihat status DNS/belum start, tanpa alasan atau detail tambahan.
- Peserta DNF dan DQ tetap tampil di live leaderboard tetapi dipisahkan ke bagian bawah sebagai daftar status khusus.
- Peserta lain hanya dapat melihat status DNF/DQ, tanpa alasan, catatan override, atau detail keputusan panitia.
- Detail checkpoint/COT/penalti tidak ditampilkan di live leaderboard peserta.
- Hasil akhir resmi diputuskan panitia setelah validasi semua data.
- Data pribadi peserta tidak terlihat oleh peserta lain.
- Peserta dapat chat dalam aplikasi dengan panitia, tim medis, atau sweeper yang terdapat dalam daftar tracker aktif event, dan dapat memakai tombol call yang diarahkan ke WhatsApp Call.
- Sistem dapat menampilkan status dasar seperti online, offline, terakhir update, dan baterai jika tersedia.
- Data tracking dapat dibatasi sesuai kebutuhan event dan aturan privasi.
- Sistem mendukung event internal yang dapat berupa race maupun non-race tanpa harus mengubah konsep produk inti.
- Sistem mendukung beberapa kategori event dengan rute yang dapat berbeda.

## Target Pengguna

### Super Admin

Pengelola internal dengan akses lintas event dan konfigurasi sistem.

Kebutuhan awal:
- Membuat dan mengelola event.
- Mengelola admin event/operator dashboard.
- Mengakses konfigurasi global dan data lintas event sesuai kebutuhan internal.
- Melihat summary/hasil event yang disimpan.
- Melakukan finalisasi hasil resmi per kategori.

### Admin Event

Panitia pusat yang memantau keseluruhan event dari dashboard.

Kebutuhan awal:
- Melihat semua posisi aktif.
- Mencari peserta/petugas tertentu.
- Mengetahui siapa yang offline atau belum update.
- Mengambil tindakan cepat saat ada masalah.

### Operator Lapangan

Petugas yang membantu monitoring dari lokasi event.

Kebutuhan awal:
- Melihat area atau grup tertentu.
- Melaporkan kejadian.
- Menghubungi peserta atau admin bila perlu.
- Menggunakan mobile app yang sama dengan peserta, tetapi masuk melalui login khusus panitia lapangan.

### Panitia Pengawas dan Tim Medis

Petugas internal yang ikut bergerak di rute dan perlu ikut dipantau oleh admin.

Kebutuhan awal:
- Terlihat sebagai tracker dengan kategori khusus.
- Dapat dibedakan dari peserta biasa di peta.
- Dapat dikaitkan dengan rute atau kategori event yang diawasi.

### Peserta atau Tracker

Peserta, panitia pengawas, tim medis, atau unit internal lain yang membagikan lokasi dari perangkatnya.

Kebutuhan awal:
- Mengaktifkan tracking dengan mudah.
- Melihat status apakah tracking sedang aktif.
- Menghentikan tracking sesuai aturan event.
- Melihat posisi dirinya sendiri di peta event.
- Mengetahui apakah dirinya masih berada di jalur atau keluar jalur.
- Melihat posisi semua peserta lain dalam event yang sama, termasuk yang berbeda kategori atau rute.
- Melihat data pergerakan peserta lain, termasuk panitia pengawas dan tim medis bila ditampilkan sebagai tracker event.
- Melihat BIB, nama display, identitas event, kategori, jarak tempuh, ETA, status berhenti/bergerak, average speed, average time, dan baterai device peserta lain.
- Menghubungi panitia, tim medis, atau sweeper dari daftar tracker aktif event.
- Memahami izin lokasi dan penggunaan datanya.

## Ruang Lingkup MVP

### In Scope

- Dashboard admin dengan peta live.
- Dashboard panitia/operator yang nyaman digunakan di desktop browser dan tablet browser.
- Halaman atau mode tracker untuk mengirim lokasi.
- Daftar tracker dengan status online/offline.
- Detail tracker: nama, grup/kategori, posisi terakhir, waktu update terakhir.
- Pengaturan event dasar: nama event, waktu mulai/selesai, dan area/rute opsional.
- Konfigurasi event untuk format race dan non-race.
- Dukungan beberapa kategori event dengan rute berbeda.
- Import rute dari file GPX.
- Checkpoint wajib dan cut-off time (COT).
- Start dan finish bersama untuk semua kategori.
- Warning keluar jalur di dashboard panitia dan mobile app peserta jika tracker lebih dari 100 meter dari rute.
- Tracking untuk semua peserta, panitia pengawas di rute, dan tim medis.
- Dukungan GPS tracker device sebagai sumber lokasi utama.
- GPS tracker fisik disediakan oleh panitia.
- Setup dan assignment GPS tracker fisik hanya dapat dilakukan oleh panitia/admin event.
- Mobile app Android dan iOS untuk peserta sebagai alat monitoring, warning, kontak, dan pendukung operasional.
- Peserta wajib memakai GPS tracker fisik dari panitia sebagai sumber lokasi utama.
- Mobile app Android dan iOS untuk panitia lapangan dengan login khusus dan mode operasional.
- Penyatuan data lokasi dari device GPS tracker dan mobile app ke dashboard yang sama.
- Mobile app peserta untuk melihat posisi diri sendiri, status on-route/off-route, semua rute/kategori dalam event yang sama, dan posisi semua tracker dalam event yang sama, termasuk lintas kategori/rute.
- Data pergerakan peserta seperti BIB, nama display, identitas event, kategori, posisi, jarak tempuh, ETA, status berhenti/bergerak, average speed, average time, baterai device, dan metrik event lainnya.
- Fitur chat dalam aplikasi untuk menghubungi panitia, tim medis, atau sweeper yang aktif dalam event.
- Share lokasi saat ini di dalam chat satu-ke-satu.
- Tombol bantuan cepat di dalam chat satu-ke-satu.
- Tombol call untuk kontak operasional yang mengalihkan pengguna ke WhatsApp Call.
- Consent atau pemberitahuan penggunaan data lokasi.
- Dokumentasi Obsidian dan Graphify workflow.

### Out of Scope untuk MVP

- Fitur mobile app di luar kebutuhan tracking event.
- Optimasi rute otomatis.
- Pembayaran tiket.
- Sistem penyewaan/self-service untuk publik.
- Multi-tenant SaaS untuk banyak penyelenggara eksternal.
- Chat internal lengkap di luar kebutuhan komunikasi event/safety MVP.
- Analitik kompleks setelah event.
- Integrasi semua merek/protokol GPS hardware tanpa prioritas; device target awal perlu dipilih.

## Keputusan Produk Awal yang Sudah Terjawab

- Event yang dilacak adalah event bersepeda jarak jauh internal, dapat race maupun non-race.
- Tracking mencakup peserta, panitia pengawas di rute, medis, sweeper, dan unit operasional aktif yang ditentukan panitia.
- Target update lokasi MVP adalah setiap 5 detik per tracker aktif, dengan indikator freshness/offline untuk kondisi GSM tidak stabil.
- Sumber lokasi utama wajib berasal dari GPS tracker fisik yang disediakan panitia; mobile app mendukung monitoring dan komunikasi.
- Peserta memakai aktivasi pertama melalui QR/link, lalu login ulang menggunakan BIB + PIN.
- Admin memakai role berbeda: Super Admin, Admin Event/Operator Dashboard, Panitia Lapangan, dan Peserta.
- Estimasi kapasitas awal adalah 50-150 peserta plus sekitar 10 tracker operasional.
- Event memakai file GPX, kategori/rute, checkpoint wajib, COT, start/finish bersama, dan deteksi keluar jalur.
- Raw location updates dan chat detail disimpan 30 hari setelah event selesai; summary/hasil event tetap disimpan.
- Saat koneksi buruk, dashboard memakai posisi terakhir, status freshness/offline, dan backlog lokasi jika didukung oleh GPS tracker fisik.

## User Stories Awal

### Admin

- Sebagai admin, saya ingin melihat semua tracker di peta agar saya tahu kondisi event secara cepat.
- Sebagai admin, saya ingin melihat tracker yang offline agar saya bisa menindaklanjuti.
- Sebagai admin, saya ingin mencari tracker berdasarkan nama atau nomor agar saya bisa menemukan orang tertentu.
- Sebagai admin, saya ingin melihat posisi terakhir tracker agar saya tetap punya informasi ketika tracker offline.

### Tracker

- Sebagai tracker, saya ingin mengaktifkan sharing lokasi dengan satu langkah yang jelas.
- Sebagai tracker, saya ingin tahu apakah lokasi saya sedang dibagikan.
- Sebagai peserta, saya ingin melihat posisi saya di peta agar saya tahu keberadaan saya selama event.
- Sebagai peserta, saya ingin tahu apakah saya masih berada di jalur agar saya bisa segera mengoreksi arah.
- Sebagai peserta, saya ingin melihat posisi semua peserta lain dalam event yang sama, termasuk kategori/rute berbeda, agar saya bisa memahami kondisi sekitar dan jarak relatif.
- Sebagai peserta, saya ingin melihat data pergerakan peserta lain seperti BIB, nama display, identitas event, kategori, jarak tempuh, ETA, status berhenti/bergerak, average speed, average time, dan baterai device agar saya bisa memahami kondisi peserta lain selama event.
- Sebagai peserta, saya ingin chat dengan panitia, tim medis, atau sweeper yang aktif dalam event agar saya bisa meminta bantuan saat diperlukan.
- Sebagai peserta, saya ingin membagikan lokasi saya saat ini di dalam chat agar kontak operasional dapat memahami posisi saya dengan cepat.
- Sebagai peserta, saya ingin tombol bantuan cepat di dalam chat agar saya bisa mengirim permintaan bantuan tanpa mengetik panjang.
- Sebagai peserta, saya ingin tombol call mengarah ke WhatsApp Call agar saya bisa segera menghubungi kontak operasional jika chat tidak cukup cepat.
- Sebagai tracker, saya ingin melihat penjelasan singkat tentang penggunaan data lokasi saya.

### Operator Lapangan

- Sebagai operator, saya ingin melihat tracker dalam grup tertentu agar fokus pada area tanggung jawab saya.
- Sebagai operator, saya ingin melihat update terakhir agar saya tahu data masih segar atau sudah basi.
- Sebagai panitia lapangan, saya ingin login ke mobile app dengan akses khusus agar saya dapat menjalankan tugas lapangan tanpa memakai akun peserta.

## Functional Requirements

### Event Management

- Sistem dapat membuat atau mengatur satu event aktif.
- Event memiliki nama, tanggal, waktu mulai, waktu selesai, dan status.
- Event dapat memiliki metadata opsional seperti lokasi utama, rute, checkpoint, atau area event.
- Event dapat memiliki beberapa kategori, dan setiap kategori dapat memiliki rute berbeda.
- Event memiliki start dan finish bersama.
- Deteksi start otomatis menggunakan kombinasi masuk radius start dan melewati garis start.
- Deteksi finish otomatis menggunakan kombinasi masuk radius finish dan melewati garis finish.
- Rute event diimpor dari file GPX.
- Setiap rute dapat memiliki checkpoint wajib dan cut-off time (COT).
- Checkpoint dapat divalidasi melalui kombinasi deteksi GPS radius otomatis dan data manual dari marshal/checkpoint crew.
- Radius deteksi otomatis checkpoint default adalah 30 meter karena peserta wajib benar-benar singgah di checkpoint.

### Tracker Registration

- Sistem dapat mendaftarkan tracker dengan nama atau identifier.
- Tracker dapat dikelompokkan berdasarkan peran, misalnya peserta, panitia pengawas, marshal, medis, kendaraan, atau keamanan.
- Tracker dapat dikaitkan dengan kategori event dan rute tertentu.
- Tracker operasional seperti panitia, medis, sweeper, atau marshal dapat ditugaskan ke satu kategori/rute, beberapa kategori/rute, area tertentu, atau semua rute sesuai kebutuhan event.
- Penugasan tracker operasional dapat overlap antar rute dan kategori.
- Sistem mendukung status tracker aktif, offline, selesai, atau bermasalah.

### Physical GPS Device Setup

- GPS tracker fisik disediakan dan dikelola oleh panitia.
- Peserta tidak dapat melakukan setup atau assignment GPS tracker fisik sendiri.
- Admin Event/Operator Dashboard dapat mendaftarkan, mengubah, dan meng-assign GPS tracker fisik ke peserta atau tracker operasional.
- Jika GPS tracker fisik mati/offline dan perlu diganti, panitia lapangan mengganti perangkat di lapangan.
- Super Admin atau Admin Event/Operator Dashboard melakukan assignment ulang ke GPS tracker fisik pengganti.
- Mobile app peserta tidak menjadi fallback otomatis untuk menggantikan GPS tracker fisik yang mati/offline.
- Setup perangkat fisik mencakup minimal device identifier, vendor/model jika tersedia, SIM/IMEI jika tersedia, dan tracker yang dipasangkan.
- Perubahan assignment atau penggantian GPS tracker fisik perlu tercatat untuk audit operasional event.

### Location Tracking

- Tracker dapat mengirim latitude, longitude, timestamp, dan akurasi lokasi bila tersedia.
- Sistem dapat menerima lokasi dari GPS tracker device.
- GPS tracker device belum ditentukan, sehingga sistem memakai arsitektur adapter fleksibel untuk GPS tracker GSM umum di pasaran.
- MVP hanya mengimplementasikan satu protokol/device ingestion awal, tetapi struktur kode dan data harus memungkinkan penambahan adapter protokol lain.
- Pemilihan protokol/device ingestion pertama perlu ditentukan melalui ADR/spike teknis.
- Sistem dapat menerima data lokasi pendukung dari mobile app peserta, tetapi GPS tracker fisik tetap menjadi sumber lokasi wajib dan utama untuk peserta.
- Sistem dapat menerima lokasi dari mobile app panitia lapangan jika petugas tersebut ikut dipantau sebagai tracker operasional.
- Sistem perlu menormalisasi data lokasi dari berbagai sumber ke format internal yang sama.
- Sistem harus mendukung sekitar 60-160 tracker aktif bersamaan.
- Sistem menyimpan posisi terakhir setiap tracker.
- Sistem dapat menampilkan umur data lokasi, misalnya baru saja, 1 menit lalu, atau offline.
- Target update lokasi adalah setiap 5 detik per tracker aktif.
- Sistem mengelompokkan freshness tracker berdasarkan waktu sejak update terakhir: fresh, delayed, stale, offline, dan critical.
- Sistem harus menangani update lokasi yang terlambat atau duplikat.
- Saat tracker kehilangan sinyal GSM, dashboard tetap menampilkan posisi terakhir yang diterima beserta status freshness/offline.
- Jika GPS tracker fisik mendukung buffer lokasi, sistem menerima backlog lokasi saat sinyal kembali.
- Backlog lokasi digunakan untuk timeline/replay, validasi route/checkpoint/finish, dan analisis setelah data diterima.
- Backlog tidak boleh membuat dashboard live menampilkan posisi historis sebagai posisi live tanpa label keterlambatan.
- Sistem perlu membedakan sumber lokasi, misalnya device GPS tracker atau mobile app.
- Untuk peserta, data dari mobile app tidak menggantikan kewajiban memakai GPS tracker fisik panitia.
- Jika GPS tracker fisik peserta mati/offline, dashboard perlu memberi warning agar panitia lapangan dapat mengganti perangkat dan admin melakukan assignment ulang.
- Warning tracker offline/critical di dashboard perlu diprioritaskan menggunakan status offline/critical, posisi terakhir, jarak ke checkpoint berikutnya, dan jarak ke finish.
- Jika peserta sudah Finished, tracker yang masih menyala tetap tampil di peta.
- Jika peserta sudah Finished lalu GPS tracker mati/offline, peserta dipindahkan ke bagian sudah finish, dapat dilihat peserta lain dalam event yang sama, dan tidak diprioritaskan sebagai masalah offline aktif.
- Sistem dapat menghitung atau menandai status on-route/off-route berdasarkan rute peserta.
- Sistem menandai tracker sebagai off-route jika posisinya lebih dari 100 meter dari rute yang ditetapkan.
- Sistem membuat warning di dashboard panitia untuk tracker yang keluar jalur lebih dari 100 meter.
- Sistem mengirim warning ke mobile app peserta saat peserta keluar jalur lebih dari 100 meter dari rute.
- Warning peserta perlu menampilkan informasi yang membantu peserta kembali ke rute, tanpa mengganggu keselamatan berkendara.
- Bentuk warning peserta dapat dikonfigurasi oleh panitia dan peserta melalui aplikasi.
- Panitia dapat mengatur default warning event, misalnya visual, suara, getar, atau kombinasi.
- Peserta dapat mengatur preferensi warning di mobile app sesuai kebutuhan perangkat dan situasi berkendara.
- Sistem dapat mengevaluasi progress peserta terhadap checkpoint wajib dan COT.
- Jika peserta melewati COT, sistem menampilkan warning untuk panitia tetapi tidak otomatis mengubah status hasil peserta.
- Status hasil peserta akibat lewat COT ditentukan melalui override manual oleh panitia.
- Sistem dapat menandai peserta melewati checkpoint berdasarkan GPS radius otomatis default 30 meter.
- Radius checkpoint otomatis default 30 meter karena peserta wajib benar-benar singgah di checkpoint.
- Sistem dapat menerima konfirmasi manual checkpoint dari marshal atau checkpoint crew.
- Konfirmasi manual checkpoint dapat dilakukan dengan scan QR/BIB peserta atau memilih peserta dari daftar.
- Data checkpoint manual dapat digunakan untuk melengkapi atau mengoreksi hasil deteksi GPS otomatis.
- Setiap validasi checkpoint perlu menyimpan sumber data, misalnya GPS otomatis, manual marshal, atau gabungan.

### Participant Mobile Map

- Peserta dapat melihat posisi dirinya sendiri di peta.
- Peserta dapat melihat rute yang sesuai dengan kategori eventnya.
- Peserta dapat melihat semua rute kategori lain dalam event yang sama.
- Rute peserta sendiri perlu ditonjolkan agar tetap mudah dibedakan dari rute kategori lain.
- Saat peta pertama dibuka, default rute yang tampil adalah rute kategori peserta sendiri.
- Peserta dapat menggunakan toggle/filter per kategori untuk memilih rute kategori mana yang ditampilkan di peta.
- Peserta dapat melihat status apakah dirinya berada di jalur atau keluar jalur.
- Peserta menerima warning di mobile app jika keluar jalur lebih dari 100 meter dari rute.
- Peserta dapat mengatur preferensi warning di mobile app, misalnya visual, suara, getar, atau kombinasi.
- Peserta dapat melihat checkpoint wajib dan informasi COT yang relevan dengan rutenya.
- Peserta dapat melihat posisi semua peserta lain dalam event yang sama, termasuk peserta dari kategori atau rute berbeda.
- Peserta Finished tetap tampil di peta selama GPS tracker masih menyala.
- Jika peserta Finished lalu GPS tracker mati/offline, peserta dipindahkan ke bagian sudah finish yang dapat dilihat peserta lain dalam event yang sama.
- Bagian sudah finish dapat dilihat oleh peserta lain di mobile app selama masih berada dalam event yang sama.
- Bagian sudah finish menampilkan BIB, nama display, kategori, finish time, elapsed time, dan ranking sementara/provisional.
- Ranking sementara di bagian sudah finish harus diberi label jelas bahwa hasil belum final sampai divalidasi panitia.
- Saat peta pertama dibuka, default marker peserta lain yang tampil adalah peserta dari kategori yang sama.
- Peserta dapat menggunakan toggle/filter per kategori untuk menampilkan marker peserta dari kategori lain.
- Peserta dapat melihat posisi panitia pengawas, tim medis, dan tracker internal lain yang ditampilkan untuk event tersebut.
- Saat peta pertama dibuka, default marker operasional yang tampil hanya panitia, medis, sweeper, atau tracker internal yang relevan dengan kategori/rute peserta.
- Relevansi operasional awal ditentukan dari penugasan kategori, rute, atau area event.
- Jika tracker operasional ditugaskan ke semua rute, tracker tersebut dianggap relevan secara default untuk semua peserta.
- Marker panitia pengawas, tim medis, sweeper, dan tracker operasional lain ikut dikontrol melalui toggle/filter di mobile app.
- Marker panitia pengawas, tim medis, sweeper, dan tracker operasional lain menampilkan role dan nama display.
- Peserta dapat melihat data pergerakan peserta lain seperti BIB, nama display, identitas event, kategori, posisi terakhir, jarak tempuh, ETA, status berhenti/bergerak, average speed, average time, baterai device, dan metrik lain yang disetujui.
- Marker peserta lain di peta menampilkan BIB dan nama display.
- Sistem perlu mencegah peserta melihat data lokasi yang tidak diizinkan.
- Sistem perlu mencegah peserta melihat data pribadi peserta lain.

### Field Staff Mobile Mode

- Panitia lapangan dapat menggunakan mobile app yang sama dengan peserta.
- Panitia lapangan masuk menggunakan login khusus yang dibuat atau diaktifkan oleh admin event.
- Mode panitia lapangan dapat menampilkan informasi operasional sesuai penugasan, misalnya tracker dalam area/grup tertentu, satu atau beberapa rute/kategori, semua rute, kontak admin, dan status event.
- Mode panitia lapangan/checkpoint crew dapat mencatat checkpoint manual dengan scan QR/BIB peserta atau memilih peserta dari daftar.
- Akses panitia lapangan berbeda dari peserta biasa dan tidak otomatis memiliki akses penuh seperti dashboard admin.

### Participant Metrics

- Sistem dapat menghitung atau menyimpan metrik peserta berdasarkan data lokasi.
- Metrik awal mencakup posisi terakhir, average speed, average time, distance covered, ETA, status berhenti/bergerak, baterai device, dan status update terakhir.
- Metrik tambahan dapat ditambahkan sesuai kebutuhan event, misalnya distance covered, stopped duration, ETA, atau gap terhadap peserta lain.
- Sistem mendukung status hasil peserta: Finished, DNF, DNS, dan DQ.
- Sistem dapat memberi rekomendasi status hasil peserta secara otomatis berdasarkan GPS, checkpoint, start, dan finish.
- Deteksi start otomatis menggunakan kombinasi masuk radius start dan melewati garis start.
- Deteksi finish otomatis menggunakan kombinasi masuk radius finish dan melewati garis finish.
- Sistem dapat otomatis menandai peserta sebagai DNS/belum start jika peserta tidak terdeteksi start sampai batas waktu yang dikonfigurasi per event atau kategori.
- Status DNS otomatis dapat dioverride manual oleh panitia dengan alasan dan audit trail.
- COT digunakan sebagai warning dan bahan review panitia, bukan pemicu otomatis perubahan status hasil.
- Panitia dapat melakukan override manual atas status hasil peserta.
- Override manual harus menyimpan alasan, waktu perubahan, dan admin/operator yang melakukan perubahan.
- Peserta dapat melihat metrik dirinya sendiri.
- Peserta dapat melihat metrik dan profil peserta lain dalam event yang sama sesuai konfigurasi event, termasuk lintas kategori/rute.
- Admin dapat melihat metrik semua peserta, panitia pengawas, tim medis, dan tracker internal lain.

### Event Contact

- Peserta dapat melihat daftar panitia, tim medis, dan sweeper yang aktif dalam event.
- Daftar kontak peserta menampilkan semua kontak operasional aktif dalam event, tidak hanya yang relevan dengan kategori/rute peserta.
- Peserta dapat menghubungi panitia, tim medis, atau sweeper melalui chat dalam aplikasi jika mereka ada dalam daftar tracker aktif.
- Chat in-app MVP bersifat satu-ke-satu antara peserta dan satu kontak operasional.
- Channel/grup bantuan event tidak termasuk MVP.
- Peserta dapat membagikan lokasi saat ini di dalam chat satu-ke-satu.
- Peserta dapat menggunakan tombol bantuan cepat di dalam chat satu-ke-satu.
- Tombol bantuan cepat mengirim pesan bantuan terstruktur ke kontak operasional yang dipilih.
- Tombol bantuan cepat MVP terdiri dari: Medis Darurat, Butuh Medis, Sepeda Rusak, Tersesat/Keluar Rute, Butuh Sweeper/Evakuasi, dan Butuh Bantuan Lain.
- Tombol Medis Darurat langsung mengirim pesan bantuan dalam sekali tap tanpa konfirmasi tambahan.
- Tombol Medis Darurat membuat Operational Alert severity Critical di dashboard panitia/operator.
- Tombol Medis Darurat otomatis mengirim alert/chat ke semua kontak Medis aktif dalam event.
- Tombol Medis Darurat juga mengirim alert ke sweeper yang relevan dengan kategori/rute peserta.
- Admin Event/Operator Dashboard tetap dapat assign tindak lanjut Medis Darurat melalui workflow warning/alert dashboard.
- Tombol bantuan cepat selain Medis Darurat dapat membuka layar kecil untuk menambahkan catatan singkat sebelum dikirim.
- Bantuan cepat non-darurat seperti Sepeda Rusak, Tersesat/Keluar Rute, Butuh Sweeper/Evakuasi, Butuh Medis, dan Butuh Bantuan Lain cukup masuk ke dashboard sebagai alert, tanpa otomatis dikirim ke sweeper/medis/panitia tertentu.
- Severity default bantuan cepat:
  - Medis Darurat: Critical.
  - Butuh Medis: Warning.
  - Sepeda Rusak: Warning.
  - Tersesat/Keluar Rute: Warning.
  - Butuh Sweeper/Evakuasi: Warning.
  - Butuh Bantuan Lain: Info.
- Admin Event/Operator Dashboard menentukan assignment tindak lanjut bantuan non-darurat dari dashboard.
- Pesan bantuan cepat otomatis menyertakan lokasi saat ini, BIB, nama display, kategori peserta, waktu kirim, identitas event, dan status GPS fresh/stale/offline.
- Peserta dapat menggunakan tombol call yang mengalihkan ke WhatsApp Call untuk kontak operasional yang memiliki nomor WhatsApp aktif.
- Kontak yang tersedia untuk peserta dibatasi pada kontak operasional event, bukan data pribadi peserta lain.
- Sistem dapat menampilkan status online/offline kontak operasional.
- Admin dapat mengatur role mana yang muncul sebagai kontak aktif untuk peserta.
- Admin dapat menentukan kontak operasional mana yang aktif dan visible untuk peserta dalam event.
- Sistem menyimpan riwayat chat event sampai 30 hari setelah event selesai, lalu otomatis menghapusnya.
- Chat MVP difokuskan untuk komunikasi bantuan/operasional event satu-ke-satu, bukan chat sosial antar peserta atau grup/channel event.

### Access Control

- Sistem memiliki role utama: Super Admin, Admin Event/Operator Dashboard, Panitia Lapangan, dan Peserta.
- Super Admin dapat mengelola semua event, user admin/operator, konfigurasi global, dan arsip summary event.
- Super Admin adalah satu-satunya role yang dapat memfinalisasi hasil resmi per kategori.
- Admin Event/Operator Dashboard dapat mengelola dan memantau event yang diberikan akses.
- Admin Event/Operator Dashboard dapat menyiapkan data hasil dan melakukan review/validasi operasional, tetapi tidak dapat memfinalisasi hasil resmi.
- Timeline/replay hanya tersedia untuk Super Admin dan Admin Event/Operator Dashboard.
- Panitia Lapangan dapat menggunakan mobile app dengan akses operasional sesuai penugasan event.
- Panitia Lapangan tidak dapat mengubah status workflow warning operasional dari mobile app.
- Peserta hanya dapat mengakses event tempat dirinya terdaftar.
- Peserta tidak dapat mengakses timeline/replay posisi historis.
- Peserta dapat melihat data pergerakan peserta lain dalam event yang sama termasuk lintas kategori/rute, tetapi tidak dapat melihat data pribadi peserta lain.
- Peserta dapat melihat live/provisional ranking semua kategori dalam event yang sama.
- Data antar event tidak boleh saling terlihat oleh peserta.

### Participant Authentication

- Aktivasi pertama peserta dilakukan melalui QR code atau link undangan khusus.
- Setelah aktivasi pertama, peserta dapat login ulang menggunakan nomor peserta/BIB dan PIN.
- Panitia lapangan menggunakan login khusus yang berbeda dari login peserta biasa.
- PIN tidak boleh disimpan dalam bentuk plain text.
- QR/link aktivasi harus terkait dengan event dan tracker peserta tertentu.
- QR/link aktivasi sebaiknya sekali pakai atau dapat kedaluwarsa sesuai konfigurasi event.

### Live Map Dashboard

- Admin dapat melihat peta dengan marker untuk setiap tracker.
- Marker memiliki warna atau ikon berdasarkan kategori/status.
- Admin dapat memilih marker untuk melihat detail tracker.
- Admin dapat memfilter tracker berdasarkan kategori/status.
- Admin dapat memfilter tracker berdasarkan kategori event atau rute.
- Admin dapat membuka mode timeline/replay posisi peserta selama event berlangsung.
- Mode timeline/replay hanya tersedia di dashboard panitia/admin, bukan mobile app peserta.
- Mode timeline/replay dapat memutar ulang posisi tracker berdasarkan rentang waktu yang dipilih.
- Mode timeline/replay dapat difilter berdasarkan peserta, kategori, rute, role, atau status.
- Admin dapat melihat warning tracker yang keluar jalur lebih dari 100 meter dari rute.
- Admin dapat melihat status checkpoint dan COT peserta.
- Admin dapat melihat apakah checkpoint tercatat dari GPS otomatis, manual marshal, atau gabungan.
- Admin dapat melihat daftar prioritas tracker offline/critical berdasarkan posisi terakhir, jarak ke checkpoint berikutnya, dan jarak ke finish.
- Warning operasional seperti off-route, offline/critical, dan COT harus memiliki workflow tindak lanjut.
- Severity warning operasional cukup terdiri dari Info, Warning, dan Critical.
- Mapping default severity warning operasional:
  - Off-route > 100 meter: Warning.
  - Offline: Warning.
  - Critical offline: Critical.
  - COT warning: Critical.
  - Backlog received/delayed update: Info.
  - Medis Darurat: Critical.
  - Butuh Medis, Sepeda Rusak, Tersesat/Keluar Rute, Butuh Sweeper/Evakuasi: Warning.
  - Butuh Bantuan Lain: Info.
- Status tindak lanjut warning minimal: New, Acknowledged, In Progress, dan Resolved.
- Urutan default panel warning dashboard:
  - Alert yang belum Resolved tampil lebih dulu.
  - Severity tertinggi lebih dulu: Critical, Warning, lalu Info.
  - Status yang belum ditangani lebih dulu: New, Acknowledged, In Progress, lalu Resolved.
  - Dalam severity/status yang sama, prioritaskan alert yang paling time-sensitive atau paling dekat konteks operasionalnya, misalnya COT terdekat/terlewat, critical offline lebih lama, off-route lebih jauh, atau posisi terakhir dekat checkpoint/finish.
  - Jika skor prioritas sama, alert terbaru tampil lebih dulu.
- Perubahan status warning wajib menyimpan siapa yang menangani, waktu perubahan, dan catatan opsional.
- Admin Event/Operator Dashboard dapat meng-acknowledge, menandai in progress, menambahkan catatan, dan resolve warning sesuai akses event.
- Panitia Lapangan tidak dapat mengubah status warning operasional; komunikasi tindak lanjut dilakukan melalui chat/kontak operasional sesuai kebutuhan.
- Warning yang sudah Resolved boleh muncul lagi otomatis jika kondisi masalah terulang.
- Jika kondisi terulang setelah Resolved, sistem membuat alert occurrence baru yang terhubung ke alert sebelumnya agar riwayat penanganan lama tetap utuh.

### Consent and Privacy

- Tracker harus melihat penjelasan singkat sebelum lokasi dibagikan.
- Sistem harus menjelaskan kapan tracking dimulai dan kapan berakhir.
- Sistem harus memiliki aturan retensi data lokasi.
- Data detail lokasi disimpan 30 hari setelah event selesai, lalu otomatis dihapus.
- Riwayat chat event disimpan 30 hari setelah event selesai, lalu otomatis dihapus.
- Summary atau hasil event tetap disimpan sebagai arsip internal.
- Data lokasi tidak boleh ditampilkan ke pengguna yang tidak berwenang.
- Visibilitas default dalam event adalah peserta dapat melihat BIB, nama display, posisi, identitas event, kategori, rute, metrik pergerakan, dan baterai device semua peserta lain dalam event yang sama, termasuk kategori/rute berbeda.
- Default tampilan peta peserta hanya menampilkan marker peserta dari kategori yang sama; kategori lain tetap dapat ditampilkan melalui toggle/filter.
- Peserta dapat melihat semua rute kategori dalam event yang sama, tetapi tidak otomatis melihat rute dari event lain.
- Panitia pengawas, tim medis, dan tracker internal lain dapat ditampilkan ke peserta bila dikonfigurasi sebagai visible untuk event.
- Tampilan tracker operasional di peta peserta dapat diatur melalui toggle/filter, misalnya panitia, medis, sweeper, atau tracker internal lain.
- Default tampilan tracker operasional hanya menampilkan tracker yang relevan dengan kategori/rute peserta.
- Label publik tracker operasional menggunakan role dan nama display, misalnya Medis 01 atau Sweeper A.
- Walaupun visibility default terbuka dalam satu event, sistem tetap harus membatasi akses lintas event.
- Data pribadi peserta, termasuk nomor telepon pribadi dan kontak darurat, tidak terlihat oleh peserta lain.
- Nama asli peserta tidak menjadi tampilan publik default kecuali digunakan sebagai nama display.
- Kontak yang dapat dihubungi peserta adalah kontak operasional panitia, tim medis, atau sweeper yang aktif dalam event.

### Observability and Operations

- Sistem perlu menampilkan indikator bahwa dashboard tersambung atau terputus.
- Sistem perlu mencatat error penting untuk debugging.
- Sistem perlu memiliki cara sederhana untuk memeriksa jumlah tracker aktif.

## Non-Functional Requirements

### Performance

- Dashboard harus tetap responsif saat menampilkan jumlah tracker sesuai target event.
- Update marker tidak boleh membuat peta terasa berat.
- Target frekuensi update adalah 5 detik per tracker aktif.
- Sistem perlu dirancang agar update 5 detik tetap stabil pada sekitar 60-160 tracker aktif.
- Estimasi beban update lokasi adalah sekitar 12-32 update per detik.

### Reliability

- Sistem harus menangani koneksi tracker yang naik turun.
- Posisi terakhir tetap tersedia ketika tracker offline.
- Saat tracker offline karena sinyal GSM hilang, dashboard menampilkan posisi terakhir dan status freshness/offline.
- Jika device mendukung buffer, backlog lokasi yang dikirim setelah sinyal kembali disimpan sebagai data historis dengan waktu asli lokasi.
- Backlog lokasi dapat memperbaiki timeline/replay dan bahan validasi hasil, tetapi tidak menghapus kebutuhan warning offline saat live event berlangsung.
- Jika update gagal, tracker perlu mencoba ulang atau memberi status yang jelas.
- Ambang umum status tracker:
  - Fresh: update terakhir <= 15 detik.
  - Delayed: update terakhir > 15 detik dan <= 60 detik.
  - Stale: update terakhir > 1 menit dan <= 5 menit.
  - Offline: update terakhir > 5 menit dan <= 15 menit.
  - Critical: update terakhir > 15 menit.
- Ambang ini dapat disesuaikan per event jika kondisi GSM buruk.

### Security

- Admin dashboard harus terlindungi.
- Endpoint penerimaan lokasi harus memvalidasi sumber update.
- Secret, token, dan credential tidak boleh masuk repository.
- Akses ke data lokasi harus mengikuti role yang disepakati.
- Role yang didukung: Super Admin, Admin Event/Operator Dashboard, Panitia Lapangan, dan Peserta.
- Peserta hanya dapat mengakses data event tempat dirinya terdaftar.
- Aktivasi peserta menggunakan QR/link khusus, lalu login ulang menggunakan nomor peserta/BIB dan PIN.
- PIN peserta harus disimpan sebagai hash.

### Privacy

- Data lokasi hanya dikumpulkan selama event atau selama periode yang disetujui.
- Retensi data detail lokasi adalah 30 hari setelah event selesai.
- Setelah melewati masa retensi 30 hari, data detail lokasi otomatis dihapus.
- Summary atau hasil event disimpan setelah data detail lokasi dan riwayat chat event dihapus.
- Karena peserta dapat melihat BIB, nama display, posisi, identitas event, metrik pergerakan, dan baterai device peserta lain dalam event yang sama, consent harus menjelaskan bahwa data tersebut terlihat oleh peserta event.
- Data antar event tidak boleh saling terlihat oleh peserta.
- Data pribadi peserta, termasuk nomor telepon pribadi dan kontak darurat, hanya dapat diakses oleh admin/panitia berwenang untuk kepentingan keselamatan event.

### Data Lifecycle

- Raw location updates disimpan selama event dan sampai 30 hari setelah event selesai.
- Raw location updates digunakan untuk mode timeline/replay selama masih dalam masa retensi.
- Setelah 30 hari, raw location updates otomatis dihapus.
- Riwayat chat event disimpan selama event dan sampai 30 hari setelah event selesai.
- Setelah 30 hari, riwayat chat event otomatis dihapus.
- Event summary tetap disimpan untuk arsip internal.
- Event summary wajib mencakup hasil peserta, status checkpoint/COT, dan statistik dasar.
- Statistik dasar dapat mencakup total distance, average speed, average time, status Finished/DNF/DNS/DQ, waktu start/finish, dan metrik agregat per kategori.
- Ranking hasil peserta dibuat per kategori.
- Ranking per kategori diurutkan berdasarkan waktu finish tercepat setelah hasil divalidasi.
- Selama event berlangsung, ranking yang terlihat ke peserta bersifat live/provisional.
- Hasil akhir resmi diterbitkan per kategori setelah Super Admin memfinalisasi kategori berdasarkan validasi checkpoint, COT, penalti, dan manual override untuk kategori tersebut.
- Admin Event/Operator Dashboard dapat menyiapkan dan memvalidasi data hasil, tetapi finalisasi resmi per kategori hanya dapat dilakukan oleh Super Admin.
- Kategori yang sudah Official dapat dibuka ulang/revisi oleh Super Admin jika ada koreksi hasil.
- Saat kategori Official dibuka ulang, status publikasi kategori kembali menjadi Provisional sampai Super Admin melakukan finalisasi ulang.
- Revisi hasil Official wajib menyimpan alasan, waktu perubahan, versi revisi, dan Super Admin yang melakukan perubahan.
- Validasi ranking mencakup checkpoint wajib, COT, penalti, dan manual override panitia.
- Penalti MVP berupa penalti waktu yang ditambahkan ke waktu finish peserta.
- Penalti waktu ditentukan manual oleh panitia.
- Tidak ada aturan penalti otomatis dalam MVP.
- Ranking menggunakan waktu finish final setelah penalti waktu diterapkan, sehingga penalti dapat menurunkan peringkat.
- Overall ranking semua kategori tidak termasuk kebutuhan MVP.
- Rekap insiden, permintaan bantuan, atau ringkasan chat tidak termasuk summary wajib MVP.
- Panitia dapat mengekspor summary/hasil event dalam format CSV, Excel, dan PDF.
- Export MVP mencakup summary permanen, bukan raw location updates atau riwayat chat detail.
- Export PDF harus menggunakan format resmi siap dibagikan.
- Export PDF resmi menggunakan hasil final yang sudah divalidasi panitia.
- PDF resmi minimal memuat logo/nama event, tanggal event, kategori, ranking/hasil peserta, status checkpoint/COT, statistik dasar, waktu export, penanda dokumen resmi, dan blok pengesahan panitia.
- Blok pengesahan panitia cukup berupa nama panitia pengesah dan jabatan/role yang diketik; MVP tidak membutuhkan upload gambar tanda tangan atau stempel.
- Blok pengesahan panitia perlu tampil per kategori yang difinalisasi.
- Default nama/jabatan pengesah PDF diambil otomatis dari Super Admin yang melakukan finalisasi kategori.
- Saat export PDF, nama/jabatan pengesah dapat diisi atau dioverride manual sesuai kebutuhan event.
- Override manual nama/jabatan pengesah PDF perlu menyimpan siapa yang mengubah, waktu perubahan, dan alasan/catatan opsional.
- Ranking pada PDF resmi ditampilkan per kategori.
- CSV dan Excel difokuskan untuk olah data internal.

### Participant Result Status

- Finished: peserta menyelesaikan event sesuai aturan.
- Status finish peserta dapat terdeteksi otomatis saat tracker masuk radius finish dan/atau melewati garis finish sesuai konfigurasi event/kategori.
- Jika finish terdeteksi otomatis, peserta masuk status Finished provisional sampai panitia melakukan validasi hasil.
- Finished provisional dapat tampil di live/provisional leaderboard, tetapi belum menjadi hasil resmi.
- Di mobile app peserta, Finished provisional ditampilkan sebagai status Finished dengan badge kecil Provisional.
- Status Finished final/resmi hanya berlaku setelah panitia memvalidasi checkpoint, COT, penalti, dan data manual yang relevan.
- Badge Provisional/Official berlaku untuk semua status hasil peserta: Finished, DNF, DNS, dan DQ.
- Finalisasi hasil dilakukan per kategori.
- Finalisasi hasil resmi per kategori hanya dapat dilakukan oleh Super Admin.
- Setelah Super Admin memfinalisasi hasil kategori, badge Provisional berubah menjadi badge Official di mobile app peserta untuk semua status peserta dalam kategori tersebut.
- Super Admin dapat membuka ulang/revisi hasil kategori yang sudah Official; selama revisi, badge kembali menjadi Provisional sampai finalisasi ulang.
- Peserta Finished tetap tampil di peta selama GPS tracker masih menyala; jika tracker mati/offline setelah finish, peserta dipindahkan ke bagian sudah finish yang dapat dilihat peserta lain dalam event yang sama.
- DNF: Did Not Finish; peserta start tetapi tidak menyelesaikan event.
- Dalam live leaderboard, peserta DNF dipisahkan ke bagian bawah sebagai daftar status khusus.
- Peserta lain hanya melihat status DNF tanpa alasan atau catatan keputusan panitia.
- DNS: Did Not Start; peserta terdaftar tetapi tidak start.
- Dalam live leaderboard, peserta yang belum start atau belum ada data tracker ditampilkan sebagai DNS/belum start.
- Peserta lain cukup melihat status DNS/belum start, tanpa alasan atau detail tambahan.
- Status start peserta dapat terdeteksi otomatis saat tracker masuk radius start dan/atau melewati garis start sesuai konfigurasi event/kategori.
- Sistem dapat otomatis menandai DNS jika peserta tidak terdeteksi start sampai batas waktu yang dikonfigurasi per event atau kategori.
- Panitia dapat mengubah/override status DNS otomatis jika ada koreksi data, keterlambatan tracker, atau keputusan operasional.
- DQ: Disqualified; peserta didiskualifikasi oleh panitia.
- Dalam live leaderboard, peserta DQ dipisahkan ke bagian bawah sebagai daftar status khusus.
- Peserta lain hanya melihat status DQ tanpa alasan atau catatan keputusan panitia.
- Penentuan status menggunakan kombinasi rekomendasi otomatis dan override manual oleh panitia.
- Rekomendasi otomatis dapat berasal dari data GPS, checkpoint, dan deteksi start/finish.
- Peserta yang melewati COT hanya diberi warning; status finalnya ditentukan oleh override manual panitia.
- Override manual panitia menjadi status final jika berbeda dari rekomendasi otomatis.
- Proses penghapusan otomatis harus dapat diaudit oleh admin.

### Accessibility

- Dashboard harus dapat dibaca jelas di laptop.
- Warna status tidak boleh menjadi satu-satunya indikator.
- Teks utama dan kontrol penting harus cukup kontras.

## Data Awal

### Event

- id
- name
- start_at
- end_at
- status
- primary_location
- raw_location_retention_days
- raw_location_purge_at
- default_dns_auto_mark_after_minutes
- warning_settings
- notes

### Participant Notification Preference

- id
- tracker_id
- event_id
- warning_type
- visual_enabled
- sound_enabled
- vibration_enabled
- uses_event_default
- updated_at

### Event Summary

- id
- event_id
- generated_at
- summary_type
- participant_results
- participant_rankings_by_category
- provisional_rankings_by_category
- official_rankings_by_category
- result_publication_status
- finalized_by
- finalized_at
- revision_number
- reopened_by
- reopened_at
- reopen_reason
- ranking_rule
- ranking_validation_rules
- penalties
- checkpoint_results
- category_results
- aggregate_metrics
- basic_statistics
- supported_result_statuses
- result_status_source
- result_status_overrides
- export_formats
- official_pdf_template
- official_pdf_generated_at
- official_pdf_approver_name
- official_pdf_approver_role
- official_pdf_approver_source
- official_pdf_approver_overridden_by
- official_pdf_approver_overridden_at
- official_pdf_approver_override_reason
- official_pdf_signed_at
- last_exported_at
- excluded_from_summary
- notes

### Event Category

- id
- event_id
- name
- mode
- route_id
- start_at
- end_at
- dns_auto_mark_after_minutes
- dns_auto_mark_at
- shared_start_location
- start_radius_meters
- start_line_geometry
- shared_finish_location
- finish_radius_meters
- finish_line_geometry
- result_publication_status
- finalized_by
- finalized_at
- revision_number
- reopened_by
- reopened_at
- reopen_reason
- notes

### Route

- id
- event_id
- name
- source_file
- source_file_type
- route_geometry
- distance
- off_route_tolerance_meters
- shared_start_location
- start_radius_meters
- start_line_geometry
- shared_finish_location
- finish_radius_meters
- finish_line_geometry
- checkpoints
- notes

### Checkpoint

- id
- route_id
- name
- sequence
- location
- detection_radius_meters
- manual_verification_enabled
- required
- cut_off_time
- notes

### Checkpoint Progress

- id
- tracker_id
- checkpoint_id
- status
- reached_at
- detection_source
- gps_detected_at
- gps_distance_meters
- manually_verified_at
- manually_verified_by
- manual_verification_method
- manual_verification_input
- manual_verification_notes
- cut_off_status
- cut_off_warning_at
- cut_off_reviewed_by
- cut_off_reviewed_at
- notes

### Tracker

- id
- event_id
- event_category_id
- route_id
- operational_assignments
- display_name
- bib_number
- role
- participant_category
- phone_or_identifier
- emergency_contact_name
- emergency_contact_phone
- public_display_name
- public_marker_label
- public_contact_enabled
- status
- last_seen_at
- battery_level
- metadata

### Operational Assignment

- id
- event_id
- tracker_id
- assignment_scope
- event_category_ids
- route_ids
- area_geometry
- applies_to_all_routes
- active
- notes

### Event Contact

- id
- event_id
- tracker_id
- role
- display_name
- contact_channel
- contact_value
- whatsapp_call_number
- active
- visible_to_participants
- last_seen_at

### Chat Thread

- id
- event_id
- participant_tracker_id
- operational_contact_tracker_id
- chat_type
- status
- created_at
- closed_at
- last_message_at
- expires_at
- metadata

### Chat Message

- id
- chat_thread_id
- sender_tracker_id
- sender_role
- message_type
- body
- location_payload
- quick_help_type
- quick_help_label
- quick_help_note
- quick_help_payload
- routed_to_tracker_ids
- routed_to_roles
- generated_operational_alert_id
- sent_at
- read_at
- expires_at
- metadata

### Tracking Device

- id
- tracker_id
- assigned_by
- assigned_at
- unassigned_at
- replaced_by_device_id
- replacement_reason
- replacement_by
- replacement_at
- source_type
- device_identifier
- vendor
- model
- protocol
- protocol_version
- protocol_adapter_key
- ingestion_endpoint_id
- sim_number
- imei
- raw_payload_sample
- status
- last_seen_at
- metadata

### Location Update

- id
- tracker_id
- tracking_device_id
- source_type
- latitude
- longitude
- accuracy
- speed
- heading
- battery_level
- recorded_at
- received_at
- is_backfill
- backfill_received_at
- device_sequence_number
- ingestion_delay_seconds
- replay_available_until
- expires_at

### Participant Metrics

- id
- tracker_id
- event_id
- event_category_id
- route_id
- last_position_at
- average_speed
- average_time
- result_status
- result_status_source
- result_status_overridden_by
- result_status_overridden_at
- result_status_override_reason
- finish_detected_at
- finish_detection_method
- finish_validated_by
- finish_validated_at
- finish_time
- adjusted_finish_time
- penalty_time
- penalty_reason
- penalty_applied_by
- penalty_applied_at
- validated_for_ranking
- ranking_position
- provisional_ranking_position
- official_ranking_position
- leaderboard_elapsed_time
- leaderboard_display_status
- leaderboard_group
- map_display_group
- finished_tracker_visibility
- result_publication_status
- distance_covered
- stopped_duration
- eta
- movement_status
- on_route_status
- distance_from_route
- next_checkpoint_id
- distance_to_next_checkpoint
- distance_to_finish
- offline_priority_score
- offline_priority_reason
- checkpoint_status
- cut_off_status
- battery_level
- freshness_status
- updated_at

### User/Admin

- id
- name
- email_or_identifier
- role
- event_access

### Participant Auth

- id
- tracker_id
- event_id
- auth_identifier
- auth_method
- activation_token_hash
- activation_token_expires_at
- activated_at
- bib_number
- pin_hash
- pin_set_at
- active
- last_login_at

### Operational Alert

- id
- event_id
- event_category_id
- tracker_id
- alert_type
- severity
- severity_values: Info, Warning, Critical
- default_severity
- severity_rule_key
- priority_score
- priority_reason
- sort_rank
- status
- source
- recipient_tracker_ids
- recipient_roles
- relevant_sweeper_tracker_ids
- detected_at
- acknowledged_by
- acknowledged_at
- assigned_to
- in_progress_at
- resolved_by
- resolved_at
- resolution_note
- parent_alert_id
- recurrence_count
- recurrence_reason
- last_position_latitude
- last_position_longitude
- related_checkpoint_id
- related_cot_at
- created_at
- updated_at

## Candidate Screens

### Admin Dashboard

- Digunakan oleh panitia/operator melalui desktop browser dan tablet browser.
- Header event dan status koneksi.
- Peta utama.
- Sidebar daftar tracker.
- Filter kategori/status.
- Panel detail tracker.
- Mode timeline/replay posisi peserta selama event berlangsung.
- Kontrol waktu replay: rentang waktu, play/pause, dan scrubber.
- Filter replay berdasarkan peserta, kategori, rute, role, atau status.
- Export summary/hasil event ke CSV, Excel, dan PDF.
- Export PDF resmi siap dibagikan dengan logo/nama event, ranking/hasil peserta, checkpoint/COT, statistik dasar, waktu export, dan blok pengesahan berupa nama serta jabatan panitia pengesah.
- Panel warning keluar jalur lebih dari 100 meter.
- Panel prioritas tracker offline/critical dengan posisi terakhir, jarak ke checkpoint berikutnya, dan jarak ke finish.
- Tampilan status checkpoint dan COT.
- Panel warning peserta yang melewati COT.
- Workflow tindak lanjut warning dengan status New, Acknowledged, In Progress, dan Resolved.
- Filter warning berdasarkan severity Info, Warning, dan Critical.
- Urutan panel warning default mengikuti severity, status tindak lanjut, skor time-sensitive/konteks operasional, lalu waktu terbaru.
- Aksi dashboard untuk acknowledge warning, assign/ambil alih penanganan, tambah catatan, dan resolve; aksi ini tidak tersedia di mobile app Panitia Lapangan.
- Indikator sumber validasi checkpoint: GPS otomatis, manual marshal, atau gabungan.
- Kontrol review dan override status hasil peserta.

### Tracker Page

- Nama event.
- Penjelasan consent.
- Aktivasi awal melalui QR code atau link undangan.
- Login ulang menggunakan nomor peserta/BIB dan PIN.
- Tombol mulai tracking.
- Status tracking aktif/tidak aktif.
- Informasi update terakhir.

### Mobile App

- Aktivasi peserta melalui QR code atau link undangan.
- Login ulang peserta menggunakan nomor peserta/BIB dan PIN.
- Login khusus untuk panitia lapangan.
- Mode panitia lapangan dengan akses operasional sesuai penugasan.
- Mode checkpoint crew untuk scan QR/BIB peserta.
- Mode checkpoint crew untuk memilih peserta dari daftar saat scan tidak memungkinkan.
- Status koneksi tracking.
- Status izin lokasi.
- Indikator update terakhir.
- Mode hemat baterai bila diperlukan.
- Informasi event, kategori, dan rute peserta.
- Peta posisi peserta sendiri.
- Tampilan rute peserta.
- Tampilan semua rute kategori dalam event yang sama.
- Penanda visual untuk membedakan rute peserta sendiri dari rute kategori lain.
- Default tampilan rute adalah rute kategori peserta sendiri.
- Toggle/filter rute per kategori.
- Status on-route/off-route.
- Warning keluar jalur jika peserta lebih dari 100 meter dari rute.
- Pengaturan warning peserta: visual, suara, getar, atau kombinasi.
- Informasi checkpoint wajib dan COT.
- Status checkpoint peserta dengan penanda apakah tercatat otomatis, manual, atau gabungan.
- Tampilan posisi semua peserta lain dalam event yang sama, termasuk kategori/rute berbeda.
- Default marker peserta lain adalah kategori peserta sendiri.
- Toggle/filter marker peserta per kategori.
- Bagian sudah finish untuk peserta Finished yang GPS tracker-nya sudah mati/offline, dan dapat dilihat oleh peserta lain dalam event yang sama.
- Data bagian sudah finish: BIB, nama display, kategori, finish time, elapsed time, dan ranking sementara/provisional.
- Tampilan peserta untuk Finished provisional menggunakan label status Finished dengan badge kecil Provisional.
- Setelah hasil kategori difinalisasi oleh Super Admin, semua status peserta dalam kategori tersebut ditampilkan dengan badge kecil Official, termasuk Finished, DNF, DNS, dan DQ.
- Tampilan posisi panitia pengawas, tim medis, dan tracker internal yang terlihat untuk event.
- Default marker operasional hanya yang relevan dengan kategori/rute peserta.
- Toggle/filter marker operasional seperti panitia, medis, sweeper, dan tracker internal lain.
- Tampilan marker panitia/medis/sweeper dengan role dan nama display.
- Tampilan marker peserta lain dengan BIB dan nama display.
- Tampilan data pergerakan peserta lain: BIB, nama display, identitas event, kategori, posisi, jarak tempuh, ETA, status berhenti/bergerak, average speed, average time, baterai device, dan metrik event lain.
- Tampilan live/provisional leaderboard semua kategori dalam event yang sama dengan label yang jelas bahwa hasil belum final.
- Data live leaderboard peserta: BIB, nama display, kategori, posisi ranking, dan elapsed time sejak start.
- Peserta yang belum start ditampilkan dengan status DNS/belum start, tanpa alasan atau detail tambahan untuk peserta lain.
- Peserta DNF/DQ dipisahkan ke bagian bawah leaderboard sebagai daftar status khusus.
- Tampilan peserta untuk DNF/DQ hanya menampilkan status, tanpa alasan DNF/DQ atau catatan override panitia.
- Badge Provisional/Official tampil untuk semua status peserta sesuai status publikasi hasil.
- Daftar kontak aktif untuk panitia, tim medis, dan sweeper.
- Daftar kontak menampilkan semua kontak operasional aktif dalam event.
- Chat satu-ke-satu dalam aplikasi dengan kontak operasional yang tersedia.
- Tombol share lokasi saat ini di dalam chat.
- Tombol bantuan cepat di dalam chat.
- Opsi bantuan cepat: Medis Darurat, Butuh Medis, Sepeda Rusak, Tersesat/Keluar Rute, Butuh Sweeper/Evakuasi, dan Butuh Bantuan Lain.
- Medis Darurat dikirim sekali tap tanpa konfirmasi tambahan.
- Opsi bantuan cepat selain Medis Darurat dapat menampilkan layar tambah catatan singkat sebelum dikirim.
- Tombol call yang mengalihkan ke WhatsApp Call untuk kontak operasional yang memiliki nomor WhatsApp aktif.

### Event Setup Page

- Nama event.
- Waktu mulai/selesai.
- Kategori tracker.
- Import atau tambah tracker.
- Setup dan assignment GPS tracker fisik oleh panitia/admin event.
- Re-assignment GPS tracker fisik saat perangkat mati/offline.
- Pengaturan admin event/operator dashboard.
- Pengaturan peserta dan akses event.
- Pengaturan default warning event untuk peserta.

## Candidate Tech Stack

Kandidat utama MVP:

- Frontend: React + Vite untuk dashboard desktop dan tablet browser
- Mobile app: React Native/Expo untuk Android dan iOS
- Map: free-first/open-source stack; dashboard MVP menggunakan Leaflet dengan OpenStreetMap-compatible tiles, mobile app memakai pendekatan OSM-compatible/MapLibre-compatible sesuai hasil spike teknis
- Map tile policy: public OpenStreetMap tile servers hanya untuk development, testing, atau low-volume MVP yang mematuhi tile usage policy; jika traffic event meningkat, siapkan opsi cache, self-hosted tiles, atau provider tile berbiaya rendah
- Backend/API: Supabase sebagai kandidat utama untuk API, auth, database, storage, dan realtime; service tambahan dapat dibuat bila ingestion GPS tracker membutuhkan endpoint/protokol khusus
- Realtime: Supabase Realtime sebagai kandidat utama; fallback polling/WebSocket custom dapat dipertimbangkan jika performa event tidak cukup
- Database: PostgreSQL melalui Supabase
- Device ingestion: arsitektur adapter fleksibel untuk GPS tracker GSM umum; MVP hanya implement 1 protokol awal yang dipilih melalui ADR/spike
- Deployment MVP: Supabase Cloud untuk backend/database/auth/realtime, Vercel atau Netlify untuk dashboard React + Vite, dan Expo/EAS Build untuk mobile app
- Documentation: Obsidian Markdown
- Knowledge graph: Graphify

## Commands

Belum ada project code. Command akan ditetapkan setelah stack dipilih.

Candidate commands:

```bash
npm install
npm run dev
npm run build
npm run test
npm run lint
```

## Project Documentation Structure

```text
docs/
  00-index.md
  specs/
    2026-07-03-gps-tracking-event-prd.md
  decisions/
  plans/
  qa/
raw/
graphify-out/
```

## Obsidian and Graphify Workflow

- Semua requirement, keputusan, dan catatan penting ditulis sebagai Markdown.
- Gunakan internal link Obsidian untuk menghubungkan konsep penting.
- Simpan bahan mentah di `raw/`.
- Jalankan Graphify setelah dokumen awal cukup berisi.
- Gunakan output Graphify untuk menemukan relasi antara fitur, risiko, keputusan, dan kode.

## Success Criteria MVP

- Admin dapat membuka dashboard dan melihat peta event.
- Dashboard panitia/operator nyaman digunakan di desktop browser dan tablet browser.
- Minimal satu tracker dapat mengirim lokasi dari perangkat.
- GPS tracker fisik hanya dapat disiapkan dan di-assign oleh panitia/admin event.
- Peserta wajib memakai GPS tracker fisik dari panitia; mobile app peserta tidak menjadi pengganti tracker fisik.
- Jika GPS tracker fisik mati/offline, panitia lapangan dapat mengganti perangkat dan Super Admin/Admin Event dapat melakukan assignment ulang.
- Marker tracker muncul atau berubah posisi di dashboard.
- Update lokasi target berjalan setiap 5 detik untuk tracker aktif.
- Sistem dapat menangani 50-150 peserta plus sekitar 10 tracker operasional medis/panitia/sweeper.
- Admin dapat melihat waktu update terakhir.
- Tracker offline dapat dikenali.
- Dashboard menampilkan status fresh, delayed, stale, offline, atau critical berdasarkan update terakhir.
- Dashboard memprioritaskan tracker offline/critical berdasarkan status, posisi terakhir, jarak ke checkpoint berikutnya, dan jarak ke finish.
- Saat tracker offline karena sinyal GSM hilang, dashboard tetap menampilkan posisi terakhir; jika device mendukung buffer, backlog lokasi dipakai untuk timeline/replay dan validasi setelah terkirim.
- Warning off-route, offline/critical, dan COT memiliki workflow tindak lanjut New, Acknowledged, In Progress, dan Resolved.
- Severity warning operasional terdiri dari Info, Warning, dan Critical.
- Mapping default severity: off-route >100 meter = Warning, offline = Warning, critical offline = Critical, COT warning = Critical, backlog/delayed update = Info.
- Panel warning dashboard mengurutkan alert berdasarkan unresolved terlebih dahulu, severity, status tindak lanjut, skor time-sensitive/konteks operasional, lalu waktu terbaru.
- Perubahan status warning memiliki audit trail minimal user, waktu, dan catatan jika ada.
- Panitia Lapangan di mobile app tidak dapat mengubah status workflow warning operasional.
- Warning yang sudah Resolved dapat muncul lagi otomatis sebagai alert occurrence baru jika kondisi masalah terulang.
- Peserta Finished tetap tampil di peta selama GPS tracker masih menyala; jika tracker mati/offline setelah finish, dipindahkan ke bagian sudah finish yang dapat dilihat oleh peserta lain dalam event yang sama.
- Deteksi finish otomatis memakai kombinasi masuk radius finish dan melewati garis finish.
- Peserta yang finish otomatis masuk sebagai Finished provisional sampai panitia memvalidasi hasil.
- Di mobile app peserta, Finished provisional tampil sebagai status Finished dengan badge kecil Provisional.
- Setelah Super Admin memfinalisasi hasil kategori, badge berubah dari Provisional menjadi Official untuk semua status peserta dalam kategori tersebut.
- Super Admin dapat membuka ulang/revisi kategori yang sudah Official; selama revisi kategori kembali Provisional, lalu menjadi Official lagi setelah finalisasi ulang.
- Dashboard panitia memiliki mode timeline/replay posisi peserta selama event berlangsung.
- Data detail lokasi otomatis dihapus 30 hari setelah event selesai.
- Riwayat chat event otomatis dihapus 30 hari setelah event selesai.
- Summary atau hasil event tetap tersedia setelah data detail lokasi dan riwayat chat event dihapus.
- Summary permanen MVP mencakup hasil peserta, checkpoint/COT, dan statistik dasar.
- Ranking hasil peserta dibuat per kategori.
- Peserta dapat melihat live/provisional ranking semua kategori dalam event yang sama selama event.
- Live/provisional leaderboard peserta menampilkan BIB, nama display, kategori, posisi ranking, dan elapsed time sejak start.
- Peserta belum start atau belum punya data tracker tetap tampil di leaderboard dengan status DNS/belum start, tanpa alasan atau detail tambahan untuk peserta lain.
- Deteksi start otomatis memakai kombinasi masuk radius start dan melewati garis start.
- Sistem dapat otomatis menandai DNS/belum start berdasarkan batas waktu yang dikonfigurasi per event atau kategori, dan panitia dapat melakukan override manual dengan alasan.
- Peserta DNF/DQ tetap tampil tetapi dipisahkan ke bagian bawah leaderboard; peserta lain hanya melihat status DNF/DQ tanpa alasan atau catatan keputusan panitia.
- Hasil akhir resmi tersedia per kategori setelah Super Admin memfinalisasi hasil kategori berdasarkan validasi semua data kategori tersebut.
- Ranking per kategori memakai waktu finish tercepat setelah validasi checkpoint, COT, penalti, dan manual override panitia.
- Penalti MVP berupa penalti waktu yang ditambahkan ke waktu finish, sehingga dapat menurunkan peringkat peserta.
- Penalti waktu ditentukan manual oleh panitia dan wajib menyimpan alasan serta audit trail.
- Panitia dapat export summary/hasil event ke CSV, Excel, dan PDF.
- Export PDF hasil event menggunakan format resmi siap dibagikan.
- PDF resmi memuat blok pengesahan berupa nama dan jabatan panitia pengesah yang diketik; default dari Super Admin finalisasi kategori, tetapi dapat dioverride manual saat export sesuai kebutuhan.
- Status hasil peserta yang didukung adalah Finished, DNF, DNS, dan DQ.
- Sistem dapat merekomendasikan status hasil otomatis dan panitia dapat melakukan override manual dengan alasan.
- Sistem memberi warning saat peserta melewati COT, tetapi status hasil tidak otomatis berubah tanpa override panitia.
- Peserta dapat melihat posisi dirinya sendiri di mobile app.
- Mobile app peserta tersedia untuk Android dan iOS.
- Timeline/replay tidak tersedia untuk peserta di mobile app.
- Peserta dapat melihat apakah dirinya berada di jalur atau keluar jalur.
- Dashboard panitia menampilkan warning jika tracker keluar jalur lebih dari 100 meter.
- Mobile app peserta menampilkan warning jika peserta keluar jalur lebih dari 100 meter.
- Panitia dan peserta dapat mengatur bentuk warning mobile app melalui aplikasi.
- Sistem mendukung rute dari file GPX, checkpoint wajib, dan COT.
- Checkpoint dapat divalidasi dengan kombinasi GPS radius otomatis default 30 meter dan konfirmasi manual marshal/checkpoint crew.
- Marshal/checkpoint crew dapat input manual checkpoint dengan scan QR/BIB peserta atau memilih peserta dari daftar.
- Peserta dapat melihat posisi semua peserta lain dalam event yang sama, termasuk kategori/rute berbeda.
- Default marker peserta lain di mobile app adalah kategori peserta sendiri, dengan toggle/filter untuk kategori lain.
- Peserta dapat melihat semua rute kategori dalam event yang sama.
- Peserta dapat mengatur tampilan rute dengan toggle/filter per kategori.
- Default tampilan peta peserta menampilkan rute kategori peserta sendiri.
- Peserta dapat melihat data pergerakan peserta lain seperti BIB, nama display, identitas event, kategori, jarak tempuh, ETA, status berhenti/bergerak, average speed, average time, dan baterai device.
- Marker peserta lain menampilkan BIB dan nama display.
- Marker panitia/medis/sweeper menampilkan role dan nama display.
- Marker panitia/medis/sweeper ikut toggle/filter di mobile app.
- Default marker panitia/medis/sweeper hanya yang relevan dengan kategori/rute peserta.
- Tracker operasional dapat ditugaskan ke satu rute/kategori, beberapa rute/kategori, area tertentu, atau semua rute; default relevansi marker mengikuti penugasan tersebut.
- Peserta dapat chat dengan panitia, tim medis, atau sweeper yang aktif dalam event melalui mobile app.
- Chat in-app MVP bersifat satu-ke-satu dengan kontak operasional, bukan grup/channel.
- Peserta dapat share lokasi saat ini di dalam chat satu-ke-satu.
- Peserta dapat memakai tombol bantuan cepat di dalam chat satu-ke-satu.
- Tombol bantuan cepat MVP mencakup Medis Darurat, Butuh Medis, Sepeda Rusak, Tersesat/Keluar Rute, Butuh Sweeper/Evakuasi, dan Butuh Bantuan Lain.
- Tombol Medis Darurat dapat mengirim pesan bantuan dalam sekali tap tanpa konfirmasi tambahan.
- Medis Darurat membuat alert Critical di dashboard dan otomatis dikirim ke semua Medis aktif serta sweeper relevan kategori/rute.
- Tombol bantuan cepat selain Medis Darurat dapat menyertakan catatan singkat dari peserta sebelum dikirim.
- Bantuan cepat non-darurat cukup masuk ke dashboard sebagai alert; assignment tindak lanjut ditentukan oleh Admin Event/Operator Dashboard.
- Severity default bantuan cepat: Medis Darurat = Critical; Butuh Medis, Sepeda Rusak, Tersesat/Keluar Rute, dan Butuh Sweeper/Evakuasi = Warning; Butuh Bantuan Lain = Info.
- Pesan bantuan cepat otomatis menyertakan lokasi saat ini, BIB, nama display, kategori peserta, waktu kirim, identitas event, dan status GPS fresh/stale/offline.
- Daftar kontak peserta menampilkan semua kontak operasional aktif dalam event.
- Peserta dapat menekan tombol call yang mengalihkan ke WhatsApp Call untuk kontak operasional yang tersedia.
- Peserta dapat aktivasi pertama melalui QR/link dan login ulang menggunakan BIB + PIN.
- Panitia lapangan dapat menggunakan mobile app dengan login khusus dan akses operasional sesuai penugasan.
- Consent tracking terlihat jelas sebelum lokasi dibagikan.
- Dokumentasi PRD, keputusan stack, dan rencana implementasi tersedia di repository.

## Open Items MVP

- Pemilik produk belum ditentukan.
- Detail jadwal Jakarta UCC perlu dikunci karena tanggal 25-30 Oktober 2026 mencakup 6 tanggal kalender, sementara durasi event disebut 4 hari.
- Device/protokol GPS tracker fisik pertama perlu dipilih melalui ADR/spike sebelum implementasi ingestion.
- Format data rute GPX, daftar kategori, checkpoint, COT, start line, dan finish line perlu disiapkan untuk event pertama.
- Provider map tile produksi perlu diputuskan setelah estimasi traffic; opsi awal adalah free-first dengan cache, self-hosted tiles, atau provider tile berbiaya rendah jika public OSM tile servers tidak layak untuk beban event.
- Provider deploy dashboard perlu dipilih final antara Vercel atau Netlify.
- Nama/jabatan panitia pengesah PDF resmi perlu ditentukan per event atau diisi manual saat export.

## Risiko MVP

- Akurasi GPS mobile app bisa berbeda antar perangkat sehingga tidak menjadi pengganti tracker fisik wajib.
- Background tracking di browser mobile bisa terbatas.
- Konsumsi baterai perlu diuji.
- Interval update 5 detik dapat meningkatkan konsumsi baterai, pemakaian data, dan beban realtime.
- Pada 60-160 tracker aktif, sistem perlu menangani sekitar 12-32 update lokasi per detik.
- Integrasi GPS tracker device bergantung pada merek, protokol, SIM, interval pengiriman, dan format payload.
- Karena GPS tracker fisik disediakan panitia, proses inventory, charging, SIM, pairing, dan distribusi perangkat perlu prosedur operasional yang jelas.
- Karena GPS tracker device belum ditentukan, perlu spike/ADR untuk memilih satu vendor/protokol awal yang paling umum dan mudah diintegrasikan sebagai adapter MVP pertama.
- Kondisi GSM dapat membuat update lokasi tertunda; dashboard harus membedakan delayed/stale dari benar-benar offline.
- Jika backlog lokasi masuk setelah sinyal kembali, sistem harus membedakan waktu lokasi direkam (`recorded_at`) dari waktu diterima server (`received_at`) agar replay/validasi tidak keliru.
- Prioritas offline/critical bergantung pada akurasi posisi terakhir dan data rute/checkpoint; posisi lama dapat membuat prioritas keliru.
- Sistem harus membedakan tracker offline sebelum finish dan tracker offline setelah finish agar panitia tidak salah menindaklanjuti peserta yang sudah selesai.
- Penggantian tracker fisik saat event berjalan membutuhkan proses cepat agar data peserta tidak terlalu lama terputus.
- Mobile app perlu menangani permission lokasi, background tracking, dan kebijakan baterai OS.
- Perilaku background location berbeda antara Android dan iOS; khusus iOS perlu perhatian ekstra pada permission, background mode, dan batasan sistem operasi.
- Pengalaman dashboard di tablet browser perlu diuji khusus karena ukuran layar, performa peta, dan kondisi penggunaan lapangan berbeda dari desktop.
- Deteksi keluar jalur membutuhkan data rute yang cukup akurat dan toleransi jarak yang disepakati.
- Warning keluar jalur di mobile app harus dirancang agar tidak mengganggu konsentrasi peserta saat bersepeda.
- Pengaturan warning oleh peserta perlu tetap menghormati default keselamatan event yang ditentukan panitia.
- Parsing GPX dan perhitungan jarak ke rute perlu diuji dengan rute panjang dan beberapa kategori.
- Toggle/filter rute per kategori perlu dirancang agar peta tidak terlalu ramai saat event memiliki banyak kategori.
- COT dan checkpoint wajib perlu definisi operasional yang jelas, terutama untuk peserta yang offline saat melewati checkpoint.
- Aturan penalti perlu didefinisikan jelas agar ranking per kategori konsisten dan dapat diaudit.
- Karena penalti ditentukan manual, dashboard perlu membuat proses input penalti jelas dan dapat diaudit.
- Penalti waktu perlu audit trail agar perubahan ranking dapat dijelaskan kepada peserta dan panitia.
- Warning COT perlu dibedakan dari status final agar operator tidak mengira peserta otomatis DNF.
- Workflow tindak lanjut warning perlu mencegah warning penting terlewat atau di-resolve tanpa catatan yang cukup.
- Deteksi checkpoint berbasis GPS radius default 30 meter perlu diuji dengan kondisi lapangan karena peserta wajib singgah, tetapi akurasi GPS dapat bergeser.
- Data manual checkpoint perlu kontrol akses dan audit agar tidak terjadi input keliru atau manipulasi hasil.
- Input manual checkpoint melalui daftar peserta perlu pencarian cepat dan perlindungan dari salah pilih peserta, terutama saat peserta datang bersamaan.
- Scan QR/BIB checkpoint perlu fallback karena kamera, pencahayaan, atau kondisi lapangan bisa bermasalah.
- Rekomendasi status otomatis bisa keliru jika GPS terlambat, peserta offline, atau data checkpoint tidak lengkap; override manual perlu audit trail yang jelas.
- Penghapusan otomatis raw location updates dan riwayat chat event perlu dijadwalkan dan diaudit agar tidak menghapus summary event.
- Export summary/hasil event perlu memastikan data pribadi, raw location detail, dan riwayat chat detail tidak ikut terbawa.
- PDF resmi perlu template yang konsisten agar hasil event tidak salah format atau salah interpretasi.
- Live/provisional ranking perlu label yang jelas agar peserta tidak menganggapnya sebagai hasil resmi.
- Detail checkpoint/COT/penalti tidak tampil di live leaderboard peserta agar informasi tetap ringkas dan tidak membingungkan.
- Menampilkan posisi, identitas event, metrik pergerakan, dan baterai device semua peserta dalam event yang sama dapat menimbulkan risiko privasi jika consent tidak jelas.
- Perhitungan average speed, average time, dan metrik turunan perlu definisi yang konsisten agar tidak membingungkan peserta.
- Data pribadi peserta harus dipisahkan dari data yang terlihat antar peserta.
- QR/link aktivasi dan PIN peserta perlu perlindungan agar tidak dipakai oleh orang lain.
- Fitur chat satu-ke-satu panitia/medis/sweeper perlu mencegah spam, penyalahgunaan kontak operasional, dan kebocoran data pribadi.
- Share lokasi dan tombol bantuan cepat perlu memastikan lokasi yang dikirim adalah lokasi terbaru yang tersedia, serta menampilkan jika lokasi sedang stale/offline.
- Tombol bantuan cepat perlu mencegah salah tekan, tetapi tetap cukup cepat dipakai dalam kondisi darurat.
- Karena Medis Darurat langsung terkirim sekali tap, desain tombol perlu sangat jelas dan sulit tersentuh tidak sengaja.
- Layar tambah catatan untuk bantuan non-darurat harus cepat dan tidak membuat peserta terjebak sebelum mengirim bantuan.
- Redirect ke WhatsApp Call bergantung pada nomor WhatsApp yang valid, aplikasi WhatsApp di perangkat pengguna, dan dukungan deep link masing-masing OS.
- Realtime pada jumlah tracker besar bisa mahal atau berat.
- Mode timeline/replay dapat berat pada event dengan banyak tracker dan rute panjang; query historis perlu dioptimalkan.
- Privasi data lokasi perlu aturan yang jelas.
- Map provider bisa memiliki batas penggunaan atau biaya; public OpenStreetMap tile servers tidak boleh diasumsikan sebagai CDN gratis untuk traffic berat.

## Input Event yang Sudah Dikumpulkan

Bagian ini mencatat input produk dan event yang sudah disepakati selama penyusunan PRD.

| Topik | Input |
| --- | --- |
| Nama event | Jakarta UCC |
| Jenis event | Bersepeda jarak jauh; bisa race atau non-race; penggunaan internal |
| Lokasi event | Antasari Place sebagai lokasi utama/start-finish |
| Tanggal event | 25-30 Oktober 2026 |
| Durasi event | 4 hari; perlu konfirmasi detail jadwal karena rentang 25-30 Oktober 2026 mencakup 6 tanggal kalender |
| Jumlah tracker | 50-150 peserta, plus sekitar 10 tracker operasional untuk medis, panitia, dan sweeper |
| Siapa yang dilacak | Semua peserta, panitia pengawas yang mengikuti rute, dan tim medis |
| Perangkat tracker | Peserta wajib memakai GPS tracker fisik dari panitia sebagai sumber lokasi utama; sistem memakai arsitektur adapter fleksibel, tetapi MVP hanya mengimplementasikan 1 protokol/device ingestion awal yang dipilih melalui ADR/spike; mobile app peserta berfungsi untuk monitoring, warning, kontak, dan pendukung operasional |
| Setup GPS tracker fisik | Hanya panitia/admin event yang dapat melakukan setup dan assignment perangkat fisik |
| Penggantian GPS tracker fisik | Jika perangkat mati/offline, panitia lapangan mengganti perangkat dan Super Admin/Admin Event melakukan assignment ulang ke tracker baru |
| Target platform mobile | Android dan iOS |
| Fitur mobile app peserta | Melihat posisi sendiri dari data tracker, mengetahui on-route/off-route, melihat semua posisi tracker dalam event yang sama, melihat data pergerakan peserta lain, chat dengan panitia/medis/sweeper aktif, share lokasi pendukung di chat, tombol bantuan cepat, dan call via redirect ke WhatsApp Call |
| Visibilitas peserta | Peserta dapat melihat posisi, BIB, nama display, identitas event, kategori, rute, jarak tempuh, ETA, status berhenti/bergerak, average speed, average time, dan baterai device semua peserta dalam event yang sama termasuk kategori/rute berbeda; data pribadi tidak terlihat |
| Default marker peserta | Default menampilkan peserta dari kategori yang sama; kategori lain dapat dinyalakan melalui toggle/filter |
| Filter marker operasional | Default hanya menampilkan marker operasional yang relevan dengan kategori/rute peserta; marker panitia, medis, sweeper, dan tracker internal lain tetap dapat diatur lewat toggle/filter di mobile app |
| Penugasan operasional | Tracker operasional dapat overlap ke satu, beberapa, atau semua rute/kategori; default marker tetap berdasarkan relevansi penugasan |
| Visibilitas rute peserta | Default menampilkan rute kategori peserta sendiri; peserta dapat melihat semua rute kategori dalam event yang sama melalui toggle/filter per kategori |
| Label marker peserta | BIB + nama display |
| Label marker operasional | Role + nama display untuk panitia, medis, sweeper, dan tracker internal lain |
| Kontak operasional | Peserta dapat melihat semua kontak operasional aktif dalam event; chat satu-ke-satu dilakukan dalam aplikasi dan call langsung diarahkan ke WhatsApp Call |
| Mode chat MVP | Direct chat satu-ke-satu antara peserta dan kontak operasional; tanpa grup/channel bantuan event |
| Fitur chat bantuan | Share lokasi saat ini dan tombol bantuan cepat di dalam chat satu-ke-satu |
| Tombol bantuan cepat MVP | Medis Darurat, Butuh Medis, Sepeda Rusak, Tersesat/Keluar Rute, Butuh Sweeper/Evakuasi, dan Butuh Bantuan Lain |
| Medis Darurat | Langsung kirim sekali tap tanpa konfirmasi tambahan; membuat alert Critical di dashboard; otomatis dikirim ke semua Medis aktif dan sweeper relevan kategori/rute; Admin Event/Operator dapat assign tindak lanjut |
| Bantuan cepat non-darurat | Boleh membuka layar kecil untuk tambah catatan singkat sebelum kirim; alert cukup masuk dashboard dan assignment tindak lanjut ditentukan Admin Event/Operator Dashboard |
| Severity bantuan cepat | Medis Darurat = Critical; Butuh Medis, Sepeda Rusak, Tersesat/Keluar Rute, dan Butuh Sweeper/Evakuasi = Warning; Butuh Bantuan Lain = Info |
| Payload bantuan cepat | Lokasi saat ini, BIB, nama display, kategori peserta, waktu kirim, identitas event, dan status GPS fresh/stale/offline |
| Kebutuhan realtime | Update lokasi setiap 5 detik per tracker aktif |
| Status koneksi tracker | Fresh <= 15 detik; delayed 15-60 detik; stale 1-5 menit; offline 5-15 menit; critical > 15 menit; dapat disesuaikan jika GSM buruk |
| Prioritas offline/critical | Dashboard memprioritaskan tracker berdasarkan status offline/critical, posisi terakhir, jarak ke checkpoint berikutnya, dan jarak ke finish |
| Severity warning operasional | Info, Warning, dan Critical; default mapping: off-route >100m = Warning, offline = Warning, critical offline = Critical, COT warning = Critical, backlog/delayed update = Info |
| Urutan panel warning | Default sort: belum Resolved lebih dulu, lalu severity Critical/Warning/Info, lalu status New/Acknowledged/In Progress/Resolved, lalu skor time-sensitive/konteks operasional, lalu alert terbaru |
| Workflow warning operasional | Warning off-route, offline/critical, dan COT memiliki status tindak lanjut New, Acknowledged, In Progress, dan Resolved; perubahan status menyimpan user, waktu, dan catatan opsional; Panitia Lapangan di mobile app tidak dapat mengubah status warning; warning yang sudah Resolved dapat muncul lagi otomatis sebagai alert occurrence baru jika kondisi terulang |
| Role admin/operator | Super Admin, Admin Event/Operator Dashboard, Panitia Lapangan, dan Peserta |
| Platform dashboard panitia | Desktop browser dan tablet browser |
| Panitia lapangan | Menggunakan mobile app yang sama seperti peserta, tetapi dengan login khusus dan akses operasional sesuai penugasan |
| Login peserta | Aktivasi pertama menggunakan QR/link undangan khusus; login ulang menggunakan nomor peserta/BIB + PIN |
| Retensi data lokasi dan chat | Data detail lokasi dan riwayat chat event disimpan 30 hari setelah event selesai lalu otomatis dihapus; summary/hasil event tetap disimpan |
| Timeline/replay dashboard | Dashboard panitia memiliki mode timeline/replay posisi peserta selama event berlangsung, memakai raw location updates selama masa retensi 30 hari |
| Akses timeline/replay | Hanya Super Admin dan Admin Event/Operator Dashboard; tidak tersedia untuk peserta |
| Isi summary permanen | Hasil peserta, checkpoint/COT, dan statistik dasar; tidak termasuk rekap insiden atau chat summary sebagai kebutuhan wajib MVP |
| Ranking hasil peserta | Ranking dibuat per kategori berdasarkan waktu finish final setelah validasi checkpoint, COT, penalti waktu, dan manual override; overall ranking semua kategori tidak termasuk MVP |
| Live ranking peserta | Peserta dapat melihat live/provisional leaderboard semua kategori dalam event yang sama selama event; data yang tampil hanya BIB, nama display, kategori, posisi ranking, dan elapsed time sejak start; hasil akhir resmi diputuskan per kategori setelah validasi semua data kategori tersebut dan finalisasi oleh Super Admin |
| Peserta belum start di leaderboard | Tetap tampil dengan status DNS/belum start, tidak disembunyikan; peserta lain cukup melihat status DNS/belum start tanpa alasan atau detail tambahan |
| DNS otomatis | Sistem dapat otomatis menandai DNS/belum start jika peserta tidak terdeteksi start sampai batas waktu yang dikonfigurasi per event atau kategori; panitia dapat override manual dengan alasan dan audit trail |
| Deteksi start otomatis | Menggunakan kombinasi masuk radius start dan melewati garis start sesuai konfigurasi event/kategori |
| Deteksi finish otomatis | Menggunakan kombinasi masuk radius finish dan melewati garis finish sesuai konfigurasi event/kategori |
| Badge hasil peserta | Semua status peserta, yaitu Finished, DNF, DNS, dan DQ, menampilkan badge publikasi hasil; selama hasil kategori belum final badge Provisional, setelah finalisasi Super Admin per kategori badge berubah menjadi Official untuk peserta dalam kategori tersebut |
| Finalisasi hasil | Finalisasi hasil dilakukan per kategori dan hanya oleh Super Admin; kategori yang sudah final dapat menampilkan badge Official meskipun kategori lain dalam event yang sama masih Provisional |
| Revisi hasil Official | Super Admin dapat membuka ulang/revisi kategori yang sudah Official; selama revisi badge kembali Provisional sampai finalisasi ulang, dan revisi wajib menyimpan alasan, waktu, versi revisi, serta Super Admin yang melakukan perubahan |
| Finished provisional | Finish otomatis membuat peserta berstatus Finished provisional; di mobile app peserta tampil sebagai Finished dengan badge kecil Provisional; hasil resmi baru berlaku setelah panitia memvalidasi checkpoint, COT, penalti, dan data manual yang relevan |
| Peserta DNF/DQ di leaderboard | Tetap tampil tetapi dipisahkan ke bagian bawah sebagai daftar status khusus; peserta lain hanya melihat status DNF/DQ tanpa alasan atau catatan keputusan panitia |
| Peserta Finished di peta | Tetap tampil selama GPS tracker masih menyala; jika tracker mati/offline setelah finish, peserta dipindahkan ke bagian sudah finish yang dapat dilihat peserta lain dalam event yang sama |
| Data bagian sudah finish | BIB, nama display, kategori, finish time, elapsed time, dan ranking sementara/provisional dengan label hasil belum final |
| Penalti | MVP mendukung penalti waktu manual oleh panitia; penalti ditambahkan ke waktu finish, dapat menurunkan peringkat peserta, dan wajib memiliki alasan/audit trail |
| Export summary/hasil event | CSV, Excel, dan PDF; hanya summary permanen, bukan raw location updates atau riwayat chat detail |
| Format PDF hasil event | Format resmi siap dibagikan, memuat logo/nama event, tanggal event, kategori, ranking/hasil peserta, checkpoint/COT, statistik dasar, waktu export, penanda dokumen resmi, dan blok pengesahan berupa nama serta jabatan panitia pengesah yang diketik; default dari Super Admin finalisasi kategori, tetapi dapat dioverride manual saat export |
| Status hasil peserta | Finished, DNF, DNS, dan DQ |
| Penentuan status hasil | Kombinasi rekomendasi otomatis dari GPS/checkpoint/start/finish dengan override manual oleh panitia |
| Aturan COT | Sistem memberi warning jika peserta lewat COT; status hasil tidak otomatis berubah dan ditentukan melalui override panitia |
| Rute/checkpoint | Rute diimpor dari file GPX; checkpoint wajib; COT; start dan finish bersama; warning dashboard panitia dan warning mobile app peserta jika tracker keluar jalur lebih dari 100 meter |
| Pengaturan warning peserta | Panitia dan peserta dapat mengatur bentuk warning melalui aplikasi, misalnya visual, suara, getar, atau kombinasi |
| Validasi checkpoint | Kombinasi deteksi GPS radius otomatis dan data manual dari marshal/checkpoint crew |
| Radius checkpoint otomatis | Default 30 meter karena peserta wajib benar-benar singgah di checkpoint |
| Input manual checkpoint | Scan QR/BIB peserta dan pilih peserta dari daftar |
| Stack utama MVP | Dashboard React + Vite; mobile app React Native/Expo; backend/database/auth/realtime PostgreSQL/Supabase; GPS tracker ingestion memakai adapter terpisah dengan 1 protokol awal |
| Deployment MVP | Supabase Cloud untuk backend/database/auth/realtime; Vercel atau Netlify untuk dashboard React + Vite; Expo/EAS Build untuk mobile app |
| Map provider MVP | Free-first/open-source; dashboard memakai Leaflet + OpenStreetMap-compatible tiles; mobile memakai pendekatan OSM-compatible/MapLibre-compatible; public OSM tile servers hanya untuk development/testing/low-volume yang patuh usage policy |
| Koneksi lapangan | Kombinasi: saat sinyal GSM hilang dashboard menampilkan posisi terakhir dan status offline/freshness; jika GPS tracker fisik mendukung buffer, backlog lokasi dikirim saat sinyal kembali dan dipakai untuk timeline/replay serta validasi |

## Decision Log

- 2026-07-04: Target event pertama adalah Jakarta UCC, lokasi utama/start-finish Antasari Place, tanggal 25-30 Oktober 2026, dengan durasi event 4 hari; detail jadwal perlu dikonfirmasi karena rentang tanggal mencakup 6 tanggal kalender.
- 2026-07-03: Project akan dimulai dengan dokumentasi Obsidian dan Graphify workflow.
- 2026-07-03: PRD pertama dibuat sebelum input event lengkap tersedia.
- 2026-07-03: Tracking mencakup semua peserta, panitia pengawas di rute, dan tim medis; event dapat memiliki beberapa kategori dengan rute berbeda.
- 2026-07-03: Peserta wajib memakai GPS tracker fisik dari panitia sebagai sumber lokasi utama; mobile app peserta digunakan untuk monitoring, warning, kontak, dan pendukung operasional.
- 2026-07-03: Mobile app peserta perlu mendukung monitoring posisi sendiri, status on-route/off-route, dan posisi peserta lain sesuai aturan visibilitas event.
- 2026-07-03: Dalam satu event yang sama, peserta dapat melihat posisi dan data semua peserta lintas kategori/rute, termasuk tracker panitia pengawas dan tim medis yang ditampilkan.
- 2026-07-03: Peserta dapat melihat semua rute kategori dalam event yang sama, dengan rute peserta sendiri tetap ditonjolkan.
- 2026-07-03: Mobile app peserta perlu menyediakan toggle/filter rute per kategori.
- 2026-07-03: Default tampilan peta peserta menampilkan rute kategori peserta sendiri.
- 2026-07-03: Default marker peserta lain di mobile app adalah kategori peserta sendiri, dengan toggle/filter untuk kategori lain.
- 2026-07-03: Data yang dapat dilihat peserta lain adalah data pergerakan/event seperti BIB, nama display, identitas event, kategori, jarak tempuh, ETA, status berhenti/bergerak, average speed, average time, dan baterai device; data pribadi tidak terlihat.
- 2026-07-03: Marker peserta di peta peserta lain menampilkan BIB dan nama display.
- 2026-07-03: Marker panitia, medis, sweeper, dan tracker operasional lain menampilkan role dan nama display.
- 2026-07-03: Marker panitia, medis, sweeper, dan tracker operasional lain ikut toggle/filter di mobile app.
- 2026-07-03: Default marker operasional di mobile app hanya yang relevan dengan kategori/rute peserta.
- 2026-07-03: Tracker operasional dapat ditugaskan overlap ke satu, beberapa, atau semua rute/kategori; default relevansi marker mengikuti penugasan tersebut.
- 2026-07-03: Peserta dapat melihat semua kontak operasional aktif dalam event; chat satu-ke-satu dilakukan dalam aplikasi dan call langsung diarahkan ke WhatsApp Call.
- 2026-07-03: Chat MVP adalah direct chat satu-ke-satu antara peserta dan kontak operasional; grup/channel bantuan event tidak termasuk MVP.
- 2026-07-03: Chat satu-ke-satu mendukung share lokasi saat ini dan tombol bantuan cepat.
- 2026-07-03: Tombol bantuan cepat MVP adalah Medis Darurat, Butuh Medis, Sepeda Rusak, Tersesat/Keluar Rute, Butuh Sweeper/Evakuasi, dan Butuh Bantuan Lain.
- 2026-07-03: Tombol Medis Darurat langsung mengirim bantuan sekali tap tanpa konfirmasi tambahan.
- 2026-07-04: Medis Darurat membuat alert Critical di dashboard panitia/operator, otomatis dikirim ke semua kontak Medis aktif dan sweeper yang relevan dengan kategori/rute peserta, lalu Admin Event/Operator dapat assign tindak lanjut.
- 2026-07-03: Tombol bantuan cepat selain Medis Darurat boleh membuka layar kecil untuk tambah catatan singkat sebelum dikirim.
- 2026-07-04: Bantuan cepat non-darurat cukup masuk ke dashboard sebagai alert; Admin Event/Operator Dashboard menentukan assignment tindak lanjut.
- 2026-07-04: Severity default bantuan cepat adalah Medis Darurat = Critical; Butuh Medis, Sepeda Rusak, Tersesat/Keluar Rute, dan Butuh Sweeper/Evakuasi = Warning; Butuh Bantuan Lain = Info.
- 2026-07-03: Pesan bantuan cepat otomatis menyertakan lokasi saat ini, BIB, nama display, kategori peserta, waktu kirim, identitas event, dan status GPS fresh/stale/offline.
- 2026-07-03: Target update lokasi adalah setiap 5 detik per tracker aktif.
- 2026-07-03: Kapasitas target adalah 50-150 peserta plus sekitar 10 tracker operasional medis/panitia/sweeper, atau sekitar 60-160 tracker aktif.
- 2026-07-03: Rute berasal dari file GPX, memiliki checkpoint wajib dan COT, start/finish bersama, serta warning dashboard panitia saat tracker keluar jalur lebih dari 100 meter.
- 2026-07-03: Peserta juga menerima warning di mobile app saat keluar jalur lebih dari 100 meter dari rute.
- 2026-07-03: Bentuk warning peserta dapat diatur oleh panitia dan peserta melalui aplikasi.
- 2026-07-03: Validasi checkpoint menggunakan kombinasi deteksi GPS radius otomatis dan data manual dari marshal/checkpoint crew.
- 2026-07-03: Radius checkpoint otomatis default adalah 30 meter karena peserta wajib benar-benar singgah di checkpoint.
- 2026-07-03: Input manual checkpoint mendukung scan QR/BIB peserta dan pilih peserta dari daftar.
- 2026-07-03: Status koneksi tracker mengikuti ambang umum GSM: fresh <= 15 detik, delayed 15-60 detik, stale 1-5 menit, offline 5-15 menit, critical > 15 menit.
- 2026-07-04: Koneksi lapangan memakai pendekatan kombinasi: saat sinyal GSM hilang dashboard menampilkan posisi terakhir, dan jika GPS tracker fisik mendukung buffer maka backlog lokasi dipakai untuk timeline/replay serta validasi setelah terkirim.
- 2026-07-03: Prioritas warning tracker offline/critical di dashboard menggunakan status offline/critical, posisi terakhir, jarak ke checkpoint berikutnya, dan jarak ke finish.
- 2026-07-04: Severity warning operasional cukup terdiri dari Info, Warning, dan Critical, dengan default mapping: off-route >100m = Warning, offline = Warning, critical offline = Critical, COT warning = Critical, backlog/delayed update = Info.
- 2026-07-04: Urutan default panel warning dashboard adalah belum Resolved lebih dulu, lalu severity Critical/Warning/Info, status New/Acknowledged/In Progress/Resolved, skor time-sensitive/konteks operasional, dan terakhir waktu terbaru.
- 2026-07-04: Warning operasional off-route, offline/critical, dan COT memiliki workflow tindak lanjut New, Acknowledged, In Progress, dan Resolved dengan audit trail perubahan status; Panitia Lapangan di mobile app tidak dapat mengubah status warning; warning yang sudah Resolved dapat muncul lagi otomatis sebagai alert occurrence baru jika kondisi terulang.
- 2026-07-03: Data detail lokasi disimpan 30 hari setelah event selesai lalu otomatis dihapus; summary/hasil event tetap disimpan.
- 2026-07-03: Dashboard panitia perlu mode timeline/replay posisi peserta selama event berlangsung, memakai raw location updates selama masa retensi 30 hari.
- 2026-07-03: Timeline/replay hanya tersedia untuk Super Admin dan Admin Event/Operator Dashboard, tidak untuk peserta.
- 2026-07-03: Riwayat chat event mengikuti retensi 30 hari setelah event selesai lalu otomatis dihapus; summary/hasil event tetap disimpan.
- 2026-07-03: Summary permanen MVP dibatasi pada hasil peserta, checkpoint/COT, dan statistik dasar.
- 2026-07-03: Ranking hasil peserta dibuat per kategori; overall ranking semua kategori tidak termasuk MVP.
- 2026-07-03: Peserta dapat melihat live/provisional ranking semua kategori dalam event yang sama selama event; hasil akhir resmi diputuskan per kategori setelah validasi semua data kategori tersebut dan finalisasi oleh Super Admin.
- 2026-07-03: Live/provisional leaderboard peserta hanya menampilkan BIB, nama display, kategori, posisi ranking, dan elapsed time sejak start.
- 2026-07-03: Peserta yang belum start atau belum punya data tracker tetap tampil di live leaderboard dengan status DNS/belum start; peserta lain cukup melihat status DNS/belum start tanpa alasan atau detail tambahan.
- 2026-07-03: DNS/belum start dapat ditandai otomatis jika peserta tidak terdeteksi start sampai batas waktu yang dikonfigurasi per event atau kategori, tetapi panitia dapat melakukan override manual dengan alasan dan audit trail.
- 2026-07-04: Deteksi start otomatis menggunakan kombinasi masuk radius start dan melewati garis start sesuai konfigurasi event/kategori.
- 2026-07-04: Deteksi finish otomatis menggunakan kombinasi masuk radius finish dan melewati garis finish sesuai konfigurasi event/kategori.
- 2026-07-04: Finish otomatis membuat peserta berstatus Finished provisional; di mobile app peserta tampil sebagai Finished dengan badge kecil Provisional; hasil resmi baru berlaku setelah panitia memvalidasi checkpoint, COT, penalti, dan data manual yang relevan.
- 2026-07-04: Badge Provisional/Official berlaku untuk semua status peserta, yaitu Finished, DNF, DNS, dan DQ; setelah finalisasi Super Admin per kategori, badge berubah menjadi Official untuk peserta dalam kategori tersebut.
- 2026-07-04: Finalisasi hasil dilakukan per kategori; kategori yang sudah final dapat menampilkan badge Official meskipun kategori lain dalam event yang sama masih Provisional.
- 2026-07-04: Finalisasi hasil resmi per kategori hanya dapat dilakukan oleh Super Admin; Admin Event/Operator Dashboard dapat menyiapkan data hasil dan melakukan review/validasi operasional.
- 2026-07-04: Super Admin dapat membuka ulang/revisi hasil kategori yang sudah Official; selama revisi kategori kembali Provisional sampai finalisasi ulang, dengan alasan, waktu, versi revisi, dan audit trail.
- 2026-07-03: Peserta DNF/DQ tetap tampil di live leaderboard tetapi dipisahkan ke bagian bawah sebagai daftar status khusus; peserta lain hanya melihat status DNF/DQ tanpa alasan atau catatan keputusan panitia.
- 2026-07-03: Peserta Finished tetap tampil di peta selama GPS tracker masih menyala; jika tracker mati/offline setelah finish, peserta dipindahkan ke bagian sudah finish yang dapat dilihat peserta lain dalam event yang sama.
- 2026-07-03: Bagian sudah finish di mobile app peserta menampilkan BIB, nama display, kategori, finish time, elapsed time, dan ranking sementara/provisional dengan label hasil belum final.
- 2026-07-03: Ranking per kategori diurutkan berdasarkan waktu finish tercepat setelah validasi checkpoint, COT, penalti, dan manual override panitia.
- 2026-07-03: Penalti MVP berupa penalti waktu yang ditambahkan ke waktu finish dan dapat menurunkan peringkat peserta.
- 2026-07-03: Penalti waktu ditentukan manual oleh panitia; tidak ada aturan penalti otomatis dalam MVP.
- 2026-07-03: Panitia perlu dapat mengekspor summary/hasil event ke CSV, Excel, dan PDF; export hanya summary permanen, bukan raw location updates atau riwayat chat detail.
- 2026-07-03: Export PDF hasil event harus memakai format resmi siap dibagikan.
- 2026-07-04: PDF resmi hasil event perlu memuat blok pengesahan berupa nama dan jabatan panitia pengesah yang diketik per kategori yang difinalisasi; default dari Super Admin finalisasi kategori, tetapi dapat dioverride manual saat export; MVP tidak membutuhkan upload gambar tanda tangan atau stempel.
- 2026-07-03: Status hasil peserta yang didukung adalah Finished, DNF, DNS, dan DQ.
- 2026-07-03: Penentuan status hasil peserta menggunakan kombinasi rekomendasi otomatis dan override manual oleh panitia dengan audit trail.
- 2026-07-03: Peserta yang melewati COT hanya diberi warning oleh sistem; status hasil tidak otomatis berubah dan ditentukan melalui override panitia.
- 2026-07-03: Role utama sistem adalah Super Admin, Admin Event/Operator Dashboard, Panitia Lapangan, dan Peserta.
- 2026-07-03: Peserta aktivasi pertama menggunakan QR/link undangan khusus, lalu login ulang menggunakan nomor peserta/BIB + PIN.
- 2026-07-04: Kandidat utama stack MVP adalah React + Vite untuk dashboard, React Native/Expo untuk mobile app, PostgreSQL/Supabase untuk database/auth/realtime/backend utama, dan adapter ingestion terpisah untuk GPS tracker fisik.
- 2026-07-04: Deployment MVP menggunakan Supabase Cloud untuk backend/database/auth/realtime, Vercel atau Netlify untuk dashboard React + Vite, dan Expo/EAS Build untuk mobile app.
- 2026-07-04: Map provider MVP memakai pendekatan free-first/open-source: Leaflet + OpenStreetMap-compatible tiles untuk dashboard, pendekatan OSM-compatible/MapLibre-compatible untuk mobile, dan public OSM tile servers hanya untuk development/testing/low-volume yang mematuhi usage policy.
- 2026-07-04: GPS tracker device memakai arsitektur adapter fleksibel untuk GPS tracker GSM umum, tetapi MVP hanya mengimplementasikan 1 protokol/device ingestion awal yang dipilih melalui ADR/spike.
- 2026-07-03: GPS tracker fisik disediakan oleh panitia, dan setup/assignment perangkat fisik hanya dapat dilakukan oleh panitia/admin event.
- 2026-07-03: Jika GPS tracker fisik mati/offline, panitia lapangan mengganti perangkat dan Super Admin/Admin Event melakukan assignment ulang ke tracker baru; mobile app tidak menjadi fallback otomatis.
- 2026-07-03: Mobile app peserta ditargetkan untuk Android dan iOS sejak awal.
- 2026-07-03: Dashboard panitia/operator ditargetkan untuk desktop browser dan tablet browser.
- 2026-07-03: Panitia lapangan menggunakan mobile app yang sama seperti peserta, tetapi dengan login khusus dan mode operasional.

## Related Notes

- [[../00-index|Project Index]]
- [[../decisions/README|Architecture Decisions]]
- [[../plans/README|Implementation Plans]]
- [[../qa/README|QA Notes]]
