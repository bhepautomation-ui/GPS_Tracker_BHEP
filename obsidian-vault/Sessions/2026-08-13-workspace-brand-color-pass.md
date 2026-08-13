---
title: Workspace Brand Color Pass
date: 2026-08-13
phase: Phase 17 — Development
tags: [session, frontend, brand, workspace, styling]
---

# Workspace Brand Color Pass

## Request

User asked to adjust the current RACEMAP-inspired workspace colors to GPS Tracker/BHEP brand colors and avoid carrying over RACEMAP-like blue.

## Brand Source

- `docs/brand-guidelines.md`
- `assets/design-tokens.css`
- Brand context extracted through `.agents/skills/brand/scripts/inject-brand-context.cjs --json`

## Changes

- Replaced workspace/admin blue accents with Signal Red `var(--accent)`.
- Updated top nav active states, primary create buttons, filter/list controls, row links, row actions, help tab, and usage bars.
- Updated Create Map setup rail active states, map route overlay, elevation border/line/area, chart tags, add-on icons, Data API/Docs accents, and right-side route panel.
- Changed Visualisation default base color to `#B42318`.
- Converted Trackers admin blue-ish empty/copy icon colors to graphite neutrals.
- Kept semantic states distinct: success, warning, critical, trial amber.

## Validation

- `npm run check` in `apps/dashboard`: PASS.
- `npm run build` in `apps/dashboard`: PASS.

## Notes

- Layout remains RACEMAP-inspired, but color ownership is now GPS Tracker/BHEP.
- Synthetic map base still uses natural map colors; route and operational controls now use the BHEP brand accent.
