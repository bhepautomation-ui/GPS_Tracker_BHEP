---
title: Phase 09 — Wireframe Specification
type: product-phase
phase: 9
phase_name: Wireframe Specification
status: PASS
next_phase: 10
requires_human_approval: false
updated: 2026-07-28
tags: [product-builder, phase-09, wireframe, pass]
---

# Phase 09 — Wireframe Specification

> [!success] Gate result: PASS
> Setiap layar yang diperlukan oleh flow P0 memiliki spesifikasi sebelum desain visual dimulai.
> Fase berikutnya adalah [[Phase-10-System-Design]].

## Konvensi bersama

- Sumber: PRD v2, [[Phase-07-Information-Architecture]], dan [[Phase-08-User-Flow]].
- Semua surface internal menampilkan event aktif, timezone, status koneksi, serta status event.
- Status tidak boleh bergantung pada warna saja; harus selalu ada label/ikon/teks.
- Loading memakai skeleton; error menjelaskan aksi pemulihan; empty state membedakan “belum ada”
  dari “tidak berhak melihat”; data public selalu berasal dari projection/privacy policy.

## S-01 — Event List dan Event Creation

**Pengguna/entry:** Super Admin dari sign-in atau event switcher. **Tujuan:** memilih, membuat,
atau mengarsipkan event.

- **Komponen/data:** tabel/kartu event, status lifecycle, tanggal, lokasi, owner, search, filter,
  CTA “Buat event”, dan menu archive.
- **Aksi:** buka workspace event; buat event Draft; archive bila berwenang.
- **Validation/state:** nama, timezone, dan periode wajib; empty memberi CTA; loading skeleton;
  error memuat retry; archive meminta konfirmasi dan alasan.
- **Destination:** Setup workspace untuk event baru; Race Control atau Setup sesuai lifecycle untuk
  event yang dipilih.

## S-02 — Event Setup Workspace

**Pengguna/entry:** Super Admin/Admin Event dari Event List atau workspace Draft. **Tujuan:**
menyelesaikan konfigurasi event melalui tab terarah.

- **Komponen/data:** sidebar/tab Profile & Lifecycle, Categories, Routes, Checkpoints/COT,
  Participants, Team Access, Visibility/Public, Alert Rules; setup checklist dan audit summary.
- **Aksi:** simpan draft, buka detail tab, lihat item pemblokir, pindah ke Device Preparation atau
  Simulation saat lengkap.
- **Validation/state:** perubahan Live memerlukan alasan/audit; checklist empty menunjukkan
  item belum dikonfigurasi; loading per tab; error menyimpan perubahan lokal bila aman dan retry.
- **Destination:** layar spesialis S-03/S-04, Device Preparation S-05, atau Race Control S-07.

## S-03 — Route, GPX, Checkpoint, dan COT Editor

**Pengguna/entry:** Admin Event dari tab Routes/Checkpoints. **Tujuan:** membuat route version
yang dapat dipakai category dan operasi lapangan.

- **Komponen/data:** upload GPX, peta preview, validation result, daftar route version, start/
  finish, checkpoint sequence, radius, dwell time, COT, sensitive zone.
- **Aksi:** upload/validasi GPX; pilih version; tambah/edit checkpoint dan COT; publish version.
- **Validation/state:** geometry, jumlah titik, self-intersection, category binding; tanpa GPX
  menampilkan empty; file invalid memberi error perbaikan; publish setelah assignment membuat version baru.
- **Destination:** kembali S-02 dengan status valid; detail checkpoint dari Race Control S-07.

## S-04 — Participant Import dan Detail

**Pengguna/entry:** Admin Event dari tab Participants atau tracker detail. **Tujuan:** mengelola
identitas peserta tanpa mencampurnya dengan device.

- **Komponen/data:** upload CSV, mapping kolom, preview, laporan baris gagal, tabel BIB/nama/
  kategori/kontak, participant detail, riwayat device assignment.
- **Aksi:** import, perbaiki/re-import, edit data berwenang, buka tracker/device assignment.
- **Validation/state:** BIB unik per event, kategori wajib, field kontak sensitif hanya internal;
  tabel kosong memberi CTA import; error baris tidak membatalkan baris valid.
- **Destination:** S-05 assignment, S-08 Tracker Detail, atau kembali S-02.

## S-05 — Device Preparation dan Assignment

**Pengguna/entry:** Admin Event/Device Officer dari Device Fleet atau readiness checklist.
**Tujuan:** memverifikasi device dan menetapkan ke peserta/unit.

- **Komponen/data:** search/scan device, IMEI, SIM, battery, ping, firmware, condition, checklist,
  participant picker, spare queue, handover/return history.
- **Aksi:** registrasi, check checklist, assign/reassign, mark Faulty/Lost/Returned, handover.
- **Validation/state:** device unknown tidak dapat assign; conflict assignment memblokir/menuntut
  override berotorisasi; empty inventory; no-ping/low-battery warning; submit sukses memperbarui readiness.
