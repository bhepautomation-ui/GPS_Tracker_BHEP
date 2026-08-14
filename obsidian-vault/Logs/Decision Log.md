---
title: Decision Log
type: decision-log
updated: 2026-07-28
tags: [decisions, product-builder]
---

# Decision Log

## 2026-07-22 — Terapkan SOP AI Product Builder

- SOP lampiran pengguna disalin utuh ke `AGENTS.md` dan menjadi instruksi proyek.
- Setiap fase wajib dipersistenkan ke `obsidian-vault/`, `product-builder-state.json`, dan Graphify.
- `knowledge/` tetap dipertahankan sebagai vault teknis lama; `obsidian-vault/` dipakai untuk governance workflow SOP.
- Baseline transisi ditetapkan ke Phase 6 — PRD, status PASS, next Phase 7, tanpa human approval.
- Perintah refresh yang berlaku untuk CLI terpasang adalah `graphify update .`; sintaks lama `graphify . --update` tidak digunakan.

## 2026-07-22 — Terima pembaruan kecil PRD v2

- Pembaruan langsung pengguna pada PRD v2 diterima sebagai [[CR-001-prd-v2-user-update]].
- Tidak ada bukti perubahan yang memerlukan rollback gate; Phase 6 tetap PASS dan next phase tetap Phase 7.
- Kekurangan format `Given/When/Then` dicatat sebagai warning non-blocking untuk refinement berikutnya.

## 2026-07-22 — Sinkronisasi status implementasi sebelum Phase 7

- Audit lokal mencatat dashboard Task 3–5 telah ada di working tree dan lolos verifikasi lokal, tetapi belum dikomit.
- State governance tidak diubah: Phase 6 tetap PASS dan Phase 7 tetap fase berikutnya karena artefak Information Architecture belum dibuat.
- Pekerjaan berikutnya dibatasi ke Phase 7; implementasi baru tidak boleh memperluas scope sebelum gate fase dilalui.
- Detail bukti dan warning disimpan di [[2026-07-22-implementation-sync-audit]].

## 2026-07-28 — Rapikan memory dan Graphify berdasarkan pencapaian terbaru

- Commit `c50c0a8` menjadi bukti kanonik bahwa dashboard Task 3–5 sudah dikomit; catatan
  22 Juli yang menyebut working tree belum dikomit dipertahankan sebagai riwayat pada waktunya.
- `graphify-out/` root ditetapkan sebagai satu-satunya output Graphify kanonik. Tiga folder
  duplikat lama dan satu backup otomatis hasil refresh dipindahkan ke Trash dan dapat dipulihkan.
- `obsidian-vault/` dan `product-builder-state.json` tidak lagi dikecualikan dari corpus Graphify
  agar governance dan fase produk dapat ikut terindeks pada refresh berikutnya.
- State tetap Phase 6 PASS → Phase 7 next. Implementasi Task 6–12 ditahan sampai fase
  perencanaan inti Phase 7–16 selesai sesuai SOP.

## 2026-07-28 — Information Architecture MVP disetujui melalui gate SOP

- Event workspace menjadi konteks utama internal: Race Control, Setup, Device Fleet, Results,
  dan Audit & Operations dipisahkan untuk mencegah konfigurasi bercampur dengan operasi Live.
- Peserta, Field Staff, dan Public memakai permukaan terpisah; visibilitas public diwajibkan
  melalui policy event dan bukan sekadar penyembunyian UI.
- Tracker Detail ditetapkan sebagai detail canonical yang dibuka dari map, list, alert, checkpoint,
  dan hasil untuk menghindari duplikasi data operasional.
- Phase 7 dinyatakan PASS. Phase 8 — User Flow menjadi fase berikutnya.

## 2026-07-28 — User Flow P0 disetujui melalui gate SOP

- Sembilan flow mencakup setup event, device readiness, ingestion exception, Race Control,
  peserta/help, panitia lapangan, public map, hasil, serta retensi/audit.
- Backfill tidak boleh mengubah current position; visibility policy wajib dilalui sebelum payload
  public; finalisasi Official hanya oleh Super Admin.
- Phase 8 dinyatakan PASS. Phase 9 — Wireframe Specification menjadi fase berikutnya.

## 2026-07-28 — Wireframe Specification P0 disetujui melalui gate SOP

- Enam belas screen/workspace specification ditetapkan untuk menutup seluruh flow P0.
- Workspace bertab diperlakukan sebagai satu screen specification hanya bila berbagi event context,
  entry point, dan navigasi; detail tracker tetap menjadi layar canonical lintas modul.
- Phase 9 dinyatakan PASS. Phase 10 — System Design menjadi fase berikutnya.

## 2026-07-28 — System Design MVP disetujui melalui gate SOP

- Supabase tetap menjadi pusat data/realtime; ingestion service-role terpisah dari client.
- Peserta memerlukan JWT scoped melalui Edge Function sebelum akses database langsung dibuka.
- Public map harus memakai projection/privacy policy, bukan tabel telemetri mentah.
- Phase 10 PASS; Phase 11 — Data Model berikutnya.

## 2026-07-28 — Data Model MVP disetujui melalui gate SOP

- Migration 0001–0003 menjadi baseline model; raw telemetry append-only dan public memakai projection.
- Phase 11 PASS; Phase 12 — API Specification berikutnya.

