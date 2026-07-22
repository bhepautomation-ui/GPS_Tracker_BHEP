---
type: community
cohesion: 0.36
members: 8
---

# Ingestion Adapters

**Cohesion:** 0.36 - loosely connected
**Members:** 8 nodes

## Members
- [[NormalizedTelemetry_1]] - code - apps/ingestion/src/adapters.ts
- [[PORT]] - code - apps/ingestion/src/index.ts
- [[ProtocolAdapter]] - code - apps/ingestion/src/adapters.ts
- [[adapters.ts]] - code - apps/ingestion/src/adapters.ts
- [[index.ts_1]] - code - apps/ingestion/src/index.ts
- [[jsonTestAdapter]] - code - apps/ingestion/src/adapters.ts
- [[persist()]] - code - apps/ingestion/src/index.ts
- [[server]] - code - apps/ingestion/src/index.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Ingestion_Adapters
SORT file.name ASC
```
