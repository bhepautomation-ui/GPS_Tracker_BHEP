# Implementation Plan — Demo Internal Dashboard Simulasi GPS

Tanggal: 2026-07-21  
Status: Siap dikerjakan  
Sumber desain: `docs/superpowers/specs/2026-07-21-internal-simulation-dashboard-design.md`

## Target Akhir

Dashboard lokal yang dapat mendemokan 25 tracker bergerak di rute Jakarta UCC, lengkap dengan
Play/Pause, speed 1x/2x/5x/10x, trigger off-route/emergency, reset deterministik, filter tracker,
KPI, dan workflow alert. Demo tidak membutuhkan `.env`, Supabase, atau perangkat GPS.

## Prinsip Eksekusi

- Kerjakan task sesuai urutan; task berikutnya baru dimulai setelah verifikasi task aktif lolos.
- Logika simulasi dan geometri harus berupa modul TypeScript murni yang tidak bergantung React.
- Komponen UI membaca data melalui `TrackerDataSource`, bukan langsung dari simulation engine.
- Gunakan React Context + `useReducer`; tidak menambah state-management framework untuk scope demo.
- Tambahkan test bersamaan dengan perilaku baru, bukan setelah seluruh fitur selesai.
- Jaga `npm run build` tetap hijau pada setiap checkpoint.

## Struktur Target

```text
apps/dashboard/
├── .nvmrc
├── eslint.config.js
├── vitest.config.ts
├── src/
│   ├── App.tsx
│   ├── components/
│   │   ├── AlertPanel.tsx
│   │   ├── DashboardHeader.tsx
│   │   ├── KpiBar.tsx
│   │   ├── MapWorkspace.tsx
│   │   ├── SimulationControls.tsx
│   │   ├── StatePanel.tsx
│   │   └── TrackerPanel.tsx
│   ├── data/
│   │   ├── SimulationDataSource.ts
│   │   └── TrackerDataSource.ts
│   ├── domain/
│   │   ├── geometry.ts
│   │   ├── selectors.ts
│   │   └── types.ts
│   ├── simulation/
│   │   ├── defaultScenario.ts
│   │   ├── engine.ts
│   │   └── seededRandom.ts
│   ├── state/
│   │   ├── DashboardProvider.tsx
│   │   └── dashboardReducer.ts
│   ├── styles/
│   │   ├── components.css
│   │   ├── layout.css
│   │   └── tokens.css
│   └── test/
│       ├── setup.ts
│       └── smoke.test.tsx
└── README.md
```

Test unit ditempatkan berdekatan dengan modul sebagai `*.test.ts` atau `*.test.tsx`.

## Task 1 — Baseline Tooling dan Reproducibility

File:

- Ubah `apps/dashboard/package.json`.
- Tambah `apps/dashboard/.nvmrc`.
- Tambah `apps/dashboard/eslint.config.js`.
- Tambah `apps/dashboard/vitest.config.ts`.
- Tambah `apps/dashboard/src/test/setup.ts`.
- Ubah `apps/dashboard/README.md`.

Pekerjaan:

1. Tetapkan Node 22 untuk dashboard.
2. Tambahkan script `typecheck`, `test`, `test:watch`, `lint`, dan `check`.
3. Tambahkan Vitest, jsdom, Testing Library, jest-dom, ESLint, dan plugin React yang kompatibel
   dengan dependency dashboard saat implementasi.
4. Konfigurasikan alias/test environment tanpa mengubah Vite production build.
5. Tambahkan satu smoke test yang memastikan `<App />` dapat dirender tanpa `.env`.
6. Dokumentasikan install, dev, test, build, dan fakta bahwa simulator tidak membutuhkan secret.

Verifikasi:

```bash
cd apps/dashboard
npm run typecheck
npm run lint
npm run test -- --run
npm run build
```

Selesai bila seluruh command lolos dari install bersih dan App tetap berjalan tanpa `.env`.

## Task 2 — Design Token dan Shell Dashboard

File:

- Tambah `src/styles/tokens.css`, `layout.css`, `components.css`.
- Tambah komponen shell di `src/components/`.
- Ubah `src/index.css`, `src/main.tsx`, dan `src/App.tsx`.
- Tambah test render untuk masing-masing area utama.

Pekerjaan:

1. Pindahkan warna, spacing, typography, radius, elevation, status telemetri, dan severity alert
   ke CSS custom properties.