## 2026-07-28 — API Specification MVP disetujui melalui gate SOP

- CRUD dan realtime untuk staf tetap memakai Supabase RLS; operasi yang mengubah status, ekspor,
  impor, dan identitas peserta dipusatkan pada Edge Function.
- Public tracking hanya menerima data projection yang telah mengikuti visibility, privacy, dan delay
  policy; telemetri mentah tidak boleh terekspos melalui endpoint public.
- JWT peserta dan verifikasi signature vendor menjadi ADR sebelum endpoint terkait diimplementasikan.
- Phase 12 PASS; Phase 13 — UI Design System berikutnya.

## 2026-07-28 — UI Design System MVP disetujui melalui gate SOP

- Dashboard desktop menjadi permukaan operasi utama dengan pola map-first; panel dan detail harus
  tetap dapat digunakan tanpa menjadikan peta satu-satunya sumber informasi.
- Token semantik, content model, icon name, dan state menjadi kontrak bersama web serta React
  Native; komponen runtime tetap terpisah.
- Standar awal adalah WCAG 2.2 AA dan target sentuh mobile 44x44 px.
- Phase 13 PASS; Phase 14 — Prototype and Usability Test berikutnya.

## 2026-07-28 — Prototype internal dan usability planning diselesaikan

- Dashboard simulasi interaktif yang ada menjadi prototype internal untuk alur Race Control.
- Review heuristic tidak menemukan issue Critical, tetapi confirmation/audit emergency-reset,
  stale GPS, keyboard access, dan disclosure privacy masuk backlog dengan prioritas tinggi/menengah.
- Tanpa sesi pengguna representatif, Phase 14 hanya PASS WITH WARNINGS; bukti tersebut menjadi
  syarat release, bukan penghambat backlog dan implementation planning.
- Phase 15 — Development Backlog berikutnya.

## 2026-07-28 — Development Backlog MVP disetujui melalui gate SOP

- P0 disusun dengan fondasi data/auth/ingestion lebih dulu, diikuti Race Control dan operasi event,
  lalu results, public privacy, QA, dan release readiness.
- Aplikasi React Native tetap backlog P1 terpisah sampai kontrak API dan token desain stabil.
- Semua temuan High pada Phase 14 dipetakan ke task P0/P1 yang dapat diuji.
- Phase 15 PASS; Phase 16 — Implementation Plan berikutnya.

## 2026-07-28 — Implementation Plan MVP disetujui melalui gate SOP

- Urutan M0–M4 diputuskan: foundation → trusted telemetry → operations beta → results/public
  beta → quality/release candidate; mobile menyusul setelah M4.
- Vendor protocol, JWT peserta, policy privacy/delay, hosting, dan provider peta mobile adalah
  dependency/ADR teridentifikasi, bukan alasan untuk menunda task fondasi yang independen.
- Phase 16 PASS; Phase 17 — Development berikutnya.

## 2026-07-28 — Development dimulai

- Phase 17 dimulai dengan baseline dashboard simulasi, adapter ingestion, dan migrations yang ada.
- Task hanya ditandai complete setelah memenuhi Definition of Done; dependency eksternal tidak akan
  dinyatakan selesai tanpa bukti.

## 2026-07-28 — Hardening awal data dan ingestion

- Gateway TCP diperlakukan sebagai stream, bukan pesan utuh; buffering per socket mencegah frame
  JSON terpotong diparse sebagai payload rusak.
- Validasi di gateway dan database dipakai berlapis untuk menolak koordinat/battery/heading yang
  tidak masuk akal.
- Invariant satu assignment aktif per device dan per tracker ditegakkan oleh partial unique index.

## 2026-07-28 — Safety guard simulator diterapkan

- Reset dan Emergency pada dashboard demo memerlukan confirmation browser sebelum action dispatch.
- Dashboard lolos typecheck, lint, 22 test, dan production build setelah perubahan.

## 2026-07-28 — Lengkapi chain pra-development secara retrospektif

- Atas arahan pengguna, coding baru dihentikan sementara agar seluruh Phase 0–16 memiliki artefak
  SOP yang eksplisit. Phase 0–5 dibackfill dari PRD v2 dan bukti saat ini, tidak dipresentasikan
  sebagai wawancara/riser empiris yang telah dilakukan.
- Phase 1 dan 3 berstatus PASS WITH WARNINGS karena riset pengguna representatif masih belum ada;
  Phase 14 mempertahankan warning yang sama untuk usability test.
- State operasional tetap Phase 17 IN PROGRESS; yang berubah adalah kelengkapan chain artefak.

## 2026-07-28 — Idempotency telemetry ditambahkan

- Bila protocol menyediakan sequence/message id, gateway menyimpan satu lokasi per kombinasi device
  dan message id; retry menjadi no-op, bukan duplikasi telemetry.
- Semua protocol adapter berikutnya wajib memetakan identifier ini bila tersedia. Payload tanpa
  identifier tetap diterima append-only dan menjadi risiko yang harus ditangani oleh adapter vendor.

## 2026-07-28 — Reject trail gateway diaktifkan

- Device tanpa assignment aktif dan kegagalan persist ditulis sebagai reason code ke
  `ingestion_rejection`, dengan excerpt maksimal 1.000 karakter agar mudah ditriase tanpa menyimpan
  raw payload tak terbatas.
