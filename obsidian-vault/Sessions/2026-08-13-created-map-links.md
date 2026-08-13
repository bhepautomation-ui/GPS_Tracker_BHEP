---
title: Session - Created Map Links
date: 2026-08-13
type: session
tags: [phase-17, development, workspace, create-map, tracking-maps]
---

# Session - Created Map Links

## Context

- User requested the `Tracking Maps` link/list behavior: when a map is created through `+ Create Map`,
  it should appear in the map/event list like RACEMAP `/admin/events`.
- User also requested row links to be active so clicking an event opens the map/detail.

## Implementation

- Added workspace-local `eventMaps` state seeded from demo maps.
- `CreateMapView` now emits a demo `EventMap` on `Save basic setup`.
- Newly saved maps are prepended to `Tracking Maps`.
- Event ID in `MapRow` is now clickable and opens the existing embedded `RaceControl`.
- `Map` row action still opens the same Race Control detail.
- Race Control header now shows the selected map name and event ID.

## Validation

- `npm run check` in `apps/dashboard`: PASS.
- `npm run build` in `apps/dashboard`: PASS.
- Existing lint warning remains in `AccessPage.tsx` for Fast Refresh only-export-components.

## Files

- `apps/dashboard/src/components/OrganizerWorkspace.tsx`
- `apps/dashboard/src/styles/components.css`
- `apps/dashboard/src/test/smoke.test.tsx`

## Status

Phase 17 remains IN PROGRESS. This is a frontend-local workflow; backend persistence and route subpaths are
deferred.
