---
type: community
cohesion: 0.16
members: 16
---

# Mobile App & Tracker Ingestion

**Cohesion:** 0.16 - loosely connected
**Members:** 16 nodes

## Members
- [[Expo  EAS Build]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Flexible Protocol Adapter Architecture]] - rationale - 2026-07-03-gps-tracking-event-prd.md
- [[Freshness Status (freshdelayedstaleofflinecritical)]] - rationale - 2026-07-03-gps-tracking-event-prd.md
- [[Ingestion]] - concept - knowledge/Glossary.md
- [[Location Update]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Map Marker ToggleFilter]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Mobile App (Android & iOS)]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Operational Assignment]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Participant Auth (QR + BIBPIN)]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Participant Metrics]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Peserta (Participant)]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Physical GPS Tracker Device]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[React Native  Expo (Mobile)]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Telemetry]] - concept - knowledge/Glossary.md
- [[Tracker (entity)]] - concept - 2026-07-03-gps-tracking-event-prd.md
- [[Tracking Device (record)]] - concept - 2026-07-03-gps-tracking-event-prd.md

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Mobile_App__Tracker_Ingestion
SORT file.name ASC
```

## Connections to other communities
- 2 edges to [[_COMMUNITY_Realtime Backend & Playback]]
- 1 edge to [[_COMMUNITY_Event Structure & Routing]]
- 1 edge to [[_COMMUNITY_Communication & Privacy]]
- 1 edge to [[_COMMUNITY_Results, Ranking & Geofencing]]

## Top bridge nodes
- [[Location Update]] - degree 7, connects to 2 communities
- [[Mobile App (Android & iOS)]] - degree 4, connects to 1 community
- [[Participant Metrics]] - degree 3, connects to 1 community