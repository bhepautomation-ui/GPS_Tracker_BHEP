---
title: Map Right Layer Panel
date: 2026-08-13
phase: Phase 17 — Development
tags: [session, frontend, organizer-workspace, map-tab]
---

# Map Right Layer Panel

## Request

User pointed out that the RACEMAP Map tab reference has a right-side control rail with several tabs/accordion sections.

## Changes

- Replaced the lower `Add Elements` strip in the Map tab with a right-side `Map layer settings` rail.
- Added `Tracks and Lines` expanded state with demo track `JUARCC25_150`, `Add Track`, and `Remove all tracks`.
- Added collapsed sections for `Points of Interest`, `Splits`, `Viewport`, `External Layers`, and `Import/Export`.
- Kept the map preview primary and left `RouteStudio` below the map workbench.
- Added responsive CSS so the layer rail stacks below the map on smaller screens.
- Updated smoke tests to assert the right-side layer settings panel and accordion items.

## Validation

- `npm run check` in `apps/dashboard`: PASS.
- `npm run build` in `apps/dashboard`: PASS.

## Scope

- Frontend-only visual/interaction parity. The accordion sections are placeholders for the next detailed configuration pass.
