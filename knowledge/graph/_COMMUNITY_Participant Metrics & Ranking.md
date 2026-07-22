---
type: community
cohesion: 0.16
members: 16
---

# Participant Metrics & Ranking

**Cohesion:** 0.16 - loosely connected
**Members:** 16 nodes

## Members
- [[BIB + PIN Authentication]] - concept - knowledge/Components/Mobile-App.md
- [[BIB  Participant Number]] - concept - knowledge/Glossary.md
- [[Backfill  Backlog Handling Logic]] - concept - knowledge/Components/Device-Ingestion-Adapter.md
- [[Backlog  Buffer Location (Backfill)]] - concept - knowledge/Glossary.md
- [[Cut-Off Time (COT)_1]] - concept - knowledge/Glossary.md
- [[Did Not Finish (DNF)]] - concept - knowledge/Glossary.md
- [[Did Not Start (DNS)]] - concept - knowledge/Glossary.md
- [[Disqualified (DQ)]] - concept - knowledge/Glossary.md
- [[Domain Glossary]] - document - knowledge/Glossary.md
- [[Geofencing & Out-of-Route]] - concept - knowledge/Glossary.md
- [[Ingestion]] - concept - knowledge/Glossary.md
- [[Participant Metrics]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Provisional vs Official]] - concept - knowledge/Glossary.md
- [[Ranking & Result Status Logic]] - concept - knowledge/Components/Supabase-Backend.md
- [[Telemetry]] - concept - knowledge/Glossary.md
- [[packagesshared (types & constants)]] - code - packages/shared/README.md

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Participant_Metrics__Ranking
SORT file.name ASC
```

## Connections to other communities
- 7 edges to [[_COMMUNITY_Architecture & Docs Hub]]
- 3 edges to [[_COMMUNITY_Race Rules & Results]]
- 2 edges to [[_COMMUNITY_Mobile, Chat & Device]]

## Top bridge nodes
- [[Domain Glossary]] - degree 12, connects to 2 communities
- [[Participant Metrics]] - degree 3, connects to 2 communities
- [[Ranking & Result Status Logic]] - degree 4, connects to 1 community
- [[packagesshared (types & constants)]] - degree 4, connects to 1 community
- [[Backfill  Backlog Handling Logic]] - degree 3, connects to 1 community