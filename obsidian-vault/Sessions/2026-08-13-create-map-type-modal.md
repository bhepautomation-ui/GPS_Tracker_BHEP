---
title: Session — Create Map Type Modal
type: session
date: 2026-08-13
tags: [phase-17, development, workspace, create-map, modal]
---

# Session — Create Map Type Modal

## Scope

- Added the first-step `Create New Tracking Map` modal shown when organizer clicks `+ Create Map`.
- The modal is based on the user-provided RACEMAP screenshot and adapted to GPS Tracker/BHEP branding.

## Implemented

- `Single Map` card is active and opens the existing Create Map setup via `Create Free Trial`.
- `Safemap`, `Group Map`, and `Stages` cards are visible but disabled for this iteration.
- Close button returns to `Tracking Maps`.
- Dialog uses semantic `role="dialog"`, `aria-modal`, labelled title, disabled button states, and responsive one-column mobile layout.

## Validation

- `npm run check` in `apps/dashboard`: PASS, 71 tests.
- `npm run build` in `apps/dashboard`: PASS.

## Notes

- Existing non-blocking warning remains: `AccessPage.tsx` Fast Refresh rule.
- No backend, billing, payment, or real map creation API was added.