2. Bentuk shell: header, sidebar tracker, map workspace, sidebar alert, dan KPI bar.
3. Jadikan `App.tsx` composition root; jangan tempatkan logika simulator di sana.
4. Buat state statis untuk normal, loading, empty, error, dan paused melalui `StatePanel`.
5. Tambahkan breakpoint desktop lebar, laptop, dan tablet; tablet boleh memakai drawer/collapsible panel.
6. Pastikan seluruh kontrol dapat menerima focus keyboard yang terlihat.

Verifikasi:

- Component test memastikan keenam area dashboard muncul.
- Manual check pada viewport 1440×900, 1280×800, dan 1024×768.
- `npm run check` dan `npm run build` lolos.

Checkpoint demo: UI statis sudah dapat direview sebelum simulator dibuat.

## Task 3 — Kontrak Domain dan Utility Geometri

File:

- Tambah `src/domain/types.ts`.
- Tambah `src/domain/geometry.ts` dan `geometry.test.ts`.
- Tambah `src/domain/selectors.ts` dan `selectors.test.ts`.

Pekerjaan:

1. Definisikan `Coordinate`, `Route`, `Checkpoint`, `Tracker`, `TrackerSnapshot`, `Alert`,
   `SimulationStatus`, `SimulationSpeed`, `DashboardKpi`, serta filter model.
2. Gunakan union type yang sudah konsisten dengan shared domain: freshness, severity, dan alert state.
3. Implementasikan interpolasi posisi pada polyline berdasarkan progress 0–1.
4. Implementasikan jarak titik-ke-segmen/polyline dalam meter untuk off-route threshold 100 m.
5. Buat selector murni untuk filtering, sorting tracker, sorting alert, dan perhitungan KPI.
6. Hindari import Leaflet pada seluruh modul domain.

Verifikasi:

- Test posisi awal/akhir/tengah rute.
- Test tracker tepat di rute, di bawah 100 m, dan di atas 100 m.
- Test pengurutan Critical → Warning → Info dan tracker berdasarkan BIB.
- Test KPI pada dataset kosong dan campuran status.

## Task 4 — Skenario Deterministik dan Simulation Engine

File:

- Tambah `src/simulation/seededRandom.ts` dan test.
- Tambah `src/simulation/defaultScenario.ts` dan test.
- Tambah `src/simulation/engine.ts` dan test.

Pekerjaan:

1. Buat seeded pseudo-random generator kecil agar hasil tidak bergantung `Math.random()`.
2. Definisikan satu rute demo, checkpoint, dan tepat 25 tracker pada dua kategori.
3. Berikan variasi kecepatan, baterai, posisi awal, dan jadwal status tanpa mengubah seed reset.
4. Implementasikan virtual clock dengan state stopped/running/paused/finished.
5. Implementasikan tick, Play, Pause, speed 1x/2x/5x/10x, dan Reset.
6. Jadwalkan delayed/offline pada beberapa tracker secara deterministik.
7. Pastikan reset membatalkan timer lama dan tidak menggandakan subscriber/event.
8. Isolasi payload tracker invalid: dicatat sebagai error tracker tanpa menghentikan engine.

Verifikasi:

- Dua engine dengan seed yang sama menghasilkan snapshot identik.
- Pause menghentikan virtual time dan movement.
- Perubahan speed mengubah virtual time, bukan bentuk rute.
- Reset mengembalikan snapshot awal yang sama setelah dijalankan berulang.
- Satu tracker invalid tidak menghentikan 24 tracker lain.

## Task 5 — Data Source Adapter dan Dashboard Store

File:

- Tambah `src/data/TrackerDataSource.ts`.
- Tambah `src/data/SimulationDataSource.ts` dan test.
- Tambah `src/state/dashboardReducer.ts` dan test.
- Tambah `src/state/DashboardProvider.tsx` dan test.
- Ubah `src/main.tsx` atau `src/App.tsx` untuk memasang provider.

Pekerjaan:

1. Definisikan interface `start`, `pause`, `setSpeed`, `reset`, `triggerIncident`, `subscribe`,
   dan `dispose` pada data source.
2. Bungkus simulation engine dalam `SimulationDataSource`; komponen tidak boleh mengimpor engine.
3. Buat reducer untuk snapshot tracker, alert, selected tracker, filters, simulation status, dan error.
4. Derive filtered trackers dan KPI menggunakan selector, bukan menyimpan data turunan ganda.
5. Pastikan provider unsubscribe/dispose dengan benar saat unmount dan aman pada React StrictMode.
6. Tambahkan injection point agar `SupabaseDataSource` dapat dipasang kelak tanpa mengubah komponen.

Verifikasi:

- Test subscribe/unsubscribe dan tidak ada update setelah dispose.
- Test action reducer untuk selection, filter, snapshot, alert, dan reset.
- StrictMode test tidak menghasilkan dua timer aktif.