- Paket ingestion mendapat script `npm run check` yang menjalankan typecheck konsisten dengan gate CI.

## 2026-07-28 — RLS event-scoped ditulis, menunggu validasi database

- Global role saja tidak lagi cukup untuk data operasi: `event_staff_assignment` menjadi bukti akses
  event bagi staff, sedangkan Super Admin tetap dapat lintas event.
- Policy vertical-slice yang memberi semua staff akses semua event dan baca anon telemetry dicabut
  dalam migration baru. Ini membuat deployment perlu authentication staff sebelum memakai Supabase
  data source.
- `supabase migration list` belum dapat dijalankan karena project ref belum di-link; migration dan
  policy harus diuji pada staging sebelum AUTH-01 dapat ditutup.

## 2026-07-28 — Blocker akses Supabase remote

- Pengguna mengonfirmasi project remote `https://dxjwwyklsektdmhgfvxx.supabase.co`.
- CLI belum terautentikasi (`SUPABASE_ACCESS_TOKEN` tidak tersedia), sehingga link, migration list,
  db push, dan validasi RLS remote tidak dapat dilakukan secara aman.

## 2026-07-28 — Akses remote berhasil; history migration perlu direkonsiliasi

- CLI berhasil login dan link ke project `dxjwwyklsektdmhgfvxx`.
- Tiga migration timestamp ada di remote tetapi tidak di repository. CLI dengan aman menolak
  `db push --dry-run` dan `db pull` sampai history diselaraskan.
- Keputusan: jangan repair/revert history remote tambahan tanpa dump schema read-only terlebih dahulu.

## 2026-07-28 — History migration direkonsiliasi dan database remote tervalidasi

- Tiga versi migration timestamp yang tidak ada di repo ditandai `reverted` pada migration history;
  enam migration proyek `0001`–`0006` kemudian dinormalisasi `applied`. Tidak ada schema yang
  di-drop atau diubah oleh repair history.
- `supabase db push --dry-run` mengonfirmasi remote up to date.
- Database lint menampilkan false-positive/temuan pada fungsi extension PostGIS; tidak ada temuan
  yang diatribusikan ke migration aplikasi GPS.

## 2026-07-28 — RLS event-scoped benar-benar deployed dan diuji

- History migration numeric lama tidak menjamin schema telah diterapkan; test remote menemukan
  `event_staff_assignment` belum ada meski `0006` tercatat applied.
- Migration repair timestamp `20260728031029` diterapkan, lalu integration test dua user/dua event
  membuktikan own-event allow dan cross-event deny. Data uji dibersihkan oleh script.

## 2026-07-28 — Assignment perangkat dibuat atomik

- Pergantian device kini menutup assignment aktif tracker atau device terlebih dahulu lalu membuat
  baris aktif baru dalam satu transaksi; history tetap tersimpan.
- Function memeriksa scope event sebelum mengubah assignment yang ada.

## 2026-07-28 — Lifecycle alert dan hasil lomba ditegakkan di database

- Operator event hanya dapat menjalankan transisi alert yang valid pada event yang ditugaskan;
  transition dan catatan penanganan dicatat oleh RPC `transition_operational_alert`.
- Hasil kategori tetap Provisional secara default. Hanya Super Admin yang dapat menetapkan Official;
  reopen Official ke Provisional menaikkan `revision` sehingga publikasi ulang dapat dibedakan.
- Integration test remote membuktikan operator ditolak untuk publish Official, sedangkan Super Admin
  berhasil publish dan reopen. Data uji bersifat sementara dan dibersihkan otomatis.

## 2026-07-28 — Public tracking memakai projection tertutup secara default

- Event dan peserta harus sama-sama opt-in sebelum marker dapat muncul untuk publik.
- **ASSUMPTION:** default delay publik adalah lima menit, dengan konfigurasi event dibatasi 2–15 menit.
  Lokasi dibulatkan ke tiga desimal dan titik dalam privacy zone aktif tidak dikembalikan sama sekali.
- Payload RPC publik hanya berisi identitas tampilan, kategori, status hasil, dan posisi terlindungi;
  raw telemetry dan data operasional tetap di balik RLS.

## 2026-07-28 — Peserta memakai sesi Auth scoped per tracker

- BIB+PIN tidak dijadikan JWT kustom. Edge Function memverifikasi hash bcrypt melalui RPC khusus
  service role, lalu menghasilkan sesi Supabase Auth dengan `app_metadata` yang tidak bisa ditulis
  klien sebagai sumber authorization RLS.
- Login dibatasi lima kegagalan selama lima menit per kombinasi sumber jaringan dan BIB. Respons
  publik tetap generik untuk menghindari enumerasi peserta maupun detail error Auth.
- Peserta hanya membaca data dirinya/event sendiri dan mengirim help lewat RPC; emergency medical
  selalu membuat alert Critical memakai posisi internal terakhir.

## 2026-07-28 — Dashboard live memakai snapshot bounded

- Browser staff tidak membaca histori `location_update` untuk menggambar dashboard. RPC terbatas
  event mengembalikan satu lokasi terakhir per tracker, metrics, dan alert; Realtime hanya memicu
  refresh terdebounce.
- Simulator lokal tetap default bila environment live belum disediakan, sehingga demo internal tidak
  bergantung pada credential atau data event nyata.

## 2026-07-28 — CI minimum menutup dashboard dan ingestion

