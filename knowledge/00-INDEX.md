---
title: INDEX — Peta Pengetahuan GPS Tracker
type: moc
tags: [moc, index, hub]
updated: 2026-08-02
---

# 🗺️ 00-INDEX — Peta Pengetahuan

> [!info] Ini adalah **hub graph**. Semua note penting terhubung dari sini.
> Buka **Graph View** di Obsidian untuk melihat jaringan konteks project.

## 🎯 Inti Project
- [[Project-Overview]] — apa & kenapa project ini ada
- [[Architecture]] — bagaimana sistem dibangun
- [[Glossary]] — kamus istilah domain GPS tracking

## 🧭 Konteks Berjalan
- [[Current-State]] — **SNAPSHOT kondisi terkini** (baca ini tiap mulai sesi)

## 🧩 Komponen
- [[Dashboard-UI]] — Dashboard pemantauan untuk browser desktop & tablet.
- [[Mobile-App]] — Aplikasi mobile untuk peserta & petugas lapangan.
- [[Device-Ingestion-Adapter]] — Adapter fleksibel untuk ingestion data GPS tracker fisik.
- [[Supabase-Backend]] — Database PostgreSQL, Auth, Realtime, & logika backend.

## 📐 Keputusan (ADR)
- [[ADR-001-tech-stack-mvp]] — Pemilihan stack utama MVP (Supabase, React, React Native, Leaflet).
- [[ADR-002-rls-auth-model]] — Model RLS & auth: panitia `is_staff()`, demo anon-read, policy peserta ditunda.

## 🕸️ Graph Otomatis (Graphify)
Selain graph manual di atas, **Graphify** membangun graph pengetahuan otomatis dari
PRD + kode. Output di `graphify-out/`:
- `graphify-out/GRAPH_REPORT.md` — ringkasan god node, community, koneksi mengejutkan.
- `graphify-out/graph.html` — graph interaktif (buka di browser).
- `knowledge/graph/` — vault visual (92 note) + `knowledge/graph/graph.canvas` (buka di Obsidian).
- Query: ketik `/graphify query "..."` kapan pun. Update: `/graphify . --update`.

## 🕒 Riwayat Sesi
- [[2026-07-04-setup-awal]] — inisialisasi project, aturan, sistem konteks Obsidian + Graphify
- [[2026-07-04-proses-prd]] — pemrosesan PRD dan sinkronisasi knowledge base
- [[2026-07-04-scaffolding-db]] — kerangka monorepo + schema database Supabase
- [[2026-07-04-scaffold-apps]] — scaffold dashboard, mobile, ingestion (build/typecheck ✓)
- [[2026-07-04-setup-mcp-supabase]] — sambung MCP `supabase-gps` ke project benar (`dxjwwyklsektdmhgfvxx`)
- [[2026-07-04-verifikasi-mcp-apply-persiapan]] — verifikasi DB kosong, hapus server HTTP duplikat, refresh graph, siap apply migration
- [[2026-07-04-apply-migration]] — apply 0001+0002 ke `dxjwwyklsektdmhgfvxx` (16 tabel live) + guard salah-project + temuan advisor
- [[2026-07-21-audit-status-implementasi]] — audit build, runtime, konfigurasi, dan progres implementasi aktual
- [[2026-07-21-desain-demo-dashboard-simulasi]] — desain dan backlog demo internal dashboard berbasis simulator lokal
- [[2026-07-21-rencana-implementasi-demo-dashboard]] — implementation plan 12 task untuk demo dashboard
- [[2026-07-21-publish-repository-github]] — inisialisasi Git dan publikasi baseline ke GitHub
- [[2026-07-22-fix-ingestion-runtime-env]] — fix runtime ingestion (Node 22) + isi `.env` 3 app via MCP
- [[2026-07-22-rls-policies-vertical-slice]] — migration 0003 (RLS + trigger) + vertical slice realtime terbukti
- [[2026-07-22-dashboard-shell-task-1-2]] — Jalur B: baseline tooling + design token + shell dashboard (Task 1–2)
- [[2026-07-28-dashboard-simulation-engine-task-3-5]] — simulation engine 25 tracker + data source + provider; marker bergerak (Task 3–5)
- `../obsidian-vault/Reports/Full-Project-Review-2026-08-02.md` — review menyeluruh Phase 17 dan blocker release


---

## Cara pakai vault ini
1. **Mulai sesi** → baca [[Current-State]].
2. **Kerja** → catat sambil jalan, hubungkan dengan `[[wikilink]]`.
3. **Akhir sesi** → update [[Current-State]] + tambah log sesi baru.

Lihat aturan lengkap di `CLAUDE.md` (root project).
