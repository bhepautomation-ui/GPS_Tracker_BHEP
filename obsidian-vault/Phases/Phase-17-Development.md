---
title: Phase 17 — Development
type: product-phase
phase: 17
phase_name: Development
status: IN PROGRESS
next_phase: 18
requires_human_approval: false
updated: 2026-07-28
---

# Phase 17 — Development

> [!info] Status: IN PROGRESS. Seluruh artefak pra-development telah lengkap; implementasi P0
> dilanjutkan dan hanya ditutup setelah Definition of Done tiap task terpenuhi.

## Baseline terverifikasi untuk M0–M2

- Dashboard React/Vite menyediakan scripts `typecheck`, `lint`, `test`, `check`, dan `build`.
- Dashboard sudah memiliki simulation engine, data source, Race Control components, dan test domain.
- Ingestion memiliki adapter TCP JSON/test simulator; Supabase memiliki migrations `0001`–`0003`.
- Aplikasi React Native kini memiliki baseline peserta dan Field Staff terpisah; integrasi perangkat
  nyata, QR scanner, dan UAT operasi tetap belum dapat dihitung selesai untuk `MOB-01`/`MOB-02`.

## Pekerjaan selesai pada iterasi ini

- `DATA-01` (bagian integrity): migration `0004_data_integrity.sql` menambah guard koordinat,
  telemetry range, uniqueness assignment aktif, dan index operasi utama.
- `ING-01` (bagian ingestion boundary): JSON test adapter menolak IMEI kosong, koordinat/timestamp
  tidak valid, dan battery di luar rentang; gateway kini menangani JSON line yang terfragmentasi
  oleh stream TCP.
- `ING-01` (idempotency): `source_message_id` menahan retransmisi vendor per device melalui unique
  constraint dan `upsert(ignoreDuplicates)`; simulator kini mengirim message id. Tabel
  `ingestion_rejection` disiapkan untuk jejak payload yang ditolak; gateway mencatat device tanpa
  assignment aktif dan kegagalan persist beserta excerpt terbatas.
- `RC-02` (bagian safety controls): Reset simulation dan trigger Emergency memerlukan confirmation
  eksplisit sebelum simulator mengubah state.
- `AUTH-01` (event-scoped RLS): migration `0006` menambah assignment staff-ke-event, helper policy
  SECURITY DEFINER, policy data berturunan event/tracker/route, dan mencabut akses staff lintas
  event serta demo anon read.
- `AUTH-01` (remote repair & evidence): karena history numeric lama ternyata tidak memiliki schema
  yang sesuai, migration `20260728031029_enforce_data_and_event_scoped_rls.sql` diterapkan ke remote.
  Integration test memakai dua user dan dua event sementara membuktikan akses event sendiri diizinkan,
  sedangkan event/tracker lintas event ditolak; data uji dibersihkan otomatis.
- `OPS-01` (assignment): function `assign_tracking_device` diterapkan sebagai transaksi atomik untuk
  menutup assignment aktif sebelumnya, menjaga history, dan menolak perpindahan device lintas event
  tanpa akses. Integration test remote membuktikan assignment aktif dibuat oleh operator berwenang.
- `OPS-01` (participant import): `import_event_participants` menerima batch 1–1.000 peserta,
  memvalidasi BIB/kategori/scope event, hanya melakukan upsert pada tracker peserta, dan memberi
  report jumlah baris diterima.
- `OPS-02` (alert lifecycle): function `transition_operational_alert` deployed dan integration-tested;
  operator event dapat mengubah `new` menjadi `acknowledged` beserta catatan, sementara aturan scope
  dan urutan status ditegakkan oleh database.
- `OPS-02` (checkpoint): function `verify_checkpoint_manually` membuat/menimpa verifikasi manual
  hanya untuk tracker dan checkpoint pada event yang sama, serta menyimpan waktu dan staff verifier.
- `OPS-02` (checkpoint UI): panel detail tracker memberi aksi verifikasi checkpoint manual. Mode live
  memanggil RPC event-scoped; tombol simulasi mempertahankan alur demo internal.
- `OPS-02` (checkpoint scope UI): detail tracker hanya menawarkan checkpoint dari rute kategori
  tracker yang dipilih. Rute simulasi bersama tetap eksplisit sebagai pengecualian demo.
- `RES-01` (publication workflow): function `set_category_result_state` deployed untuk memisahkan
  hasil `provisional` dan `official`. Hanya `super_admin` yang dapat mempublikasikan Official;
  membuka kembali hasil Official ke Provisional menaikkan `revision` dan menghapus metadata finalisasi.
