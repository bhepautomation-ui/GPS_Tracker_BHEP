---
title: Session - Create Map Tabbed Sections
date: 2026-08-13
type: session
tags: [phase-17, development, workspace, create-map, tabs]
---

# Session - Create Map Tabbed Sections

## Context

- User corrected the Create Map IA: all Single Map admin sections must not be stacked inside `Basic`.
- RACEMAP URLs for `map`, `visualisation`, `participants`, `prediction`, `dataapi`, `sponsor`,
  `leaderboard`, `advanced`, `passcode_keys`, `analytics`, and `integrations` define separate section
  destinations in the reference product.
- This remains a GPS Tracker/BHEP frontend implementation inspired by the reference layout, not a brand clone.

## Implementation

- Converted the Create Map setup rail from anchor-scroll navigation into stateful tab buttons.
- `Basic` now renders only the basic setup surface, QR/key link, checkout, and add-ons.
- Added a standalone `Map` tab that contains map style controls, an element/action panel, and the existing
  `RouteStudio`.
- Kept the previously built standalone content panels for `Visualisation`, `Participants`, `Documentation`,
  `Prediction`, `Data API`, `Sponsor Logo`, `Leaderboard`, `Advanced`, `Passcode/Keys`, `Analytics`, and
  `Integrations`.
- Updated smoke coverage to verify tab isolation: `RouteStudio` appears on `Map` and not on `Basic` or
  `Visualisation`.

## Validation

- `npm run check` in `apps/dashboard`: PASS.
- `npm run build` in `apps/dashboard`: PASS.
- Remaining warning: existing `AccessPage.tsx` Fast Refresh warning from lint, no blocking error.

## Files

- `apps/dashboard/src/components/OrganizerWorkspace.tsx`
- `apps/dashboard/src/styles/components.css`
- `apps/dashboard/src/styles/layout.css`
- `apps/dashboard/src/test/smoke.test.tsx`

## Status

Phase 17 remains IN PROGRESS. This session resolves the Create Map tab structure issue for the current
frontend pass.
