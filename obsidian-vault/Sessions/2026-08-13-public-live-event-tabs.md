---
title: Public Live Event Tabs Activation
type: session
date: 2026-08-13
tags: [phase-17, frontend, live-events, public-map, tabs]
---

# Public Live Event Tabs Activation

## Summary

- Public event detail tabs are now active: `Live`, `Windy`, `Leaderboard`, `Replay`, `Analytics`, and `#Photo`.
- `Live` keeps the participant marker flow and click-to-open participant popup.
- `Windy` adds a weather/wind overlay panel.
- `Leaderboard` adds a public current-race-order table.
- `Replay` adds playback timeline controls and key event moments.
- `Analytics` adds public stats and a checkpoint density chart.
- `#Photo` adds a geotagged event photo feed.

## Files Touched

- `../apps/dashboard/src/components/PublicTrackingPage.tsx`
- `../apps/dashboard/src/styles/components.css`
- `../apps/dashboard/src/test/smoke.test.tsx`

## Validation

- `npm run check` in `apps/dashboard` - PASS; existing Fast Refresh warning remains in `AccessPage.tsx`.
- `npm run build` in `apps/dashboard` - PASS; Vite reports existing large chunk warning after minification.
- Chrome Computer Use visual check on local Vite server:
  - `Analytics` panel rendered with stats and chart.
  - `#Photo` panel rendered with photo cards.
- `graphify update .` - PASS after sandbox escalation; output refreshed in `graphify-out/`.

## Scope Notes

- This is still frontend-only demo state. Real replay telemetry, Windy/weather API, photo uploads, and live analytics backend are not wired yet.
