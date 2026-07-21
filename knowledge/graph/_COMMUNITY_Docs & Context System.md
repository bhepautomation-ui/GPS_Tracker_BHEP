---
type: community
cohesion: 0.19
members: 14
---

# Docs & Context System

**Cohesion:** 0.19 - loosely connected
**Members:** 14 nodes

## Members
- [[00-INDEX Map of Content]] - document - knowledge/00-INDEX.md
- [[ADR Template]] - document - knowledge/Decisions/_ADR-template.md
- [[Architecture Note]] - document - knowledge/Architecture.md
- [[CLAUDE.md Project Contract]] - document - CLAUDE.md
- [[Current State Snapshot]] - document - knowledge/Context/Current-State.md
- [[GPS Tracking Event PRD]] - document - 2026-07-03-gps-tracking-event-prd.md
- [[Graphify (Knowledge Graph)]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Obsidian (Documentation)]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Obsidian + Graph Context System]] - rationale - CLAUDE.md
- [[Project Overview]] - document - knowledge/Project-Overview.md
- [[Session 2026-07-04 Setup Awal]] - document - knowledge/Sessions/2026-07-04-setup-awal.md
- [[allow]] - code - .claude/settings.local.json
- [[permissions]] - code - .claude/settings.local.json
- [[settings.local.json]] - code - .claude/settings.local.json

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Docs__Context_System
SORT file.name ASC
```

## Connections to other communities
- 1 edge to [[_COMMUNITY_Event Structure & Routing]]
- 1 edge to [[_COMMUNITY_Results, Ranking & Geofencing]]

## Top bridge nodes
- [[Project Overview]] - degree 5, connects to 1 community
- [[GPS Tracking Event PRD]] - degree 3, connects to 1 community