- Push ke main dan pull request harus menjalankan install bersih serta check/build dashboard dan
  check ingestion pada Node 22. Migration remote dan integration test tetap dijalankan terpisah
  karena memakai environment Supabase yang tidak boleh dimasukkan sebagai secret CI sembarangan.

## 2026-07-28 — Aktivasi QR peserta bersifat sekali pakai

- QR token tidak memberi sesi atau akses data. Ia hanya mengaktifkan PIN bcrypt sekali dan langsung
  dihapus dari database; login selanjutnya tetap memakai endpoint BIB+PIN yang rate-limited.

## 2026-07-28 — Rute publik memakai projection GeoJSON terpisah

- Public map tidak diberi SELECT pada tabel route. RPC hanya mengembalikan geometry rute bila event
  secara eksplisit mengaktifkan public tracking, konsisten dengan policy marker publik.

## 2026-07-28 — Verifikasi checkpoint manual disimpan sebagai aksi staff

- Manual verification hanya diterima bila tracker dan checkpoint berada pada event staff yang sama.
  Rekaman menyimpan actor dan timestamp; GPS detection tidak ditimpa oleh aksi manual.

## 2026-07-28 — Export hasil hanya tersedia untuk publikasi Official

- Export memakai projection database yang memasukkan revision dan approver. Akses mengikuti scope
  event staff; hasil Provisional tidak dapat diekspor sebagai hasil resmi.

## 2026-07-28 — Import peserta diproteksi di database

- Batch import dibatasi 1.000 baris dan memvalidasi BIB, kategori event, serta duplikasi sebelum
  upsert. Tracker non-peserta tidak boleh tertimpa oleh import peserta.

## 2026-07-28 — Gateway ingestion mewajibkan credential per perangkat

- Credential bearer device tidak disimpan di `tracking_device` dan tidak diekspos melalui Data API.
  Tabel credential terpisah memakai RLS tanpa policy baca untuk pengguna biasa; gateway service-role
  hanya membaca hash SHA-256 untuk membandingkan token secara constant-time.
- Super Admin dapat provisioning perangkat mana pun. Operator non-super-admin hanya dapat merotasi
  credential device aktif dalam scope event-nya. **ASSUMPTION:** token dipilih acak dan panjang
  minimal 32 karakter sampai kontrak autentikasi vendor GPS tersedia.

## 2026-07-28 — Dashboard live menggunakan rute dari snapshot event

- Rute dan checkpoint diberikan melalui `get_race_control_snapshot`, bukan SELECT tabel route dari
  browser. Function tetap memeriksa staff dan scope event sebelum membuat payload GeoJSON terbatas.
- Mode live tidak memakai `demoRoute` sebagai fallback, agar peta tidak menampilkan jalur yang salah
  saat event belum memiliki rute. DemoRoute tetap khusus untuk internal simulation.

## 2026-07-28 — Kegagalan snapshot live terlihat oleh operator

- Error dari RPC Race Control tidak lagi diabaikan. UI menampilkan pesan operasional generik tanpa
  mengekspos detail database dan kembali normal setelah refresh snapshot sukses.

## 2026-07-28 — Leaflet dipisahkan dari bundle dashboard utama

- Vite `manualChunks` menaruh Leaflet di vendor chunk tersendiri. Build produksi tidak lagi memberi
  warning chunk >500 kB; pengukuran build saat ini: app utama sekitar 385 kB dan Leaflet 150 kB
  sebelum gzip. Ini bukan pengganti pengujian jaringan perangkat nyata.

## 2026-07-28 — Expo SDK dipatch tanpa downgrade major

- Expo Doctor meminta update patch SDK 57 (`expo` 57.0.8 dan `expo-status-bar` 57.0.1); update itu
  diterapkan dan 20/20 Doctor check PASS.
- `npm audit` masih memberikan 10 Moderate transitif dengan satu-satunya jalur “fix” berupa downgrade
  Expo major ke SDK 46. Downgrade itu tidak kompatibel dengan stack React Native saat ini dan ditolak;
  tidak ada High/Critical tersisa. Risiko dipantau sampai Expo menyediakan patch compatible.

## 2026-07-28 — Lokasi dan rute mobile dibatasi oleh sesi peserta

- Lokasi mobile dikirim lewat RPC yang mengambil tracker dari app_metadata sesi, bukan dari parameter
  aplikasi. Rute/checkpoint diambil melalui projection kategori yang sama.
- Aplikasi Expo memakai identitas `GPS Tracker BHEP` dan slug `gps-tracker-bhep`; placeholder awal
  tidak dipertahankan sebagai identitas build.

## 2026-07-28 — CI mobile dimulai dari quality gate TypeScript

- Workflow CI menjalankan `npm ci` dan `npm run check` pada `apps/mobile` dengan Node 22 untuk setiap
  push ke `main` dan pull request. Ini menangkap regresi TypeScript tanpa memerlukan emulator,
  signing credential, atau secret mobile di GitHub Actions.
- Expo Doctor dan pengujian native perangkat tetap gate release terpisah, karena keduanya membutuhkan
  lingkungan dan/atau layanan eksternal yang belum menjadi konfigurasi CI proyek.

## 2026-07-28 — Log ingestion dibatasi pada metadata operasional

