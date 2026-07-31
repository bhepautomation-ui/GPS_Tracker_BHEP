---
title: Phase 08 — User Flow
type: product-phase
phase: 8
phase_name: User Flow
status: PASS
next_phase: 9
requires_human_approval: false
updated: 2026-07-28
tags: [product-builder, phase-08, user-flow, pass]
---

# Phase 08 — User Flow

> [!success] Gate result: PASS
> Sembilan use case P0 dari PRD v2 memiliki alur, keputusan, dan state yang jelas. Berikutnya
> [[Phase-09-Wireframe-Specification]].

## Sumber dan konvensi

- Sumber utama: `../../2026-07-22-gps-tracking-event-prd-v2.md`.
- Struktur permukaan dan akses: [[Phase-07-Information-Architecture]].
- `→` adalah aksi/respons normal; `◇` keputusan; `[state]` adalah state sistem atau UI.
- Waktu yang terlihat pengguna memakai timezone event.

## F-01 — Setup event dan readiness rehearsal

**Aktor:** Super Admin atau Admin Event. **Tujuan:** menyiapkan event sampai dapat direhearsal.

```text
Event list → buat/buka Draft → sistem membuat setup checklist
→ isi profil, timezone, kategori, dan aturan hasil
→ import GPX → validasi geometry, titik, dan version
◇ GPX valid? Tidak → [error] jelaskan perbaikan → upload ulang
             Ya → buat start/finish, checkpoint, COT, sensitive zone
→ import CSV peserta
◇ Ada baris gagal? Ya → [warning] laporan baris gagal → perbaiki/re-import
                  Tidak → peserta dan BIB tersedia
→ tambah team access dan policy visibility
◇ Semua wajib lengkap? Tidak → [incomplete] checklist pemblokir
                        Ya → Setup Complete → Device Preparation / Simulation
End: event siap rehearsal; seluruh perubahan diaudit
```

**State:** event list kosong memberi CTA buat event; Draft tanpa route tidak membuka live map;
GPX/CSV invalid tidak mengubah data versi sebelumnya; sukses menampilkan ringkasan import/version.

## F-02 — Device preparation dan assignment

**Aktor:** Admin Event, Device Officer, atau Field Staff berwenang. **Tujuan:** device aktif
memiliki assignment valid dan Ready to Start.

```text
Device Fleet › Preparation → scan/cari device → tampilkan IMEI, SIM, battery, ping, firmware
→ isi checklist charged/network/clock/label
◇ Device layak? Tidak → [warning] Low Battery/Faulty/No Ping → exception queue
                 Ya → pilih peserta atau unit
→ sistem memeriksa assignment aktif dan kategori
◇ Konflik? Ya → [blocked] tampilkan konflik → pilih spare atau override berotorisasi
           Tidak → simpan assignment dan handover history
→ hitung readiness
◇ Ready? Tidak → [not ready] tunjukkan syarat kurang
          Ya → status Ready
End: device assigned/ready atau tercatat sebagai exception
```

**State:** inventory kosong mengarah ke registrasi; device tidak dikenal tidak dapat di-assign;
sukses membuka participant/device detail dan riwayat assignment.

## F-03 — Telemetry ingestion dan exception

**Aktor utama:** GPS device dan ingestion service; **pemeriksa:** Race Control.

```text
Device mengirim payload → adapter autentikasi/normalisasi
→ cek device, assignment, koordinat, waktu, sequence, duplikasi, dan kecepatan
◇ Valid dan terbaru? Ya → simpan history → update current position → freshness/progress/alert signal
                    Backfill → simpan history berlabel backfill → current position tidak berubah
                    Tidak → simpan terbatas debugging → catat ingestion exception
→ Race Control memantau ingestion health
◇ Perlu tindakan? Ya → buka tracker/device detail → cek assignment atau buat incident
                  Tidak → monitoring berlanjut
End: current position aman atau exception dapat diaudit
```

