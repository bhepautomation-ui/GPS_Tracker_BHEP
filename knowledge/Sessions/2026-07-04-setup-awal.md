---
title: Sesi 2026-07-04 — Setup Awal
type: session
tags: [session, setup]
date: 2026-07-04
---

# 🕒 Sesi 2026-07-04 — Setup Awal

## Tujuan sesi
Mulai project dari fresh: tetapkan aturan, pasang skill, bangun sistem konteks Obsidian + graph.

## Yang dikerjakan
- Buat `CLAUDE.md` — aturan project + protokol konteks antar sesi.
- Install skill Obsidian dari `kepano/obsidian-skills`:
  `obsidian-markdown`, `obsidian-cli`, `obsidian-bases`, `json-canvas`, `defuddle`
  (dipindah ke top-level `~/.claude/skills/` agar terdeteksi).
- Konfirmasi skill `ui-ux-pro-max` sudah terpasang.
- Bangun vault `knowledge/`: [[00-INDEX]], [[Current-State]], [[Project-Overview]],
  [[Architecture]], [[Glossary]], template ADR.

- Install **Graphify** (`pipx`, v0.8.18) + integrasi Claude Code:
  `graphify install --platform claude` → skill `/graphify`, hook PreToolUse, `~/.claude/CLAUDE.md`.
- Build graph pengetahuan pertama dari PRD + notes (backend: subagent Claude Code):
  **83 node, 96 edge, 9 community** → `graphify-out/` + vault visual `knowledge/graph/` + `graph.html`.
- Isi ulang [[Project-Overview]] & [[Architecture]] dari PRD (Jakarta UCC, stack MVP).
- Pasang **hook otomasi konteks**: `SessionStart` (auto-baca Current-State + INDEX) &
  `Stop` (pengingat update snapshot) di `.claude/settings.local.json` + script di `.claude/hooks/`.

## Catatan / keputusan
- Sistem konteks 2 lapis: **Obsidian** (graph manual dokumen/keputusan via `[[wikilink]]`)
  + **Graphify** (graph otomatis dari PRD/kode). Keduanya jaga konteks antar sesi.
- "Graphify" = package Python `graphifyy` (bukan Graph View Obsidian) — dikonfirmasi user.
- God nodes teratas: Location Update, Operational Alert, Dashboard, Leaderboard, In-App Chat.

## Next step
Lihat [[Current-State]] → isi [[Project-Overview]], tentukan stack (ADR pertama), sketsa [[Architecture]].
