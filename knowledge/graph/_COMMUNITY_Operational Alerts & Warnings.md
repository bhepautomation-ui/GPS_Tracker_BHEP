---
type: community
cohesion: 0.40
members: 6
---

# Operational Alerts & Warnings

**Cohesion:** 0.40 - moderately connected
**Members:** 6 nodes

## Members
- [[Admin Event  Operator Dashboard]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Medis Darurat (Emergency)]] - rationale - 2026-07-03-gps-tracking-event-prd.md
- [[Operational Alert]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Quick Help Buttons]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Warning Follow-up Workflow]] - rationale - 2026-07-03-gps-tracking-event-prd.md
- [[Warning Severity (InfoWarningCritical)]] - rationale - 2026-07-03-gps-tracking-event-prd.md

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Operational_Alerts__Warnings
SORT file.name ASC
```

## Connections to other communities
- 1 edge to [[_COMMUNITY_Dashboard & Result Publishing]]
- 1 edge to [[_COMMUNITY_Results, Ranking & Geofencing]]
- 1 edge to [[_COMMUNITY_Event Structure & Routing]]
- 1 edge to [[_COMMUNITY_Communication & Privacy]]

## Top bridge nodes
- [[Operational Alert]] - degree 6, connects to 2 communities
- [[Quick Help Buttons]] - degree 3, connects to 1 community
- [[Admin Event  Operator Dashboard]] - degree 2, connects to 1 community