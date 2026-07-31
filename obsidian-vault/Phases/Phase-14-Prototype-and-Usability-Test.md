---
title: Phase 14 — Prototype and Usability Test
type: product-phase
phase: 14
phase_name: Prototype and Usability Test
status: PASS WITH WARNINGS
next_phase: 15
requires_human_approval: false
updated: 2026-07-28
---

# Phase 14 — Prototype and Usability Test

> [!warning] Gate result: PASS WITH WARNINGS. Dashboard simulasi yang telah berjalan dipakai sebagai
> prototype clickable internal; belum ada sesi dengan pengguna representatif.

## Prototype scope

- Prototype internal: dashboard desktop React dengan map, tracker list/detail, alert, dan kontrol
  **Play/Pause**, kecepatan waktu, **Off-route**, **Emergency**, serta **Reset simulation**.
- Cakupan walkthrough: operator Race Control pada event simulasi; data tidak memakai lokasi nyata.
- Mobile: prototype yang dinilai di fase ini berupa specification/state setara, bukan aplikasi
  React Native clickable, karena aplikasi tersebut memang terpisah dan belum mulai development.

## Skenario dan kriteria sukses

| ID | Tugas | Kriteria sukses | Bukti internal |
|---|---|---|---|
| UT-01 | mulai/jeda dan ubah kecepatan simulasi | status berubah tanpa reload dan kecepatan terlihat | kontrol dashboard existing |
| UT-02 | pilih tracker lalu pahami posisi/status | detail canonical terbuka dari map/list; status dan waktu terlihat | map/list/detail existing |
| UT-03 | trigger Off-route lalu tangani | alert dapat dibedakan, dibuka, dan ditindak tanpa kehilangan konteks event | simulator + alert workflow specification |
| UT-04 | trigger Emergency | severity terlihat dengan label, warna, dan ikon; action tidak ambigu | simulator + design-system rule |
| UT-05 | reset simulasi | confirmation mencegah reset tidak sengaja; state kembali baseline | control specification |
| UT-06 | buka public tracking | hanya projection yang diizinkan policy terlihat | API + IA specification |

## Observation sheet

Catat untuk setiap peserta: peran, perangkat/viewport, tugas, selesai/gagal, waktu, error,
komentar, kebingungan, issue, severity, dan rekomendasi. Target uji berikutnya: 3–5 Race Control
operator, 2 field staff, dan 3 peserta/public representative dengan desktop serta mobile nyata.

## Heuristic review internal

| Temuan | Prioritas | Tindakan ke backlog |
|---|---|---|
| Reset dan Emergency butuh confirmation, audit, serta label tindakan yang tegas | High | UI-OPS-04, BE-ALERT-03 |
| Stale GPS dan source time harus selalu tampak dekat status tracker | High | UI-RC-03, DATA-LOC-02 |
| Akses keyboard/focus pada peta, drawer, dan alert belum dibuktikan | High | QA-A11Y-01 |
| Peta publik memerlukan disclosure delay/privacy yang mudah dipahami | Medium | UI-PUB-02 |
| Pengujian pada aplikasi React Native belum ada | Medium | MOB-TEST-01 |

Tidak ada temuan Critical dari review internal. Temuan High diwajibkan masuk backlog sebelum
release candidate.

## Validasi gate

```text
PHASE: 14 — Prototype and Usability Test
STATUS: PASS WITH WARNINGS
COMPLETED: Prototype internal, task list, criteria, observation sheet, heuristic findings, dan prioritas issue tersedia.
WARNINGS: Belum ada usability test dengan pengguna representatif maupun prototype clickable React Native.
BLOCKERS: Tidak ada untuk melanjutkan perencanaan; bukti riset pengguna wajib sebelum release.
NEXT PHASE: 15 — Development Backlog
```
