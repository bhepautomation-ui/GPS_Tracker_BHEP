---
title: Full Project Review — 2026-08-02
type: review-report
date: 2026-08-02
phase: 17
status: NOT RELEASE READY
tags: [review, security, architecture, product, phase-17]
---

# Full Project Review — 2026-08-02

> [!danger] Kesimpulan
> Fondasi teknis dan demo kuat, tetapi produk **belum aman atau siap dipakai untuk operasi event nyata**.
> Phase 17 tetap **IN PROGRESS**. Otorisasi berbasis role, autentikasi web nyata, pemisahan data
> simulasi/live, serta QA perangkat/vendor adalah blocker sebelum Phase 18 atau release.

## Scope dan bukti

- State dan governance: `product-builder-state.json`, artefak Phase 0–17, PRD v2, change request,
  source register, dan dua vault proyek.
- Implementasi: dashboard React/Vite, mobile Expo, ingestion Node/TCP, Supabase migrations/Edge
  Functions, shared package, CI, dan skrip integration test remote.
- Validasi lokal 2026-08-02:
  - dashboard `npm run check`: PASS, 12 file / 64 test; satu lint warning non-blocking;
  - dashboard `npm run build`: PASS;
  - ingestion `npm run check`: PASS, tetapi hanya typecheck;
  - mobile `npm run check`: PASS;
  - mobile `npm run bundle:android`: PASS, 688 module / bundle 2,3 MB.
- Audit advisory dependency terbaru tidak dapat diulang: sandbox tidak dapat mengakses registry dan
  permintaan akses eksternal ditolak karena audit mengirim metadata dependency. Hasil audit lama
  tidak dianggap sebagai verifikasi 2026-08-02.

## Temuan prioritas

### P0-01 — Authorization role dapat dilewati melalui Data API

**Severity:** Critical release blocker; security confidence 10/10.

`can_access_event()` hanya memeriksa keberadaan assignment, tidak `assignment_role`. Policy berikutnya
memberi `FOR ALL` kepada setiap user authenticated yang punya assignment event. Konsekuensinya akun
`field_staff` dapat langsung membaca/mengubah data yang seharusnya khusus Admin/Race Control,
termasuk `participant_auth`, tracker/kontak, event/category, assignment, result override, dan alert.

Jalur konkret lain: pembatasan “Official hanya Super Admin” ada di RPC, tetapi akun event dapat
melewati RPC dan melakukan direct update `event_category.finalized_state` melalui REST/Data API.
Integration test saat ini hanya menguji RPC dan cross-event deny, bukan direct-table deny per role.

**Evidence:** `supabase/migrations/0006_event_scoped_rls.sql:13-21,80-99` dan
`scripts/test-remote-rls.mjs:233-319`.

**Remediation:** ganti policy `FOR ALL` dengan policy per operation dan role; cabut direct mutation
untuk tabel sensitif; paksa result/auth/assignment melalui RPC; tambah negative test untuk
`field_staff`, `operator`, `admin_event`, dan direct REST mutation/read.

### P0-02 — Race Control web belum memiliki autentikasi nyata

**Severity:** Critical product blocker.

`/login` hanya façade yang selalu menuju `/dashboard`; tidak ada `signInWithPassword`, session
restore, atau route guard pada dashboard web. Live source membutuhkan JWT staff untuk RPC/RLS,
sehingga konfigurasi live tidak menghasilkan alur login-operasi yang dapat digunakan. Organizer
workspace juga memakai `sessionStorage` dan seluruh datanya lokal/demo.

**Evidence:** `apps/dashboard/src/components/AccessPage.tsx:9-32`,
`apps/dashboard/src/App.tsx:34-45`, dan `apps/dashboard/src/components/OrganizerWorkspace.tsx:25-32`.

**Remediation:** implementasikan auth staff Supabase, bootstrap `app_user`, route guard, event/role
selection, sign-out/session expiry, lalu end-to-end test dari login sampai snapshot dan mutation.

### P0-03 — Data simulasi tampil sebagai fakta operasional pada kondisi kosong/gagal

**Severity:** Critical safety/UX blocker.