- `RES-01` (authorized export): `get_official_category_results` hanya dapat dipanggil staff event
  setelah kategori Official, dan mengembalikan revision, waktu finalisasi, approver, serta hasil
  ranking; staff lintas event ditolak.
- `PUB-01` (backend privacy projection): policy event dan opt-in peserta dibuat closed-by-default;
  function `get_public_event_tracking` hanya memberikan lokasi yang tertunda 2–15 menit, dibulatkan
  tiga desimal, serta menolak titik dalam privacy zone aktif. Payload tidak berisi telemetry mentah,
  baterai, alert, chat, atau data kontak.
- `PUB-01` (web public map): route `/public?event=<uuid>` memakai RPC projection tersebut, menyediakan
  map marker, pencarian BIB/nama, filter kategori, daftar alternatif yang accessible, mode ringan,
  serta state konfigurasi/loading/error/empty. Ia tidak membaca tabel telemetry langsung.
- `PUB-01` (route projection): `get_public_event_routes` mengembalikan GeoJSON rute hanya untuk event
  yang public-enabled; public map menggambar rute tersebut tanpa memberi akses anonim ke tabel route.
- `AUTH-02` (participant session): Edge Function `participant-login` memverifikasi BIB+PIN bcrypt
  melalui RPC yang hanya dapat dipanggil `service_role`, membatasi lima gagal login per sumber/BIB
  dalam lima menit, lalu menerbitkan session Supabase Auth. Klaim `app_metadata.participant` dan
  `app_metadata.tracker_id` menjadi scope RLS peserta; klaim dari `user_metadata` tidak dipakai.
- `AUTH-02` (participant action): peserta dapat membaca event, rute, checkpoint, lokasi, metrics,
  serta progress miliknya sendiri dan mengirim help request. Emergency medical menghasilkan alert
  Critical dengan posisi internal terbaru, tanpa memberi akses ke data peserta/event lain.
- `AUTH-02` (QR activation): `participant-activate` mengonsumsi activation token sekali pakai lalu
  menetapkan PIN bcrypt. Token invalid atau yang telah dipakai ditolak; peserta yang aktif kemudian
  login melalui flow BIB+PIN yang sama.
- `RC-01` (live source): `get_race_control_snapshot` memberi staff snapshot bounded lokasi terakhir,
  metrics, dan alert hanya pada event yang ditugaskan. `SupabaseDataSource` memakai RPC tersebut dan
  Realtime sebagai trigger refresh; browser tidak menarik histori telemetry. Dashboard memakai live
  source hanya bila konfigurasi event tersedia, selainnya tetap simulator lokal.
- `RC-01` (detail workspace): selection map/list kini membuka panel detail overlay pada peta dengan
  freshness, last update, battery, speed, progres, status hasil, dan indikasi off-route.
- `RC-01` (device lookup): snapshot staff menyertakan IMEI device aktif untuk tracker, sehingga
  pencarian dashboard mencakup BIB, nama, dan device tanpa mengizinkan browser membaca inventory
  device langsung.
- `RC-01` (operational route): snapshot Race Control staff-scoped kini menyertakan GeoJSON rute dan
  checkpoint untuk event yang dibuka. Peta dashboard menggambar data tersebut pada mode live; rute
  demo dipakai hanya pada mode simulasi lokal dan tidak menjadi fallback data live.
- `RC-01` (failure visibility): kegagalan RPC snapshot live sekarang diteruskan menjadi state error
  aman pada workspace peta; detail backend tidak ditampilkan. Error dibersihkan hanya setelah
  snapshot berikutnya berhasil dimuat.
- `OPS-02` (dashboard action): alert Race Control kini memiliki aksi lifecycle sesuai state (Ack,
  Tangani, Selesaikan). Mode live memanggil `transition_operational_alert` event-scoped; simulator
  menegakkan urutan transisi yang sama untuk demo internal.
- `OPS-02` (ownership): RPC `assign_operational_alert_to_self` menyimpan staf penanggung jawab dan
  mengubah alert baru menjadi in-progress saat diambil. Ia hanya mengizinkan staf event yang sama;
  penugasan lintas event ditolak.
- `OPS-02` (ownership UI): tombol `Ambil` pada alert baru menghubungkan operator ke self-assignment
  event-scoped tersebut; mode simulasi menerapkan perubahan state yang ekuivalen.
- `PLAT-01` (CI): GitHub Actions menjalankan `npm ci`, dashboard check/build, ingestion check, dan
  mobile TypeScript check serta Android bundle pada Node 22 untuk push ke `main` dan pull request.
