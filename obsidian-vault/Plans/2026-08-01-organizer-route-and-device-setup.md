---
title: Organizer Route and Device Setup Plan
type: implementation-plan
status: APPROVED PRIORITY
phase: 17
approved: 2026-08-01
---

# Organizer Route and Device Setup Plan

> [!success] Priority
> This is the primary Phase 17 implementation priority until its acceptance criteria are complete.

## Outcome

Provide an authenticated, event-scoped Organizer Workspace where existing `admin_event` or `operator`
staff can create and publish routes, register participants, register physical tracker inventory, and
assign a device to each participant.

## Decisions locked by the user

| Area | Decision |
|---|---|
| Access | Existing Supabase event staff only; no public organizer self-service in this work item. |
| Manual route | Leaflet waypoint editor: add, drag, reorder, delete; no road-following provider. |
| Route lifecycle | Draft route version followed by explicit publish; published history remains immutable. |
| Participant/device flow | Two steps: participant registry first, device inventory and assignment second. |
| Device credential | Organizer manages metadata and assignment only; ingestion secret remains super-admin/vendor-only. |
| Brand | Red, white, black, and gray identity; operational state colours remain semantic exceptions. |

## Implementation sequence

1. **Access and organiser shell** — real Supabase staff session, `/organizer` route guard, event switcher,
   and event-scoped navigation: Overview, Route Studio, Participants, Device Fleet, Readiness.
2. **Route data and Route Studio** — add `route_version` and active-version linkage, backfill legacy
   routes, private GPX storage, validation, GPX import, Leaflet waypoint drafting, and explicit publish.
   Existing participants retain their route version; no automatic reassignment on publish.
3. **Participant Registry** — single-entry form plus CSV UI using the existing validated participant
   import RPC; searchable participant table with category, route version, assigned device, and readiness.
4. **Device Fleet** — add event-device inventory scope; create event-scoped device registration and
   assignment RPCs. Preserve atomic assignment/replacement history and block duplicate IMEI or active
   device conflicts.
5. **Readiness and quality** — readiness exceptions, RLS tests, UI/GPX validation tests, dashboard
   regression tests, build, and documented operational handoff.

## Data and security contract

- New `route_version` records source (`gpx`/`manual`), geometry, distance, version number, draft/published
  status, source-file path, author, and timestamps. `route.active_version_id` identifies the route used
  by Race Control and public projections.
- New `event_device_inventory` makes unassigned devices visible only within their authorised event.
- New organiser RPCs validate `event_staff_assignment` for participant upsert, device registration,
  route draft/publish, organiser snapshot, and device assignment.
- GPX storage is private. Browser access uses authorized upload/signed download; device secrets and
  service-role credentials never reach the browser.

## Acceptance criteria

- A permitted organiser can create a category route via valid GPX or manual waypoints, preview it, and
  publish it; an invalid GPX receives an actionable error.
- A publish creates a new version without silently changing the old version or existing participant
  context.
- An organiser can create/import participants, register a device, and assign it; duplicate/active
  assignment conflicts are blocked with a clear message.
- A staff user from another event cannot read or mutate routes, participants, devices, assignments, or
  GPX files.
- Race Control and public map keep reading the published active route; all dashboard checks and build pass.

## Related

- [[Phase-17-Development]]
- [[Phase-16-Implementation-Plan]]
- [[Phase-07-Information-Architecture]]
- [[Phase-11-Data-Model]]
- [[Phase-12-API-Specification]]
- [[Brand-Identity]]