Mobile menampilkan fallback fiktif “BIB 101 · Rina Putri”, progres 42%, 18,6 km, status Connected,
waktu tetap, dan checkpoint fiktif ketika snapshot participant tidak tersedia. Live dashboard juga
memakai nama event demo hardcoded dan menerjemahkan frame live `paused` menjadi “Idle”. Ini melanggar
prinsip PRD “safety-first, bukan false certainty”.

**Evidence:** `apps/mobile/App.tsx:196-231`, `apps/dashboard/src/components/DashboardHeader.tsx:4-30`,
dan `apps/dashboard/src/data/SupabaseDataSource.ts:25,98-103`.

**Remediation:** data demo hanya boleh berada di mode demo eksplisit; live/production wajib memakai
loading, empty, stale, unauthorized, dan error state tanpa angka/identitas fiktif. Event name dan
connection state harus berasal dari snapshot/session nyata.

### P0-04 — Stored XSS pada popup Leaflet

**Severity:** High; security confidence 9/10.

Nama peserta, BIB, kategori, route, dan checkpoint dari database dimasukkan ke `bindPopup()` sebagai
string HTML. Leaflet mengisi string tersebut melalui `innerHTML`; nilai import CSV seperti
`<img src=x onerror=...>` dapat mengeksekusi JavaScript ketika marker dibuka pada origin dashboard
atau public map, termasuk potensi pencurian sesi staff.

**Evidence:** `apps/dashboard/src/components/MapWorkspace.tsx:44-48,70-72`,
`apps/dashboard/src/components/PublicTrackingPage.tsx:101-115`; Leaflet
`node_modules/leaflet/src/layer/DivOverlay.js:280`.

**Remediation:** berikan `HTMLElement` dengan `textContent`, atau escape semua field sebelum membuat
popup. Tambah regression test payload HTML pada tracker/route/checkpoint.

### P0-05 — Scope MVP tidak konsisten dan berubah tanpa change control yang menutup konflik

PRD v2 menetapkan aplikasi mobile peserta dan mode panitia lapangan sebagai MVP P0. Phase 5
memindahkannya ke Should Have dan Phase 15 memberi `MOB-01/MOB-02` prioritas P1; Phase 16 baru
menjadwalkannya setelah M4. Tidak ada Change Request yang mengubah klasifikasi P0 PRD secara tegas.

**Evidence:** PRD v2 bagian 9.1, `Phase-05-MVP-Scope.md:17-22`, dan
`Phase-15-Development-Backlog.md:36-37`.

**Remediation:** putuskan satu baseline: kembalikan mobile ke P0 atau buat Change Request yang
menjelaskan dampak requirement, layar, API, timeline, risiko, serta definisi MVP baru.

### P1-01 — Beberapa gate pra-development dinyatakan PASS tanpa memenuhi format SOP

- Phase 11 tidak mendefinisikan field/type/required/PK/FK/validation/index per entitas dan ERD/schema
  lengkap sebagaimana gate Data Model.
- Phase 12 hanya memiliki tabel endpoint ringkas; tidak ada request/response schema, validation,
  error code, dan rate limit per endpoint. Banyak path dokumen juga berbeda dari RPC/Edge Function
  yang benar-benar diimplementasikan.
- Phase 14 belum menjalankan usability test representatif; observation sheet dan feedback summary
  aktual tidak ada, tetapi fase dilanjutkan.

**Remediation:** lakukan reconciliation artefak tanpa mundur fase operasional: tandai gap, update
kontrak sesuai implementasi, dan jadikan usability evidence sebagai blocker Phase 18/19.

### P1-02 — Integritas relasi lintas-event belum ditegakkan database

`tracker.event_id` dan `tracker.event_category_id`, `operational_alert.event_id/tracker_id`,
`chat_thread.event_id/tracker_*`, serta `checkpoint_progress.tracker_id/checkpoint_id` dapat menunjuk
event berbeda. RPC tertentu memvalidasi relasi, tetapi direct table writes dan migrasi/import lain
tidak seluruhnya menjamin invariant ini.

**Remediation:** tambah composite key/FK atau constraint trigger untuk same-event invariant dan test
negative pada seluruh write path.