- `ING-01` (device authentication): perangkat HTTP JSON yang terhubung ke Supabase kini wajib
  membawa token per-device. Hash SHA-256 credential berada di tabel RLS tanpa policy baca; RPC
  provisioning hanya dapat dipanggil Super Admin atau operator event dari device aktif yang menjadi
  scope-nya. Gateway membandingkan hash secara constant-time dan merekam kode penolakan generic
  tanpa menulis token ke log maupun `ingestion_rejection`.
- Validasi: `apps/ingestion` `npm run typecheck` PASS; smoke test parser valid/invalid PASS.
- Validasi dashboard: `npm run check` PASS (22 tests); `npm run build` PASS.
- Validasi tambahan ingestion: parsing `source_message_id` PASS dan `npm run typecheck` PASS.
- Tooling ingestion: `npm run check` sekarang tersedia dan PASS.

> [!warning] `AUTH-01` policy event scope sudah deployed dan integration-tested. Refinement field-level
> (mis. nomor telepon untuk field staff) tetap diperlukan sebelum production.

## Validasi remote 2026-07-28

- CLI berhasil terautentikasi dan di-link ke project `dxjwwyklsektdmhgfvxx`.
- History remote berhasil direkonsiliasi: `0001`–`0006` sama pada lokal dan remote; tiga versi
  timestamp lama ditandai reverted pada history tanpa mengubah schema.
- `supabase db push --dry-run`: **Remote database is up to date**.
- `supabase db lint --linked` berjalan. Temuan error/warning yang dilaporkan berasal dari fungsi
  PostGIS extension (`st_findextent`, `populate_geometry_columns`, dan sejenisnya), bukan fungsi
  aplikasi GPS yang dibuat migration.
- `scripts/test-remote-rls.mjs` PASS dengan tiga akun sementara: operator event dapat mengelola
  data eventnya, operator lintas event ditolak, serta operator ditolak saat mencoba mempublikasikan
  hasil Official. Super Admin dapat publish Official dan reopen ke Provisional dengan `revision + 1`.
  Seluruh user dan data uji dihapus pada akhir test.
- Test yang sama membuktikan user tanpa assignment hanya bisa memanggil projection publik pada event
  yang diaktifkan; lokasi raw tetap tidak terbaca dan privacy zone aktif menyembunyikan marker.
- Test yang sama membuktikan provisioning oleh Super Admin, PIN salah ditolak, session peserta valid
  terbentuk, scope event peserta diterapkan, dan help request Emergency menghasilkan alert Critical.
- Test yang sama membuktikan QR token invalid ditolak, token valid hanya sekali pakai, dan peserta
  QR yang diaktifkan dapat login menggunakan PIN baru.
- Test yang sama membuktikan operator event dapat memverifikasi checkpoint manual dan operator lintas
  event ditolak.
- Test yang sama membuktikan staff event dapat membaca export Official bersama approver, sedangkan
  operator lintas event ditolak.
- Test yang sama membuktikan operator event dapat mengimpor batch peserta valid dan operator lintas
  event ditolak.
- Test yang sama membuktikan operator dapat membaca snapshot Race Control event sendiri dan operator
  tanpa assignment ditolak saat meminta snapshot event tersebut.
- Test yang sama membuktikan snapshot Race Control memuat satu rute GeoJSON dan checkpoint event
  untuk operator berwenang; negative cross-event tetap ditolak.
- Dashboard `npm run check` PASS (23 test) dan `npm run build` PASS setelah peta live memakai rute
  snapshot. Warning ukuran chunk Leaflet tetap tercatat sebagai pekerjaan release.
- Dashboard `npm run check` PASS (23 test) dan build PASS kembali setelah error-state live ditambah.
- Build dashboard kini memisahkan vendor Leaflet: bundle aplikasi utama ~385 kB dan Leaflet ~150 kB
  (minified), sehingga warning chunk >500 kB tidak lagi muncul.
- Regression accessibility membuktikan operator dapat memilih tracker menggunakan Enter lalu menutup
  panel detail menggunakan tombol keyboard yang bernama; dashboard check kini PASS dengan 24 test.
- Panel daftar tracker kini memiliki landmark bernama, dan failure snapshot pada peta memakai
  `role=alert` agar pembaca layar mengumumkan kondisi operasional yang perlu ditangani.
- Dashboard `npm run check` PASS dengan 25 test, termasuk lifecycle alert yang menolak transisi
  ilegal pada simulator; production build PASS.
- Integration test remote membuktikan self-assignment alert event sendiri sukses dan cross-event
  deny; migration `20260728043111` telah diterapkan.
- Dashboard check/build PASS (26 test) setelah checkpoint manual disambungkan ke UI.
- Dashboard check PASS dengan 25 test dan build PASS setelah device lookup ditambahkan. Integration
  test remote membuktikan snapshot event staff memuat identifier device aktif.