**State:** tanpa telemetry berarti “menunggu device”; device tak dikenal tidak muncul sebagai
peserta; burst backlog tidak menghentikan live update; adapter gagal tidak menjatuhkan dashboard.

## F-04 — Race Control menangani alert

**Aktor:** Admin Event / Race Control. **Tujuan:** kondisi kritis memiliki owner dan audit trail.

```text
Race Control live map → lihat alert queue / cari tracker → buka Tracker atau Incident Detail
→ tampilkan lokasi terakhir, age, device health, progress, checkpoint/COT, dan histori
◇ Data cukup? Tidak → [stale/unknown] verifikasi lapangan atau tunggu update
              Ya → acknowledge → tambah catatan → assign unit relevan
→ status New → Acknowledged → Assigned/In Progress
◇ Hasil? Teratasi → Resolve dengan alasan
         Tidak relevan → Dismiss berotorisasi
         Belum → tetap In Progress dengan owner
End: incident tertutup atau memiliki owner/status jelas
```

**State:** queue kosong menyatakan tidak ada alert aktif; realtime putus menunjukkan timestamp
terakhir; transisi tidak sah ditolak; sukses menyimpan actor, waktu, assignment, dan catatan.

## F-05 — Aktivasi peserta dan bantuan darurat

**Aktor:** Peserta. **Tujuan:** mengakses event sendiri dan meminta bantuan dengan konteks lokasi.

```text
QR/link aktivasi atau BIB + PIN → validasi token/kredensial
◇ Valid dan terdaftar? Tidak → [error] pesan aman + kontak panitia
                       Ya → tampilkan consent/privacy → Event Home
→ buka My Map / route / checkpoint-COT / leaderboard sesuai policy
◇ Perlu bantuan? Tidak → lanjut monitoring diri
                Ya → buka Help → pilih emergency atau bantuan terstruktur
◇ Emergency? Ya → satu tap → alert Critical + last known position/freshness
              Tidak → jenis bantuan + opsional chat/share lokasi
→ tampilkan request terkirim dan status; tidak menjanjikan bantuan tiba
End: peserta kembali ke home dengan status request
```

**State:** belum ada location memberi label jelas; event tak aktif tidak membuka data event lain;
chat putus memiliki indikator; emergency sukses memberi feedback visual/haptic.

## F-06 — Field Staff checkpoint dan device replacement

**Aktor:** Field Staff / Marshal. **Tujuan:** verifikasi atau replacement menjaga histori peserta.

```text
My Assignments → pilih checkpoint/incident/replacement
◇ Checkpoint? Ya → scan QR/input BIB/pilih daftar → cek peserta dan checkpoint aktif
               → konfirmasi hadir + sumber manual + waktu → simpan
             Tidak → pilih Device Replacement → scan device lama/pengganti
→ cek inventory, assignment, konflik
◇ Valid? Tidak → [blocked] alasan + hubungi Race Control/gunakan spare
         Ya → tutup assignment lama → buka assignment baru → audit
End: checkpoint tercatat atau replacement tersimpan tanpa peserta baru
```

**State:** tanpa tugas berarti empty normal; BIB tidak ditemukan meminta cek event/kategori; offline
entry disimpan sebagai pending sync; sukses menampilkan sumber verifikasi atau riwayat replacement.

## F-07 — Public tracking map

**Aktor:** Penonton. **Tujuan:** melihat progres tanpa data privat.

```text
URL public event → cek event status, policy visibility, delay, privacy zone
◇ Boleh dipublikasi? Tidak → [restricted] tanpa data tracker
                    Ya → public map + privacy/delay notice + lightweight mode
→ cari BIB/nama atau filter kategori
◇ Hasil diizinkan? Tidak → [empty] tidak ditemukan/disembunyikan policy
                     Ya → marker/progress publik dan detail terbatas
→ setiap payload melewati pembulatan/delay/hidden-zone policy
End: penonton mendapat informasi publik saja
```

