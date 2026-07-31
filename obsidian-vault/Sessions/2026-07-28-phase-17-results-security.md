---
title: Session — Phase 17 Result Publication Security
date: 2026-07-28
phase: 17
status: recorded
tags: [development, supabase, rls, results]
---

# Phase 17 — Result Publication Security

## Hasil

- Migration `20260728031605_add_result_publication_workflow.sql` tersedia di local dan remote.
- `scripts/test-remote-rls.mjs` diperluas untuk memeriksa event scope, assignment perangkat,
  lifecycle alert, serta pemisahan role result publication.
- Test remote PASS: operator ditolak saat meminta `official`; Super Admin berhasil publish Official
  lalu reopen Provisional, dengan revision bertambah satu.

## Bukti

- `node --check scripts/test-remote-rls.mjs` PASS.
- `SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… node scripts/test-remote-rls.mjs` PASS.
- `supabase migration list` menunjukkan local dan remote sama sampai `20260728031605`.

## Keputusan dan risiko

- [[Decision Log#2026-07-28 — Lifecycle alert dan hasil lomba ditegakkan di database|Pemisahan role result publication]] dipertahankan di database, bukan hanya UI.
- Public tracking privacy, participant authentication, dan hardening field-level masih merupakan
  pekerjaan Phase 17; fase belum dapat ditutup.

## Lanjutan PUB-01

- Migration `20260728032425_add_public_tracking_privacy_projection.sql` diterapkan ke remote.
- Default yang aman digunakan sampai keputusan produk diterima: event/participant opt-in, delay 5
  menit (range 2–15), pembulatan tiga desimal, dan privacy zone bertempo.
- Integration test remote PASS untuk projection positif, penolakan raw location, dan exclusion zone.
- UI `/public?event=<uuid>` kini memakai RPC projection, map marker, pencarian, filter kategori,
  daftar alternatif, dan mode ringan. Route GPX publik serta uji koneksi lambat masih tersisa.

## AUTH-02

- Migration participant session dan dua repair pgcrypto telah diterapkan ke remote.
- `participant-login` Edge Function active: BIB+PIN → session Supabase Auth, dengan scope tracker
  pada app metadata yang aman untuk RLS.
- Integration test remote PASS untuk provisioning, PIN salah, session peserta, isolasi event, dan
  emergency help. User, event, device, dan login-attempt data uji dibersihkan otomatis.

## RC-01 live source

- Migration snapshot Race Control telah remote-deployed dan mendapat negative test cross-event.
- Dashboard menerima `SupabaseDataSource` dengan refresh Realtime; tanpa env tetap simulator.
- Dashboard `check` PASS (23 test) dan build PASS. Warning Leaflet chunk >500 kB dicatat untuk QA.

## QR activation

- `participant-activate` deployed bersama migration token sekali pakai.
- Integration test remote PASS untuk token invalid, valid, reuse token, dan login setelah aktivasi.

## Public route

- Route GeoJSON public-enabled sudah remote-deployed dan integration-tested.
- Public map menggambar route projection; dashboard check/build kembali PASS.

## Checkpoint manual

- Workflow checkpoint event-scoped telah remote-deployed dan test sukses/negative cross-event PASS.

## Official result export

- Export authorized Official telah remote-deployed dan test staff/cross-event PASS.

## Participant import

- Import batch peserta telah remote-deployed; valid import dan penolakan cross-event integration test PASS.

## Device ingestion credential

- Migration `20260728040854_add_device_ingestion_credentials.sql` telah diterapkan ke remote.
- Gateway HTTP JSON menerima field token transient, mencocokkan SHA-256 secara constant-time, dan
  menolak unknown device, credential belum diprovision, atau token salah tanpa membocorkan token
  pada rejection/log.
- `apps/ingestion` typecheck PASS; remote RLS integration PASS untuk provisioning operator scoped,
  penolakan lintas event, dan penolakan pembacaan hash lewat Data API.
- `supabase db lint --linked` tetap hanya menemukan false-positive/temuan extension PostGIS lama.

## Race Control live route/checkpoint

- Migration `20260728041350_add_race_control_route_snapshot.sql` telah diterapkan ke remote.
- Snapshot staff sekarang memuat rute GeoJSON dan checkpoint pada event yang sama; dashboard
  menggambarnya di mode live tanpa fallback `demoRoute`.
- Remote RLS integration PASS, dashboard `check` PASS (23 test), dan production build PASS.

## Race Control failure visibility

- Error refresh snapshot Supabase diteruskan ke overlay error pada peta. Pesan aman dipulihkan ketika
  snapshot berikutnya sukses; dashboard check/build tetap PASS.

## Build performance

- Leaflet dipisahkan ke vendor chunk Vite. Production build PASS tanpa warning chunk >500 kB
  (app ~385 kB; Leaflet ~150 kB sebelum gzip).

## Dependency audit

- `npm audit --omit=dev`: dashboard dan ingestion 0 vulnerability production.
- Mobile SDK 57 di-patch dan Expo Doctor 20/20 PASS, TypeScript PASS. Audit mobile kini memiliki
  10 moderate transitive Expo/xcode dan 0 High/Critical; remediation otomatis menawarkan downgrade
  major SDK 46 sehingga tidak diterapkan.

## Keyboard accessibility regression

- Smoke test memastikan tracker dapat dipilih dengan keyboard Enter dan panel detail ditutup dengan
  tombol ber-accessible-name. Dashboard check PASS dengan 24 test dan build production PASS.
- Landmark daftar tracker dan `role=alert` untuk failure snapshot ditambahkan; regression tetap PASS.

## Alert lifecycle dashboard action

- Panel alert menyediakan action Ack → Tangani → Selesaikan sesuai state. Implementasi live memanggil
  RPC event-scoped, sedangkan simulator memakai guard transition yang identik untuk demo.
- Regression menolak transisi ilegal; dashboard check PASS dengan 25 test dan build production PASS.

## Device lookup dashboard

- Migration `20260728042727_add_race_control_device_identifier.sql` menambahkan IMEI device aktif ke
  snapshot staff-scoped. Filter dashboard kini mendukung BIB, nama, maupun device tanpa SELECT
  langsung terhadap inventory device dari browser.
- Dashboard check/build PASS; remote integration membuktikan identifier muncul untuk staff event.

## Capacity regression

- SimulationEngine diuji dengan 160 tracker dan seluruh koordinat frame valid. Dashboard check PASS
  dengan 26 test dan build PASS. Load test render/browser tetap item QA terpisah.
- `TrackerPanel` juga diuji menerima frame 160 tracker dan merender 160 baris pada DOM jsdom.
  Dashboard `npm run check` PASS dengan 27 test dan production build PASS. Ini regression UI internal,
  bukan bukti performa browser, perangkat, atau jaringan lambat.

## Ingestion observability baseline

- Gateway mencatat event JSON metadata-only untuk startup, acceptance/rejection, persist failure,
  socket error, dan latency persist; IMEI, credential, koordinat, payload, serta pesan database
  mentah tidak masuk log biasa.
- `npm run check` PASS. Gateway dry-run dan simulator TCP menghasilkan enam `telemetry_accepted`
  tanpa data sensitif pada output. [[Observability-Runbook]] mencatat metrik, triage, dan asumsi
  ambang alert untuk rehearsal; sink/alert/on-call produksi masih gate eksternal.

## UI responsive Race Control

- Breakpoint `<=720px` dashboard tidak lagi mengunci shell desktop: peta menjadi bagian pertama,
  diikuti daftar tracker, peringatan, dan KPI dalam alur vertikal. Detail tracker berpindah menjadi
  sheet fixed agar tetap dapat ditutup/dibaca pada layar kecil.
- Desktop dan tablet mempertahankan komposisi map-first yang diputuskan pada Phase 13. Dashboard
  `check` (27 test) dan build produksi PASS. Review visual browser/perangkat nyata tetap QA.

## UI rute mobile

- Layar Rute Saya menggunakan peta native dengan polyline rute dan marker posisi terakhir bila
  snapshot peserta menyediakan data; fallback tetap informatif untuk web atau lokasi/rute kosong.
- `npm run check` dan `npm run bundle:android` PASS; bundle Android berisi 688 module, 2.3 MB.

## UI live-map desktop

- Race Control mendapat overlay status live, ringkasan peserta/checkpoint, legenda freshness, dan
  indikator progres pada setiap row peserta. Pola ini mengambil hierarchy tracking-map sebagai
  referensi, tanpa menggunakan brand atau aset pihak ketiga.
- Dashboard `check` (27 test) dan build produksi PASS.

## Landing page produk

- `/` sekarang adalah landing page GPS Tracker BHEP dengan preview live-map simulasi, CTA menuju
  `/dashboard`, dan tautan `/public`; ia tidak memakai data/asset pihak ketiga. Race Control tetap
  tersedia pada route eksplisit `/dashboard`.
- Regression mencakup routing landing/dashboard/public. Dashboard check PASS (28 test) dan build
  produksi PASS.

## English UI

- CR-002 mengubah seluruh copy statis user-facing di dashboard/public map dan aplikasi mobile ke
  English, termasuk label aksesibilitas, empty/error state, CTA, dan alert. Dokumentasi workflow
  tetap Bahasa Indonesia.
- Dashboard check PASS (28 test); mobile typecheck dan Android bundle PASS (688 module, 2.3 MB).

## Light Operational visual system

- UI/UX Pro Max dipasang sebagai skill lokal proyek dan dipakai untuk menghasilkan design-system
  baseline. Rekomendasi dark OLED dari generator sengaja dioverride karena arahan pengguna adalah
  UI yang modern, mudah dibaca, dan tidak terasa seperti AI/dark-mode.
- Dashboard memakai canvas off-white, surface putih, teks navy kontras tinggi, teal untuk aksi
  utama, serta warna status semantik. Tile map diganti dari Carto dark ke Carto light. Override
  kanonik tersimpan di `design-system/gps-tracker-bhep/pages/dashboard.md`; dashboard build PASS.

## Alert ownership

- Migration `20260728043111_add_alert_self_assignment.sql` remote-deployed. Operator event dapat
  mengambil ownership alert sendiri (tercatat `assigned_to` dan in-progress); operator lintas event
  ditolak oleh integration test.
- UI Race Control menyediakan tombol `Ambil` untuk action yang sama pada live dan simulasi;
  dashboard check (26 test) dan build PASS.

## Checkpoint manual UI

- Detail tracker menyediakan action verifikasi checkpoint. Live memanggil RPC event-scoped yang
  sebelumnya sudah memiliki integration test allow/deny; dashboard check/build PASS (26 test).

## Mobile CI baseline

- Ditambahkan `typecheck` dan `check` pada aplikasi React Native, lalu job GitHub Actions mobile
  dengan Node 22, instalasi bersih, dan check non-interaktif.
- Validasi lokal yang meniru job CI: `npm ci` dan `npm run check` PASS. Audit dependency tetap
  memiliki 10 Moderate transitive Expo/xcode yang sudah dicatat sebagai risiko release terpisah.

## Mobile participant baseline

- `apps/mobile/App.tsx` tidak lagi hanya landing statis. Ia mencakup entry peserta, status/progress,
  rute/checkpoint, bantuan dengan confirmation, serta profil/privacy dan navigasi tab.
- Data adalah simulasi lokal. Peta native, background location, QR/BIB+PIN live, panitia lapangan,
  dan delivery emergency belum terhubung; README mobile menjelaskan batas ini.

## Checkpoint kategori tracker

- Tombol verifikasi manual pada detail tracker kini hanya menawarkan checkpoint rute kategori tracker
  terpilih. Rute tanpa kategori diperlakukan sebagai rute demo bersama, bukan bypass pada data live.
- Dashboard `check` PASS (26 test) dan build produksi PASS sesudah perubahan.

## Login peserta mobile

- Ditambahkan client Supabase React Native dengan SecureStore pada perangkat native, refresh session
  saat aplikasi foreground, dan fallback aman bila konfigurasi belum tersedia.
- Form BIB+PIN memanggil participant-login dengan project key publik lalu menyetel session dari token
  Edge Function. Uji remote memakai credential invalid memperoleh HTTP 401; TypeScript PASS dan Expo
  Doctor 20/20 PASS. Tidak ada service-role key dipakai atau dicatat di aplikasi.

## Emergency peserta mobile

- Setelah konfirmasi, aplikasi memanggil `request_participant_help(emergency_medical)` pada sesi
  peserta. Receipt sukses hanya muncul bila RPC berhasil; kegagalan memberi instruksi kontak panitia.
- TypeScript PASS dan Expo Doctor 20/20 PASS setelah integrasi.

## Data peserta mobile

- Home mobile mencoba memuat profil tracker, metrik progres, rute, dan checkpoint dari tabel yang
  sudah RLS-scoped untuk sesi peserta. Fallback demo tetap terlihat bila belum ada sesi/data.
- TypeScript PASS setelah loader ditambahkan.

## Peta peserta native

- Lokasi terakhir peserta yang dibaca RLS dirender dengan `react-native-maps` di iOS/Android. Fallback
  visual digunakan untuk web atau peserta tanpa lokasi; TypeScript dan Expo Doctor 20/20 PASS.

## Fondasi background location

- Permission foreground/background, foreground service Android, task global, serta start/stop saat
  logout ditambahkan. Lokasi tidak dipersist/diupload sampai kontrak authenticated ingestion peserta
  dan uji perangkat nyata tersedia; TypeScript dan Expo Doctor 20/20 PASS.

## Delivery lokasi peserta

- Migration `20260728045654_add_participant_location_submission.sql` telah remote-deployed. RPC
  scoped JWT memvalidasi lokasi peserta sebelum insert dan memperbarui freshness tracker.
- Remote RLS integration PASS; TypeScript mobile dan Expo Doctor 20/20 PASS setelah task mengirim
  sampel terbaru ke RPC tanpa persistensi lokal ketika delivery gagal.
- Integration test remote kini secara eksplisit membuktikan sesi peserta berhasil submit lokasi hanya
  untuk tracker yang terikat dengannya.

## Android bundle mobile

- `expo export --platform android` PASS (681 modules, Hermes bundle 2.2 MB), mencakup modul Supabase,
  peta, dan background location. Script `bundle:android` tersedia untuk mengulang validasi.
- Audit production tetap 10 Moderate transitif Expo/xcode; satu-satunya automatic fix adalah downgrade
  breaking ke Expo 46 sehingga tidak diterapkan.

## Regression lintas aplikasi

- Dashboard: 26 test PASS dan production build PASS. Ingestion type check PASS. Migration lokal dan
  remote identik sampai `20260728045958_add_participant_route_projection.sql`.

## Field Staff checkpoint workspace

- Migration `20260728050838_add_field_checkpoint_workspace.sql` remote-deployed. Integration test
  membuktikan staff event dapat membaca tracker/checkpoint event sendiri dan staff lintas event ditolak.