- Regression simulator membangun frame 160 tracker dengan koordinat valid; dashboard check PASS
  dengan 26 test. Ini membuktikan batas data-engine, bukan load test render browser 160 tracker.
- Regression UI `TrackerPanel` kini menerima frame simulasi 160 tracker dan merender seluruh 160
  baris di DOM jsdom. Dashboard `npm run check` PASS (27 test) dan production build PASS. Bukti ini
  memverifikasi rendering komponen, bukan performa browser/perangkat nyata atau jaringan lambat.
- UI Race Control disempurnakan untuk breakpoint telepon: workspace menjadi alur vertikal peta →
  tracker → peringatan → KPI, panel tetap touch-scrollable, dan detail tracker menjadi sheet fixed.
  Desktop/tablet mempertahankan map-first + panel operasional. Dashboard check (27 test) dan build
  PASS; validasi visual pada browser/perangkat nyata tetap bagian QA.
- Arah UI live-map dimulai mengikuti pola referensi tracking map (tanpa menyalin brand/aset): overlay
  status live, jumlah peserta/checkpoint, legenda freshness, dan progres ringkas pada direktori
  tracker. Dashboard check (27 test) dan production build PASS.
- Landing page produk tersedia pada `/`: hero live-map, preview Race Control simulasi, CTA demo dan
  public map, kapabilitas, serta alur operasi. Race Control dipindahkan ke `/dashboard`; `/public`
  tetap public map. Routing landing/dashboard/public diregresikan; dashboard check PASS (28 test)
  dan build production PASS.
- [[CR-002-ui-language-english]] diterapkan: seluruh static user-facing copy pada landing, Race
  Control, public map, participant mobile, dan Field Staff mobile menggunakan English. Dashboard
  check PASS (28 tests); mobile typecheck dan Android bundle PASS (688 modules, 2.3 MB).
- UI/UX Pro Max dipasang dan digunakan untuk design-system baseline. Rekomendasi default dark mode
  secara eksplisit dioverride oleh pengguna melalui `design-system/gps-tracker-bhep/pages/dashboard.md`:
  tema **Light Operational** dengan canvas off-white, surface putih, teks navy kontras tinggi, aksi
  teal, dan warna status semantik. Basemap dashboard juga diganti ke Carto light; dashboard build PASS.
- Landing navigation diperinci dan diimplementasikan melalui [[Landing-Page-Navigation]]: Overview,
  Capabilities, Operations, Public Tracking, dan Race Control. Menu internal role-scoped sengaja
  tidak diekspos pada landing. Desktop dan mobile navigation telah diuji lewat dashboard check
  (28 tests) dan production build PASS.
- [[CR-003-landing-access-routes]] menambahkan jalur UI `/login` dan `/signup` dari landing/footer.
  Sign up membedakan aktivasi QR peserta dan request invitation staff; ia tidak mengklaim self-service
  privileged access. Dashboard check PASS (28 tests) dan production build PASS.
- Model sign-up pada CR-003 dikoreksi lagi: semua user adalah Member; Event Organizer adalah upgrade
  terverifikasi dengan kelayakan organisasi/event tertentu. Role operasional tetap invitation-only
  dari organizer. Dokumen/fee/SLA/review time masih open question business policy.
- UI mobile `Rute Saya` kini menggunakan `react-native-maps` untuk menggambar polyline kategori dan
  marker lokasi terakhir bila data tersedia; fallback menyatakan data belum tersedia tanpa memberi
  kesan peta telah dimuat. Mobile typecheck dan Android bundle PASS (688 module, 2.3 MB).
- Test yang sama membuktikan operator event dapat memprovision secret untuk device aktifnya, operator
  lintas event ditolak, dan hash credential tidak tersedia melalui Data API staff.
- `apps/ingestion` `npm run check` PASS setelah authentication gateway ditambahkan.
- `OBS-01` baseline: ingestion gateway kini mengeluarkan log JSON metadata-only untuk startup,
  acceptance/rejection, latency persist, kegagalan persist, dan socket error. Dry-run simulator
  mengirim enam sampel dan membuktikan output tidak memuat IMEI, token, koordinat, atau payload.
  Konfigurasi sink, dashboard metrik, alert routing, dan on-call produksi tetap dependency eksternal.
- Mobile `npm ci` dan `npm run check` (TypeScript) PASS, sehingga baseline aplikasi React Native
  diperiksa dari instalasi bersih yang sama dengan CI.
- `MOB-01` (baseline peserta): aplikasi React Native kini menyediakan entry peserta, status/progress,
  rute/checkpoint, bantuan darurat dengan confirmation, profil/privacy, dan tab navigation. UI memakai
  data demo lokal; ia tidak berpura-pura mengirim emergency atau lokasi ke backend.
