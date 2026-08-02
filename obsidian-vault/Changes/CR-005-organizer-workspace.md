---
title: CR-005 — Organizer Workspace & Manual Route Setup
type: change-request
status: APPROVED BY USER
date: 2026-08-01
---

# CR-005 — Organizer Workspace & Manual Route Setup

**Requested change:** Add an event-staff **Organizer Workspace** (`/organizer`) covering Overview,
Route Studio (manual waypoint editor + GPX import + versioned publish), Participant Registry (form +
CSV), Device Fleet (inventory + assignment), and Readiness — per
[[2026-08-01-organizer-route-and-device-setup]].

**Reason:** Organisers need to create/publish routes, register participants, and assign devices. This
expands scope beyond the CR-004 read/monitor demo into staff setup workflows.

**Decision — build order:** The user directed a **demo/simulation version first** (on the shared
engine, **no DB migrations**), with the real backend as a separate later track. Migrations touching
`dxjwwyklsektdmhgfvxx` are **written for review only**, never applied without explicit approval.

**Delivered (demo, commits `f12fec5` + review fixes):**
- `/organizer` shell + nav; **staff sign-in façade gate** guards the route (demo).
- Route Studio: Leaflet waypoint editor (add, **drag**, reorder, delete) + GPX import (`parseGpx`)
  + draft→publish immutable version history.
- Participant Registry: add form + CSV import with accurate added/skipped counts.
- Device Fleet: IMEI inventory + assign + **unassign/replace**, with duplicate-IMEI /
  already-assigned / one-device-per-participant guards.
- Readiness: exceptions (participants without a device, orphan devices).

**Known limitations (deferred to the real backend track):**
- No real Supabase staff auth / event-scoped RLS route guard (façade only).
- All state is local/demo and does not persist across reload.
- No `route_version` / `event_device_inventory` tables, organiser RPCs, RLS, or private GPX storage.
- Publishing a route does not yet change the active route read by Race Control / public map.

**Governance impact:** Revisits [[Phase-07-Information-Architecture]] (organiser IA/nav),
[[Phase-09-Wireframe-Specification]] (S-02/S-03 route & registry screens), [[Phase-11-Data-Model]]
and [[Phase-12-API-Specification]] (route version + device inventory contract, for the backend track).

**Decision:** Approved by direct user request on 2026-08-01; demo-first + review-before-apply
sequencing confirmed via the executing-plans review checkpoint.

## Related
- [[2026-08-01-organizer-route-and-device-setup]]
- [[Phase-17-Development]]
- [[CR-004-demo-experience]]
