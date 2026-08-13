---
title: Public Live Event Reference Parity
type: session
date: 2026-08-13
tags: [phase-17, frontend, live-events, public-map, reference-parity]
---

# Public Live Event Reference Parity

## Summary

- Public live event tabs were reworked from small overlay panels into standalone surfaces that follow the inspected FollowMyChallenge Rhino Cup behavior.
- `Live` remains the fullscreen public map with participant markers and click-to-open popup metrics.
- `Windy` is now a full map/weather mode with wind streak layer, `Windy.com` label, `Change Layer`, participant pins, and bottom forecast timeline.
- `Replay` is now a full map mode with a left control rail for global/status/tag/group/participant controls and a bottom replay timeline.
- `Analytics` is now a full dashboard surface with `Participants Overview`, donut charts, recent progress, distance chart, and progress table.
- `#Photo` is now a full social/photo feed surface with masonry-style tiles and `Load more`.
- `Leaderboard` is event-conditional. It remains enabled for the Munich demo event and is hidden for `Rhino Cup I`, matching the reference event behavior.

## Files Touched

- `../apps/dashboard/src/components/PublicTrackingPage.tsx`
- `../apps/dashboard/src/styles/components.css`
- `../apps/dashboard/src/test/smoke.test.tsx`

## Validation

- `npm run check` in `apps/dashboard` - PASS; existing Fast Refresh warning remains in `AccessPage.tsx`.
- `npm run build` in `apps/dashboard` - PASS; Vite reports a large chunk warning after minification.
- Browser pixel inspection was not completed in this session because the callable Chrome/Playwright tool was unavailable and the dashboard package does not include Playwright/Puppeteer dependencies.

## Scope Notes

- This remains frontend-only demo implementation.
- Real Windy/weather provider integration, replay telemetry backend, analytics backend, social photo ingestion, and per-event tab configuration API remain out of scope for this pass.
