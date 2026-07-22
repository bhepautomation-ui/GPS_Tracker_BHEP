---
type: community
cohesion: 0.09
members: 25
---

# Race Rules & Results

**Cohesion:** 0.09 - loosely connected
**Members:** 25 nodes

## Members
- [[Checkpoint]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Checkpoint Validation (GPS + Manual)]] - rationale - 2026-07-03-gps-tracking-event-prd.md
- [[Cut-Off Time (COT)]] - rationale - 2026-07-03-gps-tracking-event-prd.md
- [[DNF (Did Not Finish)]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[DNS (Did Not Start)]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[DQ (Disqualified)]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Emergency Button Flow]] - concept - knowledge/Architecture.md
- [[Finished]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Geofencing (Glossary)]] - concept - knowledge/Glossary.md
- [[Geofencing  Radius Detection]] - rationale - 2026-07-03-gps-tracking-event-prd.md
- [[LiveProvisional Leaderboard]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Medis Darurat (Emergency)]] - rationale - 2026-07-03-gps-tracking-event-prd.md
- [[Off-Route Warning (100m)]] - rationale - 2026-07-03-gps-tracking-event-prd.md
- [[Offline Priority Score]] - concept - knowledge/Glossary.md
- [[Operational Alert Workflow]] - concept - knowledge/Components/Dashboard-UI.md
- [[Panitia Lapangan (Field Staff)]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[PostgreSQL Relational Schema]] - concept - knowledge/Components/Supabase-Backend.md
- [[Quick Help  Emergency Chat]] - concept - knowledge/Components/Mobile-App.md
- [[Quick Help Buttons]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Telemetry Data Flow & Alert Logic]] - concept - knowledge/Architecture.md
- [[Timeline  Replay Mode_1]] - concept - knowledge/Components/Dashboard-UI.md
- [[Warning Severity (InfoWarningCritical)]] - rationale - 2026-07-03-gps-tracking-event-prd.md
- [[location_update table]] - concept - knowledge/Components/Supabase-Backend.md
- [[operational_alert table]] - concept - knowledge/Components/Supabase-Backend.md
- [[tracker table]] - concept - knowledge/Components/Supabase-Backend.md

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Race_Rules__Results
SORT file.name ASC
```

## Connections to other communities
- 8 edges to [[_COMMUNITY_Architecture & Docs Hub]]
- 3 edges to [[_COMMUNITY_Participant Metrics & Ranking]]
- 2 edges to [[_COMMUNITY_Mobile, Chat & Device]]
- 1 edge to [[_COMMUNITY_Event & Route Domain]]
- 1 edge to [[_COMMUNITY_Dashboard & Export]]

## Top bridge nodes
- [[Telemetry Data Flow & Alert Logic]] - degree 5, connects to 2 communities
- [[operational_alert table]] - degree 9, connects to 1 community
- [[LiveProvisional Leaderboard]] - degree 5, connects to 1 community
- [[PostgreSQL Relational Schema]] - degree 5, connects to 1 community
- [[Checkpoint]] - degree 4, connects to 1 community