- `AUTH-02` (mobile login): form BIB+PIN memanggil Edge Function `participant-login` memakai
  publishable/legacy anon key, menyimpan access/refresh token melalui Supabase Auth dan SecureStore
  pada perangkat native, serta memulihkan sesi saat aplikasi dibuka. Tidak ada service-role key pada
  bundle mobile.
- `AUTH-02` (mobile emergency): confirmation bantuan darurat memanggil RPC peserta
  `request_participant_help(emergency_medical)`. Receipt sukses hanya ditampilkan setelah RPC sukses;
  kegagalan mengarahkan peserta ke kanal panitia tanpa mengklaim alert telah diterima.
- `AUTH-02` (mobile participant data): Home memuat tracker, metrics, rute, dan checkpoint melalui
  policy RLS peserta yang ada. Data simulasi hanya menjadi fallback visual bila sesi/data belum tersedia.
- `MOB-01` (native map): kartu peta mobile merender lokasi terakhir peserta melalui `react-native-maps`
  pada perangkat native; web/tanpa lokasi mempertahankan fallback informatif.
- `MOB-01` (background location foundation): Expo location permission, foreground service Android,
  background task, start/stop dari profil, dan stop saat logout tersedia. Sampel belum dikirim sampai
  kontrak ingestion peserta autentik dan pengujian perangkat nyata tersedia.
- `MOB-01` (participant location delivery): RPC `submit_participant_location` remote-deployed.
  Ia memakai tracker scope dari sesi peserta, memvalidasi koordinat/akurasi/kecepatan/waktu, dan task
  background mengirim sampel terbaru tanpa menyimpan payload lokasi lokal saat gagal.
- `DATA-01` (participant freshness): sampel lokasi peserta yang lebih tua dari dua menit tetap dapat
  diaudit sebagai backfill, tetapi tidak boleh mengubah telemetry tracker menjadi `fresh`.
- `MOB-01` (participant route): RPC `get_participant_route` remote-deployed membatasi GeoJSON
  rute/checkpoint pada kategori tracker sesi peserta; peta native menggambar polyline rute tersebut.
- `MOB-02` (staff entry): aplikasi mobile memiliki login email/password staff, verifikasi `app_user`,
  dan workspace Panitia Lapangan terpisah dengan empty state penugasan yang aman.
- `MOB-02` (staff assignment): workspace memuat event_staff_assignment melalui RLS dan menampilkan
  role/event yang ditugaskan; absence assignment tetap ditampilkan sebagai empty state normal.
- `MOB-02` (checkpoint field): projection event-scoped memuat BIB/checkpoint untuk assignment staff;
  UI mengirim verifikasi manual melalui RPC dengan feedback success/error yang aman.
- `AUTH-02` (QR scanner): Expo Camera memindai QR activation, meminta PIN, dan memanggil Edge Function
  `participant-activate`; permission kamera serta feedback error/success disediakan pada aplikasi.
- `supabase db lint --linked` dijalankan kembali; temuan yang tersisa hanya berasal dari fungsi
  extension PostGIS yang sudah ada, bukan migration aplikasi.
- `DEMO-00` ([[CR-004-demo-experience]] Increment 0 — SPA shell + shared engine): routing kini
  client-side via `history.pushState` (`src/router.ts`) — navigasi antar-permukaan tanpa reload,
  link `<a href="/...">` internal di-intercept. Satu `TrackerDataSource`/`SimulationEngine` dibuat
  sekali di root `App` dan bertahan lintas pergantian view (virtual time & state simulasi tak
  ter-reset). Factory source di-DRY-kan ke `src/data/defaultSource.ts` (dipakai App root +
  DashboardProvider). Dashboard check PASS (31 test, +tes navigasi klien landing→dashboard) dan
  build PASS. Fondasi untuk public/participant membaca engine yang sama (Increment 6/7).
- `DEMO-01` ([[CR-004-demo-experience]] Increment 1 — auth façade): `AccessPage` login & signup kini
  form nyata (validasi email/panjang password via `validateAccess` pure, state loading, tombol
  disabled) yang setelah valid `navigate('/dashboard')` di sisi klien — **tanpa backend auth**.
  Divergensi tercatat: signup CR-003 sebelumnya kartu pilih-peran (QR peserta / undang staff); untuk
  demo diganti form akun tunggal. Model Member/organizer CR-003 tetap berlaku untuk implementasi
  nyata nanti. Dashboard check PASS (36 test, +3 unit `validateAccess` +2 integrasi fasad) dan build PASS.