- Gateway mencatat event JSON terstruktur untuk startup, acceptance/rejection, latency persist,
  kegagalan persist, dan socket error. IMEI, token, koordinat, payload mentah, dan pesan error
  database tidak boleh masuk log agregat biasa.
- Ambang alert awal dicatat sebagai asumsi rehearsal; aktivasi monitoring, sink log, serta on-call
  tetap bergantung pada pilihan hosting/provider produksi.

## 2026-07-28 — Race Control mempertahankan peta sebagai konteks utama di layar kecil

- Pada telepon, dashboard memakai urutan peta → tracker → alert → KPI, bukan memaksa tiga panel
  desktop pada layar sempit. Detail tracker menggunakan sheet fixed; tablet dan desktop tetap memakai
  panel/drawer operasional. Keputusan ini menjaga context map sekaligus target sentuh dan urutan
  prioritas insiden dari Phase 13.

## 2026-07-28 — English menjadi bahasa UI tunggal

- Berdasarkan CR-002 yang disetujui pengguna, seluruh user-facing static copy memakai English untuk
  konsistensi demo dan produk. Bahasa Indonesia dipertahankan hanya untuk dokumentasi internal dan
  data event yang memang ditulis operator.

## 2026-07-28 — Light Operational menggantikan dark/AI visual direction

- UI/UX Pro Max digunakan untuk menghasilkan design system dan dashboard override. Rekomendasi
  automated dark OLED ditolak karena pengguna menginginkan aplikasi yang mudah dibaca dan tidak
  terasa seperti UI AI.
- Keputusan final: canvas off-white, panel putih, teks navy kontras tinggi, teal sebagai aksi utama,
  serta status hijau/amber/merah yang selalu disertai label. Detail override ada di
  `design-system/gps-tracker-bhep/pages/dashboard.md`.

## 2026-07-29 — Landing mengikuti pola live-map marketing, bukan desain produk pihak ketiga

- Referensi visual pengguna diterjemahkan menjadi header putih, hero biru penuh, hierarchy CTA, dan
  preview peta simulasi BHEP. Merek, copy, cartography, dan data pihak ketiga tidak dipakai.
- Preview ditujukan untuk menjelaskan hasil produk pada first fold. Ia memvisualkan map controls,
  alert, dan timeline yang sudah relevan dengan demo internal, tetapi tidak mengklaim kontrol tersebut
  live pada landing page.

## 2026-07-29 — Public Live Map memakai directory sebelum peta event spesifik

- Ketika `/public` dibuka tanpa event identifier, pengguna melihat directory event publik berisi hero
  pengantar dan event cards, bukan pesan error/blank state. Ini membuat jalur spectator dapat ditemukan
  dari landing page.
- Ketika event identifier ada, halaman tetap memakai public projection yang menjaga delay dan
  pembulatan posisi. Kartu tanpa URL event nyata tidak boleh mengklaim tracking aktif.
- Visual menggunakan light operational BHEP. Referensi pengguna dipakai untuk hierarchy dan
  struktur saja; tidak ada aset atau identitas pihak ketiga yang disalin.

## 2026-07-29 — Working brand identity ditetapkan sebelum penyempurnaan UI berikutnya

- Nama kerja tetap **GPS Tracker BHEP**; tidak dibuat nama komersial baru tanpa keputusan pengguna.
- Brand promise: **Live position. Clear decisions.** Voice: calm, precise, encouraging, respectful.
- Sistem visual awal light-first Signal Blue `#087FBA`, Harbor Navy `#15516F`, Route Teal `#087F7A`, Inter,
  outline icons, dan semantic status yang selalu berlabel. Arah dark/AI glow tetap dilarang.
- `docs/brand-guidelines.md` adalah source of truth; `assets/design-tokens.json` dan `.css` adalah
  token portabel. Logo akhir, asset photography, dan legal availability nama tetap open decision.

## 2026-07-29 — Brand palette berubah ke merah, putih, hitam, dan abu-abu

- Berdasarkan arahan pengguna, Signal Red `#B42318` menjadi warna brand utama; Event Black `#171717`,
  Graphite `#5C626B`, white, dan neutral gray menggantikan biru/teal sebagai identitas visual.
- Landing, Public Live Map, access route, dan token dashboard telah diselaraskan ke palet ini.
  Hijau/amber/merah severity tetap khusus status telemetri dan keselamatan agar makna operasional tidak
  hilang atau tercampur dengan warna brand.

## 2026-08-01 — Organizer Route and Device Setup menjadi prioritas utama Phase 17

- Prioritas implementasi berikutnya adalah workspace Organizer yang event-scoped untuk route GPX/manual,
  participant registry, device inventory, dan assignment peserta-device.
- Keputusan yang dikunci: staff event existing saja; waypoint editor tanpa road-routing provider; route
  draft dengan publish eksplisit; participant dan device dua tahap; ingestion secret tetap bukan akses
  organizer.
- Rencana canonical: [[2026-08-01-organizer-route-and-device-setup]].

## 2026-07-28 — Baseline mobile memakai state simulasi yang transparan

- Aplikasi React Native menerapkan alur peserta minimum dari screen specification: entry, status,
  route/checkpoint, bantuan, dan profil/privacy. Data BIB, progress, checkpoint, serta lokasi adalah
  simulasi lokal untuk demonstrasi internal.
- Aksi darurat hanya menampilkan alur dan receipt UI sampai endpoint participant-action dan transport
  lokasi mobile terintegrasi. Ini mencegah aplikasi demo memberi kesan request telah diterima operasi.