**State:** koneksi lambat menawarkan lightweight mode; event selesai menampilkan archive policy;
pencarian tidak membocorkan peserta tersembunyi.

## F-08 — Validasi dan publikasi hasil

**Aktor:** Admin Event dan Super Admin. **Tujuan:** hasil bergerak dari Provisional ke Official.

```text
Results › kategori → tampilkan result, checkpoint/COT, penalty, anomaly flag
→ Admin Event meninjau exception
◇ Valid provisional? Tidak → [review required] detail peserta/checkpoint/override
                   Ya → publish Provisional
→ Super Admin meninjau hasil dan audit
◇ Layak Official? Tidak → kembali review; tetap Provisional
                  Ya → finalisasi Official dengan approver/revision → export
◇ Perlu koreksi? Ya → Super Admin reopen beralasan → revision baru → validasi ulang
                Tidak → tetap Official
End: hasil Provisional atau Official dengan jejak keputusan
```

**State:** kategori tanpa peserta adalah empty; Admin Event tidak dapat Official; export gagal tidak
mengubah status hasil; sukses mencantumkan approver, revision, dan waktu publikasi.

## F-09 — Retensi data dan audit lifecycle

**Aktor:** scheduled system; Super Admin sebagai pemeriksa.

```text
Event Finished/Archived melewati retensi → job menemukan kandidat raw location/chat
→ cek event policy dan pengecualian Official/audit
◇ Valid? Tidak → [error] hentikan kandidat + catat exception
         Ya → purge raw data → simpan audit purge
→ Super Admin membuka retention log
◇ Ada anomali? Ya → tampilkan error/tindak lanjut
                 Tidak → tampilkan jumlah record, policy, waktu eksekusi
End: raw data dipurge sesuai policy; summary/Official tetap ada
```

**State:** tidak ada kandidat purge adalah normal; kegagalan job dapat diaudit; tidak ada hapus
massal manual di luar policy terotorisasi.

## Coverage P0

| Area P0 | Flow |
|---|---|
| Event setup dan route | F-01 |
| Device readiness / assignment | F-02 |
| Ingestion / current position / backfill | F-03 |
| Dashboard / alert / COT | F-04 |
| Participant app / emergency / chat | F-05 |
| Field checkpoint / replacement | F-06 |
| Public map / privacy | F-07 |
| Results / Official / export | F-08 |
| Data lifecycle / audit | F-09 |

## Decision points

- Gun time atau individual start menentukan cabang hasil dan COT.
- Public real-time/delayed dan privacy zone menentukan F-07.
- Incident commander menentukan routing assignment F-04/F-06.
- Chat P0 penuh atau bantuan terstruktur menentukan kedalaman F-05.

## Validasi gate

```text
PHASE: 8 — User Flow
STATUS: PASS
COMPLETED: 9 flow P0 mencakup start, aksi, respons, keputusan, error/empty/success, dan akhir.
WARNINGS: Empat policy decision masih terbuka dan ditandai sebagai decision point.
BLOCKERS: Tidak ada.
ASSUMPTIONS: Field Staff dapat membuat pending sync offline; public payload selalu melalui policy.
OPEN QUESTIONS: Start-time rule; public delay; incident commander; scope chat P0.
NEXT PHASE: 9 — Wireframe Specification
```

## Sinkronisasi Graphify

- Perintah: `graphify update .`
- Hasil: PASS WITH WARNINGS pada 2026-07-28; 3.089 node, 3.198 edge, 545 komunitas.
- Verifikasi: node Phase 8, Phase 9, state Product Builder, dan artefak user flow tersedia dalam
  output kanonik `graphify-out/`.
- Warning non-blocking: package CLI Graphify 0.8.18 lebih lama daripada skill 0.9.23.

## Terkait

- [[Phase-07-Information-Architecture]]
- [[Phase-09-Wireframe-Specification]]
- [[02 Source Register]]
- [[Decision Log]]
