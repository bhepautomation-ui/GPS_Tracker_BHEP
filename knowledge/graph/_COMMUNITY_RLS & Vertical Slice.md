---
type: community
cohesion: 0.20
members: 16
---

# RLS & Vertical Slice

**Cohesion:** 0.20 - loosely connected
**Members:** 16 nodes

## Members
- [[00-INDEX Peta Pengetahuan]] - document - knowledge/00-INDEX.md
- [[@gpsingestion package.json]] - code - apps/ingestion/package.json
- [[ADR-002 Model RLS & Auth]] - document - knowledge/Decisions/ADR-002-rls-auth-model.md
- [[Dashboard App.tsx (Leaflet realtime map)]] - code - apps/dashboard/src/App.tsx
- [[Demo anon read-only policy (vertical slice)]] - rationale - supabase/migrations/0003_rls_policies.sql
- [[Device Ingestion Adapter_1]] - concept - knowledge/Sessions/2026-07-22-fix-ingestion-runtime-env.md
- [[Migration 0003 RLS Policies]] - code - supabase/migrations/0003_rls_policies.sql
- [[Seed Jakarta Urban Cycling Challenge]] - code - supabase/seed.sql
- [[Sesi Apply Migration 0001 & 0002]] - document - knowledge/Sessions/2026-07-04-apply-migration.md
- [[Sesi Audit Status Implementasi]] - document - knowledge/Sessions/2026-07-21-audit-status-implementasi.md
- [[Sesi Fix Runtime Ingestion + Isi .env]] - document - knowledge/Sessions/2026-07-22-fix-ingestion-runtime-env.md
- [[Sesi RLS 0003 + Vertical Slice Realtime]] - document - knowledge/Sessions/2026-07-22-rls-policies-vertical-slice.md
- [[Sesi Verifikasi MCP & Persiapan Apply]] - document - knowledge/Sessions/2026-07-04-verifikasi-mcp-apply-persiapan.md
- [[Supabase Backend]] - concept - supabase/migrations/0003_rls_policies.sql
- [[apply_participant_progress() trigger fn]] - code - supabase/migrations/0003_rls_policies.sql
- [[simulate.mjs demo GPS driver]] - code - apps/ingestion/scripts/simulate.mjs

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/RLS__Vertical_Slice
SORT file.name ASC
```

## Connections to other communities
- 4 edges to [[_COMMUNITY_Architecture & Docs Hub]]
- 1 edge to [[_COMMUNITY_Demo Dashboard Plan]]

## Top bridge nodes
- [[ADR-002 Model RLS & Auth]] - degree 6, connects to 1 community
- [[Migration 0003 RLS Policies]] - degree 5, connects to 1 community
- [[simulate.mjs demo GPS driver]] - degree 4, connects to 1 community
- [[00-INDEX Peta Pengetahuan]] - degree 3, connects to 1 community
- [[Sesi Audit Status Implementasi]] - degree 2, connects to 1 community