### P1-03 — Quality gate berat di dashboard, tipis di sistem lainnya

- Dashboard: 64 test dan build sehat.
- Ingestion: CI hanya typecheck; parser, stream fragmentation, ordering, auth, duplicate, reject, dan
  reconnect tidak diuji otomatis.
- Mobile: CI hanya typecheck + Android export; tidak ada unit/component/E2E, iOS build, permission,
  background task, secure-session, offline queue, atau physical-device test.
- Database/Edge Function: remote script monolitik tidak berjalan di CI dan tidak menguji matrix role
  direct Data API.
- Shared package tidak memiliki tsconfig/test/build dan tidak dikonsumsi sebagai kontrak lintas app.

### P1-04 — Ingestion belum production-grade

Adapter vendor nyata belum tersedia. Handler `data` async dapat menjalankan beberapa persist secara
concurrent sehingga urutan commit tidak dijamin; buffer `pending` tidak dibatasi; payload invalid
dari parser hilang tanpa reasoned reject. Tidak ada retry queue/backpressure/health endpoint.

### P2-01 — Dokumentasi sumber kebenaran tidak sinkron

README masih menyatakan Phase 6 dan mobile scaffold; `supabase/README.md` hanya mengenal migration
0001–0002; `knowledge/Context/Current-State.md` mencampur snapshot 4/21/28 Juli dengan update 31 Juli
dan next step Phase 7, sedangkan state kanonik sudah Phase 17. Dua vault dipertahankan, tetapi
informasi “current” yang saling bertentangan meningkatkan risiko keputusan salah.

## Kekuatan proyek

- Pemisahan simulation/live melalui `TrackerDataSource` adalah fondasi yang baik.
- Dashboard domain/simulation mempunyai test yang cukup matang dan production build sehat.
- Boundary service-role tidak ditemukan pada client; secret file tidak ter-track.
- Public projection, participant JWT `app_metadata`, credential device hash, idempotency, dan
  migration audit menunjukkan perhatian keamanan yang baik, walau role-policy masih harus diperbaiki.
- Obsidian governance, change request, source register, dan Graphify memberi traceability yang kuat
  setelah sumber kebenaran dirapikan.

## Urutan perbaikan yang disarankan

1. Tutup P0-01: role-aware RLS, revoke direct sensitive CRUD, matrix integration tests.
2. Tutup P0-03 dan P0-04: hapus false live data dan stored XSS.
3. Implementasikan auth/route guard Race Control web dan organizer persistence minimum.
4. Rekonsiliasi scope PRD/backlog melalui Change Request; selaraskan API/data-model docs.
5. Tambah test ingestion, mobile, Edge Function, migration/RLS ke CI.
6. Pilih vendor GPS dan lakukan field/slow-network/160-tracker performance test.
7. Baru jalankan Phase 18 QA; setelah itu hosting, monitoring, backup/restore, rollback, legal, dan
   UAT di Phase 19.

## Status review

```text
PHASE: 17 — Development
STATUS: IN PROGRESS — NOT RELEASE READY
COMPLETED: repository, governance, architecture, code, security boundary, tests, dan release gaps direview.
WARNINGS: dependency advisory terbaru tidak dapat diverifikasi; remote database tidak dimutasi/dites ulang.
BLOCKERS: role authorization bypass; web auth tidak nyata; false live data; stored XSS; vendor/field/QA/release evidence belum lengkap.
ASSUMPTIONS: product-builder-state.json tetap state transisi kanonik; demo organizer memang non-production.
OPEN QUESTIONS: baseline MVP mobile; granular permission matrix; vendor GPS; hosting/monitoring/backup owner.
NEXT PHASE: tetap Phase 17 sampai P0 selesai; Phase 18 belum boleh dimulai.
```

Graphify berhasil disinkronkan setelah review: 2.124 node, 3.531 edge, 180 komunitas. Warning versi
tetap ada: skill 0.9.23 lebih baru daripada CLI/package 0.8.18.

## Terkait

- [[Phase-17-Development]]
- [[Security-Audit-2026-07-28]]
- [[Phase-17-Verification-2026-07-28]]
- [[2026-08-02-full-project-review]]