- `DEMO-02` ([[CR-004-demo-experience]] Increment 2 — fondasi scenario generik): scenario diganti
  dari loop Jakarta UCC menjadi **event ultra fiktif generik "Meridian Divide · Grand Traverse"** —
  rute point-to-point ~350 km, **6 CP bernama + Finish**, kategori **Solo/Pairs/Crew** (28 tracker),
  metadata start#/nama tim/`deviceModel`, kecepatan tampilan realistis (Solo/Pairs 12–26 km/h, Crew
  30–50 km/h) yang di-decouple dari durasi virtual, dan **profil elevasi sintetis deterministik**
  (`buildElevationProfile`, 210–1583 m) sebagai fondasi Increment 4. Peta kini `fitBounds` ke rute
  saat dimuat (tak lagi terpaku center Jakarta). Filter kategori TrackerPanel → Solo/Pairs/Crew.
  Dashboard check PASS (39 test, +3 scenario) dan build PASS. Metadata belum masuk `TrackerSnapshot`
  (itu Increment 3 — kartu detail).
- `DEMO-03` ([[CR-004-demo-experience]] Increment 3 — kartu detail kaya): modul pure
  `domain/trackerDetail.ts` menurunkan `RichDetail` dari frame+rute (rank per kategori,
  distance-to-leader/next, Distance On-Track/To-Go km+%, Next CP + jarak + ETA, Speed On-Track,
  AVG Moving/Route speed, Moving/Stopped/Total time, ETA finish, Seen). **Waktu skala-lomba** dihitung
  dari jarak÷kecepatan (bukan virtual time) → jam yang plausibel; cuaca/sunset **faked deterministik**.
  Komponen presentational `TrackerDetailCard` (di-share utk public map Inc 6) menggantikan panel tipis;
  marker peta sudah click→select. Metadata (startNo/deviceModel/category/avgSpeed) kini opsional di
  `TrackerSnapshot`, diisi engine; CP dapat `distanceKm` (geometri `distanceAlongRouteMeters`).
  **Trail "Show/Hide" ditunda** (butuh sampling engine terpisah — saat poles peta). Dashboard check
  PASS (42 test, +3 `trackerDetail`) dan build PASS. Sanity: rider peringkat menampilkan kartu ala
  referensi ultra-tracker.
- `DEMO-04` ([[CR-004-demo-experience]] Increment 4 — grafik elevasi): komponen `ElevationChart`
  **SVG murni (tanpa library)** dirender sebagai strip di bawah peta. Profil dihitung sendiri dari
  panjang rute via `buildElevationProfile` (deterministik — tanpa plumbing lewat data source), dengan
  **tick tiap checkpoint** dan **penanda posisi** peserta terpilih (garis + dot pada profil, dari
  `progress × routeKm`). Dashboard check PASS (44 test, +2 `ElevationChart`) dan build PASS.
- `DEMO-05` ([[CR-004-demo-experience]] Increment 5 — Leaderboard Core/Lapis A): modul pure
  `domain/leaderboard.ts` (`leaderboardRows`) menurunkan baris ranking per kategori dengan reuse
  `trackerDetail` + tambah **altitude/ascent** (dari `buildElevationProfile` + prefix-ascent) dan
  **CP passed x/7**. Komponen `Leaderboard` (tabel ~20 kolom scroll-x, header sticky, tab
  Solo/Pairs/Crew) di-share utk public map. Race Control dapat **toggle Map/Leaderboard** di
  workspace; klik baris → select tracker. Header event name diperbarui dari "Jakarta UCC" basi.
  Dashboard check PASS (47 test, +2 `leaderboard` +1 toggle) dan build PASS. **Compare + segmen
  per-CP + panah ↑↓ (Lapis B/C) = Increment 8.**
- `DEMO-06` ([[CR-004-demo-experience]] Increment 6 — public map demo view): `SourceContext`
  (disiapkan Inc 0) kini dipakai — `PublicTrackingPage` mengikuti **mode source bersama**
  (`simulation` → `PublicDemoMap`; `live` → path Supabase lama). `PublicDemoMap` berlangganan engine
  yang sama, **proyeksi privasi klien** (koordinat dibulatkan 3 desimal ~100 m + notice delayed),
  pencarian BIB/start#/nama + filter kategori, **GPX** rute, dan **reuse `TrackerDetailCard` +
  `Leaderboard` + `ElevationChart`** (klik marker/baris → kartu). Auto-play engine agar hidup meski
  `/public` dibuka pertama. **Gate benar = mode source, bukan `isSupabaseConfigured`** (dev `.env`
  punya anon key tapi Race Control tetap simulasi). Dashboard check PASS (47 test) dan build PASS.
