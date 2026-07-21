---
title: Sesi 2026-07-04 — Setup MCP Supabase (project benar)
type: session
tags: [session, supabase, mcp, infra]
date: 2026-07-04
---

# 🕒 Sesi 2026-07-04 — Sambungkan MCP ke Project Supabase yang Benar

## Konteks
Blocker utama di [[Current-State]] adalah **kredensial Supabase**. User mengaktifkan MCP
Supabase via `/mcp`, tapi ternyata connector itu ter-auth ke **akun/org lain (Randonesia)**
yang hanya melihat project `R_event_Management` (`lwconvafpleolowntqet`) — **bukan** project
yang dituju.

## Temuan penting
- Project target user: **`dxjwwyklsektdmhgfvxx`** (`https://dxjwwyklsektdmhgfvxx.supabase.co`)
  = **"bhepautomation-ui's Project"**, region `ap-southeast-2` (Sydney), `ACTIVE_HEALTHY`.
  Dimiliki akun `bhepautomation` (sesuai email user) — **beda akun** dari connector lama.
- Connector `claude.ai Supabase` (OAuth, Randonesia) → hanya lihat `lwconvafpleolowntqet`.
- Server `supabase` (HTTP, `?project_ref=dxjwwyklsektdmhgfvxx`) → **connected tapi `list_tables`
  balikin kosong** → kemungkinan ter-auth ke akun Randonesia yang tak punya akses.

## Yang dikerjakan
- **Buat MCP server baru** `supabase-gps` (scope: project ini, `.claude.json` lokal) pakai
  **Personal Access Token** dari akun `bhepautomation`, mode `--read-only`:
  ```
  claude mcp add supabase-gps -e SUPABASE_ACCESS_TOKEN=sbp_*** \
    -- npx -y @supabase/mcp-server-supabase@latest \
       --project-ref=dxjwwyklsektdmhgfvxx --read-only
  ```
- **Validasi PAT** via Management API (`GET /v1/projects`) → PAT sah & memang pemilik
  `dxjwwyklsektdmhgfvxx` (+ 2 project INACTIVE: `Randonesia Event Auth`, `Grey Hermes Agents`).
- `claude mcp list` → `supabase-gps` **✔ Connected**.

## Blocker/keterbatasan
- Tool `mcp__supabase-gps__*` **belum ter-load** di sesi ini — server stdio yang ditambah
  di tengah sesi baru aktif tool-nya **setelah Claude Code di-restart**.
- ⚠️ Keamanan: PAT sempat di-paste ke chat. Pertimbangkan **revoke & regenerate** setelah setup stabil.

## Next step
Lihat [[Current-State]] → **restart Claude Code**, lalu `list_tables`/`list_migrations`
project `dxjwwyklsektdmhgfvxx`, cek isi eksisting, baru lepas `--read-only` & apply
migration `0001`/`0002` ([[Supabase-Backend]]).
