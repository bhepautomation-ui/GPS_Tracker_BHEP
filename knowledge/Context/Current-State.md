---
title: Current State — Snapshot Kondisi Terkini
type: context
tags: [context, snapshot, source-of-truth]
updated: 2026-08-14
---

# 📍 Current State

> [!important] Sumber kebenaran kondisi project.
> Baca ini **tiap mulai sesi**. Update ini **tiap akhir sesi**.

## Sesi 2026-08-14 (Real Supabase Auth — dua fasad diganti satu sesi nyata)

Session log lengkap: `../../obsidian-vault/Sessions/2026-08-14-real-supabase-auth.md`.
Menutup item Critical prioritas teratas di bawah: **auth web nyata**. `AccessPage.tsx`
(fasad `setTimeout`) dan gerbang terpisah `OrganizerWorkspace.tsx`
(`sessionStorage['org-staff']`) diganti satu `AuthProvider`/`useAuth()` (`lib/auth.tsx`, baru)
yang memakai `supabase.auth.signInWithPassword`/`signUp`/`onAuthStateChange` sungguhan.
`/workspace`, `/organizer`, dan `/dashboard` (sebelumnya **tanpa guard sama sekali** meski
berkomentar "Staff-only") kini memakai guard yang sama. Migration baru
(`20260814090000_add_app_user_signup_trigger.sql`) menambah trigger `SECURITY DEFINER` di
`auth.users` untuk auto-provision baris `app_user` saat signup. **Bug nyata ditemukan &
diperbaiki**: race condition di mana session ditandai authenticated baru setelah fetch profil
`app_user` selesai — Supabase asli memicu `onAuthStateChange` sebelum promise `signUp()`/
`signInWithPassword()` resolve, jadi route guard bisa sempat lihat `session: null` dan
memantulkan user balik ke `/login` tepat setelah sign-in sukses. Diperbaiki: tandai `session`
segera saat auth event diterima, `appUser` menyusul async. **Verifikasi**: `npm run check`
73/73 test PASS, `npm run build` PASS. **Belum bisa diverifikasi**: apply migration ke
`dxjwwyklsektdmhgfvxx` — MCP connector `supabase-gps` masih *Unauthorized*; advisor security
check dan smoke test signup/login nyata terhadap DB menyusul setelah reconnect. Commit
`2e19d9b`. Scope sengaja tidak menyentuh RLS anon-read `/public`/`/events` maupun
`event_staff_assignment`/`can_access_event()` role-aware RLS — keduanya backlog terpisah.

## Sesi 2026-08-14 (Graphify re-sync — lanjutan yang terputus rate-limit)

Session log lengkap: `../../obsidian-vault/Sessions/2026-08-14-graphify-resync-post-prd-v3.md`.
Melanjutkan `/graphify . --update` yang terputus 429 di sesi sebelumnya, mencakup delta sejak
sync 2026-08-13 (dokumentasi PRD v3 dari Codex + komponen dashboard baru `RaceControl.tsx`/
`SiteNav.tsx`/`TrackersPage.tsx` yang sudah dikomit `be655cc`). **Sempat terblokir dua lapis
safety**: (1) `graphify.export.to_json()` menolak node count turun 2.407→2.207 (potensi data
loss), (2) harness Claude Code memblokir `force=True` tanpa otorisasi eksplisit. Investigasi
manual node-diff membuktikan 233/235 node "hilang" adalah dedup sah (replacement dengan
`source_file` sama sudah ada di graph lama juga); 2 sisanya (stale path
`Release-Readiness-Checklist.md`) tetap terwakili 14 node lain. User meng-otorisasi
force-write via AskUserQuestion → merge selesai. **Hasil akhir: 2.207 node / 3.155 edge /
183 komunitas** (naik dari 182 antar dua run `cluster()` — non-determinism ringan, tapi
diverifikasi tidak ada label fallback generik "Community N" di output akhir; 183 komunitas
semua dapat label plain-language manual, tanpa subagent tambahan sesuai preferensi hemat
kuota). `manifest.json` di-refresh penuh (242 file, drop entri `.agents/skills` basi),
`graph.html`/`GRAPH_REPORT.md` ter-regenerasi, temp file `.graphify_*` dibersihkan. Tidak ada
perubahan kode — murni maintenance graph. **File berubah belum dikomit**: `graphify-out/
{graph.json, GRAPH_REPORT.md, graph.html, manifest.json, cost.json}` — menunggu izin user.