- `DEMO-07` ([[CR-004-demo-experience]] Increment 7 — frame HP peserta): route `/participant`
  merender **`ParticipantFrame`** dalam bezel HP (status bar, pilih peserta, progress bar, next CP +
  ETA, speed/moving/battery via `trackerDetail`) membaca **engine bersama**. Tombol **Emergency**
  (dua langkah konfirmasi) memanggil `source.triggerIncident('emergency', bib)` →
  **round-trip lintas-view TERBUKTI**: alert Critical muncul di Race Control dan marker peserta jadi
  critical di public map — semua satu engine, tanpa backend. Auto-play saat mount. Link `/participant`
  ditambahkan di nav landing. Test integrasi: darurat di `/participant` → `navigate('/dashboard')` →
  alert "darurat medis" tampil (satu App, satu engine). Dashboard check PASS (48 test) dan build PASS.
- `DEMO-08` ([[CR-004-demo-experience]] Increment 8 — Leaderboard Lapis B/C): tabel **Splits** per-CP.
  `leaderboard.ts` menghitung, per tracker, **waktu tiba tiap CP** (`elapsedRaceHours` yang di-share
  dengan `trackerDetail` → konsisten), **Segment Time** antar-CP, **Position per-CP** (ranking
  arrival dalam kategori), dan **rank movement ↑/↓** vs CP sebelumnya; clock deterministik dari
  `RACE_START` UTC tetap. Komponen `Leaderboard` dapat toggle **Overview | Splits** (header grup
  per-CP: Time/Seg/Pos). Lapis C: tab Solo/Pairs/Crew sudah ada; **Compare side-by-side sengaja
  ditunda** (YAGNI demo). Dashboard check PASS (49 test, +1 splits) dan build PASS. Sanity: splits
  meniru persis referensi (mis. `Kalvernik 16:02 seg=2 hrs 46 mins pos2 ↑3`).
  **→ Build order CR-004 (Increment 0–8) SELESAI.**
- `DEMO-ORG` ([[2026-08-01-organizer-route-and-device-setup]] — **versi demo/simulasi**, keputusan user):
  Organizer Workspace `/organizer` di atas engine simulasi/local, **nol migrasi DB**. Shell + nav
  (Overview/Route Studio/Participants/Device Fleet/Readiness), event header, badge staff-session fasad.
  **Overview** (`organizerSummary` pure). **Route Studio** editor waypoint Leaflet (klik-tambah,
  reorder ↑↓, hapus) + import GPX (`parseGpx` pure) + draft→**Publish** versi immutable + history.
  **Participants** (form tambah + import CSV, guard start# unik). **Device Fleet** (inventory + register
  IMEI + assign, guard duplikat IMEI / device terpakai / peserta sudah punya device — `domain/roster.ts`
  pure). **Readiness** (exception peserta-tanpa-device / orphan device). Dashboard check PASS (**61
  test**, +organizer/roster/parseGpx) dan build PASS. **Backend nyata ditunda**: migrasi
  `route_version`/`event_device_inventory`/RPC/RLS/bucket GPX + auth staff nyata = track terpisah,
  file migrasi **untuk review dulu** (tidak di-apply ke `dxjwwyklsektdmhgfvxx`).
- `REVIEW-2026-08-02` (tindak lanjut [[Full-Project-Review-2026-08-02]]):
  - **P0-04 (stored XSS) DITUTUP:** semua popup Leaflet (MapWorkspace, PublicDemoMap, PublicTrackingPage)
    kini memakai `lib/leafletPopup.ts` `popupContent()` yang membangun DOM via `textContent` — nilai
    tak terpercaya (nama/BIB/rute/checkpoint, termasuk import CSV `<img onerror=...>`) tidak lagi
    dieksekusi. Regression test payload HTML ditambahkan.
  - **P0-03 (false live data) DITUTUP:** DashboardHeader kini **mode-aware** (label + badge
    SIMULATION/LIVE; live tak menampilkan nama event demo atau "Idle" palsu — pakai "Awaiting data"/
    "Live"). Mobile `App.tsx` HomeScreen/RouteScreen membuang fallback fiktif ("BIB 101 Rina Putri",
    42%, 18,6 km, "Connected 14:32", checkpoint Jakarta hardcoded) → empty/awaiting state jujur;
    `eventName` basi dinetralkan. Dashboard check PASS (66 test) + build PASS; mobile typecheck PASS.
  - **Belum ditutup (batch berikutnya):** P0-01 role-aware RLS (migration file untuk review),
    P0-02 auth web nyata + route guard, P0-05 CR rekonsiliasi scope MVP mobile, P1-x test hardening.