Checkpoint arsitektur: UI sudah menerima stream simulasi hanya melalui kontrak data source.

## Task 6 — Live Map dan Detail Tracker

File:

- Implementasikan `src/components/MapWorkspace.tsx` dan test.
- Tambah helper presentasi marker bila diperlukan di `src/components/map/`.
- Ubah CSS map/marker di `src/styles/components.css`.

Pekerjaan:

1. Render polyline rute dan checkpoint dari scenario.
2. Render marker tracker dengan warna berdasarkan freshness/incident state.
3. Perbarui posisi marker tanpa membuat ulang Leaflet map pada setiap tick.
4. Render trail terbatas untuk tracker terpilih agar memory tidak tumbuh tanpa batas.
5. Klik marker memilih tracker; pilihan dari panel memfokuskan peta satu kali.
6. Jangan auto-pan pada setiap tick setelah pengguna memindahkan viewport.
7. Sediakan fallback map state jika tile gagal dimuat; dashboard lain tetap aktif.

Verifikasi:

- Component/integration test pada boundary data dan selection; detail Leaflet diverifikasi smoke test.
- Manual check 25 marker pada 1x dan 10x tanpa flicker yang mengganggu.
- Memilih tracker dari panel dan marker menghasilkan selection yang sama.

## Task 7 — Tracker Panel, Filter, dan KPI

File:

- Implementasikan `src/components/TrackerPanel.tsx`, `KpiBar.tsx`, dan test.
- Tambah komponen kecil `TrackerRow`/`StatusBadge` bila file mulai terlalu besar.

Pekerjaan:

1. Tampilkan BIB, nama, kategori, freshness, baterai, kecepatan, dan last update.
2. Implementasikan search BIB/nama yang case-insensitive.
3. Implementasikan filter kategori dan status.
4. Pertahankan selected tracker bila masih ada di hasil; tampilkan pesan jelas bila tersembunyi filter.
5. Hubungkan KPI online, delayed/offline, off-route, emergency, dan finished ke selector.
6. Gunakan semantic buttons/labels dan status yang tidak hanya dibedakan dengan warna.

Verifikasi:

- Test search, kombinasi filter, empty result, selection, dan reset filter.
- Test KPI mengikuti perubahan snapshot dan incident.
- Keyboard navigation dapat memilih tracker.

Checkpoint demo: Play menampilkan 25 tracker bergerak dengan panel, filter, detail, dan KPI aktif.

## Task 8 — Simulation Controls

File:

- Implementasikan `src/components/SimulationControls.tsx` dan test.
- Ubah `DashboardHeader.tsx` untuk virtual time dan simulation status.

Pekerjaan:

1. Hubungkan Play/Pause ke data source.
2. Buat selector speed 1x/2x/5x/10x dengan active state yang jelas.
3. Tampilkan virtual event time dan status Running/Paused/Finished/Error.
4. Reset meminta konfirmasi ringan hanya jika ada alert/aksi operator, lalu mengembalikan seed awal.
5. Disable aksi yang tidak valid, misalnya Pause saat belum berjalan.
6. Pastikan kontrol tetap dapat digunakan pada viewport tablet.

Verifikasi:

- Test Play/Pause, seluruh speed, disabled state, virtual time, dan reset.
- Test reset dua kali tidak menggandakan tick/subscriber.

## Task 9 — Incident Trigger dan Workflow Alert

File:

- Implementasikan `src/components/AlertPanel.tsx` dan test.
- Tambah incident behavior di `src/simulation/engine.ts` dan test.
- Tambah reducer/data-source action bila diperlukan.

Pekerjaan:

1. Trigger off-route memerlukan tracker target dan menggeser jalurnya melewati threshold 100 m.
2. Trigger emergency membuat alert Critical dan menandai tracker/marker secara konsisten.
3. Deteksi off-route otomatis membuat satu occurrence, bukan alert baru pada setiap tick.
4. Implementasikan New → Acknowledged → In Progress → Resolved dengan timestamp virtual.
5. Urutkan alert berdasarkan unresolved, severity, lalu waktu terbaru.
6. Simpan histori alert selama sesi; resolved tidak hilang tetapi dapat difilter/collapse.
7. Reset menghapus incident dan histori lalu kembali ke seed awal.

Verifikasi:

- Test off-route tepat di bawah/atas threshold.
- Test emergency memengaruhi alert, marker, dan KPI pada snapshot yang sama.
- Test transisi state valid; transisi melompat yang tidak diizinkan ditolak.
- Test tidak ada alert duplikat selama kondisi off-route masih aktif.