- **Destination:** S-08 detail tracker/device, S-07 readiness panel, atau kembali S-02.

## S-06 — Ingestion Health dan Exception Log

**Pengguna/entry:** Race Control/Super Admin dari Audit & Operations atau alert kesehatan ingestion.
**Tujuan:** melihat health sistem tanpa memperlakukan payload invalid sebagai posisi live.

- **Komponen/data:** service status, throughput, unknown device, duplicate/backfill/invalid count,
  exception log, raw payload terbatas, filter waktu/device/status.
- **Aksi:** buka device/tracker, acknowledge operational exception, export diagnostic terbatas.
- **Validation/state:** filter waktu wajib; no telemetry = waiting state; outage = critical banner;
  payload privat dibatasi role; loading tidak memblokir Race Control utama.
- **Destination:** S-05 device, S-08 tracker/incident, atau S-07 Race Control.

## S-07 — Race Control Dashboard

**Pengguna/entry:** Admin Event/Race Control dari event Live atau navigasi primer. **Tujuan:**
memantau event dan mengambil tindakan operasional cepat.

- **Komponen/data:** event/status/connection header, main map, route, tracker list/search/filter,
  freshness, device health, alert queue, checkpoint/COT panel, selected tracker drawer, replay control.
- **Aksi:** pilih tracker, buka alert/incident, acknowledge/assign, filter, buka replay/results.
- **Validation/state:** live data stale/realtime-disconnected label jelas; map tile error memiliki
  fallback panel; alert queue empty; 160 tracker harus tetap dapat difilter; action terotorisasi saja aktif.
- **Destination:** S-08 Tracker/Incident Detail, S-06 health, S-15 Results, atau replay drawer.

## S-08 — Tracker Detail dan Incident Detail

**Pengguna/entry:** dari map, tracker list, alert, checkpoint, result exception, atau Field task.
**Tujuan:** satu detail canonical untuk tindakan dan konteks peserta/device.

- **Komponen/data:** BIB/nama/role, precise last location + age/freshness, device health, route
  progress, checkpoint/COT, position history, alert occurrence, assignment, note/chat shortcut.
- **Aksi:** acknowledge/assign/resolve/dismiss incident; request reassignment; buka device/history;
  kontak unit relevan.
- **Validation/state:** stale location wajib diberi label; transition alert invalid ditolak; detail
  restricted menyembunyikan kontak; no history dan no assignment memiliki empty state terpisah.
- **Destination:** kembali ke sumber pemanggil; S-05 device; S-13 task field; S-15 result review.

## S-09 — Participant Activation dan Consent

**Pengguna/entry:** Peserta dari QR/link atau BIB + PIN. **Tujuan:** mengikat akses peserta pada
event sendiri dan merekam consent.

- **Komponen/data:** token/QR state, BIB/PIN form, event identity, privacy notice, consent checkbox,
  contact panitia.
- **Aksi:** aktivasi, login ulang, setujui consent, hubungi panitia bila gagal.
- **Validation/state:** token expired/used, PIN salah, peserta/event tidak valid; loading validation;
  consent wajib sebelum home; error tidak mengungkap data peserta lain.
- **Destination:** S-10 Participant Home setelah sukses.

## S-10 — Participant Home dan My Map

**Pengguna/entry:** Peserta terautentikasi dari home/tab Map. **Tujuan:** melihat status diri,
rute, checkpoint/COT, serta posisi yang diizinkan.

- **Komponen/data:** my status, freshness/last update, peta diri/rute, checkpoint/COT, progress,
  event notice, navigasi Leaderboard dan Help.
- **Aksi:** buka route/checkpoint detail, leaderboard, help/chat, consent/settings.
- **Validation/state:** belum ada location = state “lokasi belum tersedia”; offline/stale jelas;
  route unavailable menampilkan contact; policy dapat menyembunyikan peserta lain.
- **Destination:** S-11 Help/Chat, leaderboard sheet, atau settings/consent.

## S-11 — Participant Help dan Chat

**Pengguna/entry:** peserta dari Home/Map. **Tujuan:** mengirim emergency atau bantuan terstruktur.

- **Komponen/data:** emergency CTA paling menonjol, help type, last known position/freshness,
  confirmation, chat thread, connection/delivery status, WhatsApp redirect.
- **Aksi:** satu tap emergency; pilih help; kirim chat/share location; buka WhatsApp.
- **Validation/state:** emergency tidak membutuhkan form; lokasi tidak tersedia diberi label;
  chat offline = queued/disconnected; submit gagal memberi retry tanpa klaim request terkirim.
- **Destination:** kembali S-10 dengan status request; Race Control S-07 menerima incident.

## S-12 — Field Staff Assignments dan Area Map

**Pengguna/entry:** Field Staff setelah sign-in. **Tujuan:** memprioritaskan tugas dan area yang
ditugaskan tanpa membuka seluruh operasi internal.

- **Komponen/data:** My Assignments, severity/status, area map, checkpoint/incident detail,
  contact Race Control, sync state.