- `PUB-01` (route GPX export): public map menambah tombol "Download route (GPX)" yang mengonversi
  GeoJSON rute publik (`get_public_event_routes`) menjadi GPX 1.1 murni di klien via
  `src/domain/gpx.ts` (walk Feature/GeometryCollection/LineString/MultiLineString, swap lon/lat,
  escape XML). Tidak menambah dependency dan tidak mengakses tabel route langsung. Dashboard
  `npm run check` PASS (30 test, termasuk `gpx.test.ts`) dan production build PASS. Sisa PUB-01
  hanyalah uji jaringan lambat nyata (aktivitas QA lapangan).
- Landing page desktop kini memakai komposisi light-mode berorientasi live-map: header putih ringkas,
  hero biru penuh, message/CTA di kiri, dan preview Race Control sintetis di kanan. Preview memuat
  marker/rute demo, alert, map controls, dan timeline visual; tidak ada merek, aset, atau data peta
  pihak ketiga yang disalin. `apps/dashboard` check (28 tests) dan production build PASS.
- Public `/public` tanpa parameter event sekarang merupakan Live Map directory, bukan blank-state.
  Ia memiliki hero biru yang konsisten dengan landing page dan grid event sintetis; URL public
  berparameter event tetap mempertahankan privacy-protected Leaflet map. Landing copy diperbesar dan
  kontrasnya diperkuat. `apps/dashboard` check (28 tests) dan production build PASS.
- Working brand identity tersedia di `docs/brand-guidelines.md`: brand promise, messaging,
  red-white-black-gray light visual system, typography, asset governance, accessibility, and explicit open
  decisions for final name/logo. Portable brand tokens berada di `assets/design-tokens.*`; integrasi
  token ke component CSS adalah pekerjaan implementasi berikutnya agar tidak mengubah semantic alert
  behaviour tanpa review.

> [!warning] Event-scoped RLS dan pemisahan peran result publication sudah diuji terhadap remote.
> Refinement field-level (mis. nomor telepon peserta untuk field staff) tetap diperlukan sebelum
> production; ini terpisah dari scope event yang sudah tervalidasi.

> [!warning] `PUB-01` public map sekarang memakai projection posisi dan route terlindungi. Verifikasi
> jaringan lambat nyata masih diperlukan sebelum task ini dapat ditutup sepenuhnya.

> [!warning] `DATA-01` dan `ING-01` belum selesai penuh: authentication, idempotency, dan rejection
> utama sudah tersedia, tetapi adapter vendor nyata masih membutuhkan kontrak/protokol yang dipilih.

## Urutan kerja aktif

> [!warning] Live dashboard sudah memakai snapshot bounded, realtime refresh, rute/checkpoint event,
> drawer detail, dan code-split Leaflet. Uji jaringan/perangkat nyata tetap diperlukan sebelum release.

1. **PRIORITAS UTAMA:** implementasikan [[2026-08-01-organizer-route-and-device-setup]]: authenticated
   Organizer Workspace, route GPX/manual versioned, participant registry, device fleet, dan assignment.
2. Lengkapi task operasi dashboard dan adapter vendor GPS yang masih tersisa; setiap task diuji
   sebelum ditandai selesai.
3. Lengkapi public route GPX dan uji jaringan lambat untuk menutup `PUB-01` end-to-end.
4. Lanjutkan QA/release sesuai [[Phase-16-Implementation-Plan]].

## Batasan saat ini

- Tidak ada vendor GPS, provider hosting/domain, maupun kredensial produksi yang tersedia di repo.
- Operasi production, JWT participant final, dan privacy delay tidak akan dipalsukan sebagai selesai;
  dependency ini dicatat dalam task/ADR yang terdampak.
- Audit dependency: dashboard dan ingestion tidak memiliki vulnerability production menurut `npm audit
  --omit=dev`. Mobile Expo SDK 57 telah di-patch sampai Expo Doctor lulus; audit masih melaporkan 10
  moderate pada transitive Expo/xcode dan menawarkan downgrade major ke SDK 46, sehingga tidak
  diterapkan. Tidak ada finding Critical/High tersisa pada mobile.
- [[Event-Operations-Runbook]] dan [[Release-Readiness-Checklist]] kini tersedia sebagai artefak
  operasi. Checklist mempertahankan vendor, load/slow-network field test, rehearsal, hosting, dan
  rollback sebagai gate eksternal yang belum dapat dinyatakan selesai.
- CI mobile baru mencakup type checking non-interaktif; Expo Doctor dan validasi perangkat native
  tetap dijalankan sebagai quality gate lokal/release sampai workflow native khusus tersedia.
- Peta mobile native, background location, activation/login live, assignment panitia, dan emergency
  delivery live masih merupakan pekerjaan integrasi yang belum ditutup.
