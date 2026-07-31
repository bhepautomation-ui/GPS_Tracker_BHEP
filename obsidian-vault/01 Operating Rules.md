---
title: Operating Rules — AI Product Builder
type: rules
updated: 2026-07-22
tags: [product-builder, sop, governance]
---

# Operating Rules — AI Product Builder

SOP lengkap dan autoritatif berada di `../AGENTS.md`.

## Siklus wajib setiap fase

1. Baca `product-builder-state.json` dan kerjakan hanya fase aktif.
2. Buat atau perbarui note `Phases/Phase-NN-<slug>.md`.
3. Simpan artefak, fakta, asumsi, rekomendasi, risiko, keputusan, pertanyaan terbuka, dan hasil gate.
4. Tautkan note fase dari [[00 Project Hub]] dan daftarkan sumber baru di [[02 Source Register]].
5. Perbarui state setelah validasi fase.
6. Jalankan `graphify update .`; output kanonik wajib berada di `graphify-out/`. Ekspor visual tambahan dapat berada di `knowledge/graph/`.
7. Catat aktivitas dalam `Sessions/` dan keputusan durable dalam [[Decision Log]].

> [!warning]
> Fase belum dianggap tersimpan lengkap bila note Obsidian, state, atau refresh Graphify belum berhasil.
