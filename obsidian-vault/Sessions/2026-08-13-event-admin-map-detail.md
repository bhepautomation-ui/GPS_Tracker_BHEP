---
title: Event Admin Map Detail Rebaseline
date: 2026-08-13
phase: Phase 17 — Development
tags: [session, frontend, organizer-workspace, create-map, map-detail]
---

# Event Admin Map Detail Rebaseline

## Request

User corrected the Tracking Maps behavior: event rows must not open only Race Control. They should open a full event admin/settings surface like RACEMAP event admin pages, and the Map tab should visually match the provided map-first reference with route and elevation chart.

## Changes

- Updated `OrganizerWorkspace` view state with `event-admin` so `Tracking Maps` rows can open reusable Single Map settings.
- Event ID opens `Basic`; row `Map` opens `Map`; row participant quick action opens `Participants`.
- Added `Race Control` as an explicit action inside event settings and changed the back path from Race Control to `Event Settings`.
- Updated `CreateMapView` to accept an existing event, initial tab, and optional Race Control callback.
- Rebuilt the Map tab top surface as a full map preview with base style toolbar, city labels, route overlay, map controls, scale label, and elevation chart overlay.
- Kept `RouteStudio` below the map preview so the existing route editing workflow remains usable.
- Updated smoke tests to assert event settings routing, Map tab rendering, elevation chart presence, and Race Control access from settings.

## Validation

- `npm run check` in `apps/dashboard`: PASS.
- `npm run build` in `apps/dashboard`: PASS.
- Dev server started at `http://127.0.0.1:5175/`.
- Browser visual automation with Playwright was attempted from Node REPL but Playwright is not installed/importable in this environment.

## Notes

- Scope remains frontend-only state. URL subpaths like `/admin/events/:id/basic` are still deferred.
- The map preview is CSS/SVG-based, not real Mapbox tiles, to avoid introducing API keys or network dependencies in this pass.
