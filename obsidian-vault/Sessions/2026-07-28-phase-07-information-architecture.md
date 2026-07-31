---
title: Sesi — Phase 07 Information Architecture
type: session
date: 2026-07-28
tags: [session, product-builder, phase-07, information-architecture]
---

# Sesi — Phase 07 Information Architecture

## Hasil

- Menyusun dan memvalidasi [[Phase-07-Information-Architecture]] menggunakan PRD v2 sebagai
  sumber utama.
- Menetapkan sitemap untuk internal, Field Staff, peserta, dan publik.
- Menetapkan navigasi per surface, role/access matrix, module map, content hierarchy, dan relasi
  antarhalaman.
- Memetakan seluruh area MVP P0 ke lokasi IA yang eksplisit.
- Membuat placeholder [[Phase-08-User-Flow]] sebagai fase berikutnya.

## Keputusan dan warning

- Event workspace dan Tracker Detail canonical ditetapkan sebagai pola navigasi utama.
- Public map memerlukan policy event eksplisit.
- Gun time vs individual start, public delay, incident commander, dan scope chat P0 tetap terbuka;
  dibawa ke Phase 8 sebagai decision point.

## Validasi

```text
PHASE: 7 — Information Architecture
STATUS: PASS
BLOCKERS: Tidak ada.
NEXT PHASE: 8 — User Flow
```

## Graphify

`graphify update .` berhasil dijalankan setelah state dan artefak fase diperbarui: 107/107 file
diproses, output kanonik berisi 3.054 node, 3.165 edge, dan 544 komunitas. Backup otomatis
dipindahkan ke Trash agar `graphify-out/` tetap kanonik. Warning non-blocking: package CLI 0.8.18
lebih lama daripada skill 0.9.23.
