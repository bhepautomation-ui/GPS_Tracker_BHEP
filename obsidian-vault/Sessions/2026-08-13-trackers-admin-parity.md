---
title: Session - Trackers Admin Parity
date: 2026-08-13
type: session
tags: [phase-17, development, workspace, trackers, chrome-inspection]
---

# Session - Trackers Admin Parity

## Context

- User requested Chrome Computer Use for RACEMAP tracker admin references:
  - `https://racemap.com/admin/trackers`
  - `https://racemap.com/admin/message-templates`
  - `https://racemap.com/admin/sim-cards`
- Browser inspection was read-only. No form submit, payment, credential, cookie, localStorage, or browser
  storage inspection was performed.

## Reference Notes

- `admin/trackers`: top horizontal workspace nav, left filter tree, `Add Tracker`, search, `Actions`,
  split upper/lower tables, tracker rows, and right inspector with `Tracker`, `Cell`, `Cell Range`.
- `admin/message-templates`: full page with `Your templates` empty table, toolbar search/export/add,
  `Public templates` table, columns `Name`, `Id`, `Variant`, `Public`, `Tracker Types`, `Action`,
  copyable short IDs, and tracker type chips.
- `admin/sim-cards`: centered `SIM-Cards` table card, `Loaded: 0`, search placeholder
  `ICCID, Name or MSISDN...`, columns `#`, `ICCID`, `Tracker Name`, `MSISDN`, `Data Usage`, `Status`,
  and empty state `No SIM Cards subscribed!`.

## Implementation

- Rebuilt `Trackers > Management` shell as a RACEMAP-inspired admin surface while preserving existing
  `DeviceFleetView` and `ParticipantsView` below the split tracker table.
- Rebuilt `Message Template` as two dense tables with search/export/add controls, variant/public columns,
  short IDs, and tracker type chips.
- Rebuilt `Simcard` as a centered empty SIM table matching the inspected reference structure.
- Updated smoke coverage for message template columns and SIM empty state.

## Validation

- `npm run check` in `apps/dashboard`: PASS.
- `npm run build` in `apps/dashboard`: PASS.
- Existing lint warning remains in `AccessPage.tsx` for Fast Refresh only-export-components.

## Files

- `apps/dashboard/src/components/OrganizerWorkspace.tsx`
- `apps/dashboard/src/styles/components.css`
- `apps/dashboard/src/styles/layout.css`
- `apps/dashboard/src/test/smoke.test.tsx`

## Status

Phase 17 remains IN PROGRESS. This is frontend/workspace parity only; real tracker provider APIs,
SIM subscriptions, command dispatch, and billing remain out of scope for this pass.