## 2026-07-28 — Login mobile memakai sesi Supabase peserta

- BIB+PIN dikirim hanya ke Edge Function participant-login, yang menerbitkan sesi Supabase Auth
  scoped per tracker. Aplikasi menyetel sesi melalui SDK dan memakai SecureStore pada perangkat native.
- Service role tidak pernah menjadi environment variable publik. Publishable key diprioritaskan;
  legacy anon key hanya fallback kompatibilitas sementara.

## 2026-08-01 — Organizer Workspace dibangun demo-first (executing-plans)

- Plan Organizer (route + device setup) dieksekusi via skill executing-plans. Pada review checkpoint,
  pengguna memutuskan **versi demo/simulasi dulu** (di atas shared engine, **tanpa migrasi DB**) dan
  **branch/review dulu** untuk migrasi apa pun — tidak di-apply ke `dxjwwyklsektdmhgfvxx` tanpa
  persetujuan eksplisit. Tercatat di [[CR-005-organizer-workspace]].
- Review pengguna atas demo ditindak: gerbang staff sign-in fasad untuk `/organizer`, waypoint
  draggable, hitung import CSV akurat (added vs rejected), dan device unassign/replace. Temuan
  backend (route_version/RPC/RLS/persistence/live-route wiring) diterima sebagai **track terpisah**
  yang ditunda, bukan defer diam-diam.

## 2026-08-12 — Public navigation rebaseline menjadi 4 menu dan Race Control masuk workspace

- Public website disederhanakan menjadi empat menu utama: Features, GPS Trackers, Live Events, dan
  Sign up / Log in. Race Control dan Organizer tidak lagi diekspos sebagai item navbar publik.
- Demo sign-in kini masuk ke `/workspace`. Workspace Organizer menjadi tempat menu internal:
  Tracking Maps, Trackers, Supports, dan + Create Map.
- Race Control tetap dipertahankan dan digunakan ulang sebagai detail/shortcut operasional dari
  workspace, bukan dibangun ulang. `/dashboard`, `/organizer`, dan `/public` tetap dipertahankan
  sebagai route kompatibilitas.

## 2026-08-12 — Frontend Design skill menjadi quality layer untuk UI berikutnya

- Skill lokal Claude `frontend-design` ditemukan di `/Users/bayu/.claude/skills/frontend-design/SKILL.md`
  setelah pengguna memasang `creative-design/frontend-design`.
- Keputusan: gunakan skill ini untuk iterasi frontend berikutnya agar public site, catalog, event
  directory, dan workspace tidak terasa generik atau AI-slop.
- Guardrail: arahan visual berani dari skill tersebut tetap harus tunduk pada brand GPS Tracker BHEP,
  tema light operational, aksesibilitas, safety-first UX, dan kebutuhan Race Control yang map-first
  serta rendah distraksi.

## 2026-08-12 — Post-login workspace mengikuti pola RACEMAP-inspired tanpa clone brand

- Halaman setelah login (`/workspace`) memakai struktur operasional seperti attachment RACEMAP:
  top navigation horizontal, Tracking Maps list, search/filter, row actions, usage sidebar, dan help tab.
- Keputusan visual: attachment dipakai sebagai referensi layout/UX saja; brand, logo, aset, dan copy tetap
  milik GPS Tracker/BHEP.
- Race Control tetap fitur existing yang dibuka dari tombol `Map` di row event, bukan dibangun ulang.
  Route Studio tetap entry `+ Create Map`, sedangkan registry/device fleet tetap di `Trackers > Management`.
  `Message Template`, `Simcard`, dan `Support` tetap placeholder sampai iterasi detail per menu.

## 2026-08-13 — Create Map memakai Basic setup RACEMAP-inspired sebagai draft awal

- `+ Create Map` kini masuk ke Basic setup page yang memuat informasi minimum event: name, location,
  sport, timezone, start/end, logo, track file, website/contact/details, registration URL, preview, dan
  setup checklist.
- URL admin RACEMAP spesifik tidak dapat dibaca publik oleh tool, sehingga field awal diturunkan dari
  RACEMAP docs yang dapat diakses: Quick start guide, Event details, dan Map settings.
- Keputusan scope: demo local state saja; tidak menambah persistence Supabase, production auth, billing,
  atau full wizard. `RouteStudio` existing tetap dipakai sebagai bagian Map & track.

## 2026-08-13 — Create Map diselaraskan ulang setelah inspeksi Chrome logged-in

- Setelah user login sendiri di Chrome, halaman RACEMAP Basic aktual dapat diinspeksi read-only.
- Basic page final untuk iterasi ini mengikuti struktur aktual: secondary event bar, setup rail
  Essentials/Available/Expert, QR/key link card, Provide event information, logo upload, tracks/POIs/splits,
  checkout, add-ons, dan Route Studio demo.
- Contact/detail/registration fields dari draft pertama tidak lagi menjadi isi utama Basic; area tersebut
  akan masuk ke menu Visualisation/detail event pada iterasi berikutnya bila dibutuhkan.

## 2026-08-13 — Create Map dan Trackers mengikuti struktur admin RACEMAP-inspired