- **Aksi:** buka tugas, accept/update status, buka checkpoint scan atau replacement report,
  contact Race Control.
- **Validation/state:** no assignment adalah empty normal; scope area/category membatasi data;
  offline memberi pending sync; task diambil orang lain memberi refresh/reassign message.
- **Destination:** S-13 checkpoint/replacement atau S-08 detail terbatas.

## S-13 — Checkpoint Verification dan Device Replacement

**Pengguna/entry:** Field Staff dari tugas S-12. **Tujuan:** merekam verifikasi manual dan
pergantian tracker di lapangan.

- **Komponen/data:** QR scanner/BIB lookup, checkpoint aktif, participant summary, verification
  source/time, device lama/pengganti, conflict result, submit status.
- **Aksi:** scan/input, konfirmasi checkpoint, scan replacement, kirim laporan/replacement.
- **Validation/state:** BIB/checkpoint tidak cocok memberi error; offline membuat pending sync;
  replacement conflict blocked; sukses menampilkan receipt dan audit timestamp.
- **Destination:** kembali S-12; Race Control/S-08 menerima update relevan.

## S-14 — Public Event Map

**Pengguna/entry:** pengunjung tanpa login dari URL event. **Tujuan:** dotwatching aman sesuai
privacy policy.

- **Komponen/data:** event header/status, privacy/delay notice, search BIB/nama, kategori filter,
  map/list toggle, route/checkpoint summary, public participant sheet, lightweight toggle.
- **Aksi:** search/filter, buka detail publik, ganti map/list/lightweight mode.
- **Validation/state:** private/unpublished = restricted page; hasil search tersembunyi = empty tanpa
  disclosure; koneksi lambat menawarkan lightweight; payload tidak memuat kontak/battery/alert/chat.
- **Destination:** public detail sheet atau tetap di map; tidak ada deep link ke internal data.

## S-15 — Results Validation dan Publication

**Pengguna/entry:** Admin Event/Super Admin dari Results. **Tujuan:** meninjau, publish, finalisasi,
reopen, dan export hasil kategori.

- **Komponen/data:** category selector, result table/status, checkpoint/COT/penalty/anomaly,
  participant review, provisional/official badge, revision/audit, export actions.
- **Aksi:** validate/override dengan alasan, publish Provisional, Official (Super Admin), reopen,
  export CSV/XLSX/PDF.
- **Validation/state:** category empty; unresolved exception blocks publication; Admin Event tidak
  melihat action Official; export error tidak mengubah status; reopen wajib alasan/revision.
- **Destination:** S-08 participant review; export receipt; published result read surfaces.

## S-16 — Retention Log dan Audit

**Pengguna/entry:** Super Admin dari Audit & Operations. **Tujuan:** membuktikan lifecycle raw
data berjalan tanpa menghapus data yang harus dipertahankan.

- **Komponen/data:** policy retention, scheduled job status, purge history, record count, failures,
  event/revision filter, audit detail.
- **Aksi:** filter/audit exception, buka event policy atau incident terkait; tidak ada purge manual
  di luar policy.
- **Validation/state:** no candidate purge normal; job failure menampilkan retry/escalation context;
  role lain mendapat restricted state; loading tidak menyembunyikan failure terakhir.
- **Destination:** Event Setup policy, event audit, atau detail error.

## Coverage flow → layar

| Flow | Screen specification |
|---|---|
| F-01 | S-01, S-02, S-03, S-04 |
| F-02 | S-05, S-08 |
| F-03 | S-06, S-07, S-08 |
| F-04 | S-07, S-08 |
| F-05 | S-09, S-10, S-11 |
| F-06 | S-12, S-13, S-08 |
| F-07 | S-14 |
| F-08 | S-15, S-08 |
| F-09 | S-16 |

## Validasi gate

```text
PHASE: 9 — Wireframe Specification
STATUS: PASS
COMPLETED: 16 screen/workspace specification mencakup tujuan, pengguna, entry, komponen,
data, aksi, validation, empty/loading/error state, serta destination.
WARNINGS: Keputusan start-time, public delay, incident commander, dan scope chat tetap terbuka.
BLOCKERS: Tidak ada.
ASSUMPTIONS: Workspace bertab boleh menjadi satu screen specification bila konteks dan entry-nya sama.
OPEN QUESTIONS: Sama dengan Phase 8; tidak ada pertanyaan baru dari screen coverage.
NEXT PHASE: 10 — System Design
```

## Sinkronisasi Graphify

- Perintah: `graphify update .`
- Hasil: PASS WITH WARNINGS pada 2026-07-28; 3.120 node, 3.227 edge, 551 komunitas.
- Verifikasi: node Phase 9, Phase 10, state Product Builder, dan screen specification tersedia
  di output kanonik `graphify-out/`.
- Warning non-blocking: package CLI Graphify 0.8.18 lebih lama daripada skill 0.9.23.

## Terkait

- [[Phase-08-User-Flow]]
- [[Phase-10-System-Design]]
- [[02 Source Register]]
- [[Decision Log]]
