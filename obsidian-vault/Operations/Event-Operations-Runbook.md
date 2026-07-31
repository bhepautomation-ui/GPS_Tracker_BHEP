---
title: Event Operations Runbook
status: draft-for-QA
source: PRD v2
---

# Event Operations Runbook

## Before start

1. Confirm event timezone, public tracking policy, privacy zones, route, checkpoint, and COT.
2. Register every device, provision its ingestion secret out-of-band, assign it atomically, and retain a spare.
3. Run simulation: normal telemetry, duplicate message, unknown device, backlog, replacement, alert, checkpoint, and public map privacy.
4. Confirm staff event assignment, Race Control snapshot, and participant QR/BIB+PIN paths.

## During event

1. Use Race Control freshness, device-aware search, and the selected tracker panel to investigate.
2. Take ownership of an alert with **Ambil**, then Ack/Tangani/Selesaikan only after the operational action.
3. Use manual checkpoint verification only after field confirmation; record context in the operational log.
4. For medical emergency: acknowledge, assign an on-call responder, preserve the alert, and use the last internal position only with authorised responders.
5. Do not use public-map positions for dispatch; they are intentionally delayed and rounded.

## Failure fallback

- Dashboard snapshot error: verify network/session/event access; refresh after recovery.
- Device unknown/unassigned/auth failure: inspect `ingestion_rejection`, correct inventory/assignment/credential, then resend a new message id.
- GPS vendor outage: keep manual checkpoint and incident record; do not fabricate location history.
- Public map issue: disable public tracking at event policy level; raw telemetry remains restricted.

## After event

1. Resolve or document all open alerts, unassign/return devices, and preserve assignment history.
2. Validate provisional results, have Super Admin publish Official, and export revision/approver metadata.
3. Review purge schedule, incident evidence, and feedback before retention actions.
