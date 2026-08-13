---
title: Map Route Studio Merge
date: 2026-08-13
phase: Phase 17 — Development
tags: [session, frontend, organizer-workspace, map-tab, route-studio]
---

# Map Route Studio Merge

## Request

User noted that the Map tab rendered two maps: the new RACEMAP-inspired map preview and the existing Route Studio map. They asked whether these could be merged.

## Changes

- Removed `RouteStudio` render from the Map tab.
- Kept a single primary map workbench with right-side layer/settings rail.
- Merged route-editing demo state into `Tracks and Lines`:
  - waypoint count
  - demo distance/source
  - version chip
  - `Delete waypoint 1`
  - `Publish version`
- Updated smoke tests to assert there is no `Route Studio` heading in the Map tab while route editing controls still work.

## Validation

- `npm run check` in `apps/dashboard`: PASS.
- `npm run build` in `apps/dashboard`: PASS.

## Follow-up

- Direct click/drag editing on the single map canvas is not implemented yet. This pass removes duplicate map rendering and keeps the route workflow discoverable in the right rail.
