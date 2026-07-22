---
type: community
cohesion: 0.25
members: 8
---

# GPS Simulator Script

**Cohesion:** 0.25 - loosely connected
**Members:** 8 nodes

## Members
- [[DEVICES]] - code - apps/ingestion/scripts/simulate.mjs
- [[END]] - code - apps/ingestion/scripts/simulate.mjs
- [[INTERVAL]] - code - apps/ingestion/scripts/simulate.mjs
- [[PORT_1]] - code - apps/ingestion/scripts/simulate.mjs
- [[START]] - code - apps/ingestion/scripts/simulate.mjs
- [[STEPS]] - code - apps/ingestion/scripts/simulate.mjs
- [[simulate.mjs]] - code - apps/ingestion/scripts/simulate.mjs
- [[sock]] - code - apps/ingestion/scripts/simulate.mjs

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/GPS_Simulator_Script
SORT file.name ASC
```