- Menu `+ Create Map` diperluas dari Basic menjadi semua section admin yang terlihat di RACEMAP:
  Visualisation, Participants, Documentation, Prediction, Data API, Sponsor Logo, Leaderboard,
  Advanced, Passcode/Keys, Analytics, dan Integrations.
- `Trackers` internal kini mengikuti pola tracker admin: filter rail, table area, inspector, public
  message template catalog, dan SIM card table. Registry peserta dan device fleet existing tetap digunakan.
- Scope tetap frontend-only demo; tidak ada submit ke RACEMAP, tidak ada pembacaan credential/browser
  storage, dan belum ada integration backend/payment/provider nyata.

## 2026-08-13 — Create Map dimulai dari modal pemilihan tipe map

- Klik `+ Create Map` tidak lagi langsung masuk ke Basic setup. User terlebih dahulu melihat modal
  `Create New Tracking Map` berisi `Single Map`, `Safemap`, `Group Map`, dan `Stages`.
- Untuk iterasi ini hanya `Single Map` yang aktif dan masuk ke setup existing. Tiga tipe lain terlihat
  sebagai disabled options agar IA sesuai referensi tetapi scope implementasi tetap terkendali.

## 2026-08-13 — Create Map Single Map memakai tab mandiri

- Koreksi pengguna diterima: section `Map`, `Visualisation`, `Participants`, `Prediction`, `Data API`,
  `Sponsor Logo`, `Leaderboard`, `Advanced`, `Passcode/Keys`, `Analytics`, dan `Integrations` bukan konten
  lanjutan di dalam `Basic`.
- Setiap item setup rail sekarang menjadi render target mandiri. `Basic` hanya menampung basic setup,
  QR/key link, checkout, dan add-ons; `Map` menampung map editor dan `RouteStudio` existing.
- Scope tetap frontend-only. Belum ada persistence backend, billing activation, atau integrasi provider nyata.

## 2026-08-13 — Trackers admin mengikuti struktur RACEMAP reference

- Chrome Computer Use dipakai read-only untuk melihat `/admin/trackers`, `/admin/message-templates`,
  dan `/admin/sim-cards` pada sesi RACEMAP yang sudah login oleh pengguna.
- `Trackers > Management` mengikuti pola filter tree kiri, toolbar `Add Tracker`/search/actions,
  split table, row tracker demo, dan inspector kanan dengan tab `Tracker`, `Cell`, `Cell Range`.
- `Message Template` mengikuti pola dua tabel: `Your templates` kosong dan `Public templates` dengan
  kolom `Name`, `Id`, `Variant`, `Public`, `Tracker Types`, `Action`.
- `Simcard` mengikuti pola card centered `SIM-Cards`, loaded count, search `ICCID, Name or MSISDN...`,
  table columns, dan empty state `No SIM Cards subscribed!`.

## 2026-08-13 — Created maps masuk ke Tracking Maps dan bisa dibuka

- `+ Create Map > Single Map > Save basic setup` kini membuat/menyimpan event map demo di state workspace
  dan menampilkannya di daftar `Tracking Maps`, mengikuti pola `/admin/events`.
- Event ID di row `Tracking Maps` dibuat sebagai button/link operasional. Klik event ID atau tombol `Map`
  membuka Race Control existing untuk map tersebut dengan bar konteks berisi nama dan ID event.
- Scope tetap client-side state. Persistence Supabase, URL subpath detail event, dan real event list API
  tetap belum diaktifkan pada pass ini.

## 2026-08-13 — Tracking Maps membuka event admin lengkap sebelum Race Control

- Koreksi pengguna diterima: dari daftar `Tracking Maps`, event tidak boleh hanya membuka Race Control.
  Event harus tetap memiliki pengaturan admin lengkap seperti `Basic`, `Map`, `Visualisation`,
  `Participants`, `Prediction`, `Data API`, `Sponsor`, `Leaderboard`, `Advanced`, `Passcode/Keys`,
  `Analytics`, dan `Integrations`.
- Keputusan IA: klik event ID membuka event settings tab `Basic`; tombol row `Map` membuka tab `Map`;
  tombol peserta membuka tab `Participants`; Race Control menjadi aksi eksplisit di event settings.
- Map tab dibuat map-first mengikuti attachment pengguna: toolbar base-map, route overlay, kontrol map,
  scale, dan elevation chart. `RouteStudio` existing tetap dipertahankan di bawahnya sebagai editor rute.

## 2026-08-13 — Map tab memakai right-side layer control rail

- Koreksi visual pengguna diterima: tab `Map` harus memiliki panel kanan seperti referensi, bukan hanya
  kontrol map di bawah atau panel `Add Elements` terpisah.
- Keputusan UI: panel kanan dibuat sebagai accordion operasional dengan `Tracks and Lines` expanded,
  track demo `JUARCC25_150`, aksi `Add Track`, `Remove all tracks`, serta section `Points of Interest`,
  `Splits`, `Viewport`, `External Layers`, dan `Import/Export`.
- `RouteStudio` tetap tersedia di bawah map workbench sebagai editor internal, tetapi area utama tab
  sekarang mengikuti pola map + right rail.

## 2026-08-13 — Map tab hanya memakai satu map

- Koreksi pengguna diterima: tab `Map` tidak boleh menampilkan map utama dan map `RouteStudio` kedua.
- Keputusan implementasi: render `RouteStudio` di bawah Map tab dihapus. Fungsi demo yang masih perlu
  terlihat, yaitu waypoint count, delete waypoint, dan publish version, digabung ke panel kanan
  `Tracks and Lines`.