## Sesi 2026-08-13 (Codex sebagai eksekutor — PRD v3 + Create Map/Trackers/Live Events)

**Eksekutor:** Codex (bukan Claude Code) menjalankan implementasi sepanjang 2026-08-13; sinkronisasi
ini hanya membaca hasilnya. Session log lengkap: `../../obsidian-vault/Sessions/2026-08-13-prd-v3-implementation-sync.md`
+ 14 catatan sesi granular lain di `obsidian-vault/Sessions/2026-08-13-*.md` (Create Map basic/tabbed/
type-modal/admin-parity, map right-layer-panel, map/Route Studio merge, Trackers admin parity, public
Live Events tabs/frontend/reference-parity, workspace brand color pass, referensi FollowMyChallenge/Rhino).

**PRD naik ke v3** (`../../2026-08-13-gps-tracking-event-prd-v3.md`, status `implementation-aligned-draft`,
SHA-256 `a42a6d4580d905526515b0287808eedb9a2c2c6b3094a1558f1cb15cf412e2a6`) via
[[CR-006-prd-v3-implementation-sync]] — PRD v2 (`SRC-003`) jadi historical reference, disuperseded.
PRD v3 mendokumentasikan bentuk produk yang **sudah terimplementasi**, bukan menambah scope baru:
navigasi publik 4-menu, `Organizer Workspace` top-nav, `Tracking Maps` list + event settings + Race
Control sebagai aksi eksplisit, `+ Create Map` → `Create New Tracking Map` + `Single Map` admin
tab-based, `Trackers` admin (tracker management + message templates + SIM cards), `/events` direktori
publik + detail dengan tab `Live/Windy/Leaderboard/Replay/Analytics/#Photo`, brand Signal Red/graphite
(bukan aset RACEMAP/FollowMyChallenge — eksplisit non-goal "menyalin brand/logo/aset visual").
**PRD v3 eksplisit BUKAN klaim production-ready**: sebagian besar rebaseline masih demo/client-side,
belum terhubung ke auth/API/storage/billing/weather-provider/replay-telemetry/analytics/photo-ingestion
nyata (lihat §5 Non-Goals PRD v3).

**Graphify**: di-sync ulang berkali-kali sepanjang hari (20 snapshot `graphify-out/2026-08-13*`
untracked), run terakhir 10:51 → **2.407 node / 3.903 edge / 207 komunitas**, `graphify-out/`
kanonik sudah mutakhir — tidak ada source/vault yang lebih baru dari run ini, tidak perlu re-run.

**Governance turut diperbarui oleh Codex**: `obsidian-vault/00 Project Hub.md`, `02 Source Register.md`
(SRC-003 status berubah), `Logs/Decision Log.md`, `Phases/Phase-06-PRD.md` (tandai PRD v3 sebagai
baseline aktif), `product-builder-state.json` (masih `current_phase: 17`, tidak transisi fase).

**Terverifikasi 2026-08-13 (Claude):** `npm run check` dashboard PASS — **72 test**, 1 warning
Fast Refresh non-blocking (naik dari 71 test sesi 08-12, konsisten dengan penambahan Map/Route
Studio panel kanan). `npm run build` PASS (bundle utama 506 kB, sudah di atas ambang 500 kB —
pertimbangkan code-splitting/`manualChunks` bila naik lagi). Klaim "documentation sync only" di
session note Codex **akurat untuk task PRD v3 itu sendiri**, tapi working tree masih membawa
perubahan kode dashboard signifikan dari sesi-sesi sebelumnya (Create Map, Trackers admin, dst.)
yang juga belum dikomit — semuanya lulus verifikasi, jadi aman digabung dalam commit berikutnya.

