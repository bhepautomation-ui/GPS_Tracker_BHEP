---
type: community
cohesion: 0.25
members: 8
---

# Shared Domain Types

**Cohesion:** 0.25 - loosely connected
**Members:** 8 nodes

## Members
- [[AlertSeverity]] - code - packages/shared/src/index.ts
- [[AlertState]] - code - packages/shared/src/index.ts
- [[NormalizedTelemetry]] - code - packages/shared/src/index.ts
- [[QuickHelpKind]] - code - packages/shared/src/index.ts
- [[ResultStatus]] - code - packages/shared/src/index.ts
- [[TelemetryStatus]] - code - packages/shared/src/index.ts
- [[TrackerRole]] - code - packages/shared/src/index.ts
- [[index.ts]] - code - packages/shared/src/index.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Shared_Domain_Types
SORT file.name ASC
```