- Untuk sementara route editing masih frontend-only state. Integrasi editing rute langsung di kanvas map
  utama akan menjadi iterasi berikutnya bila dibutuhkan.

## 2026-08-13 — Workspace memakai warna brand BHEP

- Koreksi pengguna diterima: RACEMAP-inspired layout tidak boleh membawa warna brand RACEMAP.
- Keputusan visual: Signal Red `#B42318` menjadi primary/active/route/elevation accent; hover surface
  memakai Signal Red Light; panel dan rail memakai graphite/neutral surfaces.
- Status warna tetap semantic, bukan brand accent: ongoing tetap success, upcoming memakai warning,
  finished graphite, trial amber.

## 2026-08-13 — Public Live Events mengikuti pola live maps dengan brand BHEP

- Keputusan UI: `/events` menjadi public event directory dengan section `Live Now`,
  `Starting in the next seven days`, dan archive singkat, mengikuti pola discovery live maps.
- Event card membuka route detail `/events/<slug>`; route detail memakai fullscreen map experience
  dengan event header, controls, route/checkpoint layer, participant labels, dan status update bar.
- Popup participant muncul setelah marker diklik, berisi detail rank, tracker, next checkpoint,
  distance, speed, ETA/time, weather, battery, dan track show/hide.
- Scope tetap frontend-only demo. `/public` tetap dipertahankan sebagai route kompatibilitas untuk
  public tracking engine existing.

## 2026-08-13 — Public live event tabs menjadi view aktif

- Koreksi pengguna diterima: tab `Windy`, `Leaderboard`, `Replay`, `Analytics`, dan `#Photo`
  tidak boleh hanya dekoratif.
- Keputusan implementasi: semua tab memakai state client-side di detail event publik dan berpindah
  sebagai overlay/view di atas map fullscreen yang sama.
- `Live` mempertahankan click-to-open participant popup. Tab lain menjadi frontend demo panels:
  weather layer, leaderboard table, replay timeline, analytics metrics/chart, dan geotagged photo feed.
- Real weather API, replay telemetry, analytics backend, dan photo ingestion tetap future integration.

## 2026-08-13 — Public live tabs mengikuti perilaku referensi per surface

- Koreksi lanjutan diterima: hasil inspeksi FollowMyChallenge Rhino Cup harus diterapkan, bukan hanya
  disimpan sebagai referensi.
- Keputusan UI: `Windy` dan `Replay` menjadi full map modes; `Analytics` menjadi dashboard penuh;
  `#Photo` menjadi feed sosial penuh; `Leaderboard` menjadi tab kondisional per event.
- `Rhino Cup I` menyembunyikan tab `Leaderboard`, sementara event demo lain seperti `Munich Milan Gravel 2026`
  tetap menampilkan leaderboard agar fitur existing masih bisa digunakan.
- Scope tetap frontend-only. Integrasi Windy API, replay telemetry, analytics backend, dan photo ingestion
  ditunda ke iterasi backend/production.

## 2026-08-13 — PRD v3 menjadi baseline requirement aktif

- Pengguna meminta sinkronisasi PRD karena perubahan Phase 17 sudah banyak dan PRD v2 tidak lagi
  mencerminkan bentuk produk saat ini.
- Keputusan change-control: PRD v2 tidak dihapus; dibuat PRD v3 sebagai artefak root baru
  `2026-08-13-gps-tracking-event-prd-v3.md`.
- PRD v3 menyelaraskan public navigation, Organizer Workspace, Tracking Maps, Create Map/Single Map admin,
  Trackers admin, Public Live Events, route compatibility, brand rules, acceptance criteria, risiko,
  dan batas demo-vs-production.
- Phase aktif tetap Phase 17 Development; PRD v3 menjadi baseline requirement untuk pekerjaan berikutnya.

## 2026-08-14 — Dua fasad auth diganti satu sesi Supabase Auth nyata

- `AccessPage.tsx` (`setTimeout` fasad) dan gerbang terpisah `OrganizerWorkspace.tsx`
  (`sessionStorage['org-staff']`) digantikan satu `AuthProvider`/`useAuth()` yang memakai
  `supabase.auth.signInWithPassword`/`signUp`/`onAuthStateChange` sungguhan.
- `/workspace`, `/organizer`, dan `/dashboard` (terakhir ini sebelumnya *tanpa guard sama
  sekali* meski berkomentar "Staff-only") kini memakai guard yang sama, bukan tiga jalur
  berbeda.
- Trigger `SECURITY DEFINER` baru di `auth.users` auto-provision baris `app_user` saat signup
  karena tidak ada policy INSERT untuk self-insert dari client — pola standar Supabase.
- Ditemukan dan diperbaiki race condition nyata: menandai session sebagai authenticated harus
  terjadi segera saat auth event diterima, bukan menunggu fetch profil `app_user` selesai,
  karena Supabase memicu listener sebelum promise `signUp()`/`signInWithPassword()` resolve.
- Migration belum ter-apply ke `dxjwwyklsektdmhgfvxx` — MCP connector `supabase-gps` masih
  unauthorized; advisor check dan smoke test DB nyata menyusul setelah reconnect. Detail di
  [[2026-08-14-real-supabase-auth]].