## Sesi 2026-08-12 (App Review + Navigation/Workspace Rebaseline)

Session log lengkap: `../../obsidian-vault/Sessions/2026-08-12-app-review.md`.
**Review**: dashboard `npm run check` 67→71 test PASS di seluruh increment, build PASS,
mobile/ingestion check PASS. **Temuan masih terbuka** (belum ada perbaikan sejak 2026-08-02):
Critical — `can_access_event()` masih abaikan `assignment_role` (RLS belum role-aware); web
auth (`/login`, `/signup`, `/organizer`) masih façade, `/dashboard` belum ada route guard nyata.
High — profil mobile peserta masih hardcode (`Rina Putri · BIB 101`) saat snapshot kosong/beda;
`/public?event=...` live mode kepasangan ke source mode Race Control, fallback ke demo kecuali
`VITE_RACE_CONTROL_EVENT_ID` juga live. **Sudah membaik**: popup Leaflet XSS fixed
(`popupContent()` pakai text-node DOM), mobile home/route tak lagi tampilkan progress palsu.
**Implementasi setelah review**: navigasi publik 4-item (Features/GPS Trackers/Live Events/Sign
up-Log in) + `/trackers` katalog + `/events` direktori; alur sign-in dipindah ke `/workspace`
(RACEMAP-inspired: top nav, daftar Tracking Maps, search/filter, sidebar usage, Get Help tab) —
`RaceControl`/`RouteStudio`/registry/device-fleet dipakai ulang, bukan dibangun ulang. Skill
`frontend-design` terpasang untuk polish visual (public-facing boleh brand-forward, Organizer
Workspace tetap utilitarian, Race Control tetap map-first/rendah-distraksi). **Graphify** sudah
di-sync 3× sesi ini (terakhir 2,194 node / 3,700 edge / 190 komunitas, `graphify-out/` terkini) —
tidak perlu re-run, tidak ada perubahan source/vault sejak sync terakhir. **Catatan governance**:
14+ commit lokal termasuk sesi ini **belum di-push**; banyak file (komponen baru, vault, 3 folder
snapshot `graphify-out/2026-08-12*`) masih uncommitted.

## Review kanonik 2026-08-02

State governance kanonik adalah **Phase 17 — Development: IN PROGRESS**, bukan Phase 7. Review
menyeluruh terbaru ada di `../obsidian-vault/Reports/Full-Project-Review-2026-08-02.md`.
Proyek belum release-ready: RLS belum membatasi `assignment_role`, auth web masih façade, data demo
dapat tampil sebagai live/participant truth, popup Leaflet berisiko stored XSS, dan vendor/field/QA
belum selesai. Next step prioritas adalah role-aware RLS + negative direct-Data-API tests, lalu
auth web nyata dan pemisahan tegas demo/live.

## Ringkasan
Knowledge base lengkap + **fondasi kode jalan** + **schema DB sudah LIVE di Supabase**.
Ketiga app ter-scaffold & terverifikasi — `dashboard` (Vite+React+Leaflet, `npm run build` ✓),
`ingestion` (Node TCP adapter, typecheck ✓), `mobile` (Expo SDK 57, typecheck ✓).
**Sesi ini (apply migration):** `0001_init` & `0002_data_retention` **ter-apply ke project asli
`dxjwwyklsektdmhgfvxx`** via `mcp__supabase-gps__apply_migration`. 16 tabel GPS + postgis/pg_cron
+ cron purge (03:00 UTC) aktif. ⚠️ Sempat ada **guard salah-project**: MCP awalnya cuma expose
akun lain (`lwconvafpleolowntqet` = R_event_Management RFID **produksi**) — TIDAK di-apply ke situ;
user reconnect `supabase-gps` dulu. Lihat [[2026-07-04-apply-migration]].
**Advisor keamanan** menyisakan PR untuk 0003 (lihat bagian ⚠️ di bawah).

