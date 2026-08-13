---
title: Public Live Events Frontend Rebaseline
type: session
date: 2026-08-13
tags: [phase-17, frontend, live-events, public-map]
---

# Public Live Events Frontend Rebaseline

## Summary

- Public `/events` directory was rebuilt toward the FollowMyChallenge live maps pattern while keeping BHEP/GPS Tracker branding.
- Event cards now open `/events/<slug>` detail routes, starting with `munich-milan-gravel-2026`.
- Public event detail is a fullscreen live map mock with a black event header, map style controls, route overlay, checkpoints, distance tags, participant markers, right map controls, sponsor chips, and update status bar.
- Participant marker click opens a metric popup matching the requested interaction pattern: rank/name, chips, tracker source, next checkpoint, distance, speed, time, weather, battery, and track show/hide controls.
- `/public` remains the existing demo/Supabase-compatible public tracking route.

## Files Touched

- `../apps/dashboard/src/App.tsx`
- `../apps/dashboard/src/components/PublicTrackingPage.tsx`
- `../apps/dashboard/src/styles/components.css`
- `../apps/dashboard/src/test/smoke.test.tsx`

## Validation

- `npm run check` in `apps/dashboard` - PASS; existing Fast Refresh warning remains in `AccessPage.tsx`.
- `npm run build` in `apps/dashboard` - PASS.
- Chrome Computer Use local visual check:
  - `http://127.0.0.1:5176/events` rendered the directory with Live Now and event cards.
  - `http://127.0.0.1:5176/events/munich-milan-gravel-2026` rendered the fullscreen map.
  - Popup is absent on initial load and appears after clicking participant marker.
- `graphify update .` - PASS after sandbox escalation; output refreshed in `graphify-out/`.

## Scope Notes

- This is frontend-only demo data. Real event directory API, real tiles, real participant tracking data, live weather, and sponsor assets remain future work.
- Reference URLs were used for layout/interaction study only; no competitor logo, data ownership, or brand palette was copied.