Checkpoint demo lengkap: Play → pilih tracker → off-route → emergency → acknowledge → in progress
→ resolve → reset.

## Task 10 — Resilience, Responsive, dan Accessibility Pass

File:

- Ubah seluruh komponen dan CSS terkait.
- Tambah/luaskan component tests dan `src/test/smoke.test.tsx`.

Pekerjaan:

1. Lengkapi loading, empty, error, stale/offline, paused, finished, dan tile-failure state.
2. Tambahkan error boundary pada area map agar kegagalan peta tidak menjatuhkan dashboard.
3. Audit focus order, accessible name, contrast, keyboard operation, dan non-color status cues.
4. Pastikan layout usable pada 1440×900, 1280×800, dan 1024×768.
5. Pastikan animation menghormati `prefers-reduced-motion`.
6. Cek performance 25 tracker pada 10x; batasi trail dan frekuensi render bila diperlukan.

Verifikasi:

- Test fallback map dan invalid tracker.
- Jalankan seluruh check/build.
- Manual accessibility dan responsive checklist dicatat di README.

## Task 11 — Acuan UI React Native

File:

- Tambah `docs/design/react-native-ui-reference.md`.
- Tambah `docs/design/component-mapping.md`.
- Bila dibutuhkan, tambah `docs/design/design-tokens.json` sebagai representasi lintas platform.

Pekerjaan:

1. Dokumentasikan token warna, typography, spacing, radius, status, dan severity tanpa nilai CSS-only.
2. Definisikan struktur layar mobile: Map, Tracker bottom sheet, Alert tab, dan Tracker detail.
3. Buat mapping desktop → mobile dan hover → tap/long-press.
4. Tandai Simulation Controls sebagai developer/demo-only pada mobile.
5. Dokumentasikan state loading, empty, offline, warning, dan error untuk tiap layar.

Verifikasi:

- Seluruh token UI desktop penting mempunyai padanan lintas platform.
- Tidak ada instruksi yang menyuruh menyalin sidebar desktop menjadi kolom sempit di mobile.

## Task 12 — Paket Demo dan Final Verification

File:

- Ubah `apps/dashboard/README.md`.
- Tambah `docs/demo/internal-dashboard-demo-script.md`.
- Tambah hasil verifikasi ke log sesi Obsidian saat implementasi selesai.

Pekerjaan:

1. Dokumentasikan setup satu kali dan cara menjalankan demo tanpa secret.
2. Buat skenario presentasi 5–10 menit dengan urutan aksi dan narasi.
3. Dokumentasikan limitasi: local-only, bukan data GPS nyata, bukan auth/production security.
4. Jalankan fresh install lalu seluruh checks.
5. Jalankan smoke scenario lengkap minimal dua kali untuk membuktikan reset deterministik.
6. Catat output build/test serta temuan tersisa.

Final verification:

```bash
cd apps/dashboard
npm ci
npm run check
npm run test -- --run
npm run build
```

Manual smoke scenario:

1. Buka dashboard tanpa `.env`.
2. Tekan Play dan pastikan 25 marker bergerak.
3. Ubah 1x → 5x → Pause → Play.
4. Cari dan pilih tracker.
5. Trigger off-route dan pastikan marker, KPI, serta alert berubah.
6. Trigger emergency dan jalankan workflow sampai Resolved.
7. Reset dan bandingkan kondisi awal.
8. Ulangi smoke scenario untuk memastikan hasil sama.

## Milestone dan Dependency

```text
M0 Baseline          Task 1
M1 UI Reviewable     Task 2
M2 Simulation Core   Task 3–5
M3 Monitoring Demo   Task 6–8
M4 Incident Demo     Task 9
M5 Demo Candidate    Task 10–11
M6 Demo Complete     Task 12
```

Task 3 dan Task 4 dapat dikerjakan paralel setelah tipe inti pada Task 3 stabil. Selebihnya
dikerjakan berurutan karena store, map, tracker panel, dan alert memakai kontrak yang sama.

## Definition of Done

- Berjalan tanpa `.env`, Supabase, dan GPS fisik.
- Tepat 25 tracker simulasi bergerak deterministik.
- Play/Pause, 1x/2x/5x/10x, off-route, emergency, dan reset berfungsi.
- Map, tracker panel, KPI, dan alert konsisten pada snapshot yang sama.
- Workflow alert lengkap dan tidak menduplikasi occurrence.
- Layout usable pada tiga viewport target.
- Build, typecheck, lint, unit/component test, dan smoke test lolos.
- Dokumentasi demo dan acuan UI React Native selesai.