**Audit lokal 2026-07-21:** source code belum bertambah sejak scaffold 4 Juli. Build dashboard
dan typecheck ingestion/mobile masih lolos, tetapi aplikasi belum terhubung karena semua `.env`
belum ada. `npm run start` ingestion gagal pada Node 22 karena masih memakai `tsx` lewat flag
`--loader`; script perlu diganti ke mekanisme `tsx`/`--import`. Verifikasi ulang Supabase cloud
belum berhasil karena konektor sesi audit tidak memiliki izin ke project. Lihat
[[2026-07-21-audit-status-implementasi]].

**Desain 2026-07-21:** scope tahap pertama disepakati sebagai demo internal dashboard desktop
dengan 20–30 tracker simulasi, kontrol waktu/insiden/reset, monitoring live, workflow alert, KPI,
dan design language sebagai acuan React Native. Pendekatan menggunakan simulator lokal di balik
data-source adapter. Spesifikasi sudah disetujui dan implementation plan 12 task sudah tersedia;
lihat [[2026-07-21-desain-demo-dashboard-simulasi]] dan
[[2026-07-21-rencana-implementasi-demo-dashboard]].

**Sesi 2026-07-22 (RLS 0003 + vertical slice):** [[0003_rls_policies]] ter-apply ke
`dxjwwyklsektdmhgfvxx` — enable RLS `app_user`, helper `is_staff()`/`current_app_role()`,
policy panitia (`is_staff()` full), **demo anon read-only** 4 tabel realtime, trigger
`apply_participant_progress` (auto-start/finish + `final_time_seconds` + `rank_in_category`),
auto-DNS cron. Advisor: semua temuan yang bisa ditindak **ditutup** (termasuk 0028/0029 RPC
exposure via revoke-from-role eksplisit); sisa hanya milik PostGIS + WARN intentional helper.
Policy peserta **ditunda** ([[ADR-002-rls-auth-model]]). **Vertical slice TERBUKTI**: seed
Jakarta UCC + 3 device → simulator kirim titik via gateway → 22 titik/3 tracker di DB, ranking
benar (BIB102 rank1, BIB101 rank2); dashboard subscribe `location_update` + marker gerak
(`build` ✓). Lihat [[2026-07-22-rls-policies-vertical-slice]].

**Sesi 2026-07-22 (fix runtime + .env):** dua temuan audit 21 Juli ditutup.
(1) `apps/ingestion/package.json` script `start` diperbaiki `node --loader tsx` → `tsx src/index.ts`
(Node 22 drop `--loader`); smoke-test TCP :5055 dry-run lolos. (2) URL + anon key diambil langsung
dari MCP `supabase-gps` → `.env` dashboard & mobile terisi penuh, `.env` ingestion terisi URL.
Sisa satu blocker: `SUPABASE_SERVICE_ROLE_KEY` (secret, tidak diekspos MCP) harus diambil user.
Lihat [[2026-07-22-fix-ingestion-runtime-env]].

**Sesi 2026-07-31 ([[CR-004-demo-experience]] — demo experience, Increment 0–8 SELESAI):** brainstorm
disepakati → demo stakeholder yang bisa diklik, satu `SimulationEngine` bersama lintas permukaan (SPA
`pushState`). Increment: (0) SPA shell + engine bersama, (1) fasad auth, (2) scenario ultra fiktif
generik "Meridian Divide" (point-to-point, 6 CP + Finish, Solo/Pairs/Crew, elevasi), (3) kartu detail
kaya (`trackerDetail` pure), (4) grafik elevasi SVG, (5) leaderboard core, (6) public map demo (engine
bersama + privasi rounding), (7) frame HP peserta + darurat round-trip lintas-view, (8) leaderboard
splits per-CP + panah ↑↓. Dashboard `npm run check` PASS (**49 test**) + build PASS di tiap increment.
Design doc: `docs/plans/2026-07-31-demo-experience-design.md`. **Ditunda (jujur):** trail Show/Hide,
Compare side-by-side, uji jaringan lambat nyata. 14 commit lokal (Phase 7–17 + graphify + 9 demo) —
**belum di-push** kecuali diminta.

