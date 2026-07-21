---
type: community
cohesion: 0.29
members: 7
---

# Realtime Backend & Playback

**Cohesion:** 0.29 - loosely connected
**Members:** 7 nodes

## Members
- [[Playback  Trip History]] - concept - knowledge/Glossary.md
- [[PostgreSQL]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Real-time Tracking (5s update)]] - rationale - 2026-07-03-gps-tracking-event-prd.md
- [[Real-time Tracking (Glossary)]] - concept - knowledge/Glossary.md
- [[Supabase]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Supabase Realtime]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Timeline  Replay Mode]] - concept - 2026-07-03-gps-tracking-event-prd.md

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Realtime_Backend__Playback
SORT file.name ASC
```

## Connections to other communities
- 2 edges to [[_COMMUNITY_Mobile App & Tracker Ingestion]]
- 1 edge to [[_COMMUNITY_Dashboard & Result Publishing]]

## Top bridge nodes
- [[Timeline  Replay Mode]] - degree 3, connects to 2 communities
- [[Real-time Tracking (5s update)]] - degree 3, connects to 1 community