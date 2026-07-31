---
title: CR-004 — Demo Experience (Landing, Surfaces & Rich Tracking)
type: change-request
status: APPROVED BY USER
date: 2026-07-31
---

# CR-004 — Demo Experience

**Requested change:** Restructure work around a clickable **stakeholder demo** anchored on the
landing page, delivered as visible increments. Add a leaderboard, clickable map markers opening a
rich participant detail card (ultra-tracker style), and an elevation chart under the map — used on
**both** Public map and Race Control.

**Reason:** The team wants the UI and features to be *felt bit by bit*, in a structured order, for
stakeholder demos. Simulated data is acceptable.

**Affected surfaces:** Landing, Login/Signup (façade), Race Control, Public map, new Participant
phone-frame route (`/participant`).

**Key decisions (see [[../../docs/plans/2026-07-31-demo-experience-design|design doc]]):**
- Single SPA via `history.pushState` + **one shared `SimulationEngine`** across all surfaces; engine
  stays a pure function of virtual time (no new state).
- Auth is a **convincing façade** — no auth backend.
- Participant view is a **phone frame inside the web app**, not a live Expo device.
- Scenario reskinned to a **generic fictional ultra event** (neutral names/locations, named CPs,
  Solo/Pairs/Crew categories, synthetic elevation) — replaces the Jakarta UCC sim.
- Rich fields **derive purely** from frame + route + virtual time; weather/sunset/elevation are
  **faked deterministically**, swappable for real APIs later.

**Build order (visible increments):** SPA+engine → auth façade → scenario foundation → rich detail
card → elevation → leaderboard Core → public demo view → participant frame → leaderboard segments/tools.

**Governance impact:** Revisits Phase 7 (IA/nav), Phase 9 (wireframe), Phase 13 (design system).
Backend-dependent items (real auth, vendor ingestion, production data) remain out of scope for this
track.

**Decision:** Approved by direct user request on 2026-07-31 (brainstorming session).

## Related
- [[Phase-17-Development]]
- [[CR-003-landing-access-routes]]
- [[Current-State]]
