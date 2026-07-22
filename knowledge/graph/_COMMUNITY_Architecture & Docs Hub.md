---
type: community
cohesion: 0.10
members: 44
---

# Architecture & Docs Hub

**Cohesion:** 0.10 - loosely connected
**Members:** 44 nodes

## Members
- [[00-INDEX Knowledge Map]] - document - knowledge/00-INDEX.md
- [[00-INDEX Map of Content]] - document - knowledge/00-INDEX.md
- [[30-Day Data Retention Policy]] - concept - knowledge/Components/Supabase-Backend.md
- [[ADR Template]] - document - knowledge/Decisions/_ADR-template.md
- [[ADR-001 Tech Stack MVP]] - document - knowledge/Decisions/ADR-001-tech-stack-mvp.md
- [[ADR-002 Ingestion Protocol (planned)]] - concept - apps/ingestion/README.md
- [[Adapter Pattern (Protocol Parser)]] - concept - knowledge/Components/Device-Ingestion-Adapter.md
- [[Admin Event  Operator (Role)]] - concept - knowledge/Project-Overview.md
- [[Architecture Note]] - document - knowledge/Architecture.md
- [[CLAUDE.md Project Contract]] - document - CLAUDE.md
- [[Checkpoint Crew Mode (Scan QRBIB)]] - concept - knowledge/Components/Mobile-App.md
- [[Current State Snapshot]] - document - knowledge/Context/Current-State.md
- [[Dashboard UI]] - document - knowledge/Components/Dashboard-UI.md
- [[Dashboard index.html entry]] - code - apps/dashboard/index.html
- [[Device Ingestion Adapter]] - document - knowledge/Components/Device-Ingestion-Adapter.md
- [[Field Staff  Checkpoint Crew (Role)]] - concept - knowledge/Project-Overview.md
- [[GPS Tracker Event App]] - document - README.md
- [[Graphify (auto knowledge graph)]] - concept - knowledge/00-INDEX.md
- [[Jakarta UCC Event_1]] - concept - README.md
- [[Leaflet.js Live Map]] - concept - knowledge/Components/Dashboard-UI.md
- [[MCP server supabase-gps]] - concept - knowledge/Sessions/2026-07-04-setup-mcp-supabase.md
- [[Migration 0001 init.sql]] - code - supabase/README.md
- [[Migration 0002 data_retention.sql]] - code - supabase/README.md
- [[Migration 0003 rls_policies.sql (TODO)]] - code - supabase/README.md
- [[Mobile App]] - document - knowledge/Components/Mobile-App.md
- [[Obsidian + Graph Context System]] - rationale - CLAUDE.md
- [[Official PDFCSV Export]] - concept - knowledge/Components/Dashboard-UI.md
- [[Participant (Role)]] - concept - knowledge/Project-Overview.md
- [[Project Overview]] - document - knowledge/Project-Overview.md
- [[Project Working Contract (CLAUDE.md)]] - document - CLAUDE.md
- [[Session 2026-07-04 Setup Awal]] - document - knowledge/Sessions/2026-07-04-setup-awal.md
- [[Session PRD Processing & Sync]] - document - knowledge/Sessions/2026-07-04-proses-prd.md
- [[Session Scaffold 3 Apps]] - document - knowledge/Sessions/2026-07-04-scaffold-apps.md
- [[Session Scaffolding Monorepo & DB Schema]] - document - knowledge/Sessions/2026-07-04-scaffolding-db.md
- [[Session Setup MCP Supabase]] - document - knowledge/Sessions/2026-07-04-setup-mcp-supabase.md
- [[Sleek Dark Mode Design (InterOutfit)]] - concept - knowledge/Components/Dashboard-UI.md
- [[Supabase Backend (migrations)]] - document - supabase/README.md
- [[Supabase Backend Component]] - document - knowledge/Components/Supabase-Backend.md
- [[Supabase Realtime (WebSocket)]] - concept - knowledge/Architecture.md
- [[Supabase-centric Stack Decision]] - rationale - knowledge/Decisions/ADR-001-tech-stack-mvp.md
- [[System Architecture]] - document - knowledge/Architecture.md
- [[appsdashboard (Vite+React)]] - code - apps/dashboard/README.md
- [[appsingestion (TCP Gateway)]] - code - apps/ingestion/README.md
- [[appsmobile (ExpoReact Native)]] - code - apps/mobile/README.md

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Architecture__Docs_Hub
SORT file.name ASC
```

## Connections to other communities
- 8 edges to [[_COMMUNITY_Race Rules & Results]]
- 7 edges to [[_COMMUNITY_Participant Metrics & Ranking]]
- 4 edges to [[_COMMUNITY_RLS & Vertical Slice]]
- 2 edges to [[_COMMUNITY_Demo Dashboard Plan]]
- 1 edge to [[_COMMUNITY_Event & Route Domain]]
- 1 edge to [[_COMMUNITY_Dashboard & Export]]

## Top bridge nodes
- [[Project Overview]] - degree 14, connects to 3 communities
- [[Current State Snapshot]] - degree 16, connects to 2 communities
- [[Supabase Backend Component]] - degree 12, connects to 2 communities
- [[Mobile App]] - degree 11, connects to 2 communities
- [[Device Ingestion Adapter]] - degree 8, connects to 2 communities