**Sesi 2026-08-01 ([[CR-005-organizer-workspace]] — Organizer Workspace demo, via executing-plans):**
plan organizer route+device dieksekusi **demo-first** (shared engine, **nol migrasi DB**; migrasi =
file review-only). `/organizer`: gerbang staff sign-in fasad, Overview (`organizerSummary`), **Route
Studio** (editor waypoint Leaflet draggable + import GPX `parseGpx` + draft→publish versi), **Participant
Registry** (form + CSV hitung akurat), **Device Fleet** (inventory + assign/unassign, guard duplikat/
konflik — `domain/roster.ts`), **Readiness**. Review pengguna ditindak (guard, drag, CSV count,
unassign) + governance (CR-005, session note, SRC-059). Dashboard check PASS (**64 test**) + build PASS.
**Ditunda (track backend nyata):** auth Supabase/RLS route guard, persistence, `route_version`/
`event_device_inventory`/RPC/RLS/bucket GPX, wiring publish→active route live. Lihat
[[2026-08-01-organizer-workspace-demo]].

## ✅ Sudah Selesai
- Repository Git aktif dan baseline project sudah dipublikasikan ke
  `https://github.com/bhepautomation-ui/GPS_Tracker_BHEP` pada branch `main` (2026-07-21).
- Aturan project ditetapkan $\rightarrow$ `CLAUDE.md`
- Sistem konteks Obsidian (vault `knowledge/`) & visualisasi graph diaktifkan.
- Sinkronisasi spesifikasi PRD ke Obsidian vault:
  - Pemutakhiran [[Project-Overview]] dengan detail event Jakarta UCC dan target MVP.
  - Sketsa rancangan diagram dan deskripsi [[Architecture]].
  - Penambahan istilah domain spesifik bersepeda pada [[Glossary]].
  - Pembuatan keputusan stack teknis utama di [[ADR-001-tech-stack-mvp]].
  - Penyusunan catatan spesifikasi komponen: [[Dashboard-UI]], [[Mobile-App]], [[Device-Ingestion-Adapter]], dan [[Supabase-Backend]].
- Log sesi pemrosesan PRD: [[2026-07-04-proses-prd]]
- **Kerangka monorepo** (`apps/dashboard`, `apps/mobile`, `apps/ingestion`,
  `supabase/`, `packages/shared`) + README + `.gitignore`.
- **Schema DB Supabase**: `supabase/migrations/0001_init.sql` (postgis, ENUM, 15 tabel
  core/telemetri/alert/chat, index, publikasi Realtime, enable RLS) &
  `0002_data_retention.sql` (pg_cron purge 30 hari). Log: [[2026-07-04-scaffolding-db]].
- **✅ Migration ter-APPLY ke project asli `dxjwwyklsektdmhgfvxx`** (16 tabel + postgis/pg_cron
  + cron purge 03:00 UTC). Migrasi remote: `0001_init`, `0002_data_retention`.
  Log: [[2026-07-04-apply-migration]].
- **Scaffold 3 app** (monorepo self-contained, npm) — semua build/typecheck lolos:
  - `apps/dashboard`: Vite+React+TS, dark-mode shell, Leaflet dark tiles @ Antasari Place,
    `lib/supabase.ts` (null-safe). `npm run dev` (port 5173).
  - `apps/ingestion`: Node TS TCP gateway :5055 + adapter pattern (`jsonTestAdapter`) +
    logika backfill (delay>15s), dry-run bila `.env` kosong.
  - `apps/mobile`: Expo SDK 57 / RN 0.86 / React 19, landing 2-mode + consent.
  - `packages/shared`: tipe & konstanta domain. Log: [[2026-07-04-scaffold-apps]].

## 🔄 Sedang Berjalan
- `.env` dashboard & mobile **terisi** (URL + anon key dari MCP). `.env` ingestion terisi URL,
  `SUPABASE_SERVICE_ROLE_KEY` masih kosong → ingestion jalan mode DRY-RUN.
- Dashboard Task 1–5 sudah dikomit: tooling/design shell, domain/geometri/selectors, simulator
  deterministik 25 tracker, data-source/provider, dan marker bergerak. Trigger insiden dan workflow
  alert penuh belum dibuat.
- Mobile masih landing page; tombol login, tracking lokasi, peta, warning, chat, dan checkpoint belum aktif.
- Ingestion baru memakai `jsonTestAdapter`; adapter protokol perangkat nyata belum dipilih/dibuat.
- ~~`npm run start` ingestion gagal di Node 22 (`--loader`)~~ → **FIXED** 2026-07-22
  (`tsx src/index.ts`), smoke-test TCP dry-run lolos. Lihat [[2026-07-22-fix-ingestion-runtime-env]].
- MCP `supabase-gps` berfungsi lagi (2026-07-22): dipakai ambil URL + anon key. Konektor sempat
  tak berizin saat audit 21 Juli, kini pulih.
- Project target: **`dxjwwyklsektdmhgfvxx`** (ap-southeast-2) → **schema LIVE** (16 tabel, **3 migrasi**:
  0001, 0002, 0003). `.env` ingestion terisi `service_role` → ingestion menulis nyata (bukan dry-run).
- ⚠️ **Catatan MCP:** ada 2 server Supabase. `supabase-gps` = project GPS (BENAR).
  `claude.ai Supabase` (bila muncul) = akun lain, hanya punya `lwconvafpleolowntqet`
  (**R_event_Management RFID produksi** — JANGAN apply schema GPS ke sini). Selalu pakai `supabase-gps`.
- Graphify re-sync **2026-07-31** (incremental, per-chunk 1-agent-at-a-time atas 120 file berubah:
  94 code via AST + 24 doc via 2 subagent sekuensial). **Pembersihan penting:** run graphify
  sebelumnya diam-diam men-scan `.agents/skills/` (dok skill vendor) → menyuntik **2.133 node noise**
  + 823 duplikat label ke graph. `.agents/` kini ditambahkan ke `.graphifyignore` dan node-node itu
  di-purge. Angka lama "3.309/3.851 node" **terpolusi** — graph project bersih sebenarnya
  **1.658 node / 2.138 edge / 167 komunitas**. Output kanonik di `graphify-out/`
  (`graph.html`, `graph.json`, `GRAPH_REPORT.md`). God node: Decision Log, PRD v2, Phase 17 Result
  Publication Security, `SupabaseDataSource`, `SimulationEngine`. Node baru `routesToGpx`/GPX export ter-index.

## ⏭️ Next Step (untuk sesi berikutnya) — refresh 2026-08-14 (setelah auth web nyata)
-1. ✅ **SELESAI (2026-08-14)** — verifikasi Codex "documentation sync only" sudah dilakukan
    sesi 2026-08-13 (`npm run check`/`build` PASS); tidak perlu diulang.
0. ✅ **SELESAI (2026-08-14)** — auth web nyata: `/login`/`/signup` bikin session Supabase asli
   (email+password), route guard di `/dashboard`, `/workspace`, `/organizer`. Lihat sesi
   "Real Supabase Auth" di atas. **Migration belum di-apply ke remote** (MCP connector
   unauthorized) — apply + advisor check + smoke test DB nyata masih pending.
   **Prioritas Critical sisa:** role-aware RLS (`can_access_event()` harus cek
   `assignment_role`, bukan sekadar event-assigned).
1. **Prioritas High:** hapus fallback identitas mobile hardcode saat snapshot kosong/beda;
   lepas ketergantungan `/public` live-mode dari source mode Race Control (harus independen per
   event, bukan lewat `VITE_RACE_CONTROL_EVENT_ID` bersama).
2. **Medium:** hapus/hubungkan `RaceControl.tsx` yang masih untracked & tak dipakai kalau memang
   redundan dengan shell dashboard di `App.tsx`; tes parser/socket/auth/idempotency + backpressure
   untuk ingestion.
