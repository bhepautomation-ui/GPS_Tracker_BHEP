---
type: community
cohesion: 0.22
members: 9
---

# Event Structure & Routing

**Cohesion:** 0.22 - loosely connected
**Members:** 9 nodes

## Members
- [[Antasari Place (start-finish)]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Checkpoint]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Checkpoint Validation (GPS + Manual)]] - rationale - 2026-07-03-gps-tracking-event-prd.md
- [[Cut-Off Time (COT)]] - rationale - 2026-07-03-gps-tracking-event-prd.md
- [[Event Category]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[GPX Route Import]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Jakarta UCC Event]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Panitia Lapangan (Field Staff)]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Route]] - concept - 2026-07-03-gps-tracking-event-prd.md

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Event_Structure__Routing
SORT file.name ASC
```

## Connections to other communities
- 1 edge to [[_COMMUNITY_Docs & Context System]]
- 1 edge to [[_COMMUNITY_Mobile App & Tracker Ingestion]]
- 1 edge to [[_COMMUNITY_Results, Ranking & Geofencing]]
- 1 edge to [[_COMMUNITY_Operational Alerts & Warnings]]

## Top bridge nodes
- [[Checkpoint]] - degree 4, connects to 1 community
- [[Jakarta UCC Event]] - degree 3, connects to 1 community
- [[Cut-Off Time (COT)]] - degree 2, connects to 1 community
- [[Panitia Lapangan (Field Staff)]] - degree 2, connects to 1 community