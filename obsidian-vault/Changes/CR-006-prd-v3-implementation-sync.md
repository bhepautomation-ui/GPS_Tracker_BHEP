---
title: CR-006 — PRD v3 Implementation Sync
type: change-request
date: 2026-08-13
status: accepted
tags: [change-request, prd, phase-17, implementation-sync]
---

# CR-006 — PRD v3 Implementation Sync

Change ID: CR-006

Requested change:
Update the approved PRD baseline so it reflects the actual product shape implemented during Phase 17 through 2026-08-13.

Reason:
The product has materially changed since PRD v2. The current app now includes public navigation rebaseline, Organizer Workspace, Create Map admin tabs, Trackers admin surfaces, and public Live Events detail tabs. The PRD must be rejuvenated so planning, backlog, QA, and release gates match the current implementation.

Affected requirements:
- Public navigation.
- Public GPS Trackers catalog.
- Public Live Events directory and event detail.
- Organizer Workspace.
- Tracking Maps.
- Create Map / Single Map admin.
- Trackers Management, Message Template, Simcard.
- Race Control entry points.
- Public privacy and tab visibility rules.

Affected screens:
- `/`
- `/trackers`
- `/events`
- `/events/:slug`
- `/login`
- `/signup`
- `/workspace`
- `/organizer`
- `/dashboard`
- `/public`

Affected database:
- No immediate schema change in this CR.
- PRD v3 identifies future model/API needs for `TrackingMap`, `PublicLiveTabConfig`, `WeatherLayerConfig`, `ReplaySession`, `PublicPhotoItem`, `MessageTemplate`, and `SimCard`.

Affected API:
- No immediate API implementation in this CR.
- Future API work required for persisted created maps, per-event tab config, public live tabs, weather/replay/analytics/photo integration, usage quota, and tracker commerce.

Affected timeline:
- Phase 17 remains IN PROGRESS.
- PRD v3 becomes the active requirement baseline for remaining development/QA alignment.

Risk:
- Documentation may now describe demo surfaces that are not production-ready.
- Backend/security backlog must catch up with frontend product surface.

Recommendation:
Accept PRD v3 as the implementation-aligned requirement baseline and keep demo/production boundaries explicit.

Decision:
Accepted. `2026-08-13-gps-tracking-event-prd-v3.md` is created as the latest PRD artifact while PRD v2 remains historical reference.
