---
title: Session — Create Map Admin Parity
type: session
date: 2026-08-13
tags: [phase-17, development, workspace, create-map, trackers]
---

# Session — Create Map Admin Parity

## Scope

- Expanded `+ Create Map` beyond Basic into RACEMAP-inspired admin sections from Visualisation through Integrations.
- Rebuilt internal `Trackers` submenu views to better match RACEMAP tracker administration patterns.
- Kept implementation frontend-only and reuse-first; no production auth, billing, tracker API, message delivery, SIM provider, or external integration was added.

## Reference

- Read-only Chrome inspection of logged-in RACEMAP pages:
  - `/admin/events/.../visualisation`
  - `/map`
  - `/participants`
  - `/prediction`
  - `/dataapi`
  - `/sponsor`
  - `/leaderboard`
  - `/advanced`
  - `/passcode_keys`
  - `/analytics`
  - `/integrations`
  - `/admin/trackers`
  - `/admin/message-templates`
  - `/admin/sim-cards`
- Sensitive browser storage, cookies, and passwords were not inspected; no RACEMAP form was submitted.

## Implemented

- Create Map:
  - `Visualisation`: unit system, base color, reload/presenter/sidebar toggles, info tab, contact and registration fields.
  - `Participants`: import/export/add/rent/actions toolbar and participant table skeleton.
  - `Documentation`: setup, activation, and support runbook cards.
  - `Prediction`: activation status, timing system, segments, and transponder start-time fields.
  - `Data API`: endpoint cards for `*/times`, `*/current`, `*/ranks`, `*/distance`, and `*/unified`.
  - `Sponsor Logo`: upload/alignment/link setup.
  - `Leaderboard`: scoring element toggles and export actions.
  - `Advanced`: interpolation, live delay, pinning, target distance, and disabled danger-zone notice.
  - `Passcode/Keys`: passcode, QR download, and key generation draft.
  - `Analytics`: charge/load/action-log demo metrics.
  - `Integrations`: RACE RESULT event ID and sync toggles.
- Trackers:
  - `Management`: filter rail, dense table area, reused participant registry/device fleet, and tracker inspector.
  - `Message Template`: private-template empty state and public template table.
  - `SIM Cards`: stock metrics and SIM card table.

## Validation

- `npm run check` in `apps/dashboard`: PASS, 71 tests.
- `npm run build` in `apps/dashboard`: PASS.
- Browser smoke check at `http://127.0.0.1:5174/workspace`: Create Map renders Visualisation, Integrations, and RACE RESULT Event ID.

## Notes

- Existing lint warning remains: `AccessPage.tsx` Fast Refresh rule. It is non-blocking and pre-existing.
- Graphify sync is part of the close-out step for this session.