3. Item lama di bawah ini (Phase 7 IA dst.) sudah **selesai** per `obsidian-vault/00 Project Hub.md`
   (Phase 0–16 PASS, Phase 17 Development IN PROGRESS) — daftar berikut disisakan sebagai arsip
   histori, jangan dipakai sebagai rencana aktif.
0. ✅ **SELESAI** — spesifikasi demo disetujui dan implementation plan dibuat.
1. ✅ **Task 1–5 SELESAI** — Jalur B. M0+M1 (tooling + shell, [[2026-07-22-dashboard-shell-task-1-2]])
   + **M2 Simulation Core** ([[2026-07-28-dashboard-simulation-engine-task-3-5]]): domain/geometri/
   selectors, engine deterministik 25 tracker, TrackerDataSource + DashboardProvider. **Marker
   bergerak** live (tanpa backend), 22 test hijau. Injection point `SupabaseDataSource` siap.
2. **FASE AKTIF BERIKUTNYA:** Phase 7 — Information Architecture. Selesaikan sitemap, navigasi,
   hierarki halaman, role/access, module map, hubungan halaman, dan content hierarchy.
3. **Coding ditahan:** Task dashboard 6–12 baru dilanjutkan setelah fase perencanaan inti
   Phase 7–16 selesai sesuai SOP AI Product Builder.
4. ✅ **SELESAI (2026-07-22)** — konektor Supabase pulih; runtime ingestion & `.env` diperbaiki.
   Sisa: user tempel `service_role` ke `apps/ingestion/.env` untuk keluar dari mode DRY-RUN.
5. ✅ **SELESAI (2026-07-22)** — [[0003_rls_policies]]: RLS panitia + demo-anon, trigger
   auto-start/finish + `final_time_seconds`/`rank_in_category`, auto-DNS cron, advisor ditutup.
   Policy peserta ditunda ([[ADR-002-rls-auth-model]]).
6. ✅ **SELESAI (2026-07-22)** — vertical slice realtime terbukti (seed Jakarta UCC → ingestion →
   dashboard marker gerak). Lihat [[2026-07-22-rls-policies-vertical-slice]].
7. **Setelah planning gate:** ganti `demo_anon_read` → policy authenticated-panitia + login dashboard;
   integrasi panel alert/metrics; lanjut backlog 12-task demo dashboard.
8. **Kemudian:** ADR mekanisme JWT peserta → policy peserta; adapter protokol perangkat nyata (ADR-003).
   Catatan: trigger belum set `is_backfill` (sudah di-set di ingestion saat insert) — cek konsistensi.

## ✅ Temuan Advisor Keamanan — DITUTUP di [[0003_rls_policies]] (2026-07-22)
- ✅ `app_user` RLS enabled + policy self-read/super_admin.
- ✅ `purge_expired_event_data`: revoke execute (dari public) + `search_path` fixed.
- ✅ 15× `rls_enabled_no_policy`: policy panitia + demo-anon ditambahkan.
- ✅ 0028/0029 RPC-exposure fungsi baru: revoke EXECUTE eksplisit dari anon/authenticated
  (default-privileges Supabase auto-grant; revoke-from-public saja tak cukup).
- ⏸️ Sengaja diterima (bukan milik kita / intentional): `spatial_ref_sys` RLS &
  `postgis in public` (extension), `st_estimatedextent` (internal PostGIS),
  WARN authenticated-executable pada `is_staff()`/`current_app_role()` (perlu utk RLS).

## ⚠️ Blocker / Keputusan Menunggu User
- ~~**`SUPABASE_SERVICE_ROLE_KEY`**~~ → **TERISI** 2026-07-22 (user paste; ditulis ke
  `apps/ingestion/.env`). Ingestion menulis nyata ke DB, terverifikasi via vertical slice.
- ~~**Akses konektor Supabase** (audit 21 Juli `no permission`)~~ → konektor `supabase-gps` kembali
  berfungsi 2026-07-22 (`get_project_url`/`get_publishable_keys` sukses ke `dxjwwyklsektdmhgfvxx`).
- Layout monorepo sudah diputuskan: **self-contained per app, npm** (ACC user).
