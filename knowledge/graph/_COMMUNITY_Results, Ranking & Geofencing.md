---
type: community
cohesion: 0.25
members: 8
---

# Results, Ranking & Geofencing

**Cohesion:** 0.25 - loosely connected
**Members:** 8 nodes

## Members
- [[DNF (Did Not Finish)]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[DNS (Did Not Start)]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[DQ (Disqualified)]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Finished]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Geofencing (Glossary)]] - concept - knowledge/Glossary.md
- [[Geofencing  Radius Detection]] - rationale - 2026-07-03-gps-tracking-event-prd.md
- [[LiveProvisional Leaderboard]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Off-Route Warning (100m)]] - rationale - 2026-07-03-gps-tracking-event-prd.md

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Results_Ranking__Geofencing
SORT file.name ASC
```

## Connections to other communities
- 1 edge to [[_COMMUNITY_Event Structure & Routing]]
- 1 edge to [[_COMMUNITY_Mobile App & Tracker Ingestion]]
- 1 edge to [[_COMMUNITY_Operational Alerts & Warnings]]
- 1 edge to [[_COMMUNITY_Docs & Context System]]

## Top bridge nodes
- [[LiveProvisional Leaderboard]] - degree 5, connects to 1 community
- [[Geofencing  Radius Detection]] - degree 4, connects to 1 community
- [[Off-Route Warning (100m)]] - degree 2, connects to 1 community
- [[Geofencing (Glossary)]] - degree 2, connects to